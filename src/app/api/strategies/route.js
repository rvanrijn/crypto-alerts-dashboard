import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    // Path to the dashboard data
    const dataPath = path.join(
      process.cwd(),
      'trading_strategies',
      'data',
      'dashboard_data.json'
    );

    // Check if file exists
    if (!fs.existsSync(dataPath)) {
      return NextResponse.json(
        {
          error: 'No trading data available. Please run the simulation first.',
          hint: 'Run: cd trading_strategies && python simulate_trading.py'
        },
        { status: 404 }
      );
    }

    // Read the file
    const fileContents = fs.readFileSync(dataPath, 'utf8');
    const data = JSON.parse(fileContents);

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error reading strategy data:', error);
    return NextResponse.json(
      { error: 'Failed to load strategy data', details: error.message },
      { status: 500 }
    );
  }
}
