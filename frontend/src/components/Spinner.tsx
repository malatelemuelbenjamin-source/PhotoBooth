import React from 'react';

export default function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="w-8 h-8 border-3 border-slate-200 border-t-brand-600 rounded-full animate-spin" />
      {label && <span className="ml-3 text-sm text-slate-500">{label}</span>}
    </div>
  );
}
