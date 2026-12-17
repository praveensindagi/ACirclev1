export const dynamic = "force-dynamic";

import LoginForm from "@/components/LoginForm";
import { loginSkipAllowed } from "@/lib/auth";
import { googleConfig } from "@/lib/google";
import { listUsers } from "@/lib/db";
import { useDashboard } from "@/lib/circle";
import { ROLES, type Role } from "@/lib/roles";
import { skipLogin } from "./actions";

const MESSAGES: Record<string, string> = {
  not_invited: "This Google account has not been added yet. Your invitation comes from the studio.",
  suspended: "This account is suspended. Write to the studio.",
  google_cancelled: "Google sign-in was cancelled.",
  google_failed: "Google sign-in failed. Try again.",
  google_state: "The sign-in session expired. Try again.",
  google_unverified: "Your Google email is not verified.",
  google_off: "Google sign-in is not set up yet.",
  no_demo_user: "No demo user exists for that role yet. Run npm run seed:demo.",
};

export default async function LoginPage({ searchParams }: { searchParams: { error?: string } }) {
  const google = !!googleConfig() && !useDashboard();
  const skip = loginSkipAllowed();
  const roles: Role[] = skip
    ? Array.from(new Set((await listUsers()).filter((u) => u.status === "active").map((u) => u.role)))
    : [];
  const error = searchParams.error ? MESSAGES[searchParams.error] ?? "Sign-in failed." : "";

  return (
    <main className="center" style={{ padding: "0 20px" }}>
      <div className="brand">Amour Estilo</div>
      <div className="label" style={{ marginTop: 6 }}>Atelier de maquillage · Bengaluru</div>
      <h1>Circle</h1>
      {error && <div className="err" role="alert">{error}</div>}

      {google && (
        <>
          <a className="btn btn-outline" href="/api/auth/google">Continue with Google</a>
          <div className="or"><span>or</span></div>
        </>
      )}
      <LoginForm />

      {skip && (
        <div className="card" style={{ marginTop: 28 }}>
          <div className="label" style={{ marginBottom: 10 }}>Demo mode · continue without signing in</div>
          <div className="form">
            {roles.map((r) => (
              <form key={r} action={skipLogin}>
                <input type="hidden" name="role" value={r} />
                <button className="link">{ROLES[r]}</button>
              </form>
            ))}
          </div>
          <p className="note" style={{ marginBottom: 0 }}>Only for testing. This is switched off automatically in production.</p>
        </div>
      )}
      <p className="note" style={{ marginTop: 22 }}>Circle is by invitation. Your link comes by email from Amour Estilo.</p>
    </main>
  );
}
