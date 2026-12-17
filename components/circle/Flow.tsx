import "@/app/circle-invite.css";

/** The frame around the sign-up steps and the closed-link messages. */
export default function Flow({ step, children }: { step?: 1 | 2 | 3; children: React.ReactNode }) {
  return (
    <div className="iv flow">
      <div className="fw">
        <header className="bar">
          <div className="iv-brand">AMOUR ESTILO</div>
          {step ? <div className="pill">Step {step + 1} of 3</div> : null}
        </header>
        {step ? <div className="iv-segs" style={{ gridTemplateColumns: "repeat(3,1fr)" }} aria-hidden="true">{[1, 2, 3].map((n) => <div key={n} className={"seg" + (n <= step + 1 ? " on" : "")} />)}</div> : null}
        {children}
      </div>
    </div>
  );
}
