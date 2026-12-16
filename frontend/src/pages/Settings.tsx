import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Setting } from '../types';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';

export default function Settings() {
  const { hasPermission } = useAuth();
  const { show } = useToast();
  const [settings, setSettings] = useState<Setting[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.get<Setting[]>('/settings');
      setSettings(data);
      const v: Record<string, string> = {};
      data.forEach((s) => (v[s.key] = s.value));
      setValues(v);
    } catch (e: any) {
      show(e.message || 'Failed to load settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true);
    try {
      const payload = { settings: Object.entries(values).filter(([key]) => !key.startsWith('system.')).map(([key, value]) => ({ key, value })) };
      await api.put('/settings', payload);
      show('Settings saved', 'success');
    } catch (e: any) {
      show(e.message || 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!hasPermission('settings.read')) {
    return <EmptyState title="Access denied" description="You do not have permission to view settings." />;
  }

  if (loading) return <Spinner />;

  const categories = ['general', 'appearance', 'security', 'system'];
  const labels: Record<string, string> = { general: 'General', appearance: 'Appearance', security: 'Security', system: 'System' };

  const canEdit = hasPermission('settings.update');

  return (
    <div className="space-y-6">
      {categories.map((cat) => {
        const items = settings.filter((s) => s.category === cat);
        if (items.length === 0) return null;
        return (
          <Card key={cat} title={labels[cat]}>
            <div className="space-y-4">
              {items.map((s) => (
                <div key={s.key}>
                  {cat === 'system' ? (
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">{s.description || s.key}</span>
                      <span className="font-medium text-slate-900">{s.value}</span>
                    </div>
                  ) : (
                    <Input
                      label={s.description || s.key}
                      value={values[s.key] ?? ''}
                      onChange={(e) => setValues({ ...values, [s.key]: e.target.value })}
                      disabled={!canEdit}
                    />
                  )}
                </div>
              ))}
            </div>
          </Card>
        );
      })}
      {canEdit && (
        <div className="flex justify-end">
          <Button onClick={save} loading={saving}>Save settings</Button>
        </div>
      )}
    </div>
  );
}
