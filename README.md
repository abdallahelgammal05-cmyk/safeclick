# SafeClick
[Live demo](https://safeclick-seven.vercel.app/)

A bilingual, browser-only URL checker built with Next.js, TypeScript and Tailwind CSS.

Use Node 24 and run `npm ci`, then `npm run dev`. Visit http://localhost:3000.
Run `npm test` for local rules and `npm run build && npm start` for production.

## Privacy and coverage

The scanner checks HTTP, selected shorteners and mixed-script lookalikes without visiting the URL. Optional reputation checks fetch one fixed static file from the app and compare the exact hostname locally. No submitted link is sent. An opt-in history stores the last 20 domain summaries in local storage.

The [Phishing.Database active domains feed](https://github.com/Phishing-Database/Phishing.Database) is distributed as sorted 96-bit SHA-256 prefixes under the [MIT license](public/Phishing.Database-LICENSE.txt). The first 12 bytes hold a download timestamp and record count. A match scores 100. A miss with no local warnings means low risk for these checks only. Without a usable list and without warnings, the result is unknown. The scanner does not inspect page content, redirects or downloads. False positives and missed threats are possible.

## Release

Run automated checks on GitHub with the included workflow. Import the repository root into Vercel with Node 24. No API keys required. The Vercel build refreshes the snapshot and stops if the feed download fails. Redeploy at least weekly or run `npm run refresh` before a local build. Snapshots expire after seven days and do not refresh on their own. Each uncached list request uses about 4.7 MB of hosting transfer. Monitor free plan limits.

![Scanner](docs/preview.png)
