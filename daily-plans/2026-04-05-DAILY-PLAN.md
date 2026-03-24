# Days 13-14 — 5-6 April 2026 (Weekend)
## Week 2 Review & Practice

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Saturday: Self-Test

**Without looking at notes, answer these:**

1. What is a Promise? Explain it in one sentence.
2. What's the difference between `.then()` and `await`?
3. What does `async` do to a function?
4. When does `catch` run in a try/catch?
5. What's the difference between `Promise.all` and `Promise.allSettled`?
6. What's the difference between `export default` and `export`?
7. Why do named imports use `{}` but default imports don't?

**If you can't answer any of these → reread that day's material.**

**Coding test — write from scratch:**

- [ ] An async function that fetches a URL and returns `{ ok, status, time }`
- [ ] A function that takes 5 URLs, checks all in parallel, and returns results
- [ ] Proper error handling on both

---

## Sunday: Integration

**Connect what you've learned to your actual project:**

- [ ] Open `app/page.tsx` — read every line. Can you now explain EVERY part?
  - `export const revalidate = 0` — what is this?
  - `import { query } from '@/lib/db'` — named import from a module
  - `async function Page()` — async server component
  - `await query(...)` — awaiting a database promise
  - `rows.map(...)` — transforming data for display
- [ ] Open `lib/db.ts` — can you explain the pool pattern?

**If you can explain every line of your existing code → you're ready for Week 3 (TypeScript).**

---

## Week 2 Confidence Check

- [ ] Promises (concept): ___
- [ ] .then() chains: ___
- [ ] async/await: ___
- [ ] try/catch: ___
- [ ] Promise.all / allSettled: ___
- [ ] import/export: ___
- [ ] Error handling patterns: ___

**All 3+? → Start Week 3 Monday.**
