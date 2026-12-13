/** Netlify scheduled function: asks the site to run one catalogue sync every
 *  six hours. The site's own route holds the secret, so nothing is exposed here. */
export default async function handler() {
  const base = process.env.URL || process.env.DEPLOY_PRIME_URL || "https://ririimovies.netlify.app";
  const secret = process.env.CRON_SECRET;
  if (!secret) return { statusCode: 500, body: "CRON_SECRET is not set" };
  const response = await fetch(`${base}/api/cron/sync`, { headers: { "x-cron-secret": secret } });
  const body = await response.text();
  return { statusCode: response.status, body };
}

export const config = { schedule: "0 */6 * * *" };
