/**
 * /api/auth — GitHub OAuth initiation endpoint for Decap CMS.
 *
 * Decap CMS calls this endpoint to start the OAuth flow.
 * It redirects to GitHub's authorization URL with the correct
 * client ID, scope, and a random state parameter for CSRF protection.
 *
 * Required environment variables (set in Vercel dashboard):
 *   GITHUB_CLIENT_ID     — from your GitHub OAuth App
 *   GITHUB_CLIENT_SECRET — from your GitHub OAuth App (not used here, used in callback)
 *
 * GitHub OAuth App setup (one-time):
 *   https://github.com/settings/developers → New OAuth App
 *   Homepage URL:     https://YOUR_SITE.vercel.app
 *   Callback URL:     https://YOUR_SITE.vercel.app/api/callback
 */

const crypto = require("crypto");

module.exports = async function handler(req, res) {
  const clientId = process.env.GITHUB_CLIENT_ID;

  if (!clientId) {
    return res.status(500).json({
      error: "GITHUB_CLIENT_ID environment variable is not set.",
    });
  }

  // Generate a random state value for CSRF protection
  const state = crypto.randomBytes(16).toString("hex");

  // Store state in a short-lived cookie so we can verify it in the callback
  res.setHeader(
    "Set-Cookie",
    `oauth_state=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`
  );

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${getBaseUrl(req)}/api/callback`,
    scope: "repo,user",
    state,
  });

  const githubAuthUrl = `https://github.com/login/oauth/authorize?${params}`;

  res.redirect(302, githubAuthUrl);
};

/**
 * Derive the base URL from the request headers.
 * Vercel sets x-forwarded-proto and x-forwarded-host reliably.
 */
function getBaseUrl(req) {
  const proto = req.headers["x-forwarded-proto"] || "https";
  const host = req.headers["x-forwarded-host"] || req.headers["host"];
  return `${proto}://${host}`;
}
