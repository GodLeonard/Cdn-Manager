'use client';

import { useActionState } from 'react';
import { createApiKeyAction } from '../actions';

export function KeyForm() {
  const [state, formAction, pending] = useActionState(createApiKeyAction, null);

  return (
    <div className="flex flex-col gap-3">
      <form
        action={formAction}
        className="flex flex-wrap items-end gap-3 rounded-lg border border-neutral-200 p-4 dark:border-neutral-800"
      >
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-neutral-500">Key name</span>
          <input
            name="name"
            required
            placeholder="production-uploader"
            className="rounded-md border border-neutral-300 bg-transparent px-2 py-1.5 dark:border-neutral-700"
          />
        </label>
        <fieldset className="flex items-center gap-3 text-sm">
          {(['read', 'write', 'admin'] as const).map((scope) => (
            <label key={scope} className="flex items-center gap-1.5">
              <input type="checkbox" name={`scope_${scope}`} defaultChecked={scope === 'read'} />
              {scope}
            </label>
          ))}
        </fieldset>
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
        >
          {pending ? 'Creating…' : 'Create key'}
        </button>
        {state && !state.ok && <p className="text-sm text-red-500">{state.error}</p>}
      </form>

      {state?.ok && state.data && (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm dark:border-emerald-900 dark:bg-emerald-950/40">
          <p className="font-medium">
            Key “{state.data.name}” created. Copy the secret now — it will not be shown again:
          </p>
          <code className="mt-2 block break-all rounded bg-white p-2 font-mono text-xs dark:bg-neutral-900">
            {state.data.secret}
          </code>
        </div>
      )}
    </div>
  );
}
