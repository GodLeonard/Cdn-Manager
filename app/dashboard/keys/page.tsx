import { listApiKeys } from '@/lib/apiKeys';
import { KeyForm } from './key-form';
import { RevokeButton } from './revoke-button';

export const dynamic = 'force-dynamic';

export default async function KeysPage() {
  const keys = listApiKeys();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold">API Keys</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Keys authenticate the <code className="font-mono">/api/v1</code> endpoints via{' '}
          <code className="font-mono">Authorization: Bearer &lt;key&gt;</code>. Secrets are stored
          hashed and shown exactly once.
        </p>
      </div>

      <KeyForm />

      {keys.length === 0 ? (
        <p className="py-8 text-center text-neutral-500">No API keys yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-neutral-200 dark:border-neutral-800">
          <table className="w-full text-sm">
            <thead className="border-b border-neutral-200 text-left text-xs uppercase tracking-wide text-neutral-500 dark:border-neutral-800">
              <tr>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Prefix</th>
                <th className="px-4 py-2">Scopes</th>
                <th className="px-4 py-2">Created</th>
                <th className="px-4 py-2">Last used</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody>
              {keys.map((key) => (
                <tr key={key.id} className="border-b border-neutral-100 last:border-0 dark:border-neutral-900">
                  <td className="px-4 py-2 font-medium">{key.name}</td>
                  <td className="px-4 py-2 font-mono text-xs">{key.prefix}…</td>
                  <td className="px-4 py-2">{key.scopes.join(', ')}</td>
                  <td className="px-4 py-2 text-neutral-500">{key.createdAt.slice(0, 10)}</td>
                  <td className="px-4 py-2 text-neutral-500">
                    {key.lastUsedAt ? key.lastUsedAt.replace('T', ' ').slice(0, 16) : 'never'}
                  </td>
                  <td className="px-4 py-2">
                    {key.revokedAt ? (
                      <span className="text-red-500">revoked</span>
                    ) : (
                      <span className="text-emerald-600 dark:text-emerald-400">active</span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-right">
                    {!key.revokedAt && <RevokeButton id={key.id} name={key.name} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
