"""
Simulate paper trading with sample market data
This script simulates trading activity and generates data for the dashboard
"""
import random
import time
from datetime import datetime
from strategy_manager import StrategyManager


def generate_sample_market_data(base_price: float, volatility: float = 0.02):
    """Generate sample OHLC market data"""
    change = random.uniform(-volatility, volatility)
    close = base_price * (1 + change)
    high = close * (1 + random.uniform(0, volatility/2))
    low = close * (1 - random.uniform(0, volatility/2))
    open_price = base_price

    return {
        'open': open_price,
        'high': high,
        'low': low,
        'close': close,
        'timestamp': datetime.now().isoformat()
    }


def simulate_paper_trading(iterations: int = 100):
    """Simulate paper trading for multiple strategies"""
    print("Initializing Strategy Manager...")
    manager = StrategyManager()

    # Try to load existing config, otherwise initialize defaults
    manager.load_config()
    if len(manager.strategies) == 0:
        print("No saved strategies found. Initializing defaults...")
        manager.initialize_default_strategies()
        manager.save_config()

    print(f"Loaded {len(manager.strategies)} strategies")
    print("Starting paper trading simulation...\n")

    # Initial prices for different symbols
    prices = {
        'BTC/USDT': 45000.0,
        'ETH/USDT': 2500.0,
        'SOL/USDT': 100.0
    }

    for i in range(iterations):
        print(f"Iteration {i+1}/{iterations}")

        # Generate and process market data for each symbol
        for symbol, base_price in prices.items():
            market_data = generate_sample_market_data(base_price, volatility=0.015)
            manager.process_market_data(symbol, market_data)

            # Update base price for next iteration
            prices[symbol] = market_data['close']

        # Save strategy states periodically
        if (i + 1) % 10 == 0:
            manager.save_all_strategies()
            manager.save_config()
            manager.export_dashboard_data()
            print(f"  Saved strategy states at iteration {i+1}")

        # Display current stats
        if (i + 1) % 20 == 0:
            summary = manager.get_summary_stats()
            print(f"\n  Summary Stats:")
            print(f"    Total Trades: {summary['total_trades']}")
            print(f"    Total P&L: ${summary['total_pnl']:.2f}")
            print(f"    Profitable Strategies: {summary['profitable_strategies']}/{summary['total_strategies']}")
            print()

        # Small delay to simulate real-time trading
        time.sleep(0.1)

    # Final save
    print("\nSimulation complete! Saving final states...")
    manager.save_all_strategies()
    manager.save_config()
    dashboard_file = manager.export_dashboard_data()

    print(f"\n{'='*60}")
    print("FINAL SUMMARY")
    print(f"{'='*60}")

    summary = manager.get_summary_stats()
    print(f"Total Strategies: {summary['total_strategies']}")
    print(f"Active Strategies: {summary['active_strategies']}")
    print(f"Total Trades Executed: {summary['total_trades']}")
    print(f"Total P&L: ${summary['total_pnl']:.2f}")
    print(f"Profitable Strategies: {summary['profitable_strategies']}/{summary['total_strategies']}")

    print(f"\nDashboard data exported to: {dashboard_file}")
    print("\nStrategy Performance:")
    print(f"{'='*60}")

    for strategy in manager.strategies:
        metrics = strategy.get_performance_metrics()
        print(f"\n{metrics['name']} ({metrics['symbol']} - {metrics['timeframe']})")
        print(f"  P&L: ${metrics['total_pnl']:.2f} ({metrics['pnl_percentage']:.2f}%)")
        print(f"  Trades: {metrics['trades_count']} (Win Rate: {metrics['win_rate']:.1f}%)")
        print(f"  Status: {metrics['status']}")


if __name__ == "__main__":
    print("Paper Trading Simulation")
    print("=" * 60)
    simulate_paper_trading(iterations=100)
