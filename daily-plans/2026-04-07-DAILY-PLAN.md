# Day 15 — 7 April 2026 (Monday)
## Week 3: TypeScript | Topic: Why TypeScript, Basic Types

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Learn (30 min)

**Read:** typescriptlang.org/docs/handbook → "The Basics" and "Everyday Types"

**Key concepts:**

### What TypeScript does
TypeScript = JavaScript + types. It checks your code BEFORE it runs.

```js
// JavaScript — this bug only shows at runtime
function getLength(text) {
  return text.length;
}
getLength(42); // Runtime crash: 42.length is undefined

// TypeScript — this bug is caught INSTANTLY in your editor
function getLength(text: string): number {
  return text.length;
}
getLength(42); // RED SQUIGGLY LINE — "number is not assignable to string"
```

### Basic type annotations
```ts
const name: string = "atlas";
const count: number = 42;
const isActive: boolean = true;
const urls: string[] = ["a.css", "b.js"];
const nothing: null = null;
```

### Function types
```ts
function add(a: number, b: number): number {
  return a + b;
}

const greet = (name: string): string => `Hello ${name}`;
```

### Type inference — TS is smart
```ts
const name = "atlas";      // TS knows this is string — no annotation needed
const count = 42;           // TS knows this is number
const items = [1, 2, 3];   // TS knows this is number[]
```
**Rule: Only add type annotations when TS can't figure it out on its own** (function parameters, complex objects).

---

## Build (60 min)

### Task: Add types to your existing utility code

**Step 1:** Open `lib/cdn-utils.ts`. Add types to EVERY function:

- [ ] All parameters get types
- [ ] All return values get types
- [ ] Replace any `any` with real types

**Step 2:** Open `lib/health-check.ts`. Add types:

- [ ] `checkCDNHealth(url: string): Promise<HealthResult>`
- [ ] Define what `HealthResult` looks like (you'll learn interfaces tomorrow — for now just describe the shape inline)

**Step 3:** Open `lib/errors.ts`. Add types:

- [ ] Error constants should be `const` assertions: `as const`

**Step 4:** Try to make TypeScript catch a bug:

- [ ] Call one of your functions with the wrong type — see the red squiggly
- [ ] Fix it
- [ ] Try returning the wrong type from a function — see the error

**Step 5:** Run the TypeScript compiler to check for errors:

```bash
npx tsc --noEmit
```
Fix any errors it reports.

---

## Checklist Before You Commit

- [ ] Every function in `cdn-utils.ts` has typed parameters and return type
- [ ] Every function in `health-check.ts` has typed parameters and return type
- [ ] Zero `any` types in your code
- [ ] `npx tsc --noEmit` passes with no errors
- [ ] Can explain: "TypeScript catches bugs at write-time instead of run-time"

---

## Commit

```bash
git add lib/cdn-utils.ts lib/health-check.ts lib/errors.ts
git commit -m "Day 15: add TypeScript types to all utility functions"
```

---

## Reflection (2 min)

- Did TypeScript catch any bugs you didn't notice before?
- Rate your confidence 1-5: Basic types [ ] Function types [ ] Type inference [ ]
