"""
Base trading strategy class for paper trading
"""
from abc import ABC, abstractmethod
from datetime import datetime
from typing import Dict, List, Optional
import json
import os


class BaseStrategy(ABC):
    """Abstract base class for trading strategies"""

    def __init__(self, name: str, symbol: str, timeframe: str, initial_balance: float = 10000.0):
        self.name = name
        self.symbol = symbol
        self.timeframe = timeframe
        self.initial_balance = initial_balance
        self.current_balance = initial_balance
        self.positions: List[Dict] = []
        self.closed_positions: List[Dict] = []
        self.created_at = datetime.now().isoformat()
        self.last_updated = datetime.now().isoformat()
        self.status = "active"  # active, paused, stopped
        self.trades_count = 0
        self.winning_trades = 0
        self.losing_trades = 0

    @abstractmethod
    def generate_signals(self, market_data: Dict) -> Optional[str]:
        """
        Generate trading signals based on market data
        Returns: 'buy', 'sell', or None
        """
        pass

    @abstractmethod
    def get_strategy_description(self) -> str:
        """Return a description of the strategy"""
        pass

    def open_position(self, price: float, size: float, side: str):
        """Open a new position"""
        position = {
            "id": f"{self.name}_{len(self.positions)}",
            "symbol": self.symbol,
            "side": side,  # 'long' or 'short'
            "entry_price": price,
            "size": size,
            "entry_time": datetime.now().isoformat(),
            "status": "open"
        }
        self.positions.append(position)
        self.last_updated = datetime.now().isoformat()

    def close_position(self, position_id: str, exit_price: float):
        """Close an existing position"""
        for pos in self.positions:
            if pos["id"] == position_id and pos["status"] == "open":
                pos["exit_price"] = exit_price
                pos["exit_time"] = datetime.now().isoformat()
                pos["status"] = "closed"

                # Calculate P&L
                if pos["side"] == "long":
                    pnl = (exit_price - pos["entry_price"]) * pos["size"]
                else:  # short
                    pnl = (pos["entry_price"] - exit_price) * pos["size"]

                pos["pnl"] = pnl
                pos["pnl_percentage"] = (pnl / (pos["entry_price"] * pos["size"])) * 100

                self.current_balance += pnl
                self.trades_count += 1

                if pnl > 0:
                    self.winning_trades += 1
                else:
                    self.losing_trades += 1

                self.closed_positions.append(pos)
                self.positions.remove(pos)
                self.last_updated = datetime.now().isoformat()
                break

    def get_performance_metrics(self) -> Dict:
        """Calculate and return performance metrics"""
        total_pnl = self.current_balance - self.initial_balance
        pnl_percentage = (total_pnl / self.initial_balance) * 100

        win_rate = 0
        if self.trades_count > 0:
            win_rate = (self.winning_trades / self.trades_count) * 100

        avg_win = 0
        avg_loss = 0
        if self.winning_trades > 0:
            winning_pnls = [p["pnl"] for p in self.closed_positions if p["pnl"] > 0]
            avg_win = sum(winning_pnls) / len(winning_pnls)

        if self.losing_trades > 0:
            losing_pnls = [p["pnl"] for p in self.closed_positions if p["pnl"] < 0]
            avg_loss = sum(losing_pnls) / len(losing_pnls)

        return {
            "name": self.name,
            "symbol": self.symbol,
            "timeframe": self.timeframe,
            "status": self.status,
            "created_at": self.created_at,
            "last_updated": self.last_updated,
            "initial_balance": self.initial_balance,
            "current_balance": self.current_balance,
            "total_pnl": total_pnl,
            "pnl_percentage": pnl_percentage,
            "trades_count": self.trades_count,
            "winning_trades": self.winning_trades,
            "losing_trades": self.losing_trades,
            "win_rate": win_rate,
            "avg_win": avg_win,
            "avg_loss": avg_loss,
            "open_positions": len(self.positions),
            "description": self.get_strategy_description()
        }

    def save_state(self, filepath: Optional[str] = None):
        """Save strategy state to JSON file"""
        if filepath is None:
            filepath = f"trading_strategies/data/{self.name.replace(' ', '_').lower()}.json"

        os.makedirs(os.path.dirname(filepath), exist_ok=True)

        state = {
            "metrics": self.get_performance_metrics(),
            "open_positions": self.positions,
            "recent_closed_positions": self.closed_positions[-10:]  # Last 10 trades
        }

        with open(filepath, 'w') as f:
            json.dump(state, f, indent=2)

    def load_state(self, filepath: str):
        """Load strategy state from JSON file"""
        if os.path.exists(filepath):
            with open(filepath, 'r') as f:
                state = json.load(f)
                metrics = state.get("metrics", {})

                self.current_balance = metrics.get("current_balance", self.initial_balance)
                self.positions = state.get("open_positions", [])
                self.closed_positions = state.get("recent_closed_positions", [])
                self.trades_count = metrics.get("trades_count", 0)
                self.winning_trades = metrics.get("winning_trades", 0)
                self.losing_trades = metrics.get("losing_trades", 0)
                self.status = metrics.get("status", "active")
