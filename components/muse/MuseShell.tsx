import { logout } from "@/app/actions";
import type { User } from "@/lib/db";
import { isCrew } from "@/lib/roles";
import { MuseBottomNav, MuseTabs } from "./MuseNav";

export function Title({ eyebrow, title }: { eyebrow: string; title: string }) {
  return <div className="m-hi"><div className="m-eyebrow">{eyebrow}</div><h1>{title}</h1></div>;
}

/** The frame every Muse screen sits in: black band with the name, tabs on wide screens, a bottom bar on phones. */
export default function MuseShell({ user, eyebrow, title, children }: { user: User; eyebrow: string; title: string; children: React.ReactNode }) {
  const first = user.name.split(" ")[0];
  return (
    <div className="m-mc">
      <div className="m-top"><div className="m-wrap">
        <div className="m-bar">
          <div className="m-brand">AMOUR ESTILO · CIRCLE</div>
          <div className="m-who"><span>{first}</span><span className="m-av" aria-hidden="true">{first[0]?.toUpperCase()}</span>
            <form action={logout}><button className="m-out" type="submit">Sign out</button></form></div>
        </div>
        <Title eyebrow={eyebrow} title={title} />
      </div></div>
      <div className="m-wrap">
        <MuseTabs crew={isCrew(user.role)} />
        <div className="m-main">{children}</div>
      </div>
      <MuseBottomNav crew={isCrew(user.role)} />
    </div>
  );
}
