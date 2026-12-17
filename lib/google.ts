export const appUrl = () => (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");

export function googleConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret, redirectUri: `${appUrl()}/api/auth/google/callback` };
}
