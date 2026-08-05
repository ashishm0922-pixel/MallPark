# SmartPark AI — Hackathon Judge Question Bank

100 questions a real judging panel could plausibly ask about this exact codebase, grouped into the 30
requested categories and numbered Q1–Q100 for cross-reference. Every question is grounded in something that
actually exists in the repo (a real function, file, constant, or design decision) — not generic filler.

Format per question: the question, why a judge asks it, what a strong answer covers, the mistake weaker
teams make, and a difficulty rating.

---

## 1. Project Idea & Problem Statement

**Q1. Who exactly experiences the problem you're solving — the mall, the employee, or the customer — and how did you validate that?**
- *Why asked:* Judges test whether "problem statement" is a real pain point or an assumption.
- *Excellent answer:* Names the employee (manual slot assignment, no visibility into occupancy) as the primary user, customer as secondary beneficiary; cites a concrete scenario (weekend rush, no way to tell staff which floor has space) rather than a generic "parking is hard" claim.
- *Common mistakes:* Answering "everyone" or restating the tagline instead of a specific user + moment of pain.
- *Difficulty:* Easy

**Q2. Your README says this is "not customer self-parking" — walk me through why you drew that boundary.**
- *Why asked:* Checks the team actually understands their own scope decision, not just wrote it down.
- *Excellent answer:* Explains liability/complexity of customers self-assigning slots in a real mall (insurance, physical parking assistance, accessibility), and that the Customer Portal is deliberately read-only (`AvailabilityChargesPage`, `FindCarPage`, `TicketPage` — no assign/reserve actions exposed to that role).
- *Common mistakes:* Not realizing `ProtectedRoute allowedRoles={['customer']}` on `/customer/*` is what actually enforces this, not just a UI convention.
- *Difficulty:* Medium

**Q3. What's the single biggest operational cost this app is trying to reduce — time, money, or errors?**
- *Why asked:* Forces prioritization; judges distrust "it solves everything."
- *Excellent answer:* Picks one (e.g. average assignment time) and ties it to a specific in-app metric — `stats.avgDuration` / `avgAssignTime` on `EmployeesPage` — showing the product actually measures the thing it claims to improve.
- *Common mistakes:* Listing three benefits with no measurement tied to any of them.
- *Difficulty:* Medium

---

## 2. Why This Solution?

**Q4. Why a "digital twin" instead of a simpler list/table of slots?**
- *Why asked:* Judges want to know if the visual grid (`ParkingGrid`, `ParkingSlotCell`) is a genuine UX decision or just a flex.
- *Excellent answer:* A grid preserves spatial memory (row/column = physical location), lets an attendant scan 100 slots in one glance, and supports the "nearest slot" recommendation visually — a table can't show adjacency.
- *Common mistakes:* "It looks cool" with no functional justification.
- *Difficulty:* Medium

**Q5. Why build a smart recommendation (`recommendSlot`) instead of just letting staff pick any open slot?**
- *Why asked:* Tests whether the "AI" framing is substantive or marketing.
- *Excellent answer:* Explains the actual algorithm — ranks floors by occupancy + level (ParkingContext.jsx lines 107–112), then within the chosen floor sorts by `distanceScore` (row index × 25 + number) — and why that reduces walking distance and balances floor load automatically.
- *Common mistakes:* Calling it "AI" without being able to describe the deterministic sort/filter logic underneath — it's a heuristic, not ML, and a judge will ask "where's the model?"
- *Difficulty:* Hard

**Q6. Why did you choose to make the app "always feel alive" with a background simulation instead of a static demo?**
- *Why asked:* Judges want to know if `SimulationContext` is a deliberate presentation strategy.
- *Excellent answer:* A static seed looks like a mockup; a self-ticking simulation (ambient `setTimeout` loop in `performRandomAction`) proves the state layer actually reacts to events the same way it would to real staff actions, building more trust in a 3-minute demo slot.
- *Common mistakes:* Not knowing the ambient loop and "Start Demo" (`presentationMode`) are the same function running at different intervals (9–18s vs 1.8–3.2s).
- *Difficulty:* Medium

---

## 3. Technical Architecture

**Q7. Draw me the data flow for what happens the instant an employee clicks "Confirm Assign" in the Assign Vehicle modal.**
- *Why asked:* The single best way to test whether the team understands their own architecture end-to-end.
- *Excellent answer:* `AssignVehicleModal` → `useParking().assignVehicle()` → validates slot is still `available` via `findSlot` → creates a vehicle record, calls `setVehicles` and `updateSlot` (which calls `setFloors`) → the `useEffect` in `ParkingProvider` fires and persists `{ floors, vehicles, history }` to `localStorage` → `notify()` pushes a toast + notification-center entry → React re-renders every consumer of `useParking()` (grid color, stat tiles, dashboard).
- *Common mistakes:* Skipping the persistence step or not realizing notification and parking state are two separate contexts wired together only through `notify` being called inside `ParkingProvider`.
- *Difficulty:* Hard

**Q8. Why is there no backend at all — not even a mock Express server? What did that decision cost you?**
- *Why asked:* Standard architecture-defense question for any "frontend-only" hackathon entry.
- *Excellent answer:* Hackathon scope/time constraint by design; cost is no real multi-user concurrency, no server-side validation, and `localStorage` as the only persistence layer — all state is scoped to one browser.
- *Common mistakes:* Claiming it's "just as good as a backend" instead of being honest about the trade-off.
- *Difficulty:* Easy

**Q9. Explain your Context provider nesting order in `AppProviders.jsx` — why does it matter?**
- *Why asked:* Tests real understanding of React Context dependency order, not copy-pasted boilerplate.
- *Excellent answer:* `NotificationProvider` must wrap `ParkingProvider` because `ParkingProvider` calls `useNotifications()` internally; `ParkingProvider` must wrap `SimulationProvider` because `SimulationProvider` calls `useParking()`. Getting the order wrong throws "must be used within Provider" errors at mount time.
- *Common mistakes:* Saying "order doesn't matter in React" — it absolutely does for context consumption chains like this one.
- *Difficulty:* Medium

---

## 4. React-Specific Questions

**Q10. Where in this codebase do you use `useMemo`, and can you justify each one — is it solving a real perf problem or is it cargo-culted?**
- *Why asked:* `useMemo` is the most over-used hook by junior React devs; judges check for understanding vs. habit.
- *Excellent answer:* `stats` in `ParkingContext` (recomputing 400-slot filters on every render would be wasteful), `activeFloor` in `ParkingLayoutPage`, chart data generation in `AnalyticsPage`/`DashboardPage` (`parkingTrend()`, `floorComparison()` — these call `Math.random()` internally, so without memoization every render would regenerate different chart data, not just waste cycles).
- *Common mistakes:* Not realizing the `AnalyticsPage`/`DashboardPage` memoization is functionally required (prevents visibly changing charts on every re-render), not just a performance nicety.
- *Difficulty:* Hard

**Q11. Your `DashboardPage` has `useMemo(() => parkingTrend(), [])` with an `eslint-disable-line react-hooks/exhaustive-deps` comment right next to it. Why is that comment there, and is it safe?**
- *Why asked:* Deep, code-specific question that separates candidates who wrote the code from those who don't remember it.
- *Excellent answer:* The empty dependency array is intentional — `parkingTrend()` should only generate the "today" chart once per mount, not on every render; the lint rule would otherwise flag the missing (nonexistent) dependency and the disable comment silences that specific, deliberate exception.
- *Common mistakes:* Not knowing the comment exists, or claiming it's "just to stop errors" without explaining what would break if the array weren't empty.
- *Difficulty:* Hard

**Q12. Why does `ParkingSlotCell` use `motion.button` with `whileHover`/`whileTap` instead of plain CSS `:hover`?**
- *Why asked:* Tests understanding of Framer Motion vs. CSS trade-offs at a component actually rendered 100× per page.
- *Excellent answer:* Framer Motion gives spring-based scale/z-index animation with layout-aware transitions (`layout` prop) that plain CSS transitions can't coordinate as smoothly, at the cost of ~100 motion component instances per floor — acceptable here since only one floor renders at a time.
- *Common mistakes:* Not being able to name the perf cost of 100 motion components, or not knowing `layout` prop exists on the button.
- *Difficulty:* Medium

**Q13. What would happen if you removed the `key={slot.id}` from the `.map()` in `ParkingGrid` — walk me through the actual bug you'd see.**
- *Why asked:* Classic React fundamentals check with a real file to point at.
- *Excellent answer:* React would fall back to index-based reconciliation; since slot status changes constantly (occupied/available/reserved) but array order stays fixed, animations and `AnimatePresence`-driven states could attach to the wrong DOM node during rapid simulation updates, and React would emit a console warning immediately.
- *Common mistakes:* Only saying "you'd get a warning" without explaining why it especially matters here (constantly-changing list content, not just a static list).
- *Difficulty:* Medium

---

## 5. State Management

**Q14. Why Context API + `useState` instead of Redux, Zustand, or Jotai for a state tree this size (400 slots, vehicles map, history array)?**
- *Why asked:* The most common state-management justification question at any React hackathon.
- *Excellent answer:* No cross-tab sync or time-travel debugging was needed; five focused contexts (Auth, Parking, Notification, Theme, Simulation, UI) keep concerns separated without a global store's boilerplate; trade-off acknowledged — a true multi-thousand-slot mall or real-time multi-user sync would justify Redux/Zustand + a backend.
- *Common mistakes:* "Context is simpler" with no acknowledgment of Context's known re-render cost at scale.
- *Difficulty:* Medium

**Q15. `ParkingContext` re-renders every consumer whenever *any* slot on *any* floor changes, because `floors` is one array in one `useMemo`d value object. Doesn't that mean your Analytics page re-renders even when someone assigns a vehicle on a floor it isn't showing?**
- *Why asked:* Direct performance/architecture critique — tests if the team can defend a real design limitation.
- *Excellent answer:* Yes, that's a known trade-off of a single flat context; at 400 slots the re-render cost is small enough to be imperceptible, but the fix would be splitting `ParkingContext` into per-floor slices or using a selector library (Zustand, Jotai) if the dataset grew.
- *Common mistakes:* Denying the re-render happens, or not understanding that `useMemo` on the context value doesn't stop re-renders — it only stops *unnecessary new object identity*, not the re-render triggered by the state change itself.
- *Difficulty:* Hard

**Q16. Explain the `seedRef`/`getSeed()` pattern at the top of `ParkingProvider`. Why not just call `buildInitialParkingState()` directly inside each `useState` initializer?**
- *Why asked:* This is a genuinely subtle, real bug the code specifically guards against — great for separating strong from weak understanding.
- *Excellent answer:* `floors` and `vehicles` must come from the *same* generated seed, because vehicle records reference specific `slotId`s. Calling `buildInitialParkingState()` twice (once per `useState` initializer) would generate two independent random layouts, producing vehicles pointing at slot IDs from a different layout than the one actually rendered. `seedRef` + `getSeed()` guarantees the function runs exactly once and both pieces of state read from that single result.
- *Common mistakes:* Not noticing the two `useState` calls both reference `getSeed()`, or assuming `useMemo`/`useState` initializers are automatically deduped by React (they are not, across two separate hook calls).
- *Difficulty:* Hard

**Q17. What is `skipFirstSave` in `ParkingContext.jsx` actually used for?**
- *Why asked:* A trap question — it's declared (`const skipFirstSave = useRef(true)`) but never read anywhere else in the file. This directly tests whether the presenter actually knows their own code or is reciting a memorized explanation.
- *Excellent answer:* Honesty: it's a leftover ref from an earlier iteration (likely meant to skip persisting on the very first mount) that never got wired into the `useEffect` and is currently dead code with no effect on behavior — a good catch of a real cleanup item for the next pass.
- *Common mistakes:* Inventing a plausible-sounding but false explanation instead of admitting it's unused — this is exactly the kind of moment that damages credibility with judges more than the dead code itself.
- *Difficulty:* Hard

---

## 6. Routing

**Q18. Why does `/app` redirect differently depending on role (`AppIndexRedirect` sending managers to `analytics` and employees to `dashboard`) instead of just always landing on `dashboard`?**
- *Why asked:* Tests whether route-level role logic is understood, not just copy-pasted.
- *Excellent answer:* The `dashboard` route itself is wrapped in `<ProtectedRoute allowedRoles={['employee']}>`, so a manager hitting `/app/dashboard` directly would bounce anyway; `AppIndexRedirect` reads `useAuth().user.role` to send managers straight to a page they're actually allowed to see, avoiding a visible redirect-then-redirect flash.
- *Common mistakes:* Not knowing `dashboard` is role-gated at the route level in addition to being hidden from the manager's sidebar (`NAV_ITEMS` roles array) — two separate enforcement points that need to agree.
- *Difficulty:* Medium

**Q19. What happens if a logged-in customer manually types `/app/parking` into the address bar?**
- *Why asked:* Tests understanding of `ProtectedRoute`'s `allowedRoles` fallback behavior against a real route in the app.
- *Excellent answer:* `ProtectedRoute` checks `allowedRoles.includes(user.role)`; customer isn't in `['employee','manager']`, so it redirects via the `fallback` logic (`user.role === 'customer' ? '/customer/overview' : ...`) rather than rendering the parking layout or crashing.
- *Common mistakes:* Assuming the sidebar hiding the link is what "protects" the route — the actual enforcement is in `ProtectedRoute`, and a judge will ask what happens if that component were deleted.
- *Difficulty:* Medium

**Q20. Your Vehicle Search and Parking Layout pages both read from `useSearchParams()` — explain the deep-link flow from a search result to a highlighted slot on the map.**
- *Why asked:* Tests understanding of cross-page state passed through the URL rather than context.
- *Excellent answer:* `VehicleSearchPage`'s "Locate" button navigates to `/app/parking?floor=<floorId>&slot=<slotId>`; `ParkingLayoutPage`'s `useEffect` reads those query params, sets `activeFloorId` and `highlightedSlotId`/`selectedSlotId`, and clears the highlight after 3 seconds via `setTimeout`.
- *Common mistakes:* Not realizing this deliberately uses the URL (shareable/bookmarkable, browser-back-friendly) instead of a context value, and not knowing the highlight auto-clears.
- *Difficulty:* Medium

**Q21. Why is there a catch-all `<Route path="*">` and what does a judge typing a garbage URL during your demo actually see?**
- *Why asked:* Tests basic defensive routing — a very real live-demo risk.
- *Excellent answer:* Points to the `NotFound` component in `App.jsx` rendering a simple 404 with a "Back home" button, preventing a blank white screen or router error if someone fat-fingers a URL on stage.
- *Common mistakes:* Not having tested this at all before the demo.
- *Difficulty:* Easy

---

## 7. Component Design

**Q22. `GlassCard` wraps `motion.div` and accepts an `as` prop to render different tags. Why build that abstraction instead of just writing `motion.div` with a `glass` class everywhere?**
- *Why asked:* Tests whether "reusable component" claims hold up under scrutiny of the actual file.
- *Excellent answer:* Centralizes the identical `initial`/`whileInView`/`transition` animation config used by dozens of cards across landing, dashboard, analytics, and customer pages — one change to easing/duration propagates everywhere instead of being copy-pasted N times.
- *Common mistakes:* Not knowing `hover` is a boolean prop that disables the `whileHover` lift — used deliberately on cards like the dashboard chart panels where hover-lift would look odd.
- *Difficulty:* Medium

**Q23. `SlotDetailsPanel` renders three completely different UIs (available/occupied/reserved) from one component. When would you split this into three components instead?**
- *Why asked:* Tests component-design judgment, not just "does it work."
- *Excellent answer:* Current size (~100 lines, three clearly-gated JSX branches) is still readable as one file; the split point would be when any one branch grows its own complex sub-state or the component becomes hard to scan — at that point, `AvailableSlotPanel`/`OccupiedSlotPanel`/`ReservedSlotPanel` with a thin router component would be cleaner.
- *Common mistakes:* Insisting one giant component is always fine, or insisting it must always be split — good answers show judgment about *when*.
- *Difficulty:* Medium

**Q24. Why does `AssignVehicleModal` behave differently depending on whether `presetSlotId` is passed in — what two entry points call it, and why the conditional flow?**
- *Why asked:* Direct code-reading question about real conditional logic (`canFind = !presetSlotId`).
- *Excellent answer:* Called from the toolbar's "Assign Vehicle" button with no preset (triggers the `recommendSlot` "Find Best Slot" flow), and from `SlotDetailsPanel`'s "Assign Vehicle" button on an already-selected available slot (skips recommendation, assigns directly to that slot) — one modal serving two real workflows instead of duplicating the form.
- *Common mistakes:* Not knowing which button in the actual UI triggers which path.
- *Difficulty:* Medium

---

## 8. Performance Optimization

**Q25. You're rendering 100 `ParkingSlotCell` components per floor with Framer Motion on each. Did you profile this, and what would you do if it visibly lagged on a low-end laptop?**
- *Why asked:* Standard perf-pressure question for any grid-heavy UI.
- *Excellent answer:* Honest answer if not formally profiled (common at hackathon scale); concrete next steps — wrap `ParkingSlotCell` in `React.memo` (currently not memoized), reduce motion props to CSS transitions on `prefers-reduced-motion` or low-end detection, or virtualize rows if slot count grew far beyond 100.
- *Common mistakes:* Claiming it's "already optimized" without being able to name a single concrete optimization technique available but unused (`React.memo` is the obvious gap here).
- *Difficulty:* Hard

**Q26. Your ambient simulation reschedules itself with a recursive `setTimeout` inside a `useEffect` in `SimulationContext`. Why `setTimeout` instead of `setInterval`, and what's the cleanup story?**
- *Why asked:* Tests whether the self-scheduling pattern is understood vs. copied.
- *Excellent answer:* Recursive `setTimeout` allows a *randomized* delay each cycle (`randomInt(9000,18000)` ambient, `randomInt(1800,3200)` presentation) that `setInterval` can't do with a fixed period; the `useEffect` cleanup calls `clearTimeout(timeoutRef.current)` on unmount/dependency change to prevent orphaned timers stacking up across re-renders.
- *Common mistakes:* Not knowing why `setInterval` wouldn't give the same "organic" random-feeling cadence.
- *Difficulty:* Medium

**Q27. Every parking action writes the *entire* `{ floors, vehicles, history }` object to `localStorage` on every change via one `useEffect`. At what data size does that become a real problem?**
- *Why asked:* Tests awareness of `localStorage`'s synchronous, main-thread-blocking write cost and its ~5-10MB quota.
- *Excellent answer:* At 400 slots plus a growing, unbounded `history` array (never trimmed), every exit event serializes an ever-larger JSON blob synchronously; over a long demo/session this could add jank and eventually approach the quota — the fix is capping `history` length or moving to `IndexedDB`.
- *Common mistakes:* Not realizing `history` has no cap and grows forever for the lifetime of the browser session.
- *Difficulty:* Hard

**Q28. Recharts components re-render on every parent update. How do your chart pages avoid regenerating chart data unnecessarily?**
- *Why asked:* Ties performance question directly to a real, present pattern (`useMemo` around `generateHourlyTraffic()` etc. in `AnalyticsPage`).
- *Excellent answer:* Every seed-data generator call in `AnalyticsPage`/`DashboardPage` is wrapped in `useMemo` with an appropriate dependency array (empty for pure-mock series, `[floors]`/`[vehicles]` for series derived from live state), so Recharts only receives a new array reference when the underlying data actually changed.
- *Common mistakes:* Not knowing which charts are memoized against live state (`floorComparison(floors)`, `vehicleTypeDistribution(vehicles)`) versus purely mocked once (`generateHourlyTraffic()`).
- *Difficulty:* Medium

---

## 9. Responsive Design

**Q29. Your `.parking-grid` has `min-width: 720px` and the canvas scrolls horizontally. Why not force it to shrink to fit any screen?**
- *Why asked:* Tests whether a deliberate responsive trade-off can be defended.
- *Excellent answer:* Twenty-five slot columns per row cannot shrink below a legible tap-target size on mobile without becoming unusable; horizontal scroll inside a bounded card preserves slot legibility and is a common, accepted pattern for data-dense grids (spreadsheets, Gantt charts) rather than fighting physics with tiny buttons.
- *Common mistakes:* Claiming it's "fully responsive" when directly shown the grid overflowing on a phone-sized viewport in dev tools — better to own the trade-off.
- *Difficulty:* Medium

**Q30. Walk me through what changes at the `900px` and `560px` breakpoints in your layout CSS.**
- *Why asked:* Tests whether responsive behavior was actually authored deliberately vs. copied from a template.
- *Excellent answer:* At 900px the sidebar becomes a fixed off-canvas drawer (`transform: translateX(-100%)` toggled by `data-open`) with a backdrop, hero/why-us/contact grids stack to one column; at 560px the topbar search collapses to an icon-only button and stat/feature grids drop to a single column.
- *Common mistakes:* Not being able to name a single actual breakpoint value from memory.
- *Difficulty:* Medium

**Q31. Show me this app on an iPad in portrait mode right now — what breaks?**
- *Why asked:* Live-testing pressure question; judges love asking for a resize on the spot.
- *Excellent answer:* Confidently resizes the window/dev tools live, points out the sidebar behavior, and if something looks off, names it honestly ("floor-mini-grid could use a 2-col breakpoint there") rather than pretending it's perfect.
- *Common mistakes:* Never having tested a tablet viewport at all before the judging round.
- *Difficulty:* Medium

---

## 10. UI/UX Decisions

**Q32. Why glassmorphism (`backdrop-filter: blur`) as the core visual language instead of flat cards?**
- *Why asked:* Judges probe whether design choices are intentional or just "what looked cool."
- *Excellent answer:* Reinforces the "digital twin / control room" feel (references Stripe/Linear/Vercel-style premium dark UIs named in the design brief), and layers well over the animated hero background and colored slot grid without visually competing with the data itself.
- *Common mistakes:* Not knowing `backdrop-filter` has real GPU cost and degrades on older devices/browsers — a judge may ask about that trade-off directly (see Q33).
- *Difficulty:* Medium

**Q33. `backdrop-filter: blur(20px)` is used extensively via the `.glass` utility class. What's the performance/compatibility cost of that?**
- *Why asked:* Follow-up to Q32 testing deeper CSS awareness.
- *Excellent answer:* `backdrop-filter` is GPU-composited and can be expensive when many blurred layers stack or animate simultaneously (e.g. toasts + popovers + side panel open at once); it's also unsupported in some older browsers without a fallback background color — the tokens.css `--glass-bg` fallback color is what renders if blur isn't supported.
- *Common mistakes:* Not knowing there's a fallback color at all, or claiming universal browser support.
- *Difficulty:* Hard

**Q34. Why does the "Assign Vehicle" recommendation flow require a second click ("Find Best Slot" then "Confirm Assign") instead of one click?**
- *Why asked:* Tests whether a two-step UX flow was deliberate friction (confirmation) or accidental complexity.
- *Excellent answer:* Prevents an attendant from accidentally auto-assigning to a slot without seeing *which* slot and *why* first (`recommendation.reason`, `walkingDistance`, `floorOccupancy` are shown before committing) — a one-click flow would optimize speed at the cost of trust in what the algorithm picked.
- *Common mistakes:* Not being able to justify the two-step flow when asked "why not one click," and not knowing "Re-run" also exists as an escape hatch.
- *Difficulty:* Medium

**Q35. Why does the Command Palette exist in this app at all — who is it actually for?**
- *Why asked:* Tests whether "power feature" additions have a real user in mind.
- *Excellent answer:* Targets frequent staff users (managers/employees checking dozens of vehicles a shift) who benefit from `Ctrl+K` muscle memory over repeated sidebar clicks; explicitly not exposed to the customer role at all.
- *Common mistakes:* Not knowing it's role-aware (`go-dashboard` only for employees, `go-employees` only for managers, per the `staticCommands` array in `CommandPalette.jsx`).
- *Difficulty:* Medium

---

## 11. Accessibility

**Q36. Where does keyboard-only navigation break down in this app, if anywhere?**
- *Why asked:* Judges love testing accessibility claims by literally unplugging their mouse.
- *Excellent answer:* Honest audit — skip link (`.skip-link` to `#main-content`) and `:focus-visible` styling exist globally; `ParkingGrid` slots are real `<button>` elements so they're natively tabbable, but with 100 slots per floor, tabbing through the entire grid to reach a specific slot is impractical (a real gap, best mitigated by the Command Palette/search as the keyboard-friendly alternative).
- *Common mistakes:* Claiming full keyboard accessibility without acknowledging the 100-button tab-order problem.
- *Difficulty:* Hard

**Q37. Your Settings page has a "High contrast" and "Reduce motion" toggle. Do they actually do anything, or are they decorative?**
- *Why asked:* A very common hackathon gotcha — accessibility toggles that are visual-only and non-functional.
- *Excellent answer:* `data-contrast`/`data-font-scale` attributes are set on `<html>` by `ThemeContext` and referenced by real CSS (`[data-contrast='high']` overrides border/text-secondary variables in `base.css`); "Reduce motion" state (`settings.reduceMotion`) is currently stored but not yet wired to gate Framer Motion animations — worth being upfront that the global `@media (prefers-reduced-motion: reduce)` CSS rule handles the OS-level case, but the in-app toggle doesn't yet force it independently.
- *Common mistakes:* Claiming the in-app toggle disables all animations when, per the current code, only the OS-level media query actually does that.
- *Difficulty:* Hard

**Q38. Why do slot cells rely on both color *and* an icon (`FiZap`/`FaWheelchair`) for EV/accessible types instead of color alone?**
- *Why asked:* Tests awareness of color-blind accessibility in the single most color-dependent part of the UI.
- *Excellent answer:* Color-only status coding fails ~8% of men with red-green color blindness; layering a distinct icon plus the `title`/`aria-label` text (`"Slot {code}, {status}"`) gives a second, non-color-dependent signal for slot type specifically — though status itself (available/occupied/reserved) is still color-only and would be the natural next accessibility improvement.
- *Common mistakes:* Not noticing status (as opposed to type) is still color-only.
- *Difficulty:* Hard

---

## 12. Security

**Q39. Your `users.json` stores plaintext passwords like `"rahul1234"` committed directly to the repo. In a real product, what's wrong with that, and what would you do instead?**
- *Why asked:* One of the most predictable "gotcha" security questions for any login demo — judges will have opened this file.
- *Excellent answer:* Fine for a local-only hackathon demo with no real user data, but in production this would need server-side auth, hashed+salted passwords (bcrypt/argon2), and secrets never committed to source control — explicitly frame the current implementation as a demo convenience, not a security model.
- *Common mistakes:* Defending plaintext passwords as acceptable in any real deployment, or not being able to name a hashing algorithm.
- *Difficulty:* Easy

**Q40. There's no backend, so what actually stops someone from opening dev tools and editing `localStorage` to grant themselves a manager session?**
- *Why asked:* Tests understanding of client-side-only auth's fundamental limitation.
- *Excellent answer:* Nothing — this is a hard limitation of any client-only auth system; `AuthContext.login` only validates against `users.json` at login time, and once a session object is in `localStorage['smartpark_auth']`, editing it directly bypasses all checks. Real deployment would require server-issued, signed tokens (JWT) validated server-side on every request.
- *Common mistakes:* Claiming the app is "secure" in any meaningful sense — the honest answer is that client-only auth is a demo convenience, full stop.
- *Difficulty:* Medium

**Q41. Is there any input sanitization on the vehicle number / owner name fields in `AssignVehicleModal`?**
- *Why asked:* Tests for XSS/injection awareness even in a no-backend app (since values are rendered back into the DOM).
- *Excellent answer:* React escapes all interpolated text content by default (no `dangerouslySetInnerHTML` anywhere in the codebase), so classic script-injection XSS isn't possible through these fields even without explicit sanitization — but there's also no format validation (e.g. a vehicle number field accepting emoji or 500 characters), which is a data-quality gap, not a security one.
- *Common mistakes:* Conflating "no sanitization" with "vulnerable to XSS" — not understanding that React's default escaping already covers the common case.
- *Difficulty:* Medium

**Q42. Manager-only routes like `/app/employees` are gated by `ProtectedRoute allowedRoles={['manager']}`. Is that check enforced anywhere besides the client?**
- *Why asked:* Direct test of client-side-only authorization limits.
- *Excellent answer:* No — since there is no backend, this is UI-layer authorization only. Anyone with browser access to a manager session (or a manually-forged `localStorage['smartpark_auth']` entry) can render that route; the "protection" here is about correct UX for legitimate users, not adversarial security.
- *Common mistakes:* Calling this "secure" without qualification.
- *Difficulty:* Medium

---

## 13. Scalability

**Q43. This models 4 floors × 100 slots = 400 slots. What's the first thing that breaks if a real mall needed 2,000 slots across 12 floors?**
- *Why asked:* Standard "does your architecture scale" pressure test.
- *Excellent answer:* `ParkingContext`'s flat single-array-per-floor state and full-tree `localStorage` serialization on every change would both get slower; the `ParkingGrid`'s un-virtualized 100-button-per-floor render would need windowing (`react-window`) at higher per-floor slot counts; `findVehicles`/`recommendSlot` linear scans over `Object.values(vehicles)` would need indexing.
- *Common mistakes:* Saying "it would just work" without naming a single concrete bottleneck.
- *Difficulty:* Hard

**Q44. How would this app support 50 mall locations instead of 1?**
- *Why asked:* Tests product/architecture thinking beyond the single-mall demo scope.
- *Excellent answer:* Would require a real backend + database (multi-tenant schema keyed by mall ID), moving `FLOORS`/slot generation from a static in-memory seed to per-mall configuration data, and swapping `localStorage` for authenticated API calls — the current Context+localStorage model is explicitly single-tenant, single-browser by design.
- *Common mistakes:* Suggesting `localStorage` could somehow scale to multi-location, multi-user — it fundamentally cannot (browser-local, single-user).
- *Difficulty:* Medium

**Q45. `history` in `ParkingContext` never gets trimmed or paginated. What happens to it after a month of continuous use?**
- *Why asked:* Concrete, code-specific scalability/edge-case crossover question.
- *Excellent answer:* It grows unbounded — every single exit event appends a new record — eventually risking the `localStorage` quota and slowing every read/write of the persisted blob; a real fix is capping retained history (e.g. last 500 records) or moving historical data off the hot path entirely (server-side, paginated).
- *Common mistakes:* Not knowing `history` has no length cap in the current code (`setHistory((prev) => [newRecord, ...prev])` with no `.slice()`).
- *Difficulty:* Medium

---

## 14. Future Improvements

**Q46. If you had one more sprint, what's the single highest-leverage feature you'd add?**
- *Why asked:* Tests prioritization instinct, not a feature wishlist.
- *Excellent answer:* Picks one and defends it — e.g. a real backend for multi-device sync, since the current single-browser `localStorage` model is the most limiting constraint blocking any real pilot deployment.
- *Common mistakes:* Listing five unprioritized ideas.
- *Difficulty:* Easy

**Q47. Would you ever actually replace the heuristic `recommendSlot` with a real ML model? What would the model need as input/output?**
- *Why asked:* Tests whether the team can honestly scope "AI" ambitions.
- *Excellent answer:* A learned model would need historical assignment outcomes (time-to-park, complaint rate, dwell time) as training signal — data this demo doesn't have; the current deterministic heuristic is the right choice until that data exists, and prematurely bolting on ML would add complexity without evidence it out-performs the sort-by-distance-and-load approach.
- *Common mistakes:* Saying "yes we'd add ML" with no articulation of what data or objective it would optimize.
- *Difficulty:* Hard

**Q48. What's missing from the notification system that a real mall's operations team would need?**
- *Why asked:* Tests product-thinking follow-through on a feature that already exists.
- *Excellent answer:* Persistence across devices/shifts (currently per-browser `localStorage`), push/SMS delivery for off-screen alerts, and configurable thresholds (the "P2 running busy" 65% trigger in `notificationsSeed.js` is currently a hardcoded seed message, not a live-computed alert).
- *Common mistakes:* Not realizing the capacity notification is a static seeded message rather than a live threshold check reacting to real occupancy changes.
- *Difficulty:* Medium

---

## 15. APIs & Data Handling

**Q49. There's no real API in this project — where does all the "live" data actually originate?**
- *Why asked:* Baseline data-handling question to make sure the "real-time" framing is honestly explained.
- *Excellent answer:* Everything traces back to `buildInitialParkingState()` (procedural seed generator using weighted random vehicle types, occupancy targets per floor) plus ongoing mutations from `assignVehicle`/`markExit`/etc. and the `SimulationContext` ambient loop — there is no network call anywhere in the app.
- *Common mistakes:* Implying there's a real data source or API when asked directly.
- *Difficulty:* Easy

**Q50. Walk me through exactly how `buildInitialParkingState()` decides whether a given slot is available, occupied, or reserved.**
- *Why asked:* Deep code-reading check on the actual seed algorithm.
- *Excellent answer:* For each slot, draws one `Math.random()` roll; if it's below the floor's `occupancyTarget` (capped at `MAX_OCCUPANCY_RATIO`, varies 0.4–0.66 by floor) the slot is occupied; else if it's below `occupancyTarget + RESERVED_SHARE` (a flat 6%) it's reserved; otherwise available — occupied slots additionally get a generated vehicle record via `makeVehicleForSlot`.
- *Common mistakes:* Not knowing the two thresholds are additive on the same single roll, or not knowing about the recent occupancy cap addition (`MAX_OCCUPANCY_RATIO`).
- *Difficulty:* Hard

**Q51. Your vehicle numbers, owner names, and models are all randomly generated (`pools.js`). Did you consider using a real dataset instead?**
- *Why asked:* Tests awareness of mock-data realism trade-offs.
- *Excellent answer:* Real vehicle registration data isn't publicly available/ethical to fabricate as "real," so weighted-random generation from believable pools (Indian state codes, real model names per vehicle type) was the deliberate choice to look realistic without implying real records.
- *Common mistakes:* Not knowing the vehicle number generator (`randomVehicleNumber`) encodes a fake-but-plausible Indian RTO format.
- *Difficulty:* Easy

**Q52. How does `calculateFee` compute the running cost of an in-progress parking session, and what happens right at the 1-hour boundary?**
- *Why asked:* Tests precision on a real, user-facing calculation.
- *Excellent answer:* `minutesSince(arrivalTime)` converts to elapsed minutes, `hours = Math.max(1, Math.ceil(mins/60))` rounds up to the next whole hour with a floor of 1; at exactly 60 minutes, `hours` is exactly 1 (₹40 total); at 61 minutes it jumps to `hours=2` (₹40 + ₹30 = ₹70) — i.e. billing is always rounded up to the next full hour, never pro-rated.
- *Common mistakes:* Assuming the fee is pro-rated by the minute rather than rounded up per hour.
- *Difficulty:* Medium

---

## 16. Error Handling

**Q53. What happens if `localStorage` is full, disabled (private browsing edge cases), or throws for any reason?**
- *Why asked:* Direct test of the `utils/storage.js` wrapper's actual behavior.
- *Excellent answer:* `loadState`/`saveState`/`clearState` all wrap `window.localStorage` calls in `try/catch`, logging a `console.warn` and falling back to the provided default rather than crashing the app — meaning a `localStorage` failure degrades to "state doesn't persist across reloads" instead of a white-screen crash.
- *Common mistakes:* Not knowing the storage layer has any error handling at all.
- *Difficulty:* Medium

**Q54. If a user's `localStorage` has an older/partial shape of the parking state (say, missing the `history` key from before that feature existed), what happens on load?**
- *Why asked:* Real schema-migration edge case with no version-checking currently in place.
- *Excellent answer:* `useState(() => persisted?.history || [])` and similar fallbacks per-field protect against `undefined` fields specifically, but there's no schema *version* check at all — if the shape of a `slot` or `vehicle` object changed entirely (new required field), old persisted data could silently produce broken UI rather than a hard crash, since most consumers use optional chaining (`vehicle?.arrivalTime`) rather than assuming full shape.
- *Common mistakes:* Claiming full migration safety when there's no version field or migration function anywhere in `storage.js` or `STORAGE_KEYS`.
- *Difficulty:* Hard

**Q55. What does `assignVehicle` return if you call it with a `slotId` that's already occupied, and where does that error surface in the UI?**
- *Why asked:* Tests whether error paths are actually wired to user feedback, not just internally swallowed.
- *Excellent answer:* Returns `{ success: false, message: 'Selected slot is no longer available.' }` without throwing; however, tracing the actual call sites (`AssignVehicleModal.handleConfirm`), the `result.success` check silently returns without displaying `result.message` anywhere in the UI — a real gap where the user gets no visible feedback on failure.
- *Common mistakes:* Assuming the `message` field is shown to the user somewhere when, per the current modal code, it currently is not surfaced.
- *Difficulty:* Hard

**Q56. What happens if two browser tabs of the same app are open and both assign a vehicle to the same slot at nearly the same time?**
- *Why asked:* Classic race-condition edge case for any client-state-only app.
- *Excellent answer:* Each tab has its own in-memory React state; `localStorage` writes from one tab don't push updates to the other tab's live state (no `storage` event listener is registered), so both tabs could independently believe they successfully assigned the same slot, and whichever tab's `useEffect` persists last "wins," silently overwriting the other's change.
- *Common mistakes:* Assuming `localStorage` automatically syncs live across tabs — it only syncs on next read, and this app never listens for the `storage` event to react to cross-tab writes.
- *Difficulty:* Hard

---

## 17. Folder Structure

**Q57. Justify the split between `components/common`, `components/layout`, `components/parking`, `components/dashboard`, and `components/charts`.**
- *Why asked:* Tests whether folder structure reflects real architectural thinking or is arbitrary.
- *Excellent answer:* Grouped by *domain ownership* rather than by type — `parking/` owns everything specific to the slot grid and its modals, `charts/` are generic Recharts wrappers reusable by any page, `common/` is truly page-agnostic UI primitives (modals, toasts, badges), `layout/` is app-shell chrome (sidebars, topbars, protected routes) — this keeps a change to "how a slot renders" scoped to one folder instead of scattered.
- *Common mistakes:* Not being able to explain why any one component lives where it does when asked to justify a specific file's location.
- *Difficulty:* Easy

**Q58. Why do `context/`, `data/`, and `utils/` exist as three separate top-level folders instead of one `lib/` or `services/` folder?**
- *Why asked:* Tests whether the separation is deliberate (state vs. seed data vs. pure functions).
- *Excellent answer:* `context/` is React-coupled (hooks, providers), `data/` is pure seed/mock generation with zero React dependency (could be unit-tested or reused outside React entirely), `utils/` is stateless pure helper functions (formatting, id generation, math) — the separation signals which layer of the app a new contributor should touch for a given kind of change.
- *Common mistakes:* Treating the three folders as interchangeable "junk drawers" instead of describing the dependency direction between them.
- *Difficulty:* Medium

**Q59. Your `.oxlintrc.json` config file still exists in the repo, but `oxlint` was removed from `package.json` devDependencies and there's no `lint` script anymore. What happened there?**
- *Why asked:* Tests whether the presenter actually audits their own repo for consistency, not just feature completeness — a very findable inconsistency for any judge who opens the file tree.
- *Excellent answer:* Honest acknowledgment that `oxlint` was dropped (likely to simplify/lighten the dependency tree) but its orphaned config file was never cleaned up — a small, real housekeeping item, and a good instinct to flag it before a judge finds it first.
- *Common mistakes:* Not noticing the inconsistency exists, or bluffing that linting is still active.
- *Difficulty:* Medium

---

## 18. Deployment

**Q60. Since this is a pure Vite SPA with client-side routing, what happens if someone deep-links directly to `/app/parking` on a static host like Netlify or GitHub Pages without a rewrite rule configured?**
- *Why asked:* One of the most common real deployment bugs for React Router SPAs — a great practical test.
- *Excellent answer:* Without a catch-all rewrite (`_redirects` file / `netlify.toml` / Vercel's default SPA fallback), the host would return a real 404 from the server before React Router ever loads, since `/app/parking` isn't a real file on disk — needs `/* /index.html 200` style rewrite configuration.
- *Common mistakes:* Not knowing this is a required deployment step at all, or assuming `react-router-dom` "handles" server routing (it only handles client-side routing after `index.html` has already loaded).
- *Difficulty:* Medium

**Q61. Walk me through what `npm run build` actually produces and where the output goes.**
- *Why asked:* Baseline Vite/build-tooling literacy check.
- *Excellent answer:* `vite build` (per `package.json`'s `build` script) bundles and minifies to a `dist/` folder (already in `.gitignore`), generating hashed asset filenames for cache-busting, with `index.html` as the entry point referencing the built JS/CSS bundles.
- *Common mistakes:* Not knowing `dist/` is the output folder or that it's gitignored by design.
- *Difficulty:* Easy

**Q62. Are there any environment variables or secrets this app needs to deploy?**
- *Why asked:* Tests deployment readiness and awareness of what a real backend integration would require later.
- *Excellent answer:* None currently — no `.env` file, no API keys, since there's no backend or third-party API call anywhere in the codebase; the only "external" dependency is the Google Fonts `@import` in `index.css`, which requires network access at runtime but no secret.
- *Common mistakes:* Not noticing the Google Fonts import is the one external network dependency in an otherwise fully offline-capable app.
- *Difficulty:* Easy

---

## 19. Git & Team Collaboration

**Q63. Your README documents routes and demo credentials that no longer match the current code (e.g. `/app/find`, `/customer/history`, `employee/employee123`). How did that happen, and how do you prevent doc drift going forward?**
- *Why asked:* Extremely findable inconsistency for any judge cross-referencing README against the live demo — a real and current issue in this exact repo.
- *Excellent answer:* Honest answer: features were removed/restructured (Find Vehicle, Parking History, Mall Navigation pages deleted; employee logins changed to per-person credentials) faster than documentation was updated; going forward, treating README updates as part of the same commit/PR as the feature change (or generating docs from route config) would prevent drift.
- *Common mistakes:* Not noticing the README is stale at all, or claiming it's up to date when directly asked to verify a specific line against the code.
- *Difficulty:* Medium

**Q64. How did your team divide work across this codebase — by page, by layer (components vs. context), or by feature?**
- *Why asked:* Standard collaboration-process question; also indirectly tests whether one person actually built everything (common at hackathons).
- *Excellent answer:* Honest description of actual division of labor, referencing concrete areas (e.g. "one person owned the parking digital twin and context layer, another owned analytics/customer portal") — specific enough to be credible.
- *Common mistakes:* Vague "we all did everything together" with no specifics when pressed for who wrote what.
- *Difficulty:* Easy

**Q65. Show me your git log / commit history — does it tell a coherent story of how this was built?**
- *Why asked:* Judges use commit history to sanity-check the "we built this over the hackathon" narrative and spot single-giant-commit red flags.
- *Excellent answer:* Walks through actual commits chronologically, pointing at meaningful milestones (scaffold, design system, feature-by-feature) rather than one dump commit with a generic message.
- *Common mistakes:* One commit named "final version" with the entire codebase, or being unable to explain a specific commit when asked to open it live.
- *Difficulty:* Medium

---

## 20. Business Model

**Q66. Who pays for SmartPark AI, and how much would a mid-size mall realistically pay per month?**
- *Why asked:* Business-viability question every technical judge on a mixed panel will ask.
- *Excellent answer:* Names a buyer (mall operations/facilities management), a pricing model (per-floor or per-slot SaaS subscription, or flat per-location licensing), and a ballpark figure grounded in comparable facility-management software pricing rather than an arbitrary number.
- *Common mistakes:* "It would be free" or no pricing model at all.
- *Difficulty:* Medium

**Q67. What's the actual cost to the mall of *not* buying this — i.e., what's the ROI pitch?**
- *Why asked:* Tests whether the team can translate features into dollars/rupees saved.
- *Excellent answer:* Reduced attendant headcount or reduced per-shift overtime from faster assignment (`avgAssignTime` metric already tracked per employee), fewer customer complaints from "can't find my car" scenarios (mitigated by Find My Car), and potential incremental EV-charging revenue capture.
- *Common mistakes:* Restating features instead of translating them into a cost/revenue argument.
- *Difficulty:* Medium

**Q68. Is this a one-time sale, subscription, or usage-based model — and why?**
- *Why asked:* Tests basic SaaS business-model literacy.
- *Excellent answer:* Subscription (recurring value from live analytics and ongoing support/updates) is the standard, defensible answer for operational software like this, vs. a one-time sale that has no ongoing revenue or improvement incentive.
- *Common mistakes:* No opinion when asked directly to pick one.
- *Difficulty:* Easy

---

## 21. Competitor Comparison

**Q69. How is this different from a generic parking-management SaaS or a mall's existing CCTV/barrier-gate vendor software?**
- *Why asked:* Every judge will ask "why not just use what already exists" — you need a differentiator.
- *Excellent answer:* Names the actual differentiator honestly available in this project — a purpose-built, staff-first UX (smart recommendation + digital twin visualization) versus most incumbent systems being barrier-hardware-first with clunky, dated back-office UIs — while being honest this demo doesn't integrate real hardware (gates, sensors, ANPR cameras) the way incumbents do.
- *Common mistakes:* Claiming feature parity with real hardware-integrated systems (license-plate recognition, physical barrier control) that this project doesn't actually implement.
- *Difficulty:* Medium

**Q70. What stops an incumbent vendor from copying your "smart recommendation" feature in a quarter?**
- *Why asked:* Tests for a defensible moat, a standard VC-style question.
- *Excellent answer:* Honest answer for a hackathon project — the algorithm itself (sort by floor load + distance) isn't a defensible moat on its own; the real moat would be data accumulated over time (assignment outcomes, walking-time accuracy validated against real behavior) and integration depth with a specific mall's existing hardware, not the current codebase alone.
- *Common mistakes:* Claiming the sorting algorithm itself is a defensible/patentable moat.
- *Difficulty:* Hard

**Q71. If a competitor already has real-time camera-based occupancy sensors and you don't, why would a mall choose your solution?**
- *Why asked:* Forces acknowledgment of a real capability gap versus more mature competitors.
- *Excellent answer:* Positions this as complementary or a lower-cost entry point for malls without sensor budget — software-only operational tooling that a mall can pilot with existing staff before investing in hardware sensors, rather than claiming sensor-parity this project doesn't have.
- *Common mistakes:* Overclaiming real-time physical-world detection this app doesn't perform (all occupancy state here is manually staff-entered or simulated, not sensor-derived).
- *Difficulty:* Medium

---

## 22. Why Did You Choose This Technology Stack?

**Q72. Why Vite over Create React App or Next.js?**
- *Why asked:* Extremely common tooling-choice question.
- *Excellent answer:* Vite's fast dev-server HMR suits rapid hackathon iteration; Next.js's server-rendering/API-route features are unnecessary for a pure client-side, no-backend app, and CRA is effectively unmaintained/deprecated by the React team — Vite is the modern default for a CSR-only React app.
- *Common mistakes:* Not knowing CRA is deprecated, or not being able to name what Next.js would have added that isn't needed here.
- *Difficulty:* Easy

**Q73. Why Recharts instead of Chart.js, D3 directly, or Victory?**
- *Why asked:* Tests whether the charting library was chosen deliberately.
- *Excellent answer:* Recharts is React-idiomatic (components, not imperative canvas calls like Chart.js), built on D3 internally without requiring hand-rolled D3 scale/axis code, and its `ResponsiveContainer` handles the responsive-chart problem out of the box — a good fit for a component-composition-heavy React codebase.
- *Common mistakes:* Not knowing Recharts is SVG-based (not canvas), which has real implications for very large datasets (not a concern at this app's scale).
- *Difficulty:* Medium

**Q74. Why Framer Motion instead of plain CSS animations or a lighter library like `react-spring`?**
- *Why asked:* Tests animation-library trade-off awareness given how heavily Framer Motion is used (nearly every interactive component).
- *Excellent answer:* Framer Motion's declarative `initial`/`animate`/`exit`/`whileHover` API plus built-in `AnimatePresence` for exit animations (used extensively for toasts, modals, panels) would require significantly more hand-rolled CSS/JS orchestration otherwise — the trade-off is bundle size, which is acceptable for a judged demo but worth naming as a real cost.
- *Common mistakes:* Not knowing Framer Motion adds meaningfully to bundle size versus CSS-only animation.
- *Difficulty:* Medium

---

## 23. What Would You Change If You Had One More Month?

**Q75. If you had one month, would you spend it on a real backend or on polishing the current frontend further?**
- *Why asked:* Forces a real prioritization answer under a believable constraint.
- *Excellent answer:* Backend first, and specifically justifies why — multi-user real-time sync and real persistence are the actual blocker to any real pilot, whereas the frontend is already feature-complete for a demo.
- *Common mistakes:* "Polish everything" with no ranking.
- *Difficulty:* Easy

**Q76. What's the one piece of tech debt in this codebase you'd fix first, and why that one?**
- *Why asked:* Tests self-awareness of real weaknesses already present (several of which surfaced in this very Q&A: `skipFirstSave` dead code, unbounded `history` array, stale README, no version-checked localStorage schema).
- *Excellent answer:* Picks a real, specific one from the codebase (e.g. capping `history` growth, or removing the orphaned `.oxlintrc.json`) and explains the concrete risk it currently poses.
- *Common mistakes:* A vague non-answer ("clean up the code") instead of naming a specific file/line.
- *Difficulty:* Medium

---

## 24. Difficult Implementation Challenges

**Q77. What was the hardest bug to track down while building the parking digital twin?**
- *Why asked:* Standard "prove you actually built this" narrative question.
- *Excellent answer:* A strong, credible answer here is the seed-consistency issue behind the `seedRef`/`getSeed()` pattern (Q16) — describing how generating `floors` and `vehicles` from two separate calls to `buildInitialParkingState()` silently produced vehicles pointing at slot IDs from a different random layout, and how a shared lazy-seed ref fixed it.
- *Common mistakes:* A generic "CSS was hard" answer with no specific bug story.
- *Difficulty:* Medium

**Q78. Getting the "nearest available slot" recommendation to feel sensible (not just numerically correct) — what tuning did that take?**
- *Why asked:* Tests whether the heuristic in `recommendSlot` was tuned deliberately or is an untested first draft.
- *Excellent answer:* Describes iterating on `distanceScore` weighting (row-index × 25 + slot number) so Row A always reads as "closer" than Row D regardless of floor, and ranking floors by occupancy-then-level so a nearly-full ground floor correctly routes new arrivals upstairs instead of cramming them in.
- *Common mistakes:* Not being able to explain why row order (`ROW_ORDER = ['A','B','C','D']`) specifically encodes distance-from-entrance.
- *Difficulty:* Hard

**Q79. What was the trickiest part of getting the live simulation to feel "alive" without looking chaotic or unrealistic?**
- *Why asked:* Tests the actual tuning work behind `performRandomAction`'s probability logic.
- *Excellent answer:* Balancing entry/exit probability so occupancy neither flatlines nor oscillates wildly — describes the occupancy-ratio-aware weighting (favor exits more as occupancy rises) and the more recent hard 70% ceiling added specifically because the earlier probabilistic-only approach could still drift to appearing "100% full" given enough ticks.
- *Common mistakes:* Not knowing the cap was a deliberate fix for a real, previously-observed bug (the mall genuinely could hit ~100% occupied before the `MAX_OCCUPANCY_RATIO` guard was added).
- *Difficulty:* Hard

---

## 25. Edge Cases

**Q80. What happens if an attendant tries to "Mark Exit" on a slot that has no vehicle record (data got out of sync)?**
- *Why asked:* Tests defensive coding against inconsistent state.
- *Excellent answer:* `markExit` explicitly checks `if (!vehicle) return { success: false, message: 'No vehicle record for this slot.' }` before doing anything destructive — a guarded, non-crashing failure path.
- *Common mistakes:* Assuming this can never happen instead of pointing at the actual guard clause that handles it.
- *Difficulty:* Medium

**Q81. A reserved slot has `arrivalTime: null` by design. What happens if you call `calculateFee`/`minutesSince` on that reservation before it's checked in?**
- *Why asked:* Tests a specific real edge case in the fee-calculation utility against reserved (not-yet-arrived) vehicles.
- *Excellent answer:* Call sites guard against this explicitly — `SlotDetailsPanel` only renders duration/fee for `isOccupied`, not `isReserved`, and `markExit`/`checkInReservation` both check `vehicle.arrivalTime` truthiness before computing duration — `minutesSince(null)` would otherwise compute against `new Date(null)` (epoch 1970), producing a nonsensical multi-decade duration if ever called unguarded.
- *Common mistakes:* Not knowing what `new Date(null)` evaluates to (it's epoch time, not "invalid date" or zero) — a great trap for exposing shaky JS Date fundamentals.
- *Difficulty:* Hard

**Q82. What happens if `recommendSlot` is called when literally every slot on every floor is occupied or reserved?**
- *Why asked:* Boundary-condition test on the core recommendation algorithm.
- *Excellent answer:* The `for (const floor of rankedFloors)` loop finds no floor with any `available` slot in its candidate pool on any iteration, falls through, and the function returns `null` — callers (`AssignVehicleModal`, `SimulationContext.performRandomAction`) both explicitly check for a falsy `rec`/`recommendation` before acting, so this fails gracefully rather than throwing.
- *Common mistakes:* Not tracing that every call site actually null-checks the return value.
- *Difficulty:* Medium

**Q83. Two employees are logged into two different browsers and both open the Assign Vehicle modal on the same available slot at the same moment. What actually happens?**
- *Why asked:* Concurrency edge case unique to a no-backend, multi-browser-instance demo.
- *Excellent answer:* Whichever `assignVehicle` call resolves its local state update first "wins" in that browser; the other browser has no way to know the slot was taken until its own next interaction or reload re-reads (it doesn't even re-read automatically, since there's no polling or cross-tab sync) — a real limitation of the client-only architecture, not a bug so much as a scope boundary.
- *Common mistakes:* Claiming any conflict resolution exists when none does.
- *Difficulty:* Hard

---

## 26. Code Quality

**Q84. Is there a consistent code style enforced across the project (formatting, naming, import order)?**
- *Why asked:* Baseline code-quality process question.
- *Excellent answer:* Honest assessment — no Prettier/ESLint config is currently active in `package.json` (oxlint was removed), so consistency comes from manual discipline (consistent PascalCase components, camelCase functions, one-component-per-file) rather than tooling; naming this gap honestly is stronger than pretending a linter runs.
- *Common mistakes:* Claiming a linter enforces style when `package.json` has no lint script at all.
- *Difficulty:* Medium

**Q85. Are there any components in this codebase that are doing too much — mixing data-fetching-equivalent logic, business logic, and presentation in one file?**
- *Why asked:* Tests separation-of-concerns awareness against a real file.
- *Excellent answer:* `LoginPage.jsx` is a fair example — it owns form state, the 500ms fake-latency `setTimeout`, role-based redirect logic, *and* all the JSX/animation — a stronger split would extract the auth-submission logic into a custom hook (`useLoginForm`), though at this size it's still readable as one file.
- *Common mistakes:* Claiming every file is perfectly separated with no example when pressed to name one.
- *Difficulty:* Medium

**Q86. Your CSS is split into 12+ files all imported into one `index.css`. Why not CSS Modules, styled-components, or Tailwind?**
- *Why asked:* Tests whether the plain-CSS architecture choice was deliberate.
- *Excellent answer:* Design-token-driven plain CSS (custom properties in `tokens.css`) avoids a build-step/runtime dependency (styled-components' runtime cost, Tailwind's utility-class verbosity in JSX) while still getting consistent theming via CSS variables consumed identically by every feature stylesheet — a legitimate, lightweight choice for a project this size, though it does mean no automatic scoping (class name collisions are prevented by naming discipline, not tooling).
- *Common mistakes:* Not being able to name the actual risk (global class name collisions) that CSS Modules/styled-components would have prevented automatically.
- *Difficulty:* Medium

**Q87. `generateId()` combines `Date.now()`, `Math.random()`, and an incrementing module-level counter. Why not just use `crypto.randomUUID()`?**
- *Why asked:* Direct code-reading question with a legitimate "why not the obvious built-in" angle.
- *Excellent answer:* `crypto.randomUUID()` requires a secure context (HTTPS or localhost) and wasn't guaranteed available across every target browser/environment at the time of writing; the hand-rolled combination of timestamp + random + counter is collision-resistant enough for a single-browser demo session without that compatibility risk — though `crypto.randomUUID()` would be the better choice in a modern-browsers-only production deployment.
- *Common mistakes:* Not knowing `crypto.randomUUID()` exists as the more "correct" modern alternative at all.
- *Difficulty:* Medium

---

## 27. Testing

**Q88. What's your test coverage — unit, integration, or end-to-end?**
- *Why asked:* Every judge asks this; hackathon projects almost universally have zero, so the honest answer plus a concrete follow-up plan matters more than pretending otherwise.
- *Excellent answer:* Zero automated tests currently exist in the repo (no `__tests__`, no testing library in `package.json`); the highest-value first tests would be pure-function unit tests on `utils/format.js` (`calculateFee`, `minutesSince`) and `data/analyticsSeed.js`/`data/parkingSeed.js` generators, since they're framework-independent and easy to test in isolation with Vitest.
- *Common mistakes:* Claiming any test coverage exists when a judge can `grep` the repo and find none.
- *Difficulty:* Easy

**Q89. If you had to write one test right now in front of us, which function would you pick and what would you assert?**
- *Why asked:* Puts the "we'd add tests" answer under immediate pressure.
- *Excellent answer:* `calculateFee` is the best pick — deterministic, pure, no React/DOM dependency — asserting `calculateFee(oneHourAgoISOString) === 40` and `calculateFee(ninetyMinutesAgoISOString) === 70` directly verifies the round-up-to-next-hour billing rule.
- *Common mistakes:* Picking a component that requires React Testing Library setup and mocked context providers as the "quick" first test — much higher friction than starting with a pure utility function.
- *Difficulty:* Medium

**Q90. How would you test the `recommendSlot` algorithm's correctness without a human eyeballing the result?**
- *Why asked:* Tests whether "smart recommendation" can be validated programmatically, tying testing back to the headline feature.
- *Excellent answer:* Construct a known floor/slot fixture (mock a couple of floors with specific occupied/available slots), call `recommendSlot({ vehicleType })`, and assert the returned `slotId` matches the expected nearest-available slot per the known `distanceScore` ordering — fully testable since the function is pure given a floors array, aside from reading it from closure over React state (would need slight refactor to accept floors as a parameter for easy unit testing).
- *Common mistakes:* Not noticing `recommendSlot` currently closes over component state rather than accepting `floors` as an argument, which is exactly the kind of coupling that makes a function harder to unit test in isolation.
- *Difficulty:* Hard

---

## 28. Live Demo Failure Recovery

**Q91. Your Wi-Fi drops mid-demo. Does anything in this app actually stop working?**
- *Why asked:* Standard live-demo risk question — judges want to see composure and a real answer.
- *Excellent answer:* Almost nothing breaks functionally since there's no backend API dependency; the one real risk is the Google Fonts `@import` in `index.css` failing to load without network, which degrades to the browser's fallback sans-serif font stack rather than breaking layout or functionality.
- *Common mistakes:* Not knowing about the Google Fonts network dependency at all.
- *Difficulty:* Medium

**Q92. Presentation Mode is running and a judge asks you to pause it mid-sentence — can you, cleanly, without breaking anything?**
- *Why asked:* Tests live command of the actual "Start Demo" feature under real-time pressure.
- *Excellent answer:* Yes — clicking the same toolbar/topbar toggle calls `togglePresentation()`, which flips `presentationMode` off; the `useEffect` scheduling loop picks up the new (much longer) ambient delay on its next cycle, and any in-flight modal/panel state is untouched since simulation actions and manual actions share the same `assignVehicle`/`markExit` functions.
- *Common mistakes:* Panicking or not knowing where the toggle lives (`Topbar.jsx` and also `DashboardPage`'s "Start Demo" button, plus the Command Palette `demo` entry — three different places to stop it).
- *Difficulty:* Easy

**Q93. A judge asks you to reset the entire demo to a clean state right now, live. What do you actually do?**
- *Why asked:* Practical readiness check — a very likely real request.
- *Excellent answer:* Open dev tools → Application → clear `localStorage` for the site (all keys are prefixed `smartpark_` per `STORAGE_KEYS`, easy to identify), then reload — `ParkingProvider` finds no `persisted` state and regenerates a fresh seed via `buildInitialParkingState()`.
- *Common mistakes:* Not knowing this is possible at all, or not knowing the storage key prefix to look for.
- *Difficulty:* Easy

**Q94. What if, live on stage, you accidentally exit every single occupied vehicle and the floor looks completely empty — how do you recover without a page reload?**
- *Why asked:* Tests recovery composure and whether reseeding requires a full reload or not.
- *Excellent answer:* There's currently no in-app "reset to seed" action exposed in the UI — recovery requires either manually re-assigning a few vehicles via "Assign Vehicle" to make the floor look populated again, or clearing `localStorage` and reloading (Q93) — a good, honest answer acknowledges the missing one-click reset as a real gap worth fixing before the next demo.
- *Common mistakes:* Claiming a "reset" button exists in the UI when it doesn't currently.
- *Difficulty:* Medium

---

## 29. AI-Generated Code Questions

**Q95. Which parts of this codebase were AI-assisted, and how did you verify the AI-generated logic was actually correct?**
- *Why asked:* Increasingly standard question at any modern hackathon, asked neutrally rather than as an accusation.
- *Excellent answer:* Honest, specific answer about which parts had AI assistance (e.g. scaffolding boilerplate, CSS) versus which logic (the recommendation algorithm's exact weighting, the occupancy-cap fix) was reasoned through and verified by manually tracing test scenarios (e.g. checking `recommendSlot` picks Row A over Row D, checking `calculateFee` rounds correctly at the hour boundary) rather than trusting output blindly.
- *Common mistakes:* Either denying any AI assistance implausibly, or being unable to explain *any* piece of "your own" logic when asked to walk through it live — the real test is whether the presenter understands the code regardless of who typed it first.
- *Difficulty:* Medium

**Q96. If an AI tool generated the `recommendSlot` function, how do you know the distance/occupancy-weighting logic is actually good, and not just plausible-looking?**
- *Why asked:* Direct test of critical evaluation skill over AI output, on the app's single most "clever" piece of logic.
- *Excellent answer:* Describes manually verifying specific cases — a Row A slot on a quiet floor should always win over a Row D slot on a busy floor, an EV vehicle type should only ever be routed to `type === 'ev'` slots — and pointing at the actual fallback branch (`if (!pool.length && !needsAccessible) pool = candidates`) as evidence of having reasoned about the failure mode, not just accepted a first draft.
- *Common mistakes:* Not being able to explain *why* the algorithm ranks floors by `level` before occupancy, or any other specific ordering choice, when asked to defend it.
- *Difficulty:* Hard

**Q97. Walk me through one bug you personally found and fixed in AI-assisted or generated code during this project.**
- *Why asked:* The single best question for separating "understood and reviewed" from "pasted and shipped."
- *Excellent answer:* The seed-consistency bug (Q16/Q77) is a strong, concrete, real example already present in this codebase's history — describing the symptom (vehicles pointing at nonexistent or mismatched slots), the root cause (two independent random seed generations), and the fix (`seedRef`/`getSeed()` lazy singleton).
- *Common mistakes:* No concrete example at all, or a vague "we fixed some bugs" non-answer.
- *Difficulty:* Medium

---

## 30. Deep Code-Specific Questions (Based on Actual Implementation)

**Q98. In `SimulationContext.performRandomAction`, why does the exit-probability check use `occupancyRatio > 0.55 ? Math.random() < 0.6 : Math.random() < 0.35` — where did those specific numbers come from?**
- *Why asked:* The deepest possible test — does the presenter know their own tuning constants or just that "some probability logic exists"?
- *Excellent answer:* These are hand-tuned thresholds balancing visual realism: below 55% occupancy, entries should dominate over exits (35% exit chance) so the demo visibly fills up; above 55%, exits become more likely (60%) so it breathes rather than monotonically climbing — combined with the hard `atCap` override at `MAX_OCCUPANCY_RATIO` (70%) as an absolute ceiling regardless of the probabilistic roll.
- *Common mistakes:* Not knowing these are tunable magic numbers at all, or claiming they came from some formal model rather than manual tuning.
- *Difficulty:* Hard

**Q99. In `ParkingContext.recommendSlot`, explain exactly what `pool = candidates` does on the line right before the `needsAccessible`/`wantEv` checks, and why it's immediately overwritten in every branch.**
- *Why asked:* Tests literal line-by-line code comprehension, not just conceptual understanding of the feature.
- *Excellent answer:* `let pool = candidates` is a default/fallback assignment that every subsequent `if`/`else if` branch immediately overwrites with a filtered subset (accessible-only, EV-only, or standard-only) — it only actually matters if none of the three conditions were true, which can't currently happen since the branches are exhaustive (`if / else if / else`) — technically redundant but defensively written.
- *Common mistakes:* Not noticing the line is effectively dead in current logic since the `if/else if/else` chain is exhaustive.
- *Difficulty:* Hard

**Q100. In `DashboardPage`, the "Peak Hour" stat tile is written as `<StatTile value={0} format={() => stats.peakHour} .../>`. Why pass `value={0}` to a component whose whole purpose is animating a numeric value?**
- *Why asked:* The single most specific "did you actually write and understand this exact line" question available in the codebase — a perfect closer.
- *Excellent answer:* `StatTile`/`AnimatedNumber` are built around `useAnimatedCounter` tweening a *number* toward a target; `peakHour` is a formatted string ("2 PM"), not a number, so there's nothing meaningful to animate — passing `value={0}` (constant, so the counter never actually tweens after mount) and using the `format` callback to ignore the animated number entirely and return the real string is a workaround to reuse the `StatTile` shell for a non-numeric stat, rather than building a separate component for one tile.
- *Common mistakes:* Not being able to explain why `value={0}` specifically (as opposed to any other placeholder), or not noticing `format` completely ignores its numeric argument here.
- *Difficulty:* Hard

---

## Top 30 Most Likely Questions in a Real Hackathon Round

Ranked by how likely a typical judging panel is to actually ask them in a 5–10 minute Q&A, given this
project's specific strengths (visual polish, live simulation) and specific exposed weaknesses (no backend,
no tests, stale README, dead code, plaintext passwords).

1. **Q7** — Trace the full data flow of assigning a vehicle, end to end.
2. **Q39** — Plaintext passwords in `users.json` — what's wrong with that?
3. **Q8** — Why no backend at all?
4. **Q88** — What's your test coverage?
5. **Q63** — Your README is out of date — why, and how do you prevent that?
6. **Q17** — What does `skipFirstSave` actually do? (unused code trap)
7. **Q5** — Why call it "smart" recommendation — where's the actual logic?
8. **Q40** — What stops someone from editing `localStorage` to fake a manager login?
9. **Q43** — What breaks at 2,000 slots instead of 400?
10. **Q95** — Which parts were AI-assisted, and how did you verify them?
11. **Q100** — Why `value={0}` on the Peak Hour stat tile?
12. **Q59** — Orphaned `.oxlintrc.json` with no linter installed — what happened there?
13. **Q66** — Who pays, and how much?
14. **Q69** — How is this different from existing parking-management vendors?
15. **Q9** — Why does Context provider order matter in `AppProviders`?
16. **Q16** — Why the `seedRef`/`getSeed()` lazy-singleton pattern?
17. **Q93** — Reset the whole demo to a clean state, live, right now.
18. **Q60** — What happens deep-linking to `/app/parking` on a static host with no rewrite rule?
19. **Q14** — Why Context API instead of Redux/Zustand?
20. **Q54** — What happens with stale/partial `localStorage` from an older data shape?
21. **Q45** — `history` never gets trimmed — what happens after a month of use?
22. **Q77** — Hardest bug you personally tracked down?
23. **Q19** — What happens if a customer manually navigates to `/app/parking`?
24. **Q42** — Is manager-only route protection enforced anywhere but the client?
25. **Q27** — At what data size does full-state `localStorage` writing become a real problem?
26. **Q4** — Why a visual digital twin instead of a simple table?
27. **Q84** — Is there a consistent lint/format standard enforced?
28. **Q91** — Wi-Fi drops mid-demo — does anything break?
29. **Q56** — Two tabs assign the same slot at once — what happens?
30. **Q46** — One more sprint — what's the highest-leverage thing you'd build?
