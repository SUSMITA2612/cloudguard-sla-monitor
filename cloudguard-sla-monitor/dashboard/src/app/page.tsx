'use client';

import React, { useEffect, useState } from 'react';

const API_URL = 'http://localhost:4001/api/v1/telemetry';

export default function CloudGuardConsole() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  async function fetchSummary() {
    try {
      const res = await fetch(`${API_URL}/summary`);
      if (!res.ok) throw new Error('Failed to fetch telemetry summary');
      setData(await res.json());
      setError(null);
    } catch (e: any) {
      setError(e.message);
    }
  }

  useEffect(() => {
    fetchSummary();
    const timer = setInterval(fetchSummary, 4000);
    return () => clearInterval(timer);
  }, []);

  async function handleAck(id: string) {
    await fetch(`${API_URL}/alerts/${id}/ack`, { method: 'PATCH' });
    fetchSummary();
  }

  return (
    <main className="max-w-6xl mx-auto p-6 space-y-6">
      <header className="border-b border-zinc-800 pb-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-emerald-400">CloudGuard SLA & Security Operations</h1>
          <p className="text-sm text-zinc-400">Real-Time Managed Hosting Telemetry & Incident Response</p>
        </div>
        {data && (
          <div className="bg-zinc-900 border border-zinc-800 px-4 py-2 rounded-lg text-right">
            <span className="text-xs text-zinc-400 block">Fleet SLA Compliance</span>
            <span className="text-xl font-bold text-emerald-400">{data.uptimeSlaPercent}%</span>
          </div>
        )}
      </header>

      {error && (
        <div role="alert" className="bg-red-950 border border-red-700 text-red-200 p-4 rounded-lg">
          {error} — Ensure NestJS API Gateway is running on port 4001.
        </div>
      )}

      {!data && !error ? (
        <p className="text-zinc-400">Connecting to telemetry stream...</p>
      ) : data && data.hosts.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-xl text-center text-zinc-400">
          No active host heartbeats received yet. Start the Python telemetry agent (`python agent.py`) to stream metrics.
        </div>
      ) : data && (
        <>
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.hosts.map((host: any) => (
              <div key={host.hostId} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-sm font-semibold">{host.hostId}</span>
                  <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                    host.slaStatus === 'HEALTHY' ? 'bg-emerald-950 text-emerald-300' :
                    host.slaStatus === 'WARNING' ? 'bg-amber-950 text-amber-300' : 'bg-red-950 text-red-300'
                  }`}>
                    {host.slaStatus}
                  </span>
                </div>
                <p className="text-xs text-zinc-400">{host.tenantName} • {host.serviceType}</p>
                <div className="grid grid-cols-3 gap-2 pt-2 text-xs">
                  <div className="bg-zinc-950 p-2 rounded">CPU: <strong>{host.cpuUsagePercent}%</strong></div>
                  <div className="bg-zinc-950 p-2 rounded">MEM: <strong>{host.memoryUsagePercent}%</strong></div>
                  <div className="bg-zinc-950 p-2 rounded">LAT: <strong>{host.apiLatencyMs}ms</strong></div>
                </div>
              </div>
            ))}
          </section>

          <section className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
            <h2 className="font-semibold">SLA Breach & Incident Queue</h2>
            {data.recentAlerts.length === 0 ? (
              <p className="text-sm text-zinc-400">Zero active SLA breaches.</p>
            ) : (
              <ul className="divide-y divide-zinc-800">
                {data.recentAlerts.map((alert: any) => (
                  <li key={alert.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-red-300">{alert.hostId} ({alert.tenantName})</p>
                      <p className="text-xs text-zinc-400">{alert.reason}</p>
                    </div>
                    <button
                      disabled={alert.acknowledged}
                      onClick={() => handleAck(alert.id)}
                      className="px-3 py-1.5 rounded text-xs font-medium bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40"
                    >
                      {alert.acknowledged ? 'Acknowledged' : 'Acknowledge'}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </main>
  );
}
