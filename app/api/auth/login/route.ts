import { NextRequest, NextResponse } from 'next/server';
import { 
  hashPassword, 
  verifyPassword, 
  generateToken, 
  validateEmail, 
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
    
    // Rate limiting: 5 attempts per 15 minutes
    if (!RateLimiter.isAllowed(`login_${clientIP}`, 5, 15)) {
      const remainingTime = RateLimiter.getRemainingTime(`login_${clientIP}`);
      
      // Log rate limit violation
      const auditLog = createAuditLog(
        'RATE_LIMIT_EXCEEDED',
        'AUTH',
        { 
          endpoint: '/api/auth/login',
          clientIP,
          remainingTime
        },
        undefined,
        'high'
      );
      
      return NextResponse.json(
        { 
          success: false, 
          error: `Too many login attempts. Please try again in ${remainingTime} minutes.` 
        },
        { 
          status: 429,
          headers: securityHeaders
        }
      );
    }

    const body = await request.json();
    const { email, password } = body;

    // Input validation
    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400, headers: securityHeaders }
      );
    }

    // Sanitize inputs
    const sanitizedEmail = sanitizeInput(email.toLowerCase());
    
    // Validate email format
    if (!validateEmail(sanitizedEmail)) {
      return NextResponse.json(
        { success: false, error: 'Invalid email format' },
        { status: 400, headers: securityHeaders }
      );
    }

    // Find user
    const user = users.find(u => u.email === sanitizedEmail);
    if (!user) {
      // Log failed login attempt
      const auditLog = createAuditLog(
        'LOGIN_FAILED',
        'AUTH',
        { 
          email: sanitizedEmail,
          reason: 'User not found',
          clientIP
        },
        undefined,
        'medium'
      );
      
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401, headers: securityHeaders }
      );
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.hashedPassword);
    if (!isValidPassword) {
      // Log failed login attempt
      const auditLog = createAuditLog(
        'LOGIN_FAILED',
        'AUTH',
        { 
          email: sanitizedEmail,
          reason: 'Invalid password',
          clientIP,
          userId: user.id
        },
        user.id,
        'medium'
      );
      
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401, headers: securityHeaders }
      );
    }

    // Update last login
    user.lastLogin = new Date().toISOString();

    // Generate JWT token
    const token = generateToken(user);

    // Prepare user data (exclude sensitive information)
    const userData = {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      lastLogin: user.lastLogin,
      isVerified: user.isVerified,
      twoFactorEnabled: user.twoFactorEnabled
    };

    // Log successful login
    const auditLog = createAuditLog(
      'LOGIN_SUCCESS',
      'AUTH',
      { 
        email: sanitizedEmail,
        clientIP,
        userAgent: request.headers.get('user-agent')
      },
      user.id,
      'low'
    );

    return NextResponse.json(
      {
        success: true,
        token,
        user: userData
      },
      { 
        status: 200,
        headers: {
          ...securityHeaders,
          'Set-Cookie': `authToken=${token}; HttpOnly; Secure; SameSite=Strict; Max-Age=604800; Path=/`
        }
      }
    );

  } catch (error) {
    console.error('Login error:', error);
    
    // Log server error
    const auditLog = createAuditLog(
      'LOGIN_ERROR',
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
