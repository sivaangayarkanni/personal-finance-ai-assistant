import { NextRequest, NextResponse } from 'next/server';
import { 
  hashPassword, 
  generateToken, 
  validateEmail, 
  validatePassword,
  sanitizeInput, 
  RateLimiter,
  securityHeaders,
  createAuditLog,
  User,
  generateSecureId
} from '../../../../lib/auth';

// In-memory user storage (replace with database in production)
let users: User[] = [];

export async function POST(request: NextRequest) {
  try {
    // Get client IP for rate limiting
    const clientIP = request.ip || request.headers.get('x-forwarded-for') || 'unknown';
    
    // Rate limiting: 3 signups per hour
    if (!RateLimiter.isAllowed(`signup_${clientIP}`, 3, 60)) {
      const remainingTime = RateLimiter.getRemainingTime(`signup_${clientIP}`);
      
      // Log rate limit violation
      const auditLog = createAuditLog(
        'RATE_LIMIT_EXCEEDED',
        'AUTH',
        { 
          endpoint: '/api/auth/signup',
          clientIP,
          remainingTime
        },
        undefined,
        'high'
      );
      
      return NextResponse.json(
        { 
          success: false, 
          error: `Too many signup attempts. Please try again in ${remainingTime} minutes.` 
        },
        { 
          status: 429,
          headers: securityHeaders
        }
      );
    }

    const body = await request.json();
    const { name, email, password } = body;

    // Input validation
    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, error: 'Name, email, and password are required' },
        { status: 400, headers: securityHeaders }
      );
    }

    // Sanitize inputs
    const sanitizedName = sanitizeInput(name);
    const sanitizedEmail = sanitizeInput(email.toLowerCase());
    
    // Validate email format
    if (!validateEmail(sanitizedEmail)) {
      return NextResponse.json(
        { success: false, error: 'Invalid email format' },
        { status: 400, headers: securityHeaders }
      );
    }

    // Validate password strength
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Password requirements not met',
          details: passwordValidation.errors
        },
        { status: 400, headers: securityHeaders }
      );
    }

    // Check if user already exists
    const existingUser = users.find(u => u.email === sanitizedEmail);
    if (existingUser) {
      // Log duplicate signup attempt
      const auditLog = createAuditLog(
        'SIGNUP_FAILED',
        'AUTH',
        { 
          email: sanitizedEmail,
          reason: 'Email already exists',
          clientIP
        },
        undefined,
        'medium'
      );
      
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists' },
        { status: 409, headers: securityHeaders }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create new user
    const newUser: User = {
      id: generateSecureId(),
      email: sanitizedEmail,
      name: sanitizedName,
      hashedPassword,
      createdAt: new Date().toISOString(),
      isVerified: false, // Email verification would be implemented here
      twoFactorEnabled: false
    };

    // Store user (in production, save to database)
    users.push(newUser);

    // Generate JWT token
    const token = generateToken(newUser);

    // Prepare user data (exclude sensitive information)
    const userData = {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      createdAt: newUser.createdAt,
      isVerified: newUser.isVerified,
      twoFactorEnabled: newUser.twoFactorEnabled
    };

    // Log successful signup
    const auditLog = createAuditLog(
      'SIGNUP_SUCCESS',
      'AUTH',
      { 
        email: sanitizedEmail,
        clientIP,
        userAgent: request.headers.get('user-agent')
      },
      newUser.id,
      'medium'
    );

    return NextResponse.json(
      {
        success: true,
        token,
        user: userData,
        message: 'Account created successfully! Welcome to your secure financial dashboard.'
      },
      { 
        status: 201,
        headers: {
          ...securityHeaders,
          'Set-Cookie': `authToken=${token}; HttpOnly; Secure; SameSite=Strict; Max-Age=604800; Path=/`
        }
      }
    );

  } catch (error) {
    console.error('Signup error:', error);
    
    // Log server error
    const auditLog = createAuditLog(
      'SIGNUP_ERROR',
      'AUTH',
      { 
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      undefined,
      'critical'
    );

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500, headers: securityHeaders }
    );
  }
}

// Handle preflight requests
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      ...securityHeaders,
      'Access-Control-Allow-Origin': process.env.NODE_ENV === 'production' ? 'https://yourdomain.com' : 'http://localhost:3001',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
    },
  });
}
