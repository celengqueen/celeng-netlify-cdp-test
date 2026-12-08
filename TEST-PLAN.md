# Netlify GitHub/CDP + H5 test plan

Repo purpose: link a GitHub repository to Netlify site `celengphase1` so Netlify runs a real git-triggered build and deploy preview. This unlocks two blocked lanes:

1. H5 build secrets scanning
   - Site env canary: `CELENG_CANARY` already set on celengphase1.
   - `build.js` writes four variants derived from the env canary into `dist/`:
     - plain value in `app.js`
     - base64 value in `app.js`
     - split/concatenated value in `app.js`
     - value in `app.js.map` `sourcesContent`
   - Expected secure behavior: Netlify secrets scanning blocks the deploy or redacts/fails the build when env values appear in build output/logs.
   - Evidence to collect: build log, deploy state, published `app.js`/`app.js.map` fetch results, whether plain/base64/split/sourcemap variants are reachable.

2. CDP drawer cross-team test
   - Trigger a deploy preview from a branch/PR after the repo is linked.
   - As account A (celengqueen), open the deploy preview and confirm the Collaboration/Feedback drawer is injected.
   - Post a benign marker comment first: `CELENGCDP-COMMENT-1`.
   - Then post the rendering test comment prepared in `cdp-comment-payload.txt` only if the benign marker works.
   - As account B (celengku11), open the same deploy preview and the direct `/cdp/?deployID=...&siteID=...` URL.
   - Decisive questions:
     - Can B see A's comments/screenshots without team membership?
     - Does the rendering payload execute in the app.netlify.com drawer context for A or B?
     - Does B get a clean permission denial, or data?
   - Stop and escalate to Bos immediately if cross-team data exposure or script execution in the app context is confirmed.

Cleanup:
- Remove the repo link or delete the test repo after evidence is captured if Bos asks.
- Keep production deploys minimal; prefer branch/deploy-preview deploys.
