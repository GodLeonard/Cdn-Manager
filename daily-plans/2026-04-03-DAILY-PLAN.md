# Day 11 — 3 April 2026 (Thursday)
## Week 2: Async JavaScript | Topic: Modules (import/export)

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Learn (30 min)

**Read these:**
- javascript.info → Chapter 13.1 "Modules, introduction"
- javascript.info → Chapter 13.2 "Export and Import"

**Key concepts:**

### Why modules?
Without modules, all code is in one giant file. Modules let you split code into files and share only what's needed.

### Named exports — multiple things from one file
```js
// lib/cdn-utils.ts
export function getCDNsByType(cdns, type) { ... }
export function countByType(cdns) { ... }
export const MAX_BUNDLE_SIZE = 500000;

// Importing in another file
import { getCDNsByType, countByType, MAX_BUNDLE_SIZE } from './cdn-utils';
```
Names must match exactly.

### Default export — one main thing per file
```js
// components/Card.tsx
export default function Card({ title }) { ... }

// Importing — you can name it anything
import Card from './components/Card';
import MyCard from './components/Card';  // same thing, different name
```

### Named vs Default — when to use which
- **Default** → when a file has ONE main thing (a component, a class)
- **Named** → when a file has MULTIPLE exports (utility functions, constants)
- Your `lib/db.ts` uses named: `export const query = ...`
- Your `components/Card.tsx` uses default: `export default function Card`

### The `@/` alias
In your project, `@/` means the project root:
```js
import { query } from '@/lib/db';
// same as: import { query } from '../../lib/db';
// but cleaner — no counting ../../../
```
This is configured in `tsconfig.json`.

### Re-exporting (barrel files)
```js
// lib/index.ts — re-export everything from one place
export { getCDNsByType, countByType } from './cdn-utils';
export { query } from './db';

// Now other files can do:
import { getCDNsByType, query } from '@/lib';
```

---

## Build (60 min)

### Task: Organize your code into proper modules

**Step 1:** Clean up `lib/cdn-utils.ts`:

- [ ] Make sure every function uses `export` (named exports)
- [ ] Remove any test code / console.logs from the file — it should only have functions
- [ ] Add proper parameter names that make sense

**Step 2:** Move async functions to their own file:

- [ ] Create `lib/health-check.ts`
- [ ] Move `checkCDNHealth` and `checkAllCDNs` from `practice-async.ts` to this file
- [ ] Export them as named exports
- [ ] Import `checkCDNHealth` inside `checkAllCDNs` (it's in the same file, so just use it directly)

**Step 3:** Create a test runner file:

- [ ] Create `lib/test-runner.ts` (temporary, for testing)
- [ ] Import functions from `@/lib/cdn-utils` and `@/lib/health-check`
- [ ] Call them with test data and log results
- [ ] Run with `npx tsx lib/test-runner.ts`

**Step 4:** Understand your existing imports:

- [ ] Open `app/page.tsx` — trace the import: `import { query } from '@/lib/db'`
- [ ] Open `lib/db.ts` — find the matching `export`
- [ ] Open `app/page.tsx` — trace: `import Card from './components/Card'`
- [ ] Open `components/Card.tsx` — find the matching `export default`
- [ ] Can you explain WHY one uses `{}` in the import and the other doesn't?

---

## Checklist Before You Commit

- [ ] `lib/cdn-utils.ts` — clean, only exports utility functions
- [ ] `lib/health-check.ts` — async health check functions, properly exported
- [ ] `lib/test-runner.ts` — imports from both files, runs correctly
- [ ] Can explain: named export needs `{}` in import, default export doesn't
- [ ] Understand the `@/` alias

---

## Commit

```bash
git add lib/cdn-utils.ts lib/health-check.ts lib/test-runner.ts
git commit -m "Day 11: organize code into proper modules with import/export"
```

---

## Reflection (2 min)

- If you export a function as `export default` and then try `import { functionName }`, what happens? (Error — wrong import style)
- Rate your confidence 1-5: Named exports [ ] Default exports [ ] Import syntax [ ] @/ alias [ ]
