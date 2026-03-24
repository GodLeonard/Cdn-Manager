# Day 22 — 14 April 2026 (Monday)
## Week 4: JS/TS Mastery | Topic: Complex Data Transformations

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Learn (30 min)

**No new reading today.** This week is about combining everything you've learned into real-world patterns.

**Review pattern: Method chaining for data pipelines**
```ts
// "Get the top 3 slowest active CSS CDNs for project 1"
const result = cdns
  .filter(c => c.projectId === 1)       // only project 1
  .filter(c => c.type === "css")         // only CSS
  .filter(c => c.status === "active")    // only active
  .sort((a, b) => b.responseMs - a.responseMs)  // slowest first
  .slice(0, 3)                           // top 3
  .map(c => ({ url: c.url, time: c.responseMs })); // shape the output
```

---

## Build (60 min)

### Task: Build complex queries using pure JS/TS

Create `lib/queries.ts` — these functions simulate what you'll eventually do with SQL, but practice the logic in JS first:

- [ ] `getSlowCDNs(cdns: CDN[], threshold: number): CDN[]` — CDNs with responseMs above threshold, sorted slowest first
- [ ] `getProjectStats(projectId: number, cdns: CDN[], bundles: Bundle[]): ProjectStats` — returns a full stats object (define the `ProjectStats` interface)
- [ ] `getCDNsNotInAnyBundle(cdns: CDN[], bundleCdns: BundleCDN[]): CDN[]` — find orphan CDNs
- [ ] `getBundleContents(bundleId: number, bundleCdns: BundleCDN[], cdns: CDN[]): CDN[]` — get all CDNs in a bundle via the junction table
- [ ] `getDuplicateURLs(cdns: CDN[]): string[]` — find URLs that appear more than once

All functions must be fully typed. No `any`. No `for` loops.

---

## Checklist Before You Commit

- [ ] All 5 functions work correctly
- [ ] All fully typed with interfaces
- [ ] Used only array methods (no for/while loops)
- [ ] Tested with sample data

---

## Commit

```bash
git add lib/queries.ts lib/types.ts
git commit -m "Day 22: complex data transformation functions"
```
