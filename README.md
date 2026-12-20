# Timer Speed Lab (local PoC)

A small Chrome extension that demonstrates how page timers can be slowed down,
speeded up, or frozen by code running in the browser. Built to study the same
technique class used by the ad-fraud browser extensions found on naginaai.com.

It only runs on localhost test pages. It makes no network requests and collects
no data.

## Files

- `test-page.html` — your original countdown page, unmodified
- `extension/manifest.json` — Manifest V3, localhost matches only
- `extension/content.js` — injects a hook into the page's own JavaScript context
  at `document_start`, before any page script runs
- `extension/popup.html` / `popup.js` — speed multiplier picker

## Run the experiment

1. Serve the test page locally:

   ```bash
   cd timer-speed-lab
   python3 -m http.server 8000
   ```

2. Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**,
   and select the `extension/` folder.

3. Open http://localhost:8000/test-page.html — the countdown runs normally.

4. Click the **Timer Speed Lab** icon, pick **100× faster**, reload the page.
   The 3-second countdown finishes almost instantly: a 1000 ms interval became
   ~10 ms. This is the "timer increase".

5. Pick **0.25× (4× slower)**, reload: each countdown second now takes 4 seconds.
   This is the "timer decrease".

6. Pick **1× (normal)** to restore default behavior.

## What it demonstrates

- Content scripts run in an **isolated world**: hooking `window.setInterval`
  from a content script does **not** affect the page's own scripts.
- Injecting a `<script>` into the page's **main world** does affect them — and
  doing it at `document_start` means the hook is in place before the page's
  first timer is created.
- The injected hook divides every `setInterval`/`setTimeout` delay by a speed
  factor read from a shared DOM attribute, so the page's own countdown is
  sped up or slowed down without modifying the page's source.

This is the same principle behind fake "viewable impression" timers: code in
the page context manipulates the timers that ad-viewability or impression
counters rely on.

## Defensive takeaways

- A strict **Content-Security-Policy** (`script-src 'self'`) blocks unauthorized
  injected scripts.
- Audit installed browser extensions; rogue extensions with proxy or broad
  host permissions are a common fraud vector.
- Use Subresource Integrity (SRI) for third-party scripts.

## Testing status

JavaScript files were syntax-checked with `node --check` and the manifest was
validated as JSON. The in-browser behavior must be verified by loading the
extension in Chrome as described above.
