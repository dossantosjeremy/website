/**
 * /api/callback — GitHub OAuth callback handler for Decap CMS.
 *
 * GitHub redirects here after the user authorises the OAuth App.
 * This function:
 *   1. Verifies the state parameter matches what was set in /api/auth (CSRF check)
 *   2. Exchanges the temporary `code` for a GitHub access token
 *   3. Posts a postMessage to the Decap CMS window with the token
 *
 * Required environment variables (set in Vercel dashboard):
 *   GITHUB_CLIENT_ID     — from your GitHub OAuth App
 *   GITHUB_CLIENT_SECRET — from your GitHub OAuth App
 */

module.exports = async function handler(req, res) {
  const { code, state, error } = req.query;

  // Handle GitHub OAuth errors (e.g. user denied access)
  if (error) {
    return sendDecapMessage(res, "error", { error });
  }

  if (!code) {
    return sendDecapMessage(res, "error", {
      error: "Missing code parameter from GitHub.",
    });
  }

  // CSRF state verification
  const cookieState = parseCookie(req.headers.cookie || "", "oauth_state");
  if (!cookieState || cookieState !== state) {
    return sendDecapMessage(res, "error", {
      error: "State mismatch — possible CSRF attack. Please try again.",
    });
  }

  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return sendDecapMessage(res, "error", {
      error: "OAuth credentials are not configured on the server.",
    });
  }

  try {
    // Exchange the code for an access token
    const tokenRes = await fetch(
      "https://github.com/login/oauth/access_token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code,
        }),
      }
    );

    const tokenData = await tokenRes.json();

    if (tokenData.error || !tokenData.access_token) {
      return sendDecapMessage(res, "error", {
        error: tokenData.error_description || "Failed to obtain access token.",
      });
    }

    // Clear the state cookie
    res.setHeader(
      "Set-Cookie",
      "oauth_state=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0"
    );

    // Return the token to Decap CMS via postMessage
    return sendDecapMessage(res, "success", {
      token: tokenData.access_token,
      provider: "github",
    });
  } catch (err) {
    return sendDecapMessage(res, "error", {
      error: "Unexpected error during token exchange: " + err.message,
    });
  }
};

/**
 * Sends a postMessage to the Decap CMS window and closes the popup.
 * Decap CMS listens for a message with the format:
 *   { provider: "github", token: "..." }  on success
 *   { error: "..." }                       on failure
 */
function sendDecapMessage(res, status, content) {
  const message = JSON.stringify({ status, content });

  res.setHeader("Content-Type", "text/html");
  res.status(200).send(`<!doctype html>
<html>
<head><title>Authenticating…</title></head>
<body>
<script>
  (function () {
    var message = ${message};
    // Decap CMS expects the message on the opener window
    if (window.opener) {
      window.opener.postMessage(
        'authorization:github:' + message.status + ':' + JSON.stringify(message.content),
        '*'
      );
    }
    window.close();
  })();
</script>
<p>Authentication ${status === "success" ? "successful" : "failed"}. You can close this window.</p>
</body>
</html>`);
}

/**
 * Parse a specific cookie value from the Cookie header string.
 */
function parseCookie(cookieHeader, name) {
  const cookies = cookieHeader.split(";").map((c) => c.trim());
  for (const cookie of cookies) {
    const [key, value] = cookie.split("=");
    if (key.trim() === name) return decodeURIComponent(value || "");
  }
  return null;
}
