import { redirect } from "next/navigation";
import Flow from "@/components/circle/Flow";
import { AccountForm } from "@/components/circle/Forms";
import { getCircle } from "@/lib/circle";
import { createAccountAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function Account({ params }: { params: { token: string } }) {
  const inv = await getCircle().invite(params.token);
  if (!inv || inv.status !== "signed") redirect(`/invite/${params.token}`);
  return (
    <Flow step={2}>
      <h1 style={{ marginTop: 28 }}>Make your sign-in.</h1>
      <p className="lead">Signed, thank you. Your email is {inv.email}. Choose a username and a password, and you open your own screen.</p>
      <AccountForm action={createAccountAction.bind(null, params.token)} />
    </Flow>
  );
}
