# Day 23 — 15 April 2026 (Tuesday)
## Week 4: JS/TS Mastery | Topic: Working with Dates

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Learn (30 min)

**Read:** javascript.info → Chapter 5.11 "Date and time"

**Key concepts:**
```ts
const now = new Date();                           // current date/time
const specific = new Date("2026-03-24T10:30:00"); // from ISO string
now.getTime();       // milliseconds since 1970 (useful for math)
now.toISOString();   // "2026-04-15T..." (database-friendly format)
```

**Time differences:**
```ts
const start = Date.now();         // milliseconds
// ...do something...
const elapsed = Date.now() - start; // how long it took in ms
```

---

## Build (60 min)

### Task: Date utility functions for your CDN manager

Create `lib/date-utils.ts`:

- [ ] `formatDate(date: Date | string): string` — returns "Mar 24, 2026" format
- [ ] `timeAgo(date: Date | string): string` — returns "2 hours ago", "3 days ago", "just now"
- [ ] `isStale(lastCheck: Date | string, maxAgeMinutes: number): boolean` — has the health check expired?
- [ ] `getTimeSinceLastCheck(cdn: CDN): string` — "Last checked 5 minutes ago" or "Never checked"

Test with various dates. Edge cases: null dates, future dates, very old dates.

---

## Commit

```bash
git add lib/date-utils.ts
git commit -m "Day 23: date utility functions for CDN health display"
```
