# Day 5 — 28 March 2026 (Friday)
## Week 1: JavaScript Core | Topic: Spread/Rest Operator

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Learn (30 min)

**Read these:**
- javascript.info → Chapter 6.2 "Rest parameters and spread syntax"

**Key concepts:**

### Spread — "unpack" an array or object

**With arrays:**
```js
const cssCDNs = [cdn1, cdn2];
const jsCDNs = [cdn3];

// Combine arrays
const allCDNs = [...cssCDNs, ...jsCDNs];
// [cdn1, cdn2, cdn3]

// Add item to array (without mutating original)
const updated = [...cssCDNs, cdn4];
// cssCDNs is still [cdn1, cdn2] — original unchanged
```

**With objects:**
```js
const cdn = { id: 1, url: "https://a.com", type: "css" };

// Copy with modifications
const updated = { ...cdn, status: "active" };
// { id: 1, url: "https://a.com", type: "css", status: "active" }

// Override a property
const fixed = { ...cdn, url: "https://b.com" };
// { id: 1, url: "https://b.com", type: "css" }
// Last value wins — url is overwritten
```

**This is HOW you update state in React.** You never mutate. You spread and create new.

### Rest — "gather" remaining items

```js
// In function parameters
function logFirst(first, ...rest) {
  console.log(first);   // "a.css"
  console.log(rest);    // ["b.js", "c.css"]
}
logFirst("a.css", "b.js", "c.css");

// In destructuring
const [first, ...others] = ["a.css", "b.js", "c.css"];
// first = "a.css", others = ["b.js", "c.css"]

const { id, ...cdnWithoutId } = cdn;
// id = 1, cdnWithoutId = { url: "https://a.com", type: "css" }
```

### Spread vs Rest — same `...` syntax, different meaning
- **Spread** = where you GIVE values (unpacking INTO something)
- **Rest** = where you RECEIVE values (gathering FROM something)

---

## Build (60 min)

### Task: Immutable data operations for CDN Manager

**Step 1:** In `lib/cdn-utils.ts`, add these functions:

- [ ] `addCDN(cdns, newCDN)` — returns new array with the CDN added at the end
- [ ] `removeCDN(cdns, cdnId)` — returns new array without the CDN (use `.filter()`)
- [ ] `updateCDN(cdns, cdnId, updates)` — returns new array with one CDN updated
  - Use `.map()` + spread: `cdn.id === cdnId ? { ...cdn, ...updates } : cdn`

**Step 2:** Build an immutable update for bundles:

- [ ] `addCDNToBundle(bundle, cdnId)` — returns new bundle with cdnId added to cdnIds
- [ ] `removeCDNFromBundle(bundle, cdnId)` — returns new bundle with cdnId removed from cdnIds

**Step 3:** Practice rest/spread patterns:

- [ ] Write `omit(obj, key)` — returns a new object without that key
  - Hint: `const { [key]: _, ...rest } = obj; return rest;`
- [ ] Write `pick(obj, keys)` — returns a new object with only those keys
- [ ] Use rest parameters: `function logCDNUrls(...urls)` that accepts any number of URL strings

**Step 4:** Prove immutability:

- [ ] Create a CDN array
- [ ] Call `addCDN(cdns, newOne)` and store result in `updated`
- [ ] Console.log both `cdns.length` and `updated.length` — original should be unchanged

---

## Checklist Before You Commit

- [ ] `addCDN`, `removeCDN`, `updateCDN` all return NEW arrays (never mutate input)
- [ ] Used spread operator with both arrays and objects
- [ ] Used rest parameters in at least one function
- [ ] Proved that original data is NOT modified after operations
- [ ] Can explain: "why don't we just push to the array?" (because React needs new references to detect changes)

---

## Commit

```bash
git add lib/cdn-utils.ts
git commit -m "Day 5: immutable data operations with spread/rest"
```

---

## Reflection (2 min)

- Can you write `{ ...obj, newKey: value }` without looking?
- Can you write `[...arr, newItem]` without looking?
- Rate your confidence 1-5: Spread (arrays) [ ] Spread (objects) [ ] Rest [ ] Immutable updates [ ]
