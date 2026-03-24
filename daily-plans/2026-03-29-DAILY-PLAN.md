# Days 6-7 — 29-30 March 2026 (Weekend)
## Week 1 Review & Practice

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Weekend Rule: No new concepts. Only review and practice.

---

## Saturday: Review What Confused You

**Go through each day's reflection. Which topics had confidence below 3?**

- [ ] Re-read the relevant javascript.info chapter for any weak topic
- [ ] Redo the exercise for that topic from scratch (don't look at your old code first)

**Quick self-test (try without looking at notes):**

1. Declare a CDN object with 4 properties using `const`
2. Destructure `url` and `type` from it
3. Create an array of 3 CDNs
4. Use `.map()` to get just URLs
5. Use `.filter()` to get CSS only
6. Chain `.filter().map()` to get URLs of active CDNs only
7. Use `.reduce()` to count CDNs by type
8. Use spread to add a `status` property to a CDN object
9. Write a function that takes an array and returns a new array with an item added (immutably)

**If you can do all 9 without looking → you're solid. Move on.**
**If you struggled with any → spend Sunday on those.**

---

## Sunday: Mini Project

**Build a complete `lib/cdn-utils.ts` from scratch.** Delete your current one and rewrite it from memory.

It should export these functions:
- [ ] `getCDNsByProject(cdns, projectId)`
- [ ] `getCDNsByType(cdns, type)`
- [ ] `countByType(cdns)`
- [ ] `addCDN(cdns, newCDN)`
- [ ] `removeCDN(cdns, cdnId)`
- [ ] `updateCDN(cdns, cdnId, updates)`
- [ ] `getProjectSummary(projectId, cdns, bundles)`

Time yourself. Can you do it in under 30 minutes?

---

## Commit

```bash
git add lib/cdn-utils.ts
git commit -m "Week 1 review: rebuilt cdn-utils from memory"
```

---

## Week 1 Confidence Check

Rate yourself 1-5 on each. Be honest:

- [ ] Variables (const/let) and types: ___
- [ ] Template literals: ___
- [ ] Objects and destructuring: ___
- [ ] Arrays and map/filter/find: ___
- [ ] reduce/some/every: ___
- [ ] Spread and rest: ___
- [ ] Arrow functions: ___
- [ ] Immutable updates: ___

**All 3+? → You're ready for Week 2.**
**Any below 3? → Spend 30 extra minutes on that topic Monday before starting the new material.**
