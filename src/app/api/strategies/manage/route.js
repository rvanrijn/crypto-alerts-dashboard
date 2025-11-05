import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';

const execAsync = promisify(exec);

export async function POST(request) {
  try {
    const body = await request.json();
    const { strategyType, params } = body;

    if (!strategyType || !params) {
      return NextResponse.json(
        { error: 'Missing strategyType or params' },
        { status: 400 }
      );
    }

    // Create Python script to add strategy
    const script = `
from strategy_manager import StrategyManager
import json

manager = StrategyManager()
manager.load_config()

# Add new strategy
strategy = manager.create_strategy("${strategyType}", ${JSON.stringify(params)})
manager.add_strategy(strategy)

# Save configuration
manager.save_config()
manager.export_dashboard_data()

print(json.dumps({"success": True, "message": "Strategy added successfully"}))
`;

    const { stdout, stderr } = await execAsync(
      `cd trading_strategies && python -c '${script.replace(/'/g, "'\\''")}'`
    );

    if (stderr && !stdout) {
      throw new Error(stderr);
    }

    const result = JSON.parse(stdout);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error adding strategy:', error);
    return NextResponse.json(
      { error: 'Failed to add strategy', details: error.message },
      { status: 500 }
    );
  }
}
