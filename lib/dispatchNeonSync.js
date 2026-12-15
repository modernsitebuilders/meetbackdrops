/**
 * Starts the Sheets→Neon sync (.github/workflows/sync-neon.yml) through GitHub's
 * workflow_dispatch API. Called once a day by the Vercel cron in
 * pages/api/cron/flush-analytics.js.
 *
 * Why: GitHub's scheduled triggers for this repo have been firing 5–20 hours late,
 * so the sync can't rely on its own cron. Vercel's cron is on time. The workflow keeps
 * its schedule as a fallback that skips itself if a sync already succeeded recently.
 *
 * Needs GH_DISPATCH_TOKEN in Vercel env: a fine-grained GitHub token scoped to this
 * repo with "Actions: Read and write". Without it this is a logged no-op. Never throws.
 */

const REPO = 'modernsitebuilders/meetbackdrops';
const WORKFLOW = 'sync-neon.yml';

export async function dispatchNeonSync() {
  const token = process.env.GH_DISPATCH_TOKEN;
  if (!token) {
    console.warn('⚠️ GH_DISPATCH_TOKEN not set; Neon sync not dispatched');
    return { dispatched: false, reason: 'no token' };
  }
  try {
    const r = await fetch(
      `https://api.github.com/repos/${REPO}/actions/workflows/${WORKFLOW}/dispatches`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          'User-Agent': 'meetbackdrops-cron',
        },
        body: JSON.stringify({ ref: 'main' }),
        signal: AbortSignal.timeout(10_000),
      },
    );
    if (r.status === 204) {
      console.log('✅ Dispatched Neon sync workflow');
      return { dispatched: true };
    }
    const text = (await r.text()).slice(0, 200);
    console.error(`❌ Neon sync dispatch failed: ${r.status} ${text}`);
    return { dispatched: false, reason: `HTTP ${r.status}` };
  } catch (e) {
    console.error('❌ Neon sync dispatch error:', e.message);
    return { dispatched: false, reason: e.message };
  }
}
