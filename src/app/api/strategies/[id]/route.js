import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function DELETE(request, { params }) {
  try {
    const { id } = params;

    const script = `
from strategy_manager import StrategyManager

manager = StrategyManager()
manager.load_config()
success = manager.remove_strategy("${id}")
if success:
    manager.save_config()
    manager.export_dashboard_data()
print(success)
`;

    const { stdout } = await execAsync(
      `cd trading_strategies && python -c '${script.replace(/'/g, "'\\''")}'`
    );

    const success = stdout.trim() === 'True';

    if (success) {
      return NextResponse.json({ success: true, message: 'Strategy removed' });
    } else {
      return NextResponse.json(
        { error: 'Strategy not found' },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error('Error removing strategy:', error);
    return NextResponse.json(
      { error: 'Failed to remove strategy', details: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { action } = body;

    if (action !== 'pause' && action !== 'resume') {
      return NextResponse.json(
        { error: 'Invalid action. Use "pause" or "resume"' },
        { status: 400 }
      );
    }

    const script = `
from strategy_manager import StrategyManager

manager = StrategyManager()
manager.load_config()
success = manager.${action}_strategy("${id}")
if success:
    manager.save_config()
    manager.export_dashboard_data()
print(success)
`;

    const { stdout } = await execAsync(
      `cd trading_strategies && python -c '${script.replace(/'/g, "'\\''")}'`
    );

    const success = stdout.trim() === 'True';

    if (success) {
      return NextResponse.json({
        success: true,
        message: `Strategy ${action}d successfully`
      });
    } else {
      return NextResponse.json(
        { error: 'Strategy not found' },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error('Error updating strategy:', error);
    return NextResponse.json(
      { error: 'Failed to update strategy', details: error.message },
      { status: 500 }
    );
  }
}
