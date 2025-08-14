import { NextRequest, NextResponse } from 'next/server';

type ConversionResponse = {
  result?: number;
  rate?: number;
  error?: string;
};

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const amount = searchParams.get('amount');
  const from = searchParams.get('from');
  const to = searchParams.get('to');

  if (!amount || !from || !to) {
    return NextResponse.json(
      { error: 'Missing required parameters' },
      { status: 400 }
    );
  }

  try {
    // Using a free currency API (you can replace with your preferred service)
    const response = await fetch(
      `https://api.exchangerate-api.com/v4/latest/${from}`
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch exchange rates');
    }

    const data = await response.json();
    const rate = data.rates[to as string];
    
    if (!rate) {
      return NextResponse.json(
        { error: 'Invalid currency code' },
        { status: 400 }
      );
    }

    const result = parseFloat(amount as string) * rate;
    
    return NextResponse.json({
      result: Math.round(result * 100) / 100, // Round to 2 decimal places
      rate: Math.round(rate * 10000) / 10000 // Round to 4 decimal places
    });
  } catch (error) {
    console.error('Currency conversion error:', error);
    return NextResponse.json(
      { error: 'Failed to convert currency' },
      { status: 500 }
    );
  }
}
