"""
RSI (Relative Strength Index) Strategy
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from base_strategy import BaseStrategy
from typing import Dict, Optional


class RSIStrategy(BaseStrategy):
    """
    RSI-based trading strategy
    Buys when RSI crosses below oversold threshold
    Sells when RSI crosses above overbought threshold
    """

    def __init__(self, symbol: str = "ETH/USDT", timeframe: str = "4h",
                 rsi_period: int = 14, oversold: float = 30, overbought: float = 70):
        super().__init__(
            name="RSI Strategy",
            symbol=symbol,
            timeframe=timeframe
        )
        self.rsi_period = rsi_period
        self.oversold = oversold
        self.overbought = overbought
        self.price_history = []
        self.rsi_values = []

    def calculate_rsi(self) -> Optional[float]:
        """Calculate RSI based on price history"""
        if len(self.price_history) < self.rsi_period + 1:
            return None

        # Calculate price changes
        changes = []
        for i in range(1, len(self.price_history)):
            changes.append(self.price_history[i] - self.price_history[i-1])

        # Separate gains and losses
        gains = [max(change, 0) for change in changes[-self.rsi_period:]]
        losses = [abs(min(change, 0)) for change in changes[-self.rsi_period:]]

        avg_gain = sum(gains) / self.rsi_period
        avg_loss = sum(losses) / self.rsi_period

        if avg_loss == 0:
            return 100

        rs = avg_gain / avg_loss
        rsi = 100 - (100 / (1 + rs))

        return rsi

    def generate_signals(self, market_data: Dict) -> Optional[str]:
        """
        Generate trading signals based on RSI
        market_data should contain 'close' price
        """
        if 'close' not in market_data:
            return None

        self.price_history.append(market_data['close'])

        # Keep only necessary history
        if len(self.price_history) > self.rsi_period + 10:
            self.price_history = self.price_history[-(self.rsi_period + 10):]

        rsi = self.calculate_rsi()
        if rsi is None:
            return None

        # Store RSI value
        self.rsi_values.append(rsi)
        if len(self.rsi_values) > 2:
            self.rsi_values = self.rsi_values[-2:]

        # Need at least 2 RSI values to detect crossover
        if len(self.rsi_values) < 2:
            return None

        previous_rsi = self.rsi_values[-2]
        current_rsi = self.rsi_values[-1]

        # Buy signal: RSI crosses above oversold
        if previous_rsi <= self.oversold and current_rsi > self.oversold:
            return 'buy'

        # Sell signal: RSI crosses below overbought
        elif previous_rsi >= self.overbought and current_rsi < self.overbought:
            return 'sell'

        return None

    def get_strategy_description(self) -> str:
        return f"RSI Strategy ({self.rsi_period}): Buys at oversold ({self.oversold}), sells at overbought ({self.overbought})"
