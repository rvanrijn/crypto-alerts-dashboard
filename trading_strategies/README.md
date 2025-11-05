# Trading Strategies - Python Backend

This directory contains Python-based trading strategies for paper trading.

## Structure

```
trading_strategies/
├── base_strategy.py          # Abstract base class for all strategies
├── strategy_manager.py       # Manages multiple strategies
├── simulate_trading.py       # Simulation script for paper trading
├── strategies/               # Individual strategy implementations
│   ├── moving_average_crossover.py
│   ├── rsi_strategy.py
│   └── breakout_strategy.py
└── data/                     # Strategy data and performance metrics (generated)
    └── dashboard_data.json   # Aggregated data for dashboard
```

## Available Strategies

### 1. Moving Average Crossover
- Buys when fast MA crosses above slow MA (golden cross)
- Sells when fast MA crosses below slow MA (death cross)
- Configurable periods (default: 10/30)

### 2. RSI Strategy
- Buys when RSI crosses above oversold level
- Sells when RSI crosses below overbought level
- Configurable RSI period and thresholds (default: 14, 30/70)

### 3. Breakout Strategy
- Buys when price breaks above resistance
- Sells when price breaks below support
- Configurable lookback period (default: 20)

## Running the Simulation

To generate paper trading data for the dashboard:

```bash
cd trading_strategies
python simulate_trading.py
```

This will:
1. Initialize all trading strategies
2. Simulate market data and trading activity
3. Generate performance metrics
4. Export data to `data/dashboard_data.json`

## Creating Custom Strategies

To create a new strategy:

1. Create a new file in `strategies/` directory
2. Import and extend `BaseStrategy`
3. Implement required methods:
   - `generate_signals(market_data)` - Return 'buy', 'sell', or None
   - `get_strategy_description()` - Return strategy description

Example:

```python
from base_strategy import BaseStrategy

class MyStrategy(BaseStrategy):
    def __init__(self, symbol: str = "BTC/USDT", timeframe: str = "1h"):
        super().__init__(
            name="My Strategy",
            symbol=symbol,
            timeframe=timeframe
        )

    def generate_signals(self, market_data):
        # Your strategy logic here
        return None  # or 'buy' or 'sell'

    def get_strategy_description(self):
        return "Description of your strategy"
```

## Strategy Metrics

Each strategy tracks:
- Initial and current balance
- Total P&L (profit/loss)
- P&L percentage
- Number of trades
- Win rate
- Average win/loss
- Open and closed positions

## Integration with Dashboard

The dashboard reads from `data/dashboard_data.json` which contains:
- Summary statistics across all strategies
- Individual strategy performance metrics
- Recent trade history

The Next.js API route serves this data to the frontend dashboard.
