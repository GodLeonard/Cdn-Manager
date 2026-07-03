'use client';

import { useTransition } from 'react';
import { revokeApiKeyAction } from '../actions';

export function RevokeButton({ id, name }: { id: string; name: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => {
        if (!confirm(`Revoke key "${name}"? Clients using it will stop working immediately.`)) return;
        startTransition(async () => {
          await revokeApiKeyAction(id);
        });
      }}
      className="rounded-md border border-red-300 px-2.5 py-1 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
    >
      {pending ? 'Revoking…' : 'Revoke'}
    </button>
  );
}
