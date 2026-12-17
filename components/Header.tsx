import Link from "next/link";
import { logout } from "@/app/actions";
import { ROLES } from "@/lib/roles";
import type { User } from "@/lib/db";

export default function Header({ user }: { user: User }) {
  return (
    <header className="top">
      <div>
        <div className="brand">Amour Estilo</div>
        <div className="label" style={{ marginTop: 4 }}>
          Royality · {user.name} · {ROLES[user.role]}
        </div>
      </div>
      <nav className="nav">
        
        <Link href="/profile" className="link hide-sm">Profile</Link>
        <form action={logout}><button className="link">Sign out</button></form>
      </nav>
    </header>
  );
}
