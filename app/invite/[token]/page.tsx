import Link from "next/link";
import { redirect } from "next/navigation";
import "@/app/circle-invite.css";
import Flow from "@/components/circle/Flow";
import InviteStory from "@/components/circle/InviteStory";
import { getCircle } from "@/lib/circle";
import { agreeAction, declineAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your invitation to Circle", robots: { index: false } };

const CLOSED: Record<string, [string, string]> = {
  expired: ["This link has expired.", "Ask Amour Estilo to send you a new invitation."],
  revoked: ["This invitation was taken back.", "If you think this is a mistake, write to Amour Estilo."],
  declined: ["No problem.", "Nothing was created. Your link stays closed. If you change your mind, ask Amour Estilo to send a new invitation."],
};

export default async function InvitePage({ params }: { params: { token: string } }) {
  const inv = await getCircle().invite(params.token);
  if (!inv) return <Flow><h1 style={{ marginTop: 40 }}>This link is not valid.</h1><p className="lead">Check that you opened the whole link from your email, or ask Amour Estilo to send it again.</p></Flow>;
  if (inv.status === "joined") return <Flow><h1 style={{ marginTop: 40 }}>You have already joined.</h1><p className="lead">Sign in with your username or email.</p><div className="stack"><Link className="btn" href="/login">Sign in</Link></div></Flow>;
  if (CLOSED[inv.status]) return <Flow><h1 style={{ marginTop: 40 }}>{CLOSED[inv.status][0]}</h1><p className="lead">{CLOSED[inv.status][1]}</p></Flow>;
  if (inv.status === "signed") redirect(`/invite/${params.token}/account`);
  if (inv.status === "agreed") redirect(`/invite/${params.token}/agreement`);
  const until = new Date(inv.expiresAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
  return <InviteStory name={inv.name} role={inv.role} until={until} message={inv.message} agree={agreeAction.bind(null, params.token)} decline={declineAction.bind(null, params.token)} />;
}
