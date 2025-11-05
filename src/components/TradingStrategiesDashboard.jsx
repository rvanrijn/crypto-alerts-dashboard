import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { AddStrategyDialog } from '@/components/AddStrategyDialog';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  DollarSign,
  Target,
  PlayCircle,
  PauseCircle,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  Trash2,
  Play,
  Pause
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

  const getStatusVariant = (status) => {
    switch (status) {
      case 'active':
        return 'default';
      case 'paused':
        return 'secondary';
      case 'stopped':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <PlayCircle className="h-3 w-3" />;
      case 'paused':
        return <PauseCircle className="h-3 w-3" />;
      default:
        return <Activity className="h-3 w-3" />;
    }
  };

  const handleDeleteStrategy = async (strategyId) => {
    if (!confirm('Are you sure you want to remove this strategy?')) {
      return;
    }

    try {
      const response = await fetch(`/api/strategies/${strategyId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete strategy');
      }

      await fetchData(); // Refresh the data
    } catch (err) {
      alert('Failed to delete strategy. Please try again.');
      console.error(err);
    }
  };

  const handleToggleStrategy = async (strategyId, currentStatus) => {
    const action = currentStatus === 'active' ? 'pause' : 'resume';

    try {
      const response = await fetch(`/api/strategies/${strategyId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });

      if (!response.ok) {
        throw new Error('Failed to update strategy');
      }

      await fetchData(); // Refresh the data
    } catch (err) {
      alert('Failed to update strategy. Please try again.');
      console.error(err);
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
              <Button
                variant="outline"
                size="sm"
                onClick={fetchData}
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              {lastUpdated && (
                <div className="flex items-center text-xs text-muted-foreground">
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
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.total_strategies}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {summary.active_strategies} active
                {summary.paused_strategies > 0 && `, ${summary.paused_strategies} paused`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total P&L</CardTitle>
              {summary.total_pnl >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-600" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-600" />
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
              <p className="text-xs text-muted-foreground mt-1">Across all strategies</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Trades</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.total_trades}</div>
              <p className="text-xs text-muted-foreground mt-1">Paper trading</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Profitable Strategies</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {summary.profitable_strategies}/{summary.total_strategies}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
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
            <h2 className="text-lg font-semibold">Strategies</h2>
            <div className="flex items-center gap-3">
              <Badge variant="outline">{strategies.length} strategies</Badge>
              <AddStrategyDialog onStrategyAdded={fetchData} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {strategies.map((strategy, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <CardTitle className="text-xl">{strategy.name}</CardTitle>
                        <Badge variant={getStatusVariant(strategy.status)} className="flex items-center gap-1">
                          {getStatusIcon(strategy.status)}
                          <span className="capitalize">{strategy.status}</span>
                        </Badge>
                      </div>
                      <CardDescription>{strategy.description}</CardDescription>
                      <div className="flex items-center space-x-3 mt-3 text-sm">
                        <Badge variant="secondary">{strategy.symbol}</Badge>
                        <Separator orientation="vertical" className="h-4" />
                        <span className="text-muted-foreground">{strategy.timeframe}</span>
                        <Separator orientation="vertical" className="h-4" />
                        <span className="text-muted-foreground">{strategy.trades_count} trades</span>
                      </div>
                    </div>

                    <div className="text-right ml-4">
                      <div
                        className={`text-3xl font-bold ${
                          strategy.pnl_percentage >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {formatPercentage(strategy.pnl_percentage)}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {formatCurrency(strategy.total_pnl)}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-end gap-2 mb-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleStrategy(strategy.id, strategy.status)}
                    >
                      {strategy.status === 'active' ? (
                        <>
                          <Pause className="h-3 w-3 mr-1" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="h-3 w-3 mr-1" />
                          Resume
                        </>
                      )}
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteStrategy(strategy.id)}
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Remove
                    </Button>
                  </div>
                  <Separator className="mb-4" />
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Balance</p>
                      <p className="text-sm font-semibold">
                        {formatCurrency(strategy.current_balance)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Win Rate</p>
                      <p className="text-sm font-semibold">
                        {strategy.win_rate.toFixed(1)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 text-green-600" />
                        Wins
                      </p>
                      <p className="text-sm font-semibold text-green-600">
                        {strategy.winning_trades}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                        <XCircle className="h-3 w-3 text-red-600" />
                        Losses
                      </p>
                      <p className="text-sm font-semibold text-red-600">
                        {strategy.losing_trades}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Open Positions</p>
                      <p className="text-sm font-semibold">
                        {strategy.open_positions > 0 ? (
                          <Badge variant="outline">{strategy.open_positions}</Badge>
                        ) : (
                          <span className="text-muted-foreground">0</span>
                        )}
                      </p>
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
