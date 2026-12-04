# Minimal Lift — Current Functionality & Status

**App:** Minimal Lift v1.1.0 (`app.json`, `package.json`, `constants/config.ts` all agree)
**Stack:** Expo SDK 55 · React Native 0.83 · React 19 · TypeScript strict · expo-router · expo-sqlite · Zustand
**Shape:** 100% local-first. No accounts, no backend, no cloud sync. The whole app is one SQLite file on the phone.
**Verified:** `npx tsc --noEmit` → **exit 0**. That is the only automated check in the repo — no lint, no tests, no formatter. Native behaviour has not been exercised on a device (see §9).

---

## 1. TL;DR

You build **routines** ("charts" = Push Day, Pull Day…), each holding an ordered list of **free-text exercises**. You open a routine, log **sets** (weight × reps), tick them off, and finish. A finished workout becomes a **session** with numbered history, PRs, a heatmap, volume, optional body weight and optional progress photos. Any session can become a 9:16 **share card**, and everything can leave as a JSON backup or a CSV.

Single user, single device, offline. The only paid surface is Pro (Android billing), and every Pro check is a *feature* gate — launch is never blocked.

---

## 2. The user journey

### First launch
1. Native splash → `SplashScreen.preventAutoHideAsync()` at module scope. `app/_layout.tsx` gates on `useFonts()` + `initDatabase()`.
   - Failure → "Couldn't start Minimal Lift" with **Try again** (`initAttempt` bump). Nothing is deleted.
2. DB opens (`minimal_lift.db`, WAL, `PRAGMA foreign_keys=ON`), pending migrations run in transactions, `app_meta` defaults are seeded.
3. Preferences hydrate from `app_meta`; `normalizeSessionNumbers()` repairs counters; `getCharts()` fills the store; an interrupted workout is restored from `active_session_id`.
4. Destination is decided **only** by local flags: `!onboarding_complete → /onboarding`, else `!tutorial_complete → /tutorial`, else the tabs. Billing resolves in the background and can never gate the router.
5. `afterLaunch()` runs off the critical path: notification channel, rest-alert watcher, reminder re-registration, notification-tap deep link, portrait lock, empty-session cleanup, orphan-photo sweep (3 s delay).

### Onboarding (`app/onboarding.tsx`) — 4 swipeable pages
`LOCAL-FIRST TRAINING LOG` / **"Lifting, without the noise."** → `WHY IT FEELS DIFFERENT` / **"Numbers that do the work for you."** (plate math, background rest, meaningful PRs) → `PROGRESS YOU CAN SEE` / **"Proof, not vibes."** (consistency, photos, share) → `READY WHEN YOU ARE` / **"Yours, not ours."** (local data) with a **kg / lb picker** and **Get started**.

Onboarding sells the product only — it does **not** teach the interface; the Guide (`app/tutorial.tsx`) does that. **Skip** is available in the brand bar on every page and marks both onboarding and tutorial complete so the user lands straight on the tabs. **Get started** writes `onboarding_complete=1`, then forwards to `/tutorial` unless the tutorial is already done.

### Tutorial / Guide (`app/tutorial.tsx`) — 8 illustrated chapters
1. `01 · THE LIFT TAB` — hero, Start, rail, 3-dot menu, LIFETIME, archived row
2. `02 · BUILD A ROUTINE` — naming, suggestions, exercise menu, spelling, archive, free cap
3. `03 · LOG A WORKOUT` — start, last time, inputs, ticking, sets, finishing
4. `04 · REST & BACKGROUND` — auto rest, +15s/Skip/Plates, default, notifications, resume, banner
5. `05 · WORKOUT TOOLS` — plate calculator and the rest of the in-workout tools
6. `06 · PROGRESS` — heatmap, lift charts, PRs, muscle split, body weight, sessions
7. `07 · SHARE CARDS` — the 9:16 card, background photo, save/share
8. `08 · DATA & PRIVACY` — JSON backup, CSV export, import, replace vs merge, archive vs delete, wipe

Each chapter has a live `DemoFrame` preview and a step list; completion is stored as `tutorial_complete`. Reachable any time from **Settings → Guide**, with `?from=settings` deep-linking to a topic via `TOPIC_CHAPTER`.

### Lift tab (`app/(tabs)/index.tsx`)
- **Hero card** = the routine trained *most recently* (ties fall back to manual order): session number, last-trained date, up to 3 exercise chips, **Start Workout**.
- **START IS GATED:** `requestWorkoutStart()` runs first. A *definitive* free install with >3 active routines gets the downgrade picker instead of the workout (resuming a live session always passes).
- **Active routines rail** = every active routine except the hero. `AddRoutineCard` ("+ New") is rendered **first on the left**, followed by the routine tiles.
- **"View all ›"** sits on the rail header with no PRO badge. It stays a free-tier gate: a definitive free install meets `PaywallModal variant="routine"`; Pro opens `app/routines.tsx`.
- **Lifetime card** = Sessions (global finished count), Sets (all completed sets), Volume (last finished session's `Σ weight×reps`).
- **Archived routines** are a single quiet row *below* the Lifetime card ("Archived routines · N ›"). It is deliberately separated from add/open so restoring is never a mis-tap.
- There is **no plate-calculator control on the Lift tab** — plates live inside a workout and in the Guide.
- Menu (hero or tile): History · Move Up · Move Down · Rename · Archive · Delete Chart · Cancel.
  - **Archive** refuses the last remaining active routine ("Keep at least one routine active") and never deletes anything.
  - **Delete Chart** is a destructive confirm → FK cascade wipes exercises, sessions, sets and photo rows; orphan photo files are unlinked immediately.
- **New routine**: name modal → `createRoutine(name)` → `insertChartIfUnderLimit()` (count + insert in one exclusive transaction). At the free cap it closes the modal and opens the routine paywall with the typed name preserved for after purchase.

### Workout screen (`app/workout/[chartId].tsx`)
1. **Opening the screen creates nothing.** It builds an in-memory draft (`session: null`), loading the routine's exercises and each exercise's "last time" sets.
2. Add exercise via `+ Add Exercise` → name input + suggestions (recent DB names + static `EXERCISE_LIBRARY`). A duplicate name in the chart is blocked (case/whitespace-insensitive); `createExercise` returns the existing row instead of inserting. The picker writes plain names only.
3. **Start Workout** → creates the `sessions` row and the wall-clock `startedAt`, starts the global timer, saves the resume pointer (`active_session_id` + `active_workout_started_at`), starts the foreground service, keeps the screen awake.
   - Logging a set *also* creates the session (same `ensureSession()`), so a set logged from a draft is never lost.
4. Per exercise: weight/reps inputs (kg/lbs at the boundary, kg in storage), tick to complete (starts the rest countdown only on the *transition to done*), `×` deletes the set, `+ Add Set` copies the last set's weight/reps, header shows the primary muscle from the catalogue (or nothing for free-text names).
5. Exercise 3-dot menu: Move Up · Move Down · Rename · Plate Calculator · Delete Exercise · Cancel.
   - Move/rename persist immediately to `exercises`.
   - **Plate Calculator** seeds from this exercise's heaviest set today, else last session; "Apply" writes the *achievable* load onto the first uncompleted set.
6. **Only one workout at a time.** Opening another chart while a session is live shows "Workout in progress" → **Resume workout** or **Discard** (confirm → deletes that session + its sets).
7. **Finish** (confirm) → `finishSession()` stamps `finished_at`, renumbers completed sessions 1..n, syncs `total_session_count`, clears the store + resume pointer, stops the service and replaces the route with `/post-workout/[id]`. A draft with no session just goes back.
8. **Archived routine deep link**: an in-progress session may finish; a fresh visit shows "This routine is archived" → back to routines (history is untouched).
9. Timer banner shows routine name + `MM:SS`, plus a rest row (`Rest 1:30`) with **Plates · +15s · Skip**.

### Post-workout (`app/post-workout/[sessionId].tsx`)
- Summary: **SESSION n** (global number), duration, completed sets only, volume in your unit, routine name.
- **Body Weight card**: visible when `prompt_session_weight=1` or a weight already exists. Saving writes *twice* — `sessions.body_weight` and a `body_weight` row (so History can show it and Progress can chart it).
- **Photos**: camera or library per slot. Files are copied into the documents dir as `progress_<ts>.jpg` and **staged in memory** until **Done**. Free cap = 2 *added* photos per session; adding past that opens the photos paywall. Retakes/removals are free. Staged files are unlinked on Skip/Back/unmount so the DB never points at nothing.
- **Done** writes `session_photos` in capture order (skipping files the OS removed) → tabs. **Skip** leaves everything unsaved.
- **Share** (header, push not replace) opens the card while keeping staged photos alive.

### Share card (`app/share/[sessionId].tsx`)
- Renders a real **1080×1920** `StoryCard` off-screen at the design grid and captures it 1:1 with `react-native-view-shot` (no upscaling, no blur).
- Card data: routine, session #, date, duration, completed sets, volume, heaviest lift, PB count.
- **Share** → OS share sheet (PNG). **Save** → media library (write-only permission). Both are **free for everyone**; only a **custom background photo is Pro**. The photo is framed in a 9:16 crop modal (`expo-image-manipulator` `cropRect`), so the card only ever receives the cropped file. Capture is double-tap locked behind a ref.

### Progress (`app/(tabs)/progress.tsx` + `hooks/useProgress.ts`)
Data path: 2 flat queries (finished active-routine sessions + joined completed sets), photos, unified body weights → one in-memory pass in `lib/analytics/progressStats.ts`. Archived routines are excluded at the query layer.
- Scope pills: **All** (unifies exercises across routines by normalized name) or a single routine (addresses by exercise id).
- **Consistency** heatmap: free = last 4 weeks; Pro = full lifetime grid + all-time stats sheet. Rows are Mon–Sun, shading by set count; tapping a day shows its sessions and a share link.
- **Lift Progression**: per-lift chart with metric toggle — Est. 1RM (Epley), Heaviest, Volume.
- **Recent PRs**, **Muscle Split**, **Body Weight** (chart + quick-add modal → `body_weight` row), **Recent Sessions** (3, expandable, share per session) with **View all history** → `/history/[chartId]` (falls back to the last-trained routine in "All" scope).
- **Photos** button = gallery with per-session filter chips and a full-screen viewer. Archived routines' photos vanish here without deleting files.
- Empty state when there are no routines and no sessions.

### History (`app/history/[chartId].tsx`)
Session list (newest first) from `getSessionHistory()` — completed sets only, grouped per exercise, with total sets + volume. Resolves archived routine ids, so archived history still opens. Expand/collapse per session.

### Settings (`app/(tabs)/settings.tsx`)
Five sections: **Membership**, **Workout**, **Appearance**, **Routines & Data**, **Danger Zone**. Full table in §5; the Guide and Privacy Policy links live at the top/bottom of the screen.

---

## 3. Core workflows (write paths)

| Flow | What is written | Where |
|---|---|---|
| Create routine | `charts` row, `order_index = MAX+1` (counted across archived too), atomic under the free cap | `createRoutine` → `insertChartIfUnderLimit` |
| Add exercise | `exercises` row (`order_index = existing.length`); duplicate returns the existing row | `createExercise` |
| Start workout | `sessions` row (`session_number=0`, `finished_at NULL`) + `app_meta.active_session_id` + `active_workout_started_at` | `ensureSession` / `persistActiveSession` |
| Add set | `sets` row (`set_number = count+1`, `completed=0`) | `addSet` |
| Tick set | `sets.completed` toggled | `toggleSetCompleted` |
| Finish | `sessions.finished_at`, then **all** completed sessions renumbered 1..n by `started_at`, `app_meta.total_session_count` synced | `finishSession` → `normalizeSessionNumbers` |
| Discard | `sets` of that session deleted, session deleted **only if unfinished** | `deleteSessionAndSets` |
| Body weight | `sessions.body_weight` + `body_weight` row | `setSessionBodyWeight`, `addBodyWeightEntry` |
| Photo | file in documents dir + `session_photos` row (`photo_index` sequential) | `addSessionPhoto` |
| Archive | `charts.archived=1`, `archived_at=now` — **no row deleted** | `archiveChart` |
| Restore | `archived=0`, `archived_at=NULL`, only if a free slot exists | `tryUnarchiveChart` |
| Delete routine | `DELETE FROM charts` → cascades exercises → sessions → sets → photo rows | `deleteChart` |

**Weights are kilograms everywhere in SQLite.** Conversion happens only at the UI boundary (`lib/units.ts`: `toStoredWeight`, `toDisplayWeight`, `formatWeight`, `formatVolume`).

---

## 4. Freemium: every gate, precisely

| Feature | Free | Pro | Enforced at |
|---|---|---|---|
| Active routines | **3** (strict) | unlimited | `insertChartIfUnderLimit` / `tryUnarchiveChart` |
| Archived routines | unlimited, restorable when a slot exists | unlimited | Archived Routines sheet → paywall at the cap |
| Logging, history, charts, PRs | unlimited | unlimited | — |
| Consistency heatmap | last **4 weeks** | lifetime grid + all-time sheet | `ConsistencyCard` → `variant="consistency"` |
| Progress photos | **2 added per session** (existing never hidden) | unlimited | post-workout → `variant="photos"` |
| Share card | full card, save + share | + custom background photo | share screen → `variant="share"` |
| "View all" routines gallery | paywall | grid | `app/routines.tsx` → `variant="routine"` |

- Gate logic: only a **definitive** free status blocks. `loading` and `offline-expired` behave like Pro (optimism for payers).
- **Downgrade gate** (`RoutineDowngradeGate`, mounted in the root layout): a definitive free verify with >3 active routines presents "Keep 3 Active Routines". Archiving is the *only* outcome — nothing is deleted. **Later** defers the sheet, but every workout entry point re-presents it via `requestWorkoutStart` until resolved.
- Grandfathering: `routine_free_allowance` is seeded once (`max(3, activeCount)` for free, `3` for Pro) but is **informational only** — enforcement reads `FREE_ROUTINE_LIMIT = 3`.
- Billing (`lib/store/useSubscriptionStore.ts`): RevenueCat, entitlement `pro`, Android only, anonymous user, AsyncStorage cache + reviewer override, 10 s startup timeout, statuses `loading | active | inactive | offline-expired`. `loadOfferings()` accepts `current.monthly` or falls back to any purchasable package in `current.availablePackages`, so a custom offering layout can still charge.
- **Reviewer pass:** tap the **"PRO"** word in the paywall eyebrow **7 times** (each tap within 2 s of the last) → code sheet opens → `ML2026!Review#9842` sets a local override (`minimal_lift.subscription.override`) that outranks RevenueCat for that install. Deleting all data calls `clearOverride()`, which drops the pass and re-asks RevenueCat.
- **iOS resolves to `active`** because billing is skipped off Android → **every Pro feature is unlocked for free on iOS**.

---

## 5. Settings reference (what it changes, where it is saved)

| Row | Options | Persisted as | Effect |
|---|---|---|---|
| Units | KG / LBS | `app_meta.weight_unit` | display-only conversion everywhere; storage stays kg |
| Bar Weight | 20/15/10 kg · 45/35/25 lb | `app_meta.bar_weight_kg` / `bar_weight_lbs` | plate calculator base; per-unit on purpose (a 45 lb bar is never 44.1 lb) |
| Plate Inventory | toggle each plate | `app_meta.plate_inventory_kg` / `..._lbs` (JSON) | solver only uses enabled plates; unknown sizes drop, missing defaults to enabled |
| Rest Timer | Off / 60 / 90 / 120 / 180 s | `app_meta.rest_seconds` | auto-start countdown on set completion; `0` = off |
| Reminders | weekdays + 15-min-step time | `app_meta.training_reminders` (JSON) | one repeating weekly local notification per day; re-registered every launch; dropped if permission denied |
| Post-Workout Weight | on/off | `app_meta.prompt_session_weight` | shows the body-weight card after a workout |
| Theme | System / Dark / Light | `app_meta.theme` | app-wide palette |
| Archived Routines | count → sheet | — | restore (cap-checked) or paywall |
| Backup & Export | JSON / CSV | files in the **cache dir** → OS share sheet | JSON = full app snapshot; CSV = one row per set in your unit |
| Import Workouts | JSON / Strong / Hevy / ML CSV | see below | |
| Delete All Data | type-to-confirm dialog | wipes rows + photo files + Pro override → `/onboarding` | see gaps in §9 |
| Manage subscription | iOS: App Store URL · Android: Play Store URL | — | — |
| Restore purchases | Android only | RevenueCat | iOS shows "managed by the App Store" toast |
| DEV TOOLS (only `__DEV__`) | Simulate Pro on/off | in-memory | forces the resolved tier for testing every gate |

**Delete All Data** requires typing `DELETE-ALL-MY-DATA-FULLY` into the confirm dialog; the destructive button stays disabled until the phrase matches. The dialog copy states that it also clears any saved Pro access, and the handler calls `clearOverride()` after the wipe.

**Backup & Export**
- JSON: `getBackupSnapshot()` → `format: "minimal_lift_backup"`, `format_version: 2`, `schema_version`, `charts`, `exercises`, `sessions`, `sets`, photo **metadata only**, `app_meta`. Written to cache as `minimal-lift-backup-<timestamp>.json`; old exports are purged.
- CSV: `date, chart, exercise, set, weight_<unit>, reps, completed`, UTF-8 BOM for Excel, RFC-4180 quoting.

**Import Workouts** (one row, three formats)
- **JSON backup** → validated fully before any write (format, version ≤ current schema, id shapes, 25 MB cap) → choose **Merge** (`mergeBackupSnapshot`) or **Replace** (`replaceAllDataWithSnapshot`, destructive confirm).
- **CSV** (Strong / Hevy / Minimal Lift) → preview sheet: detect header unit, ask KG|LBS when unsure, show session/set/routine counts → "Import N workouts" → `mergeWorkoutImport`.
- Merge is **insert-only**, in **one exclusive transaction**: routines matched by normalized name, exercises reused per routine, sessions deduped by fingerprint `routine + startedAt(minute) + completedSetCount`, body weights deduped by calendar day. Free overflow becomes **Archived Routine Capsules** (ranked by latest session) and an explanation sheet opens instead of a paywall. Photos are not importable (no files in the export).

---

## 6. Data model & storage

**File:** `minimal_lift.db` (documents dir), WAL, foreign keys ON. The schema version lives in `PRAGMA user_version` (**currently 5**); `app_meta.schema_version` is an informational mirror only.

| Table | Columns | Notes |
|---|---|---|
| `charts` | id, name, order_index, created_at, updated_at, archived, archived_at | archived=1 keeps every child row |
| `exercises` | id, chart_id, name, order_index, created_at | free-text `name`; UUID per chart (the same lift in two routines is two rows) |
| `sessions` | id, chart_id, session_number, started_at, finished_at, body_weight | `session_number` assigned at finish; 0 while in progress |
| `sets` | id, session_id, exercise_id, set_number, weight (kg), reps, completed, logged_at | cascade from session **and** exercise |
| `session_photos` | id, session_id, local_path, cloud_url, photo_index, taken_at, synced | `cloud_url` / `synced` are unused leftovers (no sync) |
| `app_meta` | key, value | all preferences + resume pointers + counters |
| `body_weight` | id, weight (kg), logged_at | standalone weigh-ins |

**Migrations (never edit shipped ones, append only):** v1 base tables · v2 `body_weight` · v3 `sessions.body_weight` (guarded with `PRAGMA table_info`) · v4 `charts.archived` / `archived_at` + active-order index · v5 analytics indexes (`sets.session_id`, `sets.exercise_id`, `sessions(chart_id, started_at)`). A DB newer than the build refuses to open (downgrade guard) and shows the retry screen.

**`app_meta` keys in use**
`total_session_count`, `onboarding_complete`, `tutorial_complete`, `weight_unit`, `theme`, `bar_weight` (legacy), `prompt_session_weight`, `schema_version`, `rest_seconds`, `bar_weight_kg`, `bar_weight_lbs`, `plate_inventory_kg`, `plate_inventory_lbs`, `routine_free_allowance`, `routine_allowance_seeded`, `training_reminders`, `active_session_id`, `active_workout_started_at`.

**Filesystem**
- Photos: `<documents>/progress_<timestamp>.jpg`, app-owned. `deleteOrphanPhotoFiles()` keeps exactly the paths referenced by `session_photos` and sweeps at launch + after destructive actions.
- Exports: `<cache>/minimal-lift-backup-*.json`, `<cache>/minimal-lift-workout-*.csv` (the OS may evict the cache anyway).
- No AsyncStorage data except the RevenueCat cache + reviewer override (`minimal_lift.subscription`, `.override`).

**Restore / resume**
- `restoreActiveWorkout()` reads `active_session_id`, rebuilds exercises + today's sets + last-session references, restores `startedAt` (so the clock resumes on the same second) and re-marks `workoutStarted`. A draft that never started restores as unstarted.
- Elapsed time is always derived from `startedAt` (`syncWorkoutElapsed`), never accumulated, so throttled timers cannot drift.
- `restEndsAt` is **in-memory only** by design (not persisted).

**Resilience**
- `ErrorBoundary` exported from the root layout (`components/ErrorBoundary.tsx`) catches render crashes.
- All destructive flows roll back on failure and surface a toast; DB init failure leaves data untouched.

---

## 7. Architecture map

```
app/
  _layout.tsx           launch gate, fonts, DB init, prefs, restore, banner, rest pill, downgrade gate
  (tabs)/_layout.tsx    3 tabs: Lift · Progress · Settings
  (tabs)/index.tsx      home dashboard, routine CRUD, hero, + New first, archived row
  (tabs)/progress.tsx   analytics dashboard, photo gallery, weight quick-add
  (tabs)/settings.tsx   every preference, backup/import, danger zone
  workout/[chartId]     logging screen (draft → session → finish)
  post-workout/[id]     summary, body weight, staged photos
  share/[id]            1080×1920 card capture
  history/[chartId]     per-routine session history
  routines.tsx          Pro "all routines" gallery
  onboarding.tsx        4-page intro + kg/lb picker
  tutorial.tsx          8-chapter illustrated Guide
  privacy.tsx           privacy policy
hooks/                  useWorkout (writes), useProgress (reads), useRestTimer, useTheme
lib/db/                 schema.ts (DDL) · migrations.ts (versioned) · queries.ts (every read/write + types)
lib/store/              useAppStore (Zustand: active workout, prefs mirrors, rest/timer)
                        useSubscriptionStore (RevenueCat) · useRoutineGateStore (downgrade picker)
lib/routines/           allowance, createRoutine, unarchive, reconciliation (free caps)
lib/workout/            plates + solver, platePrefs, sessionState, workoutNotification, restAlerts,
                        reminders, notificationPermission, duration
lib/analytics/          progressStats.ts — pure aggregation (heatmap, streaks, 1RM, PRs, split)
lib/backup/             export, csv, import, csvImport (Strong/Hevy/ML parser), mergeImport
lib/exercises/          library.ts + entries/{push,pull,legs,core,conditioning} (ex_001–ex_081), lookup.ts
lib/share/              buildCardData, storyCard geometry
lib/photos/storage.ts   orphan sweep / unlink
components/             ui/ primitives · progress/ cards · settings/ sheets · paywall/ · share/ · workout/ · guide/
constants/theme.ts      Colors, Fonts, FontSizes, Spacing, Radius, Layout, Dashboard, Immersive
constants/config.ts     app meta, bar presets, rest durations
plugins/                withBackgroundActions (ACTIVE) · withRemoveScreenOrientation (ACTIVE)
```

**State rules**
- Zustand `useAppStore` is the in-memory source of truth for the active workout, charts mirror, preferences and timers.
- Mutations go through `hooks/useWorkout.ts`, which writes SQLite **and** the store. Screens only read.
- `charts` in the store mirrors `getCharts()` (active only) — which is why archiving / delete / restore immediately reflect on Lift, Progress and the gates.
- The foreground service is started by a **store subscriber** on the `workoutStarted` flip (not by a component), guarded by `startInFlight` to avoid a double start.
- `expo-keep-awake` is tagged `minimal-lift-workout` so it cannot fight Expo's dev wrapper.

---

## 8. Native / build config

- Permissions: INTERNET, RECEIVE_BOOT_COMPLETED, WAKE_LOCK, POST_NOTIFICATIONS, FOREGROUND_SERVICE, FOREGROUND_SERVICE_SPECIAL_USE, BILLING.
- Plugins (`app.json`): `expo-router`, `expo-sqlite`, `expo-font`, `expo-splash-screen`, `expo-image-picker`, `expo-screen-orientation`, `./plugins/withRemoveScreenOrientation`, `./plugins/withBackgroundActions`, `expo-media-library`, `expo-notifications`.
- Android FGS type is `specialUse` with a declared subtype (correct for a stopwatch; `dataSync` would be a false Play declaration and would trigger Android 15's 6h/24h cap).
- `expo-keep-awake` needs no local patch (fixed upstream in 55.0.7).
- Custom plugins + the foreground service require a **dev build** (`expo run:*`); Expo Go cannot exercise them.
- Commands: `npm start`, `npm run ios`, `npm run android`, `npx tsc --noEmit`. Package manager npm (`.npmrc` `legacy-peer-deps=true` must stay).

---

## 9. What truly works — and what doesn't

### Verified working (read from code, type-checks clean)
- Full local CRUD for routines, exercises, sessions, sets, photos, weigh-ins.
- Lazy session creation: browsing never writes a row; Start or the first set does.
- Crash/OS-kill resume of a live workout, including elapsed time.
- Finish → renumber → post-workout → share, wired end-to-end.
- Timer correctness: wall-clock derived; background-service tick + JS fallback both reconcile.
- Rest timer: deadline in store, 250 ms render tick, in-app vibration, OS notification, global pill on every non-workout route.
- Notifications are fully implemented, not stubs: channel setup, workout notification update/dismiss, and a runtime response listener that deep-links a tapped reminder (cold-start taps are also handled).
- Training reminders: weekly triggers, launch re-registration, live permission status in Settings.
- Free gates: 3 routines, 4-week heatmap, 2 photos/session, Pro photo background, Pro gallery.
- Downgrade reconciliation archives (never deletes) and re-presents on every workout entry.
- JSON backup/export/merge/replace, CSV export, Strong/Hevy/ML CSV import with unit prompt and fingerprint dedupe.
- Plate solver: exact bounded DP per side (not greedy), per-unit inventories, warm-up ramp, apply-to-set.
- Archived routines: hidden from Lift/Progress/photos, history + files intact, restore path; the Lift tab surfaces them in a dedicated row at the foot of the screen.
- Onboarding (4 pages, unit picker) and the Guide (8 chapters, deep links) both match the current UI, including the "+ New first" rail and the archived row.
- Reviewer pass: 7 taps on the "PRO" eyebrow word within a 2 s cadence, code `ML2026!Review#9842`, persisted override, cleared by Delete All Data.
- Delete All Data requires typing `DELETE-ALL-MY-DATA-FULLY`, then wipes rows, photo files and the Pro override.
- Photo hygiene: staged-file cleanup, orphan sweep, cascade-safe deletes.
- `npx tsc --noEmit` exits 0.

### Confirmed gaps / sharp edges

| # | Issue | Evidence | Impact |
|---|---|---|---|
| 1 | **Delete All Data does not clear the `body_weight` table** | `deleteAllData()` deletes `session_photos, sets, sessions, exercises, charts, app_meta` — `body_weight` is absent | After a "full wipe", old weigh-ins can reappear on Progress once new data exists |
| 2 | **JSON Replace does not clear or restore `body_weight` rows** | `replaceAllDataWithSnapshot()` uses the same delete list, and the snapshot has no `body_weight` array | Restoring a backup keeps this device's old weigh-ins instead of the backup's |
| 3 | **Deleting an exercise deletes its entire set history** | `DELETE FROM exercises` + `sets.exercise_id ... ON DELETE CASCADE` | "Delete Exercise" silently erases every past set of that lift; rename is the safe path |
| 4 | **Session numbers are global, not per-routine** | `normalizeSessionNumbers()` numbers *all* finished sessions 1..n | Hero says "Session 5" from the per-routine count while post-workout may say "SESSION 12" |
| 5 | **Post-workout screen does not load already-saved photos** | `load()` fetches session + sets only; state starts `[null]` | Re-opening a finished session shows empty slots, and the 2-photo free cap is judged only on newly staged photos |
| 6 | **Billing is Android-only** | `initialize()` sets `status: "active"` on non-Android | Every Pro feature is free on iOS — intentional per project docs, but a real revenue hole if shipped |
| 7 | **Home "Volume" can include an archived routine** | `getLastSessionVolume()` picks the last finished session with no `charts.archived` filter | Archived history leaks into the Lifetime tile (Progress correctly excludes it) |
| 8 | **Rest deadline is not persisted** | `restEndsAt` lives only in memory | Kill the app mid-rest: the OS notification can still fire, but no on-screen countdown returns |
| 9 | **Cloud-shaped columns are dead** | `session_photos.cloud_url`, `synced` are never read for logic | Misleading schema; no sync exists |
| 10 | **One live session in memory only** | `activeWorkout` holds a single workout; multiple unfinished rows can exist after crashes | Non-empty orphans survive launch cleanup (only *empty* ones are swept) |
| 11 | **Photos are never in backups** | Export carries metadata only; import skips photo rows | A "full" restore silently loses all progress photos |
| 12 | **No tests / lint** | devDependencies = `typescript`, `@types/react` | Only `tsc` guards regressions |

### Unverifiable from here (needs a device + store)
- Background service surviving Android OEM task killers, and Android 14+ FGS approval.
- Rest notification delivery with the app killed (doze).
- Camera/permission prompts on both platforms.
- Real RevenueCat purchase/restore against the configured Play product (`minimallift_monthly`).
- 1080×1920 capture fidelity on low-memory devices.
- Share sheet and media-library save availability per OEM.

**Practical reading:** the *logging → history → progress → export* spine is solid and internally consistent. The weak spots are at the edges: erasure completeness (#1/#2), destructive exercise delete (#3), and photo presence in restores (#5/#11). Nothing found blocks normal daily use.

---

## 10. One-screen summary

```
install → splash → DB+fonts → onboarding(4, kg/lb) → tutorial(8) → Lift
Lift: hero = last-trained routine → START (free gate) → workout
      rail: + New first → routine tiles → LIFETIME → archived row at the foot
workout: draft (no row) → Start (session row) → add exercise/set → tick (rest) → Finish
finish: finished_at → renumber 1..n → post-workout (weight + staged photos) → tabs
share: 1080×1920 card → save to gallery / OS share (custom photo bg = Pro)
progress: All|routine → heatmap (4w free) → 1RM chart → PRs → muscles → weight → sessions → photos
settings: units · bar · plates · rest · reminders · weight prompt · theme · archived · backup/CSV · import · wipe
storage: SQLite only (7 tables, schema v5) + progress_*.jpg files + app_meta preferences
limits: 3 active routines · 4-week heatmap · 2 photos/session · Pro photo share bg · Pro gallery
reviewer: 7 taps on "PRO" → ML2026!Review#9842 · wipe needs DELETE-ALL-MY-DATA-FULLY
```
