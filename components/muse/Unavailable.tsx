import MuseShell from "./MuseShell";
import type { User } from "@/lib/db";

export default function Unavailable({ user }: { user: User }) {
  return (
    <MuseShell user={user} eyebrow="Circle" title="One moment.">
      <section className="m-card">
        <h2>We cannot load your page right now</h2>
        <p className="m-note">Your details are safe. This is usually short. Please try again in a minute. If it stays like this, write to the studio.</p>
      </section>
    </MuseShell>
  );
}
