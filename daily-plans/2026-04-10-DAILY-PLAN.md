# Day 18 — 10 April 2026 (Thursday)
## Week 3: TypeScript | Topic: Union Types, Narrowing, Type Guards

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Learn (30 min)

**Read:** TS Handbook → "Narrowing"

**Key concepts:**

### Union types — "this OR that"
```ts
type CDNType = "css" | "js" | "font" | "image";
type CDNStatus = "active" | "inactive" | "error";

interface CDN {
  id: number;
  url: string;
  type: CDNType;      // can ONLY be one of these 4 strings
  status: CDNStatus;  // can ONLY be one of these 3 strings
}

const cdn: CDN = {
  id: 1,
  url: "...",
  type: "css",       // OK
  status: "potato",  // ERROR — not in the union
};
```

### Narrowing — TypeScript gets smarter inside checks
```ts
function processResult(result: string | number) {
  // Here TS only knows it's string | number
  if (typeof result === "string") {
    // Inside this block, TS KNOWS it's a string
    console.log(result.toUpperCase()); // OK — string methods available
  } else {
    // Here TS KNOWS it's a number
    console.log(result.toFixed(2)); // OK — number methods available
  }
}
```

### Discriminated unions — for result types
```ts
type Result =
  | { success: true; data: CDN[] }
  | { success: false; error: string };

function handleResult(result: Result) {
  if (result.success) {
    // TS knows result.data exists here
    console.log(result.data.length);
  } else {
    // TS knows result.error exists here
    console.log(result.error);
  }
}
```
This pattern is perfect for API responses in your CDN manager.

---

## Build (60 min)

### Task: Add union types and result types to your project

**Step 1:** In `lib/types.ts`, add union types:

- [ ] `type CDNType = "css" | "js" | "font" | "image";`
- [ ] `type CDNStatus = "active" | "inactive" | "error";`
- [ ] `type BundleType = "css" | "js";`
- [ ] Update `CDN` and `Bundle` interfaces to use these unions instead of `string`

**Step 2:** Create result types:

- [ ] `type ApiResult<T> = { success: true; data: T } | { success: false; error: string };`
- [ ] Update `checkCDNHealth` return type to use this
- [ ] Update `checkAllCDNs` return type

**Step 3:** Practice narrowing:

- [ ] Write a function that takes `CDNType` and returns the correct MIME type:
  - "css" → "text/css"
  - "js" → "application/javascript"
  - "font" → "font/woff2"
  - "image" → "image/png"
- [ ] Use a switch statement — TS will warn if you miss a case

**Step 4:** Run TypeScript:

```bash
npx tsc --noEmit
```
Fix errors. The union types will likely catch some invalid values in your code.

---

## Checklist Before You Commit

- [ ] Union types replace bare `string` for type/status fields
- [ ] `ApiResult<T>` generic result type exists
- [ ] At least one function uses narrowing (typeof check or discriminated union)
- [ ] TS compiler passes — unions caught any invalid values
- [ ] Can explain: "a union type means the value can be one of several specific options"

---

## Commit

```bash
git add lib/types.ts lib/cdn-utils.ts lib/health-check.ts
git commit -m "Day 18: union types and discriminated unions for type safety"
```

---

## Reflection (2 min)

- Why is `type: "css" | "js"` better than `type: string`?
  (Prevents typos, gives autocomplete, self-documents valid values)
- Rate your confidence 1-5: Union types [ ] Narrowing [ ] Discriminated unions [ ]
