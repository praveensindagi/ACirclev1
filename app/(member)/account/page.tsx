import ChangePasswordForm from "@/components/ChangePasswordForm";
import { requireUser } from "@/lib/auth";
import { ROLES } from "@/lib/roles";

export default async function Account() {
  const user = await requireUser();
  return (
    <>
      <h1>Account</h1>
      <p className="note">{user.email} · {ROLES[user.role]}</p>
      <h2 className="sec">Change password</h2>
      <ChangePasswordForm />
    </>
  );
}
