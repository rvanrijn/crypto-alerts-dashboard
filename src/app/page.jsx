'use client';

import Link from 'next/link';
import { Activity, TrendingUp, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
            Crypto Trading Dashboard
          </h1>
          <p className="text-xl text-muted-foreground">
            Track your trading strategies and monitor crypto alerts in real-time
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <Card className="hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="flex items-center space-x-2 mb-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Activity className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle className="text-2xl">Trading Strategies</CardTitle>
              </div>
              <CardDescription className="text-base">
                Monitor your Python-based paper trading strategies with real-time performance metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 mb-6 text-sm text-muted-foreground">
                <li className="flex items-center">
                  <ArrowRight className="h-4 w-4 mr-2 text-blue-600" />
                  Multiple strategy implementations
                </li>
                <li className="flex items-center">
                  <ArrowRight className="h-4 w-4 mr-2 text-blue-600" />
                  Real-time P&L tracking
                </li>
                <li className="flex items-center">
                  <ArrowRight className="h-4 w-4 mr-2 text-blue-600" />
                  Win rate and performance metrics
                </li>
              </ul>
              <Link href="/strategies">
                <Button className="w-full" size="lg">
                  <Activity className="h-5 w-5 mr-2" />
                  View Trading Strategies
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="flex items-center space-x-2 mb-2">
                <div className="p-2 bg-green-100 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle className="text-2xl">Alerts Dashboard</CardTitle>
              </div>
              <CardDescription className="text-base">
                Stay updated with divergence alerts and market signals for crypto trading
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 mb-6 text-sm text-muted-foreground">
                <li className="flex items-center">
                  <ArrowRight className="h-4 w-4 mr-2 text-green-600" />
                  Real-time divergence alerts
                </li>
                <li className="flex items-center">
                  <ArrowRight className="h-4 w-4 mr-2 text-green-600" />
                  Community insights
                </li>
                <li className="flex items-center">
                  <ArrowRight className="h-4 w-4 mr-2 text-green-600" />
                  Signal accuracy tracking
                </li>
              </ul>
              <Link href="/dashboard">
                <Button className="w-full" size="lg" variant="secondary">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  View Alerts Dashboard
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
