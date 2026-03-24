# Day 16 — 8 April 2026 (Tuesday)
## Week 3: TypeScript | Topic: Interfaces

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Learn (30 min)

**Read:** TS Handbook → "Object Types"

**Key concepts:**

### Interface — a shape definition for objects
```ts
interface Project {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: Date;
}

// Now TypeScript enforces this shape
const atlas: Project = {
  id: 1,
  name: "atlas",
  description: "Main portal",
  isActive: true,
  createdAt: new Date(),
};
```
If you forget a property or add the wrong type → red squiggly.

### Optional properties
```ts
interface CDN {
  id: number;
  url: string;
  type: string;
  fileSize?: number;   // ? means optional — might not exist
}

// Both are valid:
const cdn1: CDN = { id: 1, url: "...", type: "css" };                    // OK
const cdn2: CDN = { id: 2, url: "...", type: "js", fileSize: 50000 };    // also OK
```

### Using interfaces in functions
```ts
function describeCDN(cdn: CDN): string {
  return `${cdn.url} (${cdn.type})`;
}

function getActiveCDNs(cdns: CDN[]): CDN[] {
  return cdns.filter(c => c.status === "active");
}
```

### Interface vs Type
```ts
interface CDN { ... }    // use for object shapes (preferred for most cases)
type CDNType = "css" | "js";  // use for unions, primitives, aliases
```
Both work. Convention: use `interface` for objects, `type` for everything else.

---

## Build (60 min)

### Task: Define all your data shapes in `lib/types.ts`

**Step 1:** Rewrite `lib/types.ts` — it should ONLY have type definitions:

- [ ] `interface Project` — match your actual database columns: id, name, is_active, created_at
- [ ] `interface CDN` — id, project_id, url, type, status, file_size?, response_ms?, last_check?
- [ ] `interface Bundle` — id, project_id, name, hash, type, created_at
- [ ] `interface BundleCDN` — bundle_id, cdn_id
- [ ] `interface HealthResult` — url, statusCode, responseTime, isHealthy

**Step 2:** Use these interfaces everywhere:

- [ ] Update `lib/cdn-utils.ts` — import `CDN`, `Bundle` from `@/lib/types` and use them in all function signatures
- [ ] Update `lib/health-check.ts` — import `HealthResult`
- [ ] Function params: `(cdns: CDN[])` instead of untyped
- [ ] Function returns: `: CDN[]` instead of untyped

**Step 3:** Update your `page.tsx`:

- [ ] Import `Project` from `@/lib/types`
- [ ] Type the rows: `const { rows } = await query('SELECT * FROM projects') as { rows: Project[] }`

**Step 4:** Run TypeScript check:

```bash
npx tsc --noEmit
```
Fix all errors.

---

## Checklist Before You Commit

- [ ] `lib/types.ts` has interfaces for Project, CDN, Bundle, BundleCDN, HealthResult
- [ ] All functions in other files import and use these interfaces
- [ ] No `any` types anywhere in the project
- [ ] TypeScript compiler passes cleanly
- [ ] Can explain: "An interface defines the shape an object must have"

---

## Commit

```bash
git add lib/types.ts lib/cdn-utils.ts lib/health-check.ts app/page.tsx
git commit -m "Day 16: define interfaces for all data types"
```

---

## Reflection (2 min)

- Why is `fileSize?: number` different from `fileSize: number | undefined`?
- Rate your confidence 1-5: Interfaces [ ] Optional properties [ ] Using interfaces in functions [ ]
