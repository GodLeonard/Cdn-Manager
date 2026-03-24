# Day 10 — 2 April 2026 (Wednesday)
## Week 2: Async JavaScript | Topic: Promise.all — Parallel Operations

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Learn (30 min)

**Read this:**
- javascript.info → Chapter 11.4 "Promise API" (focus on Promise.all and Promise.allSettled)

**Key concepts:**

### The problem: checking 10 CDNs one by one is SLOW
```js
// Sequential — each waits for the previous one (SLOW)
const result1 = await checkCDNHealth(url1);  // 200ms
const result2 = await checkCDNHealth(url2);  // 150ms
const result3 = await checkCDNHealth(url3);  // 300ms
// Total: 650ms
```

### Promise.all — run them all at once
```js
// Parallel — all start at the same time (FAST)
const results = await Promise.all([
  checkCDNHealth(url1),
  checkCDNHealth(url2),
  checkCDNHealth(url3),
]);
// Total: ~300ms (only as slow as the slowest one)
// results = [result1, result2, result3]
```

### Promise.all FAILS if ANY promise fails
If one URL throws an error, the entire `Promise.all` rejects. You lose all results.

### Promise.allSettled — safer for health checks
```js
const results = await Promise.allSettled([
  checkCDNHealth(url1),
  checkCDNHealth(url2),
  checkCDNHealth(badUrl),  // this one fails
]);
// results = [
//   { status: "fulfilled", value: { url: url1, ... } },
//   { status: "fulfilled", value: { url: url2, ... } },
//   { status: "rejected", reason: Error(...) },
// ]
```
Every promise reports its result. None are lost.

### When to use which:
- `Promise.all` → when ALL must succeed (e.g., fetching data your page needs)
- `Promise.allSettled` → when partial success is OK (e.g., health checks — some may fail)

---

## Build (60 min)

### Task: Build parallel CDN health checker

**Step 1:** In `lib/practice-async.ts`, create a list of 5 URLs to check:

- [ ] 3 real CDN URLs (pick from: jsdelivr, cdnjs, unpkg — e.g., bootstrap CSS, react JS)
- [ ] 1 deliberately invalid URL
- [ ] 1 URL that will likely be slow

**Step 2:** Check them sequentially first:

- [ ] Use a `for...of` loop with `await` inside
- [ ] Log the time: `console.time("sequential")` before, `console.timeEnd("sequential")` after
- [ ] Note the total time

**Step 3:** Check them in parallel with `Promise.all`:

- [ ] Wrap all `checkCDNHealth()` calls in `Promise.all()`
- [ ] Time it the same way
- [ ] Compare: how much faster is parallel?

**Step 4:** Handle failures with `Promise.allSettled`:

- [ ] Use `Promise.allSettled()` instead
- [ ] Process results: separate fulfilled from rejected
- [ ] Log: "3 healthy, 1 failed, 1 error"

**Step 5:** Build the complete function:

- [ ] `checkAllCDNs(urls)` — takes an array of URLs
- [ ] Uses `Promise.allSettled`
- [ ] Returns `{ healthy: [...], unhealthy: [...], errors: [...] }`

---

## Checklist Before You Commit

- [ ] Compared sequential vs parallel execution (saw the time difference)
- [ ] Used `Promise.all` at least once
- [ ] Used `Promise.allSettled` at least once
- [ ] Built `checkAllCDNs()` that handles both success and failure
- [ ] Can explain when to use `Promise.all` vs `Promise.allSettled`

---

## Commit

```bash
git add lib/practice-async.ts
git commit -m "Day 10: parallel CDN health checks with Promise.all/allSettled"
```

---

## Reflection (2 min)

- If you have 50 CDNs, what's the risk of `Promise.all` vs `Promise.allSettled`?
- Rate your confidence 1-5: Promise.all [ ] Promise.allSettled [ ] Sequential vs parallel [ ]
