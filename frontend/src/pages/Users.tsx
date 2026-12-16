import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { AppUser, Role } from '../types';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';
import { Search, Plus, Pencil, KeyRound, Power } from 'lucide-react';

export default function Users() {
  const { hasPermission } = useAuth();
  const { show } = useToast();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AppUser | null>(null);
  const [form, setForm] = useState({ email: '', password: '', firstName: '', lastName: '', roleIds: [] as string[], isActive: true });
  const [resetOpen, setResetOpen] = useState(false);
  const [resetUser, setResetUser] = useState<AppUser | null>(null);
  const [newPassword, setNewPassword] = useState('');

  const load = async () => {
    if (!hasPermission('users.read')) { setLoading(false); return; }
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (roleFilter) params.set('role', roleFilter);
      const data = await api.get<{ items: AppUser[]; total: number }>(`/users?${params.toString()}`);
      setUsers(data.items);
      const r = await api.get<Role[]>('/roles');
      setRoles(r);
    } catch (e: any) {
      show(e.message || 'Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [search, roleFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({ email: '', password: '', firstName: '', lastName: '', roleIds: [], isActive: true });
    setModalOpen(true);
  };

  const openEdit = async (u: AppUser) => {
    setEditing(u);
    setForm({ email: u.email, password: '', firstName: u.firstName, lastName: u.lastName, roleIds: [], isActive: u.isActive });
    try {
      const d = await api.get<any>(`/users/${u.id}`);
      setForm((f) => ({ ...f, roleIds: d.roleIds || [] }));
    } catch {
      // ignore
    }
    setModalOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/users/${editing.id}`, {
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          isActive: form.isActive,
          roleIds: form.roleIds,
        });
        show('User updated', 'success');
      } else {
        await api.post('/users', {
          email: form.email,
          password: form.password,
          firstName: form.firstName,
          lastName: form.lastName,
          roleIds: form.roleIds,
          isActive: form.isActive,
        });
        show('User created', 'success');
      }
      setModalOpen(false);
      load();
    } catch (err: any) {
      show(err.message || 'Save failed', 'error');
    }
  };

  const toggleActive = async (u: AppUser) => {
    try {
      await api.post(`/users/${u.id}/toggle-active`);
      show('Status updated', 'success');
      load();
    } catch (err: any) {
      show(err.message || 'Failed', 'error');
    }
  };

  const doReset = async () => {
    if (!resetUser) return;
    try {
      await api.post(`/users/${resetUser.id}/reset-password`, { newPassword });
      show('Password reset', 'success');
      setResetOpen(false);
      setNewPassword('');
    } catch (err: any) {
      show(err.message || 'Failed', 'error');
    }
  };

  const toggleRole = (id: string) => {
    setForm((f) => ({
      ...f,
      roleIds: f.roleIds.includes(id) ? f.roleIds.filter((x) => x !== id) : [...f.roleIds, id],
    }));
  };

  if (!hasPermission('users.read')) {
    return (
      <div className="space-y-4">
        <EmptyState title="Access denied" description="You do not have permission to manage users." />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-1 w-full sm:w-auto">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="">All roles</option>
            {roles.map((r) => <option key={r.id} value={r.name}>{r.name}</option>)}
          </select>
        </div>
        {hasPermission('users.create') && (
          <Button onClick={openCreate}><Plus size={16} /> New User</Button>
        )}
      </div>

      <Card>
        {loading ? <Spinner /> : users.length === 0 ? (
          <EmptyState title="No users found" description="Create your first user to get started." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-100">
                  <th className="py-2 pr-4 font-medium">Name</th>
                  <th className="py-2 pr-4 font-medium">Email</th>
                  <th className="py-2 pr-4 font-medium">Roles</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 pr-4 font-medium">Created</th>
                  <th className="py-2 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-slate-50 last:border-0">
                    <td className="py-3 pr-4 font-medium text-slate-900">{u.firstName} {u.lastName}</td>
                    <td className="py-3 pr-4 text-slate-600">{u.email}</td>
                    <td className="py-3 pr-4">
                      <div className="flex gap-1 flex-wrap">
                        {u.roles.map((r) => <Badge key={r} color="blue">{r}</Badge>)}
                        {u.roles.length === 0 && <span className="text-slate-400 text-xs">none</span>}
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <Badge color={u.isActive ? 'green' : 'red'}>{u.isActive ? 'Active' : 'Inactive'}</Badge>
                    </td>
                    <td className="py-3 pr-4 text-slate-500 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 text-right">
                      <div className="flex justify-end gap-1">
                        {hasPermission('users.update') && (
                          <button onClick={() => openEdit(u)} className="p-1.5 text-slate-500 hover:text-brand-600 hover:bg-slate-100 rounded"><Pencil size={15} /></button>
                        )}
                        {hasPermission('users.reset_password') && (
                          <button onClick={() => { setResetUser(u); setResetOpen(true); }} className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-slate-100 rounded"><KeyRound size={15} /></button>
                        )}
                        {hasPermission('users.update') && (
                          <button onClick={() => toggleActive(u)} className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-slate-100 rounded"><Power size={15} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit User' : 'Create User'} size="lg">
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="First name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
            <Input label="Last name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
          </div>
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          {!editing && <Input label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Roles</label>
            <div className="flex flex-wrap gap-2">
              {roles.map((r) => (
                <button
                  type="button"
                  key={r.id}
                  onClick={() => toggleRole(r.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm border ${form.roleIds.includes(r.id) ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-slate-700 border-slate-300'}`}
                >
                  {r.name}
                </button>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            Active account
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? 'Save changes' : 'Create user'}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={resetOpen} onClose={() => setResetOpen(false)} title="Reset Password" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">Reset password for {resetUser?.email}</p>
          <Input label="New password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setResetOpen(false)}>Cancel</Button>
            <Button onClick={doReset}>Reset</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
