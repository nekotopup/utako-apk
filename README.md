# Utako APK download web

Single-purpose Vercel site for UtaKo installer downloads:

`https://d15.utako.biz.id/v1/update/download?pkg=com.utako.app&os=android`

`vercel.json` rewrites `/v1/update/download` to `/api/download` (`api/download.js`), which returns a **302** to the newest matching asset in the public `nekotopup/utako-downloads` GitHub releases.

- `pkg` must be `com.utako.app` (anything else: 404).
- `os`: `android` (.apk), `windows` (.msi), `macos` (.dmg), `linux` (.AppImage), `ios` (.ipa). Unsupported: 400.
- Draft and pre-release releases are skipped. No matching asset: 404.
- GitHub errors: 502.
- Edge cache: `s-maxage=300, stale-while-revalidate=600`.

## Deploy

1. Create a new public repo (for example `neko/apk-web`), push this folder, then import it in Vercel with **Root Directory: `.`** (no build command).
2. Add domain `d15.utako.biz.id` under Vercel → Project → Settings → Domains.
3. Point DNS at Vercel (CNAME target given by Vercel).

## Test

```sh
node test.mjs
```
