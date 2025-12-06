'use client';

import { useState, useEffect } from 'react';

export default function BatteryDashboard() {
  const [data, setData] = useState<any>(null);
  const [count, setCount] = useState(0);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    console.log('🟢 Dashboard mounted');
    let isMounted = true;

    const fetchData = async () => {
      if (!isMounted) return;

      console.log('🔵 Fetching... attempt:', count + 1);

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout

        const res = await fetch('/api/battery', {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache',
          },
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        }

        const json = await res.json();
        console.log('✅ Data:', json);

        if (isMounted) {
          setData(json);
          setCount((c) => c + 1);
          setError('');
          setRetryCount(0);
        }
      } catch (err: any) {
        console.error('❌ Error:', err.message);

        if (isMounted) {
          setError(err.message);
          setRetryCount((r) => r + 1);

          // If too many errors, show warning
          if (retryCount > 5) {
            console.warn(
              '⚠️ Too many failed attempts. Check your internet connection or browser extensions.'
            );
          }
        }
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 2000);

    return () => {
      console.log('🔴 Dashboard unmounting');
      isMounted = false;
      clearInterval(interval);
    };
  }, [count, retryCount]);

  if (error && !data) {
    return (
      <div className="p-8 bg-red-100 text-red-800">
        <h1 className="text-2xl font-bold mb-4">⚠️ Connection Error</h1>
        <p className="mb-2">
          <strong>Error:</strong> {error}
        </p>
        <p className="mb-4">
          <strong>Retry count:</strong> {retryCount}
        </p>

        <div className="bg-white p-4 rounded text-sm text-gray-700 mb-4">
          <p className="font-semibold mb-2">Kemungkinan penyebab:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Ad Blocker atau Privacy Extension aktif</li>
            <li>VPN/Proxy bermasalah</li>
            <li>Koneksi internet tidak stabil</li>
            <li>Firewall memblok request</li>
          </ul>
        </div>

        <div className="space-y-2">
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 mr-2"
          >
            🔄 Reload Page
          </button>
          <button
            onClick={() => {
              console.log('Manual retry triggered');
              setError('');
              setRetryCount(0);
            }}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            🔁 Retry Now
          </button>
        </div>

        <p className="mt-4 text-xs">
          Coba buka di Incognito Mode atau disable ad blocker
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-lg">Loading battery data...</p>
          <p className="text-sm text-gray-500 mt-2">
            (Buka Console F12 jika loading lama)
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">
            ⚡ Battery Monitor Dashboard
          </h1>
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 bg-green-500 rounded-full animate-pulse"></span>
              Connected
            </span>
            <span>Updates: {count}</span>
            {retryCount > 0 && (
              <span className="text-orange-600">Retries: {retryCount}</span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow">
            <h3 className="text-gray-600 mb-2 text-sm">Voltage</h3>
            <p className="text-3xl font-bold text-blue-600">
              {data.voltage.toFixed(2)} <span className="text-lg">V</span>
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow">
            <h3 className="text-gray-600 mb-2 text-sm">Current</h3>
            <p className="text-3xl font-bold text-purple-600">
              {data.current.toFixed(2)} <span className="text-lg">A</span>
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow">
            <h3 className="text-gray-600 mb-2 text-sm">Temperature</h3>
            <p className="text-3xl font-bold text-orange-600">
              {data.temperature.toFixed(1)} <span className="text-lg">°C</span>
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow">
            <h3 className="text-gray-600 mb-2 text-sm">Battery</h3>
            <p className="text-3xl font-bold text-green-600">
              {data.percentage.toFixed(0)}
              <span className="text-lg">%</span>
            </p>
            <p className="text-sm capitalize text-gray-600 mt-1">
              {data.status}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="font-semibold mb-2">📊 Status</h3>
          <p className="text-sm text-gray-600">
            Last Update: {new Date(data.timestamp).toLocaleString('id-ID')}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Auto-refresh every 2 seconds • Total updates: {count}
          </p>
        </div>
      </div>
    </div>
  );
}
