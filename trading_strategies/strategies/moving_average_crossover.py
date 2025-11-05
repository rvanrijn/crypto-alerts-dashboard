"""
Moving Average Crossover Strategy
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from base_strategy import BaseStrategy
from typing import Dict, Optional


class MovingAverageCrossover(BaseStrategy):
    """
    Simple Moving Average Crossover Strategy
    Buys when fast MA crosses above slow MA
    Sells when fast MA crosses below slow MA
    """

    def __init__(self, symbol: str = "BTC/USDT", timeframe: str = "1h",
                 fast_period: int = 10, slow_period: int = 30):
        super().__init__(
            name="MA Crossover",
            symbol=symbol,
            timeframe=timeframe
        )
        self.fast_period = fast_period
        self.slow_period = slow_period
        self.price_history = []

    def generate_signals(self, market_data: Dict) -> Optional[str]:
        """
        Generate trading signals based on MA crossover
        market_data should contain 'close' price
        """
        if 'close' not in market_data:
            return None

        self.price_history.append(market_data['close'])

        # Keep only necessary history
        if len(self.price_history) > self.slow_period + 1:
            self.price_history = self.price_history[-(self.slow_period + 1):]

        # Need enough data for both MAs
        if len(self.price_history) < self.slow_period:
            return None

        # Calculate moving averages
        fast_ma_current = sum(self.price_history[-self.fast_period:]) / self.fast_period
        slow_ma_current = sum(self.price_history[-self.slow_period:]) / self.slow_period

        fast_ma_previous = sum(self.price_history[-self.fast_period-1:-1]) / self.fast_period
        slow_ma_previous = sum(self.price_history[-self.slow_period-1:-1]) / self.slow_period

        # Detect crossover
        if fast_ma_previous <= slow_ma_previous and fast_ma_current > slow_ma_current:
            return 'buy'
        elif fast_ma_previous >= slow_ma_previous and fast_ma_current < slow_ma_current:
            return 'sell'

        return None

    def get_strategy_description(self) -> str:
        return f"MA Crossover ({self.fast_period}/{self.slow_period}): Buys on golden cross, sells on death cross"
