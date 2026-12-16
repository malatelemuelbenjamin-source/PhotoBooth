import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { DashboardMetrics, AuditLog } from '../types';
import { useAuth } from '../hooks/useAuth';
import Card from '../components/Card';
import Button from '../components/Button';
import Spinner from '../components/Spinner';
import { Calendar, Users, Image, Receipt, DollarSign, Activity, Server, CheckCircle2 } from 'lucide-react';

export default function Dashboard() {
  const { user, hasPermission } = useAuth();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [activity, setActivity] = useState<AuditLog[]>([]);
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [m, a, h] = await Promise.all([
          api.get<DashboardMetrics>('/dashboard/metrics'),
          api.get<AuditLog[]>('/dashboard/activity'),
          api.get<any>('/system/health'),
        ]);
        setMetrics(m);
        setActivity(a);
        setHealth(h);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <Spinner label="Loading dashboard..." />;

  const cards = [
    { label: 'Total Events', value: metrics?.totalEvents ?? 0, icon: Calendar, color: 'text-blue-600' },
    { label: 'Active Events', value: metrics?.activeEvents ?? 0, icon: Calendar, color: 'text-emerald-600' },
    { label: 'Total Registered Users', value: metrics?.totalUsers ?? 0, icon: Users, color: 'text-indigo-600' },
    { label: 'Total Saved Photos', value: metrics?.totalPhotos ?? 0, icon: Image, color: 'text-pink-600' },
    { label: 'Total Transactions', value: metrics?.totalTransactions ?? 0, icon: Receipt, color: 'text-amber-600' },
    { label: 'Total Recorded Sales', value: `$${(metrics?.totalSales ?? 0).toFixed(2)}`, icon: DollarSign, color: 'text-green-600' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Welcome back, {user?.firstName}</h2>
        <p className="text-sm text-slate-500 mt-1">{new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} · Photobooth Platform overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => (
          <Card key={c.label}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{c.label}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{c.value}</p>
              </div>
              <c.icon className={c.color} size={28} />
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card title="Quick Actions" className="lg:col-span-1">
          <div className="space-y-2">
            <Link to="/events" className="block"><Button variant="secondary" className="w-full justify-start">View Events</Button></Link>
            {hasPermission('users.read') && (
              <Link to="/users" className="block"><Button variant="secondary" className="w-full justify-start">Manage Users</Button></Link>
            )}
            {hasPermission('settings.read') && (
              <Link to="/settings" className="block"><Button variant="secondary" className="w-full justify-start">Open Settings</Button></Link>
            )}
          </div>
        </Card>

        <Card title="Recent Activity" className="lg:col-span-2">
          {activity.length === 0 ? (
            <p className="text-sm text-slate-500">No activity recorded yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {activity.map((a) => (
                <li key={a.id} className="py-2 flex items-start gap-3">
                  <Activity size={14} className="text-slate-400 mt-1" />
                  <div className="flex-1">
                    <p className="text-sm text-slate-800"><span className="font-medium">{a.action}</span> · {a.resource}{a.resourceId ? ` (${a.resourceId.slice(0, 8)})` : ''}</p>
                    <p className="text-xs text-slate-500">{a.user ? `${a.user.firstName} ${a.user.lastName}` : 'System'} · {new Date(a.createdAt).toLocaleString()}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card title="System Status">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatusItem label="Backend" ok={health?.backend === 'ok'} />
          <StatusItem label="Database" ok={health?.database === 'connected'} />
          <StatusItem label="Authentication" ok={!!user} />
          <StatusItem label="Version" ok={true} value={health?.version} />
        </div>
      </Card>
    </div>
  );
}

function StatusItem({ label, ok, value }: { label: string; ok: boolean; value?: string }) {
  return (
    <div className="flex items-center gap-2">
      {ok ? <CheckCircle2 className="text-emerald-500" size={18} /> : <Server className="text-red-500" size={18} />}
      <div>
        <p className="text-sm font-medium text-slate-800">{label}</p>
        <p className="text-xs text-slate-500">{value ?? (ok ? 'Operational' : 'Unavailable')}</p>
      </div>
    </div>
  );
}
