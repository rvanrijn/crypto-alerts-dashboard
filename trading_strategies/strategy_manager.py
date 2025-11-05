"""
Strategy Manager - Manages multiple trading strategies
"""
import json
import os
from datetime import datetime
from typing import List, Dict
from strategies.moving_average_crossover import MovingAverageCrossover
from strategies.rsi_strategy import RSIStrategy
from strategies.breakout_strategy import BreakoutStrategy


class StrategyManager:
    """Manages multiple trading strategies"""

    def __init__(self):
        self.strategies = []
        self.data_dir = "trading_strategies/data"
        os.makedirs(self.data_dir, exist_ok=True)

    def add_strategy(self, strategy):
        """Add a strategy to the manager"""
        self.strategies.append(strategy)

    def initialize_default_strategies(self):
        """Initialize default set of strategies"""
        strategies_to_add = [
            MovingAverageCrossover(symbol="BTC/USDT", timeframe="1h", fast_period=10, slow_period=30),
            RSIStrategy(symbol="ETH/USDT", timeframe="4h", rsi_period=14, oversold=30, overbought=70),
            BreakoutStrategy(symbol="SOL/USDT", timeframe="1h", lookback_period=20),
            MovingAverageCrossover(symbol="ETH/USDT", timeframe="15m", fast_period=5, slow_period=20),
            RSIStrategy(symbol="BTC/USDT", timeframe="1h", rsi_period=14, oversold=35, overbought=65),
        ]

        for strategy in strategies_to_add:
            self.add_strategy(strategy)

    def process_market_data(self, symbol: str, market_data: Dict):
        """Process market data for all strategies tracking this symbol"""
        for strategy in self.strategies:
            if strategy.symbol == symbol and strategy.status == "active":
                signal = strategy.generate_signals(market_data)

                if signal == 'buy' and len(strategy.positions) == 0:
                    # Open a long position (simplified: use 10% of balance)
                    size = (strategy.current_balance * 0.1) / market_data['close']
                    strategy.open_position(market_data['close'], size, 'long')

                elif signal == 'sell' and len(strategy.positions) > 0:
                    # Close all open positions
                    for position in strategy.positions.copy():
                        if position['status'] == 'open':
                            strategy.close_position(position['id'], market_data['close'])

    def save_all_strategies(self):
        """Save state of all strategies"""
        for strategy in self.strategies:
            strategy.save_state()

    def get_all_metrics(self) -> List[Dict]:
        """Get performance metrics for all strategies"""
        metrics = []
        for strategy in self.strategies:
            metrics.append(strategy.get_performance_metrics())
        return metrics

    def get_summary_stats(self) -> Dict:
        """Get summary statistics across all strategies"""
        total_strategies = len(self.strategies)
        active_strategies = sum(1 for s in self.strategies if s.status == "active")
        total_trades = sum(s.trades_count for s in self.strategies)
        total_pnl = sum(s.current_balance - s.initial_balance for s in self.strategies)

        profitable_strategies = sum(
            1 for s in self.strategies
            if s.current_balance > s.initial_balance
        )

        return {
            "total_strategies": total_strategies,
            "active_strategies": active_strategies,
            "paused_strategies": total_strategies - active_strategies,
            "total_trades": total_trades,
            "total_pnl": total_pnl,
            "profitable_strategies": profitable_strategies,
            "last_updated": datetime.now().isoformat()
        }

    def export_dashboard_data(self, filepath: str = None):
        """Export all data needed for the dashboard"""
        if filepath is None:
            filepath = os.path.join(self.data_dir, "dashboard_data.json")

        dashboard_data = {
            "summary": self.get_summary_stats(),
            "strategies": self.get_all_metrics(),
            "generated_at": datetime.now().isoformat()
        }

        with open(filepath, 'w') as f:
            json.dump(dashboard_data, f, indent=2)

        return filepath
