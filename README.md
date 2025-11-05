# Crypto Alerts Dashboard

A modern crypto trading platform featuring divergence alerts, paper trading strategies, real-time notifications, and comprehensive account management.

## Features

- **Trading Strategies Dashboard**: Track and monitor Python-based paper trading strategies
  - Real-time strategy performance metrics
  - Multiple strategy implementations (MA Crossover, RSI, Breakout)
  - Win rate, P&L tracking, and trade history
  - Auto-refreshing dashboard with live data

- Real-time divergence alerts for cryptocurrency trading
- User authentication and account management
- Customizable notification preferences
- Subscription management
- Profile and security settings

## Tech Stack

- **Frontend**: React, Next.js, Tailwind CSS, shadcn/ui components
- **Backend**: Python (for trading strategies)
- **Data**: JSON-based data exchange between Python and Next.js

## Project Structure

```
crypto-alerts-dashboard/
├── src/
│   ├── app/
│   │   ├── api/strategies/      # API endpoint for strategy data
│   │   ├── strategies/          # Trading strategies page
│   │   └── dashboard/           # Alerts dashboard page
│   ├── components/
│   │   ├── TradingStrategiesDashboard.jsx
│   │   ├── Dashboard.jsx
│   │   └── ui/                  # Reusable UI components
│   └── lib/
└── trading_strategies/          # Python trading strategies
    ├── base_strategy.py         # Base class for all strategies
    ├── strategy_manager.py      # Manages multiple strategies
    ├── simulate_trading.py      # Paper trading simulation
    ├── strategies/              # Strategy implementations
    └── data/                    # Generated strategy data
```

## Getting Started

### 1. Install Frontend Dependencies

```bash
npm install
```

### 2. Run Trading Simulation (Optional)

Generate paper trading data for the dashboard:

```bash
cd trading_strategies
python simulate_trading.py
```

This will create sample trading data in `trading_strategies/data/dashboard_data.json`.

### 3. Start Development Server

```bash
npm run dev
```

Visit:
- Main page: http://localhost:3000
- Trading Strategies: http://localhost:3000/strategies
- Alerts Dashboard: http://localhost:3000/dashboard

## Trading Strategies

The project includes several Python-based paper trading strategies:

### Available Strategies

1. **Moving Average Crossover**
   - Buys on golden cross (fast MA > slow MA)
   - Sells on death cross (fast MA < slow MA)
   - Configurable periods (default: 10/30)

2. **RSI Strategy**
   - Buys when RSI crosses above oversold level
   - Sells when RSI crosses below overbought level
   - Configurable thresholds (default: 30/70)

3. **Breakout Strategy**
   - Buys on resistance breakout
   - Sells on support breakdown
   - Configurable lookback period (default: 20)

### Creating Custom Strategies

See `trading_strategies/README.md` for detailed instructions on creating custom trading strategies.

### Strategy Metrics

Each strategy tracks:
- Initial and current balance
- Total P&L (profit/loss) and percentage
- Number of trades and win rate
- Average win/loss amounts
- Open and closed positions
- Strategy status (active/paused/stopped)

## API Endpoints

- `GET /api/strategies` - Returns all strategy performance data

## Required Dependencies

```bash
npm install @radix-ui/react-slot
npm install @radix-ui/react-label
npm install @radix-ui/react-switch
npm install @radix-ui/react-tabs
npm install lucide-react
npm install class-variance-authority
npm install clsx
npm install tailwind-merge
```

## Development Workflow

1. **Develop Trading Strategies**: Write Python strategies in `trading_strategies/strategies/`
2. **Test Strategies**: Run `simulate_trading.py` to generate paper trading data
3. **View Dashboard**: Access the trading strategies dashboard at `/strategies`
4. **Monitor Performance**: Dashboard auto-refreshes every 30 seconds

## License

MIT