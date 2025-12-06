import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export interface BatteryData {
  timestamp: string;
  voltage: number;
  current: number;
  temperature: number;
  percentage: number;
  status: 'charging' | 'discharging' | 'full' | 'idle';
}

function generateBatteryData(): BatteryData {
  const baseVoltage = 12.5;
  const voltage = baseVoltage + Math.random() * 1.5;

  const baseCurrent = 2;
  const current = baseCurrent + Math.random() * 2;

  const baseTemp = 30;
  const temperature = baseTemp + Math.random() * 10;

  const percentage = 50 + Math.random() * 50;

  const statuses: Array<'charging' | 'discharging' | 'full' | 'idle'> = [
    'charging',
    'discharging',
    'full',
    'idle',
  ];
  const status = statuses[Math.floor(Math.random() * statuses.length)];

  return {
    timestamp: new Date().toISOString(),
    voltage: Number(voltage.toFixed(2)),
    current: Number(current.toFixed(2)),
    temperature: Number(temperature.toFixed(1)),
    percentage: Number(percentage.toFixed(0)),
    status,
  };
}

export async function GET(request: Request) {
  // Add CORS headers for better compatibility
  const headers = new Headers({
    'Content-Type': 'application/json',
    'Cache-Control':
      'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
    'CDN-Cache-Control': 'no-store',
    'Vercel-CDN-Cache-Control': 'no-store',
    Pragma: 'no-cache',
    Expires: '0',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });

  // Handle preflight OPTIONS request
  if (request.method === 'OPTIONS') {
    return new NextResponse(null, { status: 200, headers });
  }

  try {
    const data = generateBatteryData();
    return NextResponse.json(data, { status: 200, headers });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      {
        error: 'Failed to generate battery data',
        details: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      },
      { status: 500, headers }
    );
  }
}

// Also handle OPTIONS method explicitly
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
