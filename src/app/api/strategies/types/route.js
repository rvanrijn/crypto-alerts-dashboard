import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function GET() {
  try {
    // Execute Python script to get strategy types
    const { stdout, stderr } = await execAsync(
      'cd trading_strategies && python -c "from strategy_manager import StrategyManager; import json; m = StrategyManager(); print(json.dumps(m.get_strategy_types()))"'
    );

    if (stderr && !stdout) {
      throw new Error(stderr);
    }

    const strategyTypes = JSON.parse(stdout);
    return NextResponse.json({ strategyTypes });
  } catch (error) {
    console.error('Error getting strategy types:', error);
    return NextResponse.json(
      { error: 'Failed to get strategy types', details: error.message },
      { status: 500 }
    );
  }
}
