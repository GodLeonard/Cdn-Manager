# Day 25 — 17 April 2026 (Thursday)
## Week 4: JS/TS Mastery | Topic: URL Parsing and Validation

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Learn (30 min)

**Learn about the `URL` class:**
```ts
const url = new URL("https://cdn.jsdelivr.net/npm/bootstrap@5/dist/css/bootstrap.min.css");
url.hostname   // "cdn.jsdelivr.net"
url.pathname   // "/npm/bootstrap@5/dist/css/bootstrap.min.css"
url.protocol   // "https:"
url.origin     // "https://cdn.jsdelivr.net"
```

**And basic regex:**
```ts
const pattern = /\.css$/;            // ends with .css
pattern.test("style.css");           // true
"hello world".match(/world/);        // ["world"]
"a.css,b.js".split(",");            // ["a.css", "b.js"]
```

---

## Build (60 min)

### Task: URL utilities for CDN management

Create `lib/url-utils.ts`:

- [ ] `isValidCDNUrl(url: string): boolean` — must be https, must end with a known extension (.css, .js, .woff2, .png, etc.)
- [ ] `extractDomain(url: string): string` — "https://cdn.jsdelivr.net/..." → "cdn.jsdelivr.net"
- [ ] `getFileType(url: string): CDNType` — infer type from extension
- [ ] `groupCDNsByDomain(cdns: CDN[]): Record<string, CDN[]>` — group CDNs by their domain
- [ ] `buildBundleUrl(hash: string): string` — returns `/api/bundle/${hash}`

---

## Commit

```bash
git add lib/url-utils.ts
git commit -m "Day 25: URL parsing and validation utilities"
```
