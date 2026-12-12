# CodeQuest: learn APL, Haskell and F# by playing

CodeQuest is an installable web app (PWA) for **PC and Android** that turns learning three languages into a game:

| Region | Language | Runs code with |
|---|---|---|
| 🏔️ APL Peaks | Dyalog APL | a built-in APL interpreter (`src/runners/apl/apl.ts`, ⎕IO=1, dfns, trains, operators) |
| 🌲 Haskell Forest | Haskell | [MicroHs](https://github.com/augustss/MicroHs) compiled to WebAssembly (≈2 MB, Apache-2.0) |
| ⚓ F# Harbor | F# | the [Fable](https://fable.io) compiler running in the browser (≈15 MB, MIT) |

All code runs **in the browser, offline**. Each runtime is cached the first time it loads.

## Gameplay

- **World map:** each region has **100 lessons in 10 chapters**. Every 10th lesson is a boss fight with hearts, and the 100th is the final boss. Clearing a lesson unlocks the next one.
- **Practice Dojo** (`#/practice`): 30 coding problems (12 easy, 12 medium, 6 hard) outside the courses. Solve each one in APL, Haskell or F#: you write a `solve` function and the app runs it against all the tests.
- **Sandbox** (`#/sandbox`): a free editor for each language with a few example programs. Nothing is graded, and your code is kept on the device. For APL, results are shown **boxed** like Dyalog's `]box on`: boxes show axes, nesting and whether an array holds numbers (`~`) or characters, and a `-` under a character marks a character scalar. Turn it off with the switch, or write `]box on` / `]box off` in your code.
- **Looking back:** during a lesson, the **‹** button next to ✕ shows the steps you already did, with your answers, without having to redo them.
- **Lesson steps:** explanation cards, multiple choice, *predict the output*, fill in the blanks, Parsons puzzles (drag lines into order, touch friendly) and **real code challenges**. Code challenges are checked by running your program and comparing its output.
- **Rewards:** XP, player levels, 1–3 stars per lesson, a daily streak with streak freezes, 25 badges, hearts in boss fights, sounds and confetti.
- **APL keyboard:** an on-screen keyboard for phones with every Dyalog glyph, on five pages (Common, Math, Arrays, Ops, Syntax). Tap a tab or swipe sideways to switch pages. On a PC you can also type Dyalog-style backtick keys (`` `i `` → `⍳`, `` `r `` → `⍴`, `` `w `` → `⍵`, …).
- Progress is saved on the device in IndexedDB. There are no accounts. **Profile → Save data** exports it as a file or a copied "save code" and imports it again, so you can move it to another device or a reinstalled app.

## Run it

You need Node.js 20 or newer. On this PC, call the new Node directly: the Node that came with Brackets (v6) is first on your PATH.

```powershell
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests: APL interpreter, game rules, and every APL answer in the lessons
npm run build      # production build in dist/
npm run preview    # serve dist/ on your network (open it on your phone)
```

`npm run dev` and `npm run build` copy the language runtimes into `public/runtimes/` automatically (see `scripts/vendor.mjs`).

**Check the Haskell and F# lessons** against the real compilers: run `npm run dev` and open `/check.html?lang=haskell` (or `fsharp`). It runs every predict-the-output answer, every code solution and every practice-problem solution, and checks that no starter code already passes. A full run takes several minutes, so you can narrow it down:

- `only=levels`, `only=problems` or `only=sandbox` checks only lessons, practice problems or sandbox examples.
- `from=41&to=50` checks only lessons 41 to 50.

## Install on PC and Android

Build the app and serve it over HTTPS (or `localhost`). For example, deploy `dist/` to GitHub Pages, Netlify or any static host. Then:

- **PC (Chrome/Edge):** click **⬇ Install** in the top bar, or use the install icon in the address bar.
- **Android (Chrome):** open the site and use **⬇ Install** or *Add to Home screen*. The app then opens full screen, like a native app.

## Android app (APK)

The `android/` folder is a [Capacitor 9](https://capacitorjs.com) project that wraps the built app. Both compilers are inside the APK (about 20 MB of assets), so the app works offline from its first launch, with no downloads.

```powershell
npm run android            # build → android/app/build/outputs/apk/debug/app-debug.apk
npm run android -- install # also installs and opens it on a running emulator or USB phone
```

If PowerShell refuses to run `npm` ("running scripts is disabled"), use `npm.cmd` instead, for example `& "C:\Program Files\nodejs\npm.cmd" run android -- install`.

- **Requirements:** Java 21 and the Android SDK. `scripts/android.mjs` uses the JDK in `.tools/` (a portable Eclipse Temurin 21, not checked in) and the SDK in `%LOCALAPPDATA%\Android\Sdk`. The first build downloads Gradle and the SDK platform it needs.
- **On your phone:** copy `app-debug.apk` over and open it (allow "install unknown apps"), or turn on USB debugging and use `npm run android -- install`.
- **Native differences:** no service worker (the files are already local), and the hardware back button goes back one screen.
- **Keeping your progress:** installing a new APK over the old one keeps your progress, as long as both were signed with the same key (debug builds from this PC use `%USERPROFILE%\.android\debug.keystore`). Uninstalling the app, or installing a build from another PC, erases it. Before that, export your save in **Profile → Save data** ("Share save file" or "Copy save code") and import it afterwards.
- **Speed:** the compilers need memory. On the 1.5 GB Pixel 3a emulator, starting the Haskell compiler takes about a minute and the F# compiler about 30 s (including a warm-up compile). After that, F# compiles in well under a second. Timeouts adapt to the device, so slow phones don't get false "infinite loop?" errors. Give the emulator 4 GB of RAM (Device Manager → Edit → Advanced) for realistic speeds.
- **Debugging:** debug builds allow Chrome DevTools: open `chrome://inspect` with the emulator or phone connected.
- **Play Store:** you need a signed release build (`gradlew bundleRelease` with your own signing key). Android Studio 2021 is too old to open this project; update Android Studio if you want to work on it in the IDE.

## Project layout

```
src/
  content/        lessons: <lang>/chNN.ts (one file per chapter of 10), helpers.ts, schema.ts
  problems/       Practice Dojo problems (set.ts) and the test harness for each language
  levels/         one component per step type (Quiz, Fill, Parsons, CodeChallenge, …)
  screens/        WorldMap, LevelPlayer, Practice, Sandbox, Profile
  state/          progress (IndexedDB), save-file (export/import), rules (XP/levels/streaks), badges
  runners/        apl/ interpreter, Haskell + F# workers, shared Runner interface
  components/     Editor (CodeMirror 6), AplKeyboard, Confetti, InstallButton
vendor/microhs/   prebuilt MicroHs browser build
tests/            Vitest suites
```

### Adding lessons

Add a `Level` to a chapter file in `src/content/<lang>/` (a new chapter file must be added to `parts` in that folder's `index.ts`). The helpers in `src/content/helpers.ts` (`learn`, `quiz`, `predict`, `fill`, `parsons`, `code`, `level`) keep lessons short. Step types are documented in `src/content/schema.ts`. Run `npm test`, which validates every lesson and runs every APL answer through the interpreter. For Haskell and F#, open `/check.html`. While `npm run dev` is running, `?step=N` jumps straight to step N of a lesson, for example `http://localhost:5173/?step=8#/play/hs-1`.

## Notes and limits

- The APL interpreter covers the teaching subset (no tradfns, namespaces or `⎕` system functions beyond `⎕A ⎕D ⎕IO ⎕UCS ⎕C ⎕←`). It follows Dyalog's results and display.
- In the MicroHs browser build, `Int` is 32 bits. Use `Integer` for big numbers. Very deep recursion can crash the WebAssembly runtime, so keep test inputs small.
- In the browser Fable build, each `printf` call without a newline still ends up on its own output line. Lessons build strings first and print them with `printfn`.
- Fonts: APL386 (Unlicense) is bundled, so APL glyphs render on Android too.
