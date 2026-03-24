# Day 17 — 9 April 2026 (Wednesday)
## Week 3: TypeScript | Topic: Generics Basics

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Learn (30 min)

**Read:** TS Handbook → "Generics" (just the introduction section)

**Key concepts:**

### The problem
```ts
// This works but loses type information
function getFirst(arr: any[]): any {
  return arr[0];
}
const first = getFirst([1, 2, 3]); // first is 'any' — TS doesn't know it's a number
```

### Generics = type variables
```ts
function getFirst<T>(arr: T[]): T {
  return arr[0];
}
const first = getFirst([1, 2, 3]);        // first is number — TS figured it out!
const firstCDN = getFirst(cdns);           // firstCDN is CDN
const firstStr = getFirst(["a", "b"]);     // firstStr is string
```
`<T>` is a placeholder. When you call the function, TS replaces T with the actual type.

### You already use generics every day
```ts
const names: Array<string> = ["a", "b"];       // Array<string> = string[]
const promise: Promise<CDN> = fetchCDN(1);     // "a promise that resolves to a CDN"
const [count, setCount] = useState<number>(0);  // "state that holds a number"
```

### For your DB query helper
```ts
// Current (weak typing)
export const query = (text: string, params?: any[]) => pool.query(text, params);

// Better (generic — caller specifies what rows look like)
export async function query<T>(text: string, params?: any[]): Promise<{ rows: T[] }> {
  const result = await pool.query(text, params);
  return { rows: result.rows as T[] };
}

// Usage — now rows are typed!
const { rows } = await query<Project>('SELECT * FROM projects');
// rows is Project[] — full autocomplete and type checking!
```

---

## Build (60 min)

### Task: Add generics to your DB layer and utility functions

**Step 1:** Update `lib/db.ts`:

- [ ] Make the `query` function generic: `query<T>(text, params): Promise<{ rows: T[] }>`
- [ ] This is the MOST important change — it types ALL your database results

**Step 2:** Update `app/page.tsx` to use the generic query:

- [ ] `const { rows } = await query<Project>('SELECT * FROM Projects')`
- [ ] `const { rows: cdnRows } = await query<CDN>('SELECT * FROM cdns')`
- [ ] Now `rows` has full type info — try `rows[0].` and see autocomplete

**Step 3:** Write a generic utility function:

- [ ] `function groupBy<T>(items: T[], key: keyof T): Record<string, T[]>`
- [ ] Groups items by a property: `groupBy(cdns, 'type')` → `{ css: [...], js: [...] }`
- [ ] The `keyof T` means the key must be a real property of T — can't pass a typo

**Step 4:** Verify with TypeScript:

```bash
npx tsc --noEmit
```

---

## Checklist Before You Commit

- [ ] `lib/db.ts` has a generic `query<T>` function
- [ ] `page.tsx` uses `query<Project>` and `query<CDN>` — rows are typed
- [ ] Wrote at least one generic utility function
- [ ] Can explain: "generics let you write functions that work with any type while keeping type safety"
- [ ] TS compiler passes

---

## Commit

```bash
git add lib/db.ts lib/cdn-utils.ts app/page.tsx
git commit -m "Day 17: add generics to db query and utility functions"
```

---

## Reflection (2 min)

- What does `Promise<CDN>` mean in English? ("A promise that will eventually give you a CDN object")
- Rate your confidence 1-5: What generics are [ ] Using Array<T>/Promise<T> [ ] Writing generic functions [ ]
