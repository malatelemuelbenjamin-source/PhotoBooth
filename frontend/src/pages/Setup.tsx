import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import Button from '../components/Button';
import Input from '../components/Input';

export default function Setup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [setupToken, setSetupToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);
  const { refresh } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    api.get<{ needsSetup: boolean }>('/auth/setup-status').then((d) => setNeedsSetup(d.needsSetup)).catch(() => setNeedsSetup(false));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/setup', { email, password, firstName, lastName, setupToken: setupToken || undefined });
      await refresh();
      show('Administrator created', 'success');
      navigate('/');
    } catch (err: any) {
      show(err.message || 'Setup failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (needsSetup === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8 text-center">
          <p className="text-slate-700">Setup already completed.</p>
          <a href="/login" className="text-brand-600 hover:underline text-sm mt-2 inline-block">Go to login</a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
        <div className="text-center mb-6">
          <div className="text-2xl font-bold text-slate-900">Initial Setup</div>
          <p className="text-sm text-slate-500 mt-1">Create the first administrator account</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
            <Input label="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
          </div>
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <Input label="Setup token (if required)" value={setupToken} onChange={(e) => setSetupToken(e.target.value)} />
          <Button type="submit" className="w-full" loading={loading}>Create administrator</Button>
        </form>
      </div>
    </div>
  );
}
