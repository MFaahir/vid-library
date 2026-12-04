# You're stronger than you think — Minimal Lift Video Production Document

> **Status:** DRAFT REVIEW (awaiting approval before final export)
> **Project:** Minimal Lift — Topic-to-Video, first video
> **Generated:** 2026-12-04
> **Pipeline:** Local code-driven rendering (SVG → PNG → FFmpeg). No paid generative video APIs.

---

## 1. Logline & premise

**Logline:** A lifter feels stuck in an identical loop of workouts — but the weight and reps have been quietly climbing the whole time; they just never recorded it, so the progress was invisible.

**Premise (one sentence):** A lifter feels stuck doing the same workout repeatedly, but has actually been gradually increasing weights and reps without recording it, so they cannot recognise their improvement.

**Central idea:** If you don't track it, you'll forget how far you've come. Minimal Lift is the logbook that makes the progress visible.

**CTA:** "Log the set. Nothing else."

---

## 2. Production brief

| Field | Value |
|---|---|
| Topic | Why you think you're not making progress at the gym |
| Platforms | TikTok, Instagram Reels, YouTube Shorts |
| Aspect ratio | 9:16 |
| Resolution | 1080 × 1920 (final) · 540 × 960 (draft) |
| Duration | 30 seconds |
| Frame rate | 30 fps (final) · 15 fps (draft) |
| Language | English |
| Voiceover | Calm, deep, storytelling voice (TTS, `jam` voice) |
| Captions | Burned-in, animated |
| Tone | Cinematic + educational hybrid; serious and premium; no motivational filler |
| Visual style | The Discipline System hybrid — dark illustrated scenes + minimalist motion graphics |
| Music | Original cinematic pad, code-synthesised, licence-free |
| Sound effects | Gym ambience, weight impacts, transitions (code-synthesised) |
| Brand integration | Subtle → feature demo: real screenshots in scene 4, logo end card in scene 5 |
| CTA | "Log the set. Nothing else." |
| Renderer | Code-driven: SVG/CSS → PNG (sharp/librsvg) → FFmpeg assembly |
| Final export | MP4, H.264/AAC, 1080×1920, 30 fps |

---

## 3. Style Bible — applied

**Palette (The Discipline System):**

| Role | Hex | Usage in this video |
|---|---|---|
| Obsidian background | `#090A0B` | All scene backgrounds |
| Graphite surface | `#17191C` | Set Counter plates, device frames |
| Chalk text | `#F2F2EF` | All primary typography |
| Ash secondary text | `#92969B` | Weekday labels, sub-CTA, plate labels |
| Signal lime accent | `#C7F36B` | Underlines, counter ticks, progress line, device border, number sweep |
| Signal red | `#FF554D` | Not used (reserved, per "use sparingly") |

**Lime accent discipline:** introduced in S1 (underline), **withheld through S2** for emotional contrast, returns in S3 (counter ticks + progress line), S4 (device border + number sweep), S5 (underline). Never used together with red.

**Typography:**
- Space Grotesk Bold (OFL) — headlines, display, counter digits
- Inter Medium (OFL) — supporting text, weekday labels, sub-CTA

**Signature motifs used (4 of 5, spread deliberately):**
1. Set Counter — S3 (large mechanical number increments)
2. Progress Line — S3 (lime line draws and resolves into sparkline)
3. Record Lock — S5 (soft "lock" tick when logo resolves)
4. Quiet Frame — S5 (0.5s near-black pause before the payoff)

---

## 4. The story

### 4.1 Hook options considered

| Option | Line | Verdict |
|---|---|---|
| A | "You think you're not getting stronger?" | Direct, confrontational; slight motivational-opener risk |
| **B** (chosen) | "Same weight. Same reps. Same feeling of nowhere." | Rhythmic, staccato; establishes monotony before the reveal |
| C | "The bar hasn't changed. Or has it?" | Curiosity-driven; feels like a puzzle, not a feeling |

**Rationale for B:** earns the reveal instead of announcing it. The three-beat repetition creates a flat, stuck emotional texture that the revelation scene then breaks.

### 4.2 Full voiceover script

| Beat | Time | Voiceover |
|---|---|---|
| Hook | 0–4s | "Same weight. Same reps. Same feeling of nowhere." |
| Problem | 4–10s | "You train. You finish. You forget. Every session blurs into the last." |
| Revelation | 10–18s | "But the bar moved. A few kilos here. Another rep there. You just never wrote it down." |
| Solution | 18–25s | "Log the set. Watch the number climb. The proof was always there." |
| Ending | 25–30s | "Minimal Lift. Log the set. Nothing else." |

**Pacing:** ~1.8 words/sec, deliberate, breathing room. No fabricated statistics, no results claims, no "you will get stronger" promises.

### 4.3 On-screen text (burned-in, animated)

| Beat | On-screen text |
|---|---|
| Hook | `SAME WEIGHT.` → `SAME REPS.` → `SAME FEELING.` (hard cuts) + lime underline |
| Problem | `MON` `TUE` `WED` `THU` `FRI` (drifting, blurred) + `Every session blurs into the last.` |
| Revelation | `60 → 65 → 70 → 75 kg` / `5 → 6 → 7 → 8 reps` + `You never wrote it down.` |
| Solution | `Log the set.` → `See the number climb.` |
| Ending | `MINIMAL LIFT` / `LOG THE SET.` + lime underline / `NOTHING ELSE.` |

### 4.4 Emotional progression

```
[Hook]       tension / quiet self-doubt      "am I stuck?"
[Problem]    flatness, drift, mild fatigue   the blur of repetition
[Revelation] surprise → quiet pride          "wait — I was progressing"
[Solution]   relief, clarity, control         the logbook makes it real
[Ending]     resolve, minimal confidence      "log the set"
```

The turn happens at 10s. Everything before it is monochrome drift; everything after introduces the lime accent and the mechanical counters — so the viewer *feels* the shift from invisible to visible.

---

## 5. Storyboard — 5 timed scenes

**Validated** against `schemas/storyboard.schema.json`. Durations sum to exactly 30.0s.

### Scene 1 — HOOK (0.0–4.0s, 4.0s)

| Field | Value |
|---|---|
| **Purpose** | Open with tension and self-doubt through rhythmic repetition |
| **Visual** | Full-bleed obsidian. Three phrases arrive as hard cuts (~1.3s each): `SAME WEIGHT.` → `SAME REPS.` → `SAME FEELING.` — Space Grotesk Bold, chalk, centered. 2px lime underline draws beneath "FEELING" in final 0.6s. 4% film grain |
| **Camera** | Static. Energy from hard cuts + underline draw |
| **Animation** | Fade-up 6 frames → hold → hard cut to black, repeated. Underline draw at frame 96 (3.2s), 18 frames, ease-out |
| **On-screen text** | `SAME WEIGHT.` / `SAME REPS.` / `SAME FEELING.` |
| **Voiceover** | "Same weight. Same reps. Same feeling of nowhere." |
| **Sound** | Sub-drone swell (4s sustain), muted typographic thunk per cut (0.0/1.3/2.6s), quiet tick on underline (3.2s) |
| **Assets** | Generated obsidian plate + grain. Space Grotesk Bold |
| **Continuity** | Lime introduced here is the ONLY color in the first 10s |

### Scene 2 — PROBLEM (4.0–10.0s, 6.0s)

| Field | Value |
|---|---|
| **Purpose** | Convey the monotony and blur of untracked training |
| **Visual** | Obsidian. Vertical column of weekday labels (MON–SUN) in Ash Inter Medium scrolls downward with progressive gaussian blur (0px top → 6px bottom), duplicates fading in at top. Caption at 8.0s bottom third: "Every session blurs into the last." |
| **Camera** | Slow vertical parallax drift downward (~40px/sec). No zoom, no shake |
| **Animation** | Labels drift + blur 4.0–8.0s; caption fades up 12 frames at 8.0s; hold to 10.0s. Entirely monochrome — lime deliberately withheld |
| **On-screen text** | `MON` `TUE` `WED` `THU` `FRI` / `Every session blurs into the last.` |
| **Voiceover** | "You train. You finish. You forget. Every session blurs into the last." |
| **Sound** | Drone drops a fifth (darker), faint gym ambience enters 4.5s (low rumble, distant plate clink), blur whoosh at 8.0s |
| **Assets** | Generated weekday stack (SVG), grain + blur filter. Inter Medium |
| **Continuity** | Withholding lime makes its return in S3 feel like relief |

### Scene 3 — REVELATION (10.0–18.0s, 8.0s)

| Field | Value |
|---|---|
| **Purpose** | The turn. Progress was happening all along — it just went unrecorded |
| **Visual** | Obsidian. Center: large mechanical **Set Counter** — two graphite plates side by side, LEFT = WEIGHT, RIGHT = REPS, chalk tabular digits. Numbers step up together every 1.6s: `60→65→70→75 kg` / `5→6→7→8 reps`. Each snap triggers a lime tick flash. Below: thin lime **Progress Line** draws left→right 11.0–16.0s, resolving into a tiny upward sparkline. Caption at 15.0s: "You never wrote it down." |
| **Camera** | Slow push-in scale 1.00 → 1.06 over full 8s, ease-in-out |
| **Animation** | Counter snaps at 10.4/12.0/13.6/15.2s (digit rolls 4 frames, snaps, lime tick 6 frames). Progress Line draws 11.0–16.0s ease-out. Caption fades 15 frames at 15.0s. Hold 16.0–18.0s |
| **On-screen text** | `60 → 65 → 70 → 75 kg` / `5 → 6 → 7 → 8 reps` / `You never wrote it down.` |
| **Voiceover** | "But the bar moved. A few kilos here. Another rep there. You just never wrote it down." |
| **Sound** | Drone swells back up a fifth (brighter), mechanical counter clicks at each snap, lime tick pings, filtered sine sweep for progress line draw. Gym ambience continues |
| **Assets** | Generated Set Counter (SVG), Progress Line + sparkline (SVG), lime tick (SVG). Space Grotesk Bold tabular |
| **Continuity** | Lime returns after being withheld. Numbers are illustrative of gradual progress, NOT claimed as user results |

### Scene 4 — SOLUTION (18.0–25.0s, 7.0s)

| Field | Value |
|---|---|
| **Purpose** | Introduce Minimal Lift with REAL app screens — logging and the lifetime counter. Demonstrate, don't fabricate |
| **Visual** | Two sub-beats. **18.0–21.5s:** Real screenshot `app-workout-log.png` (Leg day logging, Back Squat 135×8 ticked sets, rest timer) in graphite device frame with lime border, centered. Caption: "Log the set." Slow push-in. **21.5–25.0s:** 5-frame cross-dissolve to real screenshot `app-lift-tab.png` (Lift tab home, lifetime counter: 51 sessions · 747 sets · 16,715 kg). Caption: "See the number climb." Three lifetime numbers get a lime highlight sweep |
| **Camera** | Push-in scale 1.02 → 1.06 on each sub-beat. No lateral movement |
| **Animation** | Screenshot fade-up 8 frames; push-in continuous. Cross-dissolve 5 frames at 21.5s. Lime number sweep at 22.0s (staggered 6 frames, 10 frames each). Captions fade at 18.3s and 22.5s |
| **On-screen text** | `Log the set.` / `See the number climb.` |
| **Voiceover** | "Log the set. Watch the number climb. The proof was always there." |
| **Sound** | Original cinematic pad enters (A minor, low-passed) at 18.0s. UI tick on each screenshot resolve. Ascending sine blips on number sweep. Gym ambience fades out by 19.0s |
| **Assets** | **User-supplied** `app-workout-log.png` + `app-lift-tab.png` (real captures). Generated graphite device frame, lime sweep overlay |
| **Continuity** | CRITICAL: only real screenshots — no fabricated UI, no invented numbers. Lifetime stats read directly from the real screenshot |

### Scene 5 — ENDING (25.0–30.0s, 5.0s)

| Field | Value |
|---|---|
| **Purpose** | Resolve to brand and CTA. Low-pressure, confident, minimal |
| **Visual** | **Quiet Frame** — 0.5s pure obsidian pause at 25.0s. App icon (`app-icon.png`, 180px) fades up center at 25.5s with wordmark "MINIMAL LIFT" beneath. At 27.0s logo pair scales down to 0.85 and shifts up. CTA arrives: `LOG THE SET.` (chalk) + `NOTHING ELSE.` (ash). 1px lime underline draws beneath "LOG THE SET." at 27.7s (0.4s). Holds static to 30.0s. No URL, no download button |
| **Camera** | Static after 25.5s fade-up. Single gentle scale-down 1.00 → 0.85 at 27.0s for typographic room |
| **Animation** | Black hold 25.0–25.5s. Icon+wordmark fade 12 frames at 25.5s. Scale+translate 9 frames at 27.0s. CTA fade-up 27.3–27.8s. Lime underline 12 frames at 27.7s. Hold 28.1–30.0s |
| **On-screen text** | `MINIMAL LIFT` / `LOG THE SET.` / `NOTHING ELSE.` |
| **Voiceover** | "Minimal Lift. Log the set. Nothing else." |
| **Sound** | Pad sustains + fades 25.0–30.0s. Soft "lock" tick (Record Lock motif) at 25.5s. Quiet tick on underline 27.7s. Silence by 30.0s |
| **Assets** | **User-supplied** `app-icon.png` (real play-store icon). Generated wordmark + underline (SVG). Space Grotesk Bold |
| **Continuity** | 0.5s Quiet Frame lets "See the number climb." land before brand resolves. Final frame = final frame of video |

---

## 6. Asset list & sources

### 6.1 User-supplied assets (real Minimal Lift captures)

| File | Source | Dimensions | Used in |
|---|---|---|---|
| `app-icon.png` | User upload (`play-store-icon-512.png`) | 512 × 512 | S5 end card |
| `app-workout-log.png` | User upload (Screenshot 3, `20261203-204119`) | 1080 × 2400 | S4 sub-beat A |
| `app-lift-tab.png` | User upload (Screenshot 1, `20261203-203738`) | 1080 × 2400 | S4 sub-beat B |
| `app-share-card.png` | User upload (Screenshot 4) | 1080 × 2400 | Available, not used in draft |
| `app-plate-calc.png` | User upload (Screenshot 2) | 1080 × 2400 | Available, not used |
| `app-settings.png` | User upload (Screenshot 5) | 1080 × 2400 | Available, not used |

### 6.2 Generated assets (code-driven, local)

| Asset | Method | Licence |
|---|---|---|
| Obsidian background plates | SVG solid fill + feTurbulence grain | Original |
| Set Counter plates | SVG rounded rects + tabular text | Original |
| Progress Line + sparkline | SVG path animation | Original |
| Lime tick flashes | SVG rects with opacity ramp | Original |
| Device frame (S4) | SVG rounded rect, 1px lime border | Original |
| Lime number-sweep overlay | SVG mask animation | Original |
| Weekday label stack (S2) | SVG text elements, gaussian blur filter | Original |
| Wordmark "MINIMAL LIFT" (S5) | SVG text, Space Grotesk Bold | Original |

### 6.3 Fonts (verified OFL)

| Font | Weight | Source | Licence |
|---|---|---|---|
| Space Grotesk | Bold (700) | Google Fonts GitHub (`ofl/spacegrotesk`) | SIL Open Font License 1.1 |
| Inter | Medium (500) | Google Fonts GitHub (`ofl/inter`) | SIL Open Font License 1.1 |

### 6.4 Audio (all original, code-synthesised, licence-free)

| Element | Method | Notes |
|---|---|---|
| Voiceover | TTS via z-ai SDK, `jam` voice (calm English narrator) | Per-scene clips, time-stretched with `atempo` (pitch-preserving) |
| Sub-drone (0–18s) | FFmpeg: 55 Hz + 82.4 Hz sine + filtered brown noise | A1 + E2 fifth, amplitude-enveloped |
| Cinematic pad (18–30s) | FFmpeg: A minor triad (220/261.6/329.6 Hz), low-passed | Slow attack + fade out |
| Typographic thunk (S1) | FFmpeg: 90 Hz sine, 0.12s, fast decay | 3 instances at 0.0/1.3/2.6s |
| Counter click (S3) | FFmpeg: 1800 Hz sine, 0.05s | 4 instances at counter snaps |
| Lime tick ping | FFmpeg: 1200 Hz sine, 0.12s | S1 underline + S3 counter |
| UI tick (S4) | FFmpeg: 2200 Hz sine, 0.04s | Screenshot resolves |
| Record Lock (S5) | FFmpeg: 140 Hz sine, 0.18s | Logo resolution at 25.5s |

**No copyrighted music used. No stock footage. No third-party audio assets.**

---

## 7. Render pipeline

### 7.1 Architecture

```
video-project/
├── video-brief.json          # validated against video-brief.schema.json
├── storyboard.json           # validated against storyboard.schema.json
├── assets/
│   ├── app-icon.png          # user-supplied
│   ├── app-workout-log.png   # user-supplied
│   ├── app-lift-tab.png      # user-supplied
│   ├── app-share-card.png    # user-supplied (unused in draft)
│   ├── app-plate-calc.png    # user-supplied (unused)
│   ├── app-settings.png      # user-supplied (unused)
│   └── fonts/
│       ├── SpaceGrotesk-Bold.ttf   # OFL
│       └── Inter-Medium.ttf        # OFL
├── audio/
│   ├── vo-s1.wav … vo-s5.wav  # raw TTS clips
│   ├── vo-track.wav           # placed + mixed VO
│   ├── drone.wav              # 0–18s sub-drone
│   ├── pad-placed.wav         # 18–30s cinematic pad
│   ├── sfx-track.wav          # mixed SFX
│   └── mix.wav                # final 30s audio mix
├── render/
│   ├── lib.js                 # shared utilities (palette, easing, text/rect helpers)
│   ├── render.js              # frame orchestrator (SVG → PNG via sharp)
│   ├── build_audio.js         # FFmpeg audio synthesis + mixing
│   ├── gen_vo.js              # TTS clip generator
│   └── scenes/
│       ├── s1_hook.js
│       ├── s2_problem.js
│       ├── s3_revelation.js
│       ├── s4_solution.js
│       └── s5_ending.js
├── frames/
│   ├── draft/                 # 450 PNGs at 540×960, 15 fps
│   └── final/                 # (pending approval) 900 PNGs at 1080×1920, 30 fps
└── output/
    ├── draft.mp4              # 540×960, 15 fps, 1.08 MB
    └── final.mp4              # (pending approval)
```

### 7.2 Frame rendering

- **Design space:** 1080 × 1920 (9:16)
- **Per frame:** scene renderer produces an SVG string → `sharp` rasterizes to PNG via librsvg
- **Draft:** 450 frames (every 2nd source frame) at 540 × 960, 15 fps
- **Final (pending):** 900 frames at 1080 × 1920, 30 fps
- **Fonts resolved via fontconfig** (Space Grotesk + Inter installed in `~/.fonts`)

### 7.3 Audio pipeline

1. TTS per-scene clips generated via z-ai SDK (`jam` voice, speed 0.9–1.05)
2. Each clip time-stretched with `atempo` (pitch-preserving) to fit its scene window:
   - S1: atempo 1.30 → 4.50s fit in 4.0s window (trimmed)
   - S2: atempo 1.45 → 6.22s fit in 6.0s window
   - S3: atempo 1.10 → 7.79s fit in 8.0s window
   - S4: atempo 1.00 → 6.82s in 7.0s window (natural fit)
   - S5: atempo 1.00 → 4.38s in 5.0s window (natural fit)
3. Each clip placed at its scene start with `adelay`, padded to 30s
4. All VO clips mixed → `vo-track.wav`
5. Sub-drone (0–18s), cinematic pad (18–30s), SFX synthesized separately
6. Final mix: VO (1.0) + pad (0.5) + drone (0.5) + SFX (0.7) → `alimiter` at 0.95

### 7.4 Assembly

```
ffmpeg -framerate 15 -i frames/draft/%03d.png -i audio/mix.wav \
  -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p \
  -c:a aac -b:a 128k -shortest -movflags +faststart \
  output/draft.mp4
```

### 7.5 Validation

`ffprobe` confirms draft.mp4:
- Video: h264, 540×960, 15 fps, 30.0s
- Audio: aac, stereo, 44.1 kHz
- Duration: 30.000000s
- Size: 1,086,001 bytes (1.08 MB)

---

## 8. Export settings (final, pending approval)

| Setting | Value |
|---|---|
| Container | MP4 |
| Video codec | H.264 (libx264) |
| Pixel format | yuv420p |
| Resolution | 1080 × 1920 |
| Frame rate | 30 fps |
| Duration | 30.0 s |
| Audio codec | AAC |
| Audio bitrate | 192 kbps |
| Audio sample rate | 44.1 kHz |
| Audio channels | Stereo |
| Faststart | Yes (`+faststart` for streaming) |
| CRF | 20 (high quality) |
| Validation | FFprobe (dimensions, fps, duration, streams) |

---

## 9. Known issues & limitations

| # | Severity | Issue | Proposed correction |
|---|---|---|---|
| 1 | minor | S2 weekday column fades darker toward bottom — intended "blur into the last" effect; reads slightly too dark at draft resolution | Lift opacity floor 0.3 → 0.45 for final render |
| 2 | minor | S4 in-app screenshot text is small at 540×960 draft | Resolves at 1080×1920 final (2× sharper) |
| 3 | minor | S4 lime number-sweep bands on "51 / 747 / 16,715" are approximated x-positions | Fine-tune against actual screenshot pixel layout for final |
| 4 | info | VO time-stretched (atempo 1.30–1.45 on S1/S2/S3) to fit scene windows | Pacing is calm but slightly quicker than a pure read; could trim S2 script instead if preferred |
| 5 | info | Music bed + SFX are code-synthesized (FFmpeg); intentionally licence-free, original | None needed — by design |
| 6 | info | Real screenshots used only in S4 + S5; S2/S3/S4-share-card available but unused | S4 share-card reserved for possible alternate cut |

---

## 10. Quality & compliance checks

- [x] Storyboard validated against `schemas/storyboard.schema.json`
- [x] Brief validated against `schemas/video-brief.schema.json`
- [x] Scene durations sum to exactly 30.0s
- [x] No fabricated app UI — only real user-supplied screenshots
- [x] No fabricated statistics or results claims
- [x] No exaggerated motivational language
- [x] No AI-generated readable text in images
- [x] Lime accent discipline honoured (withheld S2, returns S3)
- [x] All fonts verified OFL licence
- [x] All audio original / licence-free
- [x] No paid generative video APIs used
- [x] Draft validated with FFprobe (dimensions, fps, duration, streams)
- [x] Draft visually verified via VLM at 5 keyframes
- [x] Review page verified via Agent Browser (renders, no errors)

---

## 11. File locations

| Deliverable | Path |
|---|---|
| This document | `video-project/PROJECT_DOCUMENT.md` (also `/public/project-document.md`) |
| User assets zip | `/public/minimal-lift-assets.zip` |
| Draft video | `video-project/output/draft.mp4` (also `/public/video/draft.mp4`) |
| Brief JSON | `video-project/video-brief.json` |
| Storyboard JSON | `video-project/storyboard.json` |
| Render source | `video-project/render/` |
| Audio source | `video-project/audio/` |
| Draft frames | `video-project/frames/draft/` (450 PNGs) |

---

## 12. Next steps

1. **User reviews draft** at the preview page (video player + storyboard)
2. **User approves or requests revisions** in chat
3. On approval: render final 1080×1920 @ 30fps (900 frames, ~3–4 min render time)
4. FFprobe validation of final
5. Completion report delivered

---

*Generated by the Minimal Lift Topic-to-Video agent workflow. The Discipline System style bible. Local code-driven rendering. No paid generative video APIs.*
