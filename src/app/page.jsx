'use client';

import Link from 'next/link';
import { Activity, TrendingUp } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-8">Crypto Trading Dashboard</h1>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/strategies"
            className="flex items-center justify-center bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Activity className="h-5 w-5 mr-2" />
            Trading Strategies
          </Link>
          <Link
            href="/dashboard"
            className="flex items-center justify-center bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
          >
            <TrendingUp className="h-5 w-5 mr-2" />
            Alerts Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
