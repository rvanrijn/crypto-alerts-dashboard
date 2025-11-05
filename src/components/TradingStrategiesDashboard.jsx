import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  DollarSign,
  Target,
  PlayCircle,
  PauseCircle,
  RefreshCw,
  Clock
} from 'lucide-react';

const TradingStrategiesDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/strategies');

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch data');
      }

      const result = await response.json();
      setData(result);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  const formatPercentage = (value) => {
    const formatted = value.toFixed(2);
    return value >= 0 ? `+${formatted}%` : `${formatted}%`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'text-green-600 bg-green-50';
      case 'paused':
        return 'text-yellow-600 bg-yellow-50';
      case 'stopped':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <PlayCircle className="h-4 w-4" />;
      case 'paused':
        return <PauseCircle className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-12 w-12 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading trading strategies...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100">
        <nav className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <h1 className="text-xl font-bold">Trading Strategies Dashboard</h1>
              </div>
            </div>
          </div>
        </nav>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Alert className="border-red-200 bg-red-50">
            <AlertDescription className="text-red-800">
              <strong>Error:</strong> {error}
              <br />
              <span className="text-sm mt-2 block">
                Please run the trading simulation to generate data:
                <code className="block mt-2 bg-red-100 p-2 rounded">
                  cd trading_strategies && python simulate_trading.py
                </code>
              </span>
            </AlertDescription>
          </Alert>
        </main>
      </div>
    );
  }

  const summary = data?.summary || {};
  const strategies = data?.strategies || [];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Activity className="h-6 w-6 text-blue-600 mr-2" />
              <h1 className="text-xl font-bold">Trading Strategies Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={fetchData}
                className="flex items-center text-sm text-gray-600 hover:text-gray-900"
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 mr-1 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              {lastUpdated && (
                <div className="flex items-center text-xs text-gray-500">
                  <Clock className="h-3 w-3 mr-1" />
                  {lastUpdated.toLocaleTimeString()}
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Strategies</CardTitle>
              <Target className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.total_strategies}</div>
              <p className="text-xs text-gray-500 mt-1">
                {summary.active_strategies} active
                {summary.paused_strategies > 0 && `, ${summary.paused_strategies} paused`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total P&L</CardTitle>
              {summary.total_pnl >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
            </CardHeader>
            <CardContent>
              <div
                className={`text-2xl font-bold ${
                  summary.total_pnl >= 0 ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {formatCurrency(summary.total_pnl)}
              </div>
              <p className="text-xs text-gray-500 mt-1">Across all strategies</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Trades</CardTitle>
              <Activity className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.total_trades}</div>
              <p className="text-xs text-gray-500 mt-1">Paper trading</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Profitable Strategies</CardTitle>
              <DollarSign className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {summary.profitable_strategies}/{summary.total_strategies}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {summary.total_strategies > 0
                  ? `${((summary.profitable_strategies / summary.total_strategies) * 100).toFixed(0)}% success rate`
                  : 'No data'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Strategies List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Active Strategies</h2>
            <span className="text-sm text-gray-500">{strategies.length} strategies</span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {strategies.map((strategy, index) => (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="text-lg font-semibold">{strategy.name}</h3>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(
                            strategy.status
                          )}`}
                        >
                          {getStatusIcon(strategy.status)}
                          <span className="capitalize">{strategy.status}</span>
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{strategy.description}</p>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span className="font-medium">{strategy.symbol}</span>
                        <span>•</span>
                        <span>{strategy.timeframe}</span>
                        <span>•</span>
                        <span>{strategy.trades_count} trades</span>
                      </div>
                    </div>

                    <div className="text-right ml-4">
                      <div
                        className={`text-2xl font-bold ${
                          strategy.pnl_percentage >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {formatPercentage(strategy.pnl_percentage)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatCurrency(strategy.total_pnl)}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pt-4 border-t border-gray-200">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Balance</p>
                      <p className="text-sm font-semibold">
                        {formatCurrency(strategy.current_balance)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Win Rate</p>
                      <p className="text-sm font-semibold">
                        {strategy.win_rate.toFixed(1)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Winning Trades</p>
                      <p className="text-sm font-semibold text-green-600">
                        {strategy.winning_trades}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Losing Trades</p>
                      <p className="text-sm font-semibold text-red-600">
                        {strategy.losing_trades}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Open Positions</p>
                      <p className="text-sm font-semibold">{strategy.open_positions}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {strategies.length === 0 && (
          <Alert>
            <AlertDescription>
              No trading strategies found. Run the simulation to generate data.
            </AlertDescription>
          </Alert>
        )}
      </main>
    </div>
  );
};

export default TradingStrategiesDashboard;
