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
        self.config_file = os.path.join(self.data_dir, "strategies_config.json")
        os.makedirs(self.data_dir, exist_ok=True)

    def add_strategy(self, strategy):
        """Add a strategy to the manager"""
        self.strategies.append(strategy)

    def remove_strategy(self, strategy_id: str) -> bool:
        """Remove a strategy by its ID (name_symbol_timeframe)"""
        for i, strategy in enumerate(self.strategies):
            sid = f"{strategy.name}_{strategy.symbol}_{strategy.timeframe}".replace("/", "_").replace(" ", "_")
            if sid == strategy_id:
                self.strategies.pop(i)
                return True
        return False

    def pause_strategy(self, strategy_id: str) -> bool:
        """Pause a strategy"""
        for strategy in self.strategies:
            sid = f"{strategy.name}_{strategy.symbol}_{strategy.timeframe}".replace("/", "_").replace(" ", "_")
            if sid == strategy_id:
                strategy.status = "paused"
                return True
        return False

    def resume_strategy(self, strategy_id: str) -> bool:
        """Resume a paused strategy"""
        for strategy in self.strategies:
            sid = f"{strategy.name}_{strategy.symbol}_{strategy.timeframe}".replace("/", "_").replace(" ", "_")
            if sid == strategy_id:
                strategy.status = "active"
                return True
        return False

    def get_strategy_types(self) -> List[Dict]:
        """Get available strategy types with their parameters"""
        return [
            {
                "type": "ma_crossover",
                "name": "Moving Average Crossover",
                "description": "Buys on golden cross, sells on death cross",
                "parameters": [
                    {"name": "symbol", "type": "string", "default": "BTC/USDT"},
                    {"name": "timeframe", "type": "string", "default": "1h", "options": ["15m", "1h", "4h", "1d"]},
                    {"name": "fast_period", "type": "number", "default": 10, "min": 5, "max": 50},
                    {"name": "slow_period", "type": "number", "default": 30, "min": 20, "max": 200}
                ]
            },
            {
                "type": "rsi",
                "name": "RSI Strategy",
                "description": "Buys at oversold, sells at overbought",
                "parameters": [
                    {"name": "symbol", "type": "string", "default": "ETH/USDT"},
                    {"name": "timeframe", "type": "string", "default": "4h", "options": ["15m", "1h", "4h", "1d"]},
                    {"name": "rsi_period", "type": "number", "default": 14, "min": 7, "max": 30},
                    {"name": "oversold", "type": "number", "default": 30, "min": 20, "max": 40},
                    {"name": "overbought", "type": "number", "default": 70, "min": 60, "max": 80}
                ]
            },
            {
                "type": "breakout",
                "name": "Breakout Strategy",
                "description": "Trades breakouts above resistance or below support",
                "parameters": [
                    {"name": "symbol", "type": "string", "default": "SOL/USDT"},
                    {"name": "timeframe", "type": "string", "default": "1h", "options": ["15m", "1h", "4h", "1d"]},
                    {"name": "lookback_period", "type": "number", "default": 20, "min": 10, "max": 50}
                ]
            }
        ]

    def create_strategy(self, strategy_type: str, params: Dict):
        """Create a new strategy instance based on type and parameters"""
        if strategy_type == "ma_crossover":
            return MovingAverageCrossover(
                symbol=params.get("symbol", "BTC/USDT"),
                timeframe=params.get("timeframe", "1h"),
                fast_period=int(params.get("fast_period", 10)),
                slow_period=int(params.get("slow_period", 30))
            )
        elif strategy_type == "rsi":
            return RSIStrategy(
                symbol=params.get("symbol", "ETH/USDT"),
                timeframe=params.get("timeframe", "4h"),
                rsi_period=int(params.get("rsi_period", 14)),
                oversold=float(params.get("oversold", 30)),
                overbought=float(params.get("overbought", 70))
            )
        elif strategy_type == "breakout":
            return BreakoutStrategy(
                symbol=params.get("symbol", "SOL/USDT"),
                timeframe=params.get("timeframe", "1h"),
                lookback_period=int(params.get("lookback_period", 20))
            )
        else:
            raise ValueError(f"Unknown strategy type: {strategy_type}")

    def save_config(self):
        """Save strategy configurations"""
        config = {
            "strategies": []
        }

        for strategy in self.strategies:
            # Determine strategy type and extract parameters
            if isinstance(strategy, MovingAverageCrossover):
                config["strategies"].append({
                    "type": "ma_crossover",
                    "params": {
                        "symbol": strategy.symbol,
                        "timeframe": strategy.timeframe,
                        "fast_period": strategy.fast_period,
                        "slow_period": strategy.slow_period
                    }
                })
            elif isinstance(strategy, RSIStrategy):
                config["strategies"].append({
                    "type": "rsi",
                    "params": {
                        "symbol": strategy.symbol,
                        "timeframe": strategy.timeframe,
                        "rsi_period": strategy.rsi_period,
                        "oversold": strategy.oversold,
                        "overbought": strategy.overbought
                    }
                })
            elif isinstance(strategy, BreakoutStrategy):
                config["strategies"].append({
                    "type": "breakout",
                    "params": {
                        "symbol": strategy.symbol,
                        "timeframe": strategy.timeframe,
                        "lookback_period": strategy.lookback_period
                    }
                })

        with open(self.config_file, 'w') as f:
            json.dump(config, f, indent=2)

    def load_config(self):
        """Load strategy configurations from file"""
        if os.path.exists(self.config_file):
            with open(self.config_file, 'r') as f:
                config = json.load(f)

            self.strategies = []
            for strategy_config in config.get("strategies", []):
                strategy = self.create_strategy(
                    strategy_config["type"],
                    strategy_config["params"]
                )
                self.add_strategy(strategy)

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
            strategy_metrics = strategy.get_performance_metrics()
            # Add unique ID for each strategy
            strategy_metrics['id'] = f"{strategy.name}_{strategy.symbol}_{strategy.timeframe}".replace("/", "_").replace(" ", "_")
            metrics.append(strategy_metrics)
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
