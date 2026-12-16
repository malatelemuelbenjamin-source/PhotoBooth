import { Construction } from 'lucide-react';
import EmptyState from '../components/EmptyState';

export default function ModulePlaceholder({ name }: { name: string }) {
  return (
    <div className="space-y-4">
      <EmptyState title={`${name} — Under Development`} description="This module is part of a future phase and is not yet operational. Navigation is reserved for upcoming functionality." />
      <div className="max-w-md mx-auto bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
        <Construction className="text-amber-600 mt-0.5" size={18} />
        <p className="text-sm text-amber-800">Phase 1 establishes the foundation only. This area will be implemented in a later phase.</p>
      </div>
    </div>
  );
}
