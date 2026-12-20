# SAT Practice Hub: put it online and make it an app (simple steps)

This folder is the WHOLE website. It includes Vocabulary (VocabVault), so you do NOT need the separate Vocab Vault site.
`index.html` is the home page with 6 places: English, Math, Bluebook tests 4-11, Additional practice tests and questions (December 2026 first), 24 full-length exams, Vocabulary.

## 1. What to deploy on Netlify
Deploy THIS WHOLE FOLDER. It must contain: all pages and folders (`index.html`, `cbe`, `cbm`, `bb`, `dec`, `p`, `vocab`, ...), `netlify.toml`, `package.json`, `manifest.webmanifest`, `sw.js`, the icons, and `netlify/functions` (`ai.js`, `sync.mjs`).
Build command: EMPTY. Publish directory: `.` (a dot).
Use GitHub (GitHub Desktop or `git push`), because drag and drop does not install `@netlify/blobs` (needed for Vocab cloud sync). Every file is under 100 MB. The site is about 250 MB.

## 2. Save old Vocab words first
Old Vocab Vault site -> Settings -> "Download JSON Backup". New address = empty browser data, so this file brings your words over.

## 3. Secret keys (Vocab AI and sync). Keys go ONLY in Netlify
Netlify -> your site -> Site configuration -> Environment variables -> Add a variable:
- `APP_PASSCODE` = a secret word you choose (needed for the Vocab page and sync)
- `GEMINI_API_KEY` = main AI (free quota first)
- `ANTHROPIC_API_KEY` = Claude, the backup when Gemini is busy, slow or out of free quota
- Optional more backups: `DEEPSEEK_API_KEY`, `DASHSCOPE_API_KEY` (Qwen), `OPENAI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`
- Optional: `PROVIDER_ORDER` (example `gemini,claude,deepseek`), `AI_BUDGET_MS` (default 9500)
- Optional: `GEMINI_LOOKUP_MODEL`, `GEMINI_PASSAGE_MODEL`, `CLAUDE_MODEL`, `DEEPSEEK_MODEL`, `QWEN_MODEL`, `OPENAI_MODEL` if a provider renames a model. You can write several names with commas; they are tried one by one.
After adding or changing a variable: Deploys -> Trigger deploy -> Clear cache and deploy site.
Then: Vocabulary -> Settings -> AI Provider -> type the passcode -> Save & Test. Every key shows "working", "REJECTED" or "out of free quota".
How the backup works: in Auto mode the site asks Gemini first. If Gemini gives an error, is out of quota, or is too slow, it asks the next provider that has a key (Claude next). You do not need to do anything.

## 4. Bring your progress
Old address -> home page -> Tools -> Backup -> "Download backup". New address -> "Restore backup". One file restores English, Math, Additional practice tests, Exams, Bluebook and Vocabulary.

## 5. Turn it into an app (PWA, free, easiest)
The site is already an installable app (manifest + service worker + icons). Open the Netlify address (https) and:
- Android (Chrome): menu (three dots) -> Install app.
- iPhone (Safari): Share -> Add to Home Screen.
- Windows/Mac (Chrome or Edge): the install icon at the right of the address bar -> Install.
The first visit must be online. Pages you open are saved for offline use. Picture packs load when you open a test.
Your own logo: replace `icon-192.png`, `icon-512.png` (square, any picture) and `icon-maskable-512.png` (logo smaller, in the middle 80%), keep the same names, deploy again. Change the name in `manifest.webmanifest` ("name", "short_name") and the `<title>` if you want.

### Real Android file (APK/AAB) for Play Store, optional
1. Go to https://www.pwabuilder.com and paste your site address.
2. Press "Package for stores" -> Android. Download the zip. It has an APK for testing and an AAB for Google Play.
3. Google Play needs a developer account (one-time fee).
For iPhone App Store you need a Mac and an Apple developer account; the "Add to Home Screen" way is free.

## 6. Own domain (later)
Netlify -> Domain management -> Add a domain -> "Use Netlify DNS" -> paste the name servers at Hostinger (Domains -> Nameservers). Wait 1-24 hours. HTTPS is automatic. A new address means empty progress: use backup/restore.

## Notes
- Files ending in `.wasm` in `dec/p`, `bb/p`, `bb/e` are picture packs, not programs. Do not rename or delete them.
- Progress is saved in the browser per address.
- Hostinger normal hosting runs the practice pages but NOT Vocab AI or sync (they need Netlify Functions).
- `december.html` is only an old-link redirect. Keep it.
