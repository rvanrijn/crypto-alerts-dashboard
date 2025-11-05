"""
Breakout Trading Strategy
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from base_strategy import BaseStrategy
from typing import Dict, Optional


class BreakoutStrategy(BaseStrategy):
    """
    Breakout strategy based on price channel
    Buys when price breaks above resistance
    Sells when price breaks below support
    """

    def __init__(self, symbol: str = "SOL/USDT", timeframe: str = "1h",
                 lookback_period: int = 20):
        super().__init__(
            name="Breakout Strategy",
            symbol=symbol,
            timeframe=timeframe
        )
        self.lookback_period = lookback_period
        self.high_history = []
        self.low_history = []
        self.close_history = []

    def generate_signals(self, market_data: Dict) -> Optional[str]:
        """
        Generate trading signals based on breakouts
        market_data should contain 'high', 'low', 'close' prices
        """
        if not all(k in market_data for k in ['high', 'low', 'close']):
            return None

        self.high_history.append(market_data['high'])
        self.low_history.append(market_data['low'])
        self.close_history.append(market_data['close'])

        # Keep only necessary history
        if len(self.high_history) > self.lookback_period + 5:
            self.high_history = self.high_history[-(self.lookback_period + 5):]
            self.low_history = self.low_history[-(self.lookback_period + 5):]
            self.close_history = self.close_history[-(self.lookback_period + 5):]

        # Need enough data
        if len(self.high_history) < self.lookback_period + 1:
            return None

        # Calculate resistance and support from previous period
        resistance = max(self.high_history[-self.lookback_period-1:-1])
        support = min(self.low_history[-self.lookback_period-1:-1])

        current_close = self.close_history[-1]
        previous_close = self.close_history[-2]

        # Bullish breakout: price breaks above resistance
        if previous_close <= resistance and current_close > resistance:
            return 'buy'

        # Bearish breakdown: price breaks below support
        elif previous_close >= support and current_close < support:
            return 'sell'

        return None

    def get_strategy_description(self) -> str:
        return f"Breakout Strategy ({self.lookback_period}): Trades breakouts above resistance or below support"
