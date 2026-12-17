import { redirect } from "next/navigation";
import Flow from "@/components/circle/Flow";
import { SignForm } from "@/components/circle/Forms";
import { getCircle } from "@/lib/circle";
import { agreementFor } from "@/lib/agreement";
import { signAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function Agreement({ params }: { params: { token: string } }) {
  const inv = await getCircle().invite(params.token);
  if (!inv) redirect(`/invite/${params.token}`);
  if (inv.status === "signed") redirect(`/invite/${params.token}/account`);
  if (inv.status !== "agreed") redirect(`/invite/${params.token}`);
  return (
    <Flow step={1}>
      <h1 style={{ marginTop: 28 }}>Read and sign.</h1>
      <p className="lead">This is the agreement between you and Amour Estilo. Read it, then sign by typing your full name. Your sign-in is made on the next step.</p>
      <SignForm action={signAction.bind(null, params.token)} name={inv.name} clauses={agreementFor(inv.role).clauses} />
    </Flow>
  );
}
