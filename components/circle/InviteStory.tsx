"use client";
// The invitation story. Converted from the Circle design (Invite.dc.html): same markup and styles, now with the
// invited person's real name, role and dates. Nothing is created until she agrees, and the agree button is a server action.
import { Fragment, useState, type CSSProperties } from "react";
import type { CircleRole } from "@/lib/circle";

const ROLE_LABEL: Record<CircleRole, string> = { model: "Model", photographer: "Photographer", makeup_artist: "Makeup artist" };
const ROLE_WORDS: Record<CircleRole, string> = { model: "a model", photographer: "a photographer", makeup_artist: "a makeup artist" };

type Props = { name: string; role: CircleRole; until: string; agree: () => Promise<void>; decline: () => Promise<void>; message?: string };

export default function InviteStory({ name, role, until, agree, decline, message }: Props) {
  const [a, setA] = useState(false), [b, setB] = useState(false), [c2, setC] = useState(false);
  const isModel = role === "model";
  const first = name.split(" ")[0];
  const roleLabel = ROLE_LABEL[role], roleWords = ROLE_WORDS[role];
  const code = (first.replace(/[^a-z]/gi, "").toUpperCase().slice(0, 8) || "YOU") + "40";
  const checks = [
    { label: "I have read how the Circle works.", on: a, toggle: () => setA(!a) },
    { label: "I am 18 years or older.", on: b, toggle: () => setB(!b) },
    { label: "I agree to read and sign the full agreement next.", on: c2, toggle: () => setC(!c2) },
  ];
  const canGo = a && b && c2, cannotGo = !canGo;
  const steps = [
    { n: "1", cls: "", title: "A client books", text: "Brides, parties and shoots book a look with us, on the website or by phone." },
    { n: "2", cls: "d2", title: "Our artists do the work", text: "Makeup, hair and shoot days are done by our team, and by members of the Circle." },
    { n: "3", cls: "d3", title: "The payment clears", text: "A booking counts once the session is done and fully paid. We count it without GST: that is our net sales." },
    isModel
      ? { n: "4", cls: "d4", title: "The Circle shares in it", text: "Each month, part of the net sales is shared with the Circle, and you also earn from your own code and referrals." }
      : { n: "4", cls: "d4", title: "You are paid for the day", text: "Your fee for the shoot or service is written by the studio before the day, and paid after it is done." },
  ];
  const plates = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => ({ y: -12 * i, cls: i === 9 ? "pool" : "" }));
  const flow = [
    { n: "1", title: "Booked", text: "A client books with your code or your referral." },
    { n: "2", title: "Processing", text: "Shown to you, but not counted. The session is not done or not paid yet." },
    { n: "3", title: "Cleared", text: "Session done and fully paid. Now it counts in that month." },
    { n: "4", title: "Paid", text: "The month is closed and paid by bank transfer, on the payout day the studio sets." },
  ];
  const perks = [
    { big: "40%", text: "off all services, for your own bookings." },
    { big: "2", text: "shoots a year, one of them a trial shoot." },
    { big: "1", text: "personal promo code, made for you when you join." },
    { big: "Live", text: "your own screen with earnings, shoots and payouts." },
  ];
  const screens: Record<CircleRole, { hello: string; role: string; foot: string; rows: { k: string; v: string }[] }> = {
    model: { hello: `Hello, ${first}.`, role: "Model", foot: "Earnings by day, month and year, your promo code, your shoots and mood boards, your profile and your payouts.",
      rows: [{ k: "Counted this month", v: "₹5,500" }, { k: "Still processing", v: "₹2,450" }, { k: "Next payout", v: "10th" }, { k: "Next shoot", v: "Sun 20 Dec, 8:30 AM" }, { k: "Your promo code", v: code }] },
    photographer: { hello: `Hello, ${first}.`, role: "Photographer", foot: "The shoots you are assigned, the brief and mood board, who is called, the call sheet, and your fee.",
      rows: [{ k: "Next shoot", v: "Sun 20 Dec, 8:30 AM" }, { k: "Place", v: "Studio, Indiranagar" }, { k: "Models called", v: "3" }, { k: "Mood board", v: "Version 2" }, { k: "Your fee", v: "Shown before the day" }] },
    makeup_artist: { hello: `Hello, ${first}.`, role: "Makeup artist", foot: "The shoots and services you are assigned, the day’s schedule, your fee and what you have earned.",
      rows: [{ k: "Next", v: "Sun 20 Dec, 8:30 AM" }, { k: "Place", v: "Studio, Indiranagar" }, { k: "Looks on the day", v: "2" }, { k: "Mood board", v: "Version 2" }, { k: "Your fee", v: "Shown before the day" }] },
  };
  const cur = { ...screens[role], rows: screens[role].rows.map((r) => ({ ...r, isPh: false, notPh: true })) };
  const tabs = [{ label: roleLabel, on: true, cls: "iv-on", pick: () => {} }];

  return (
<div className="iv">

  <section className="iv-dark" id="top">
    <div className="iv-wrap">
      <header className="bar">
        <div className="iv-brand">AMOUR ESTILO</div>
        <div className="pill">Step 1 of 3 · Read</div>
      </header>
      <div className="iv-segs" aria-hidden="true"><div className="iv-seg iv-on"></div><div className="iv-seg"></div><div className="iv-seg"></div></div>

      <div className="heroG">
        <div className="heroT">
          <div className="eyebrow">Your invitation · The Circle</div>
          <h1>{first}, you are invited to the Circle.</h1>
          <p className="lead">Amour Estilo has invited you to join as {roleWords}. Scroll to see how it works and {isModel ? "what you earn" : "how you are paid"}. You decide at the end.</p>
          <div className="chips">
            <span className="iv-chip solid">Role: {roleLabel}</span>
            <span className="iv-chip">Personal link</span>
            <span className="iv-chip">Open until {until}</span>
          </div>
          <div className="btns">
            <a className="iv-btn" href="#how">See how it works</a>
          </div>
          {message ? <p className="lead" style={{ fontStyle: "italic" }}>“{message}”</p> : null}
          <p className="iv-note">Nothing is created until you agree. No account and no sign-in yet.</p>
        </div>
        <div className="stage" aria-hidden="true">
          <div className="ring"></div>
          <div className="hc">
            <div className="sh a4"></div><div className="sh a3"></div><div className="sh a2"></div>
            <div className="sh a1"><div className="m">AMOUR ESTILO</div><div><div className="t">The<br />Circle</div></div><div className="s">By invitation<br />For {name}</div></div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section className="iv-sec" id="how">
    <div className="iv-wrap">
      <div className="head">
        <div className="eyebrow">1 · How we work</div>
        <h2>How Amour Estilo works.</h2>
        <p className="body">We are a makeup house in Bengaluru. Here is the whole journey of one booking, and where the Circle comes in.</p>
      </div>
      <div className="how">
        {steps.map((s, i) => (<Fragment key={i}>
          <div className="hw">
            <div className="cw" aria-hidden="true"><div className={`cube ${s.cls}`}><i className="f1">{s.n}</i><i className="f2">{s.n}</i><i className="f3"></i><i className="f4"></i><i className="f5"></i><i className="f6"></i></div></div>
            <div><h3>{s.title}</h3><p>{s.text}</p></div>
          </div>
        </Fragment>))}
      </div>
    </div>
  </section>

{isModel && (
<>
  <section className="iv-sec iv-dark" id="earn">
    <div className="iv-wrap">
      <div className="head">
        <div className="eyebrow">2 · How you earn</div>
        <h2>Three ways to earn. Watch how.</h2>
        <p className="body">They add up. You can earn from all three in the same month. The figures are an example, not a promise.</p>
      </div>

      <div className="chap">
        <div className="chapH">
          <div className="k">The model pool</div>
          <div className="iv-big">10%</div>
          <h3>Your share of the pool</h3>
          <p className="body">Every month, 10% of our net sales goes into one pool. It is shared between the models in the Circle. You do nothing for it except stay a member.</p>
        </div>
        <div className="chapS">
          <div className="st3" role="img" aria-label="A stack of ten plates stands for the month's sales. The top plate, one tenth, lifts off, splits into three blocks, and one bright block is yours.">
            <div className="world">
              {plates.map((p, i) => (<Fragment key={i}>
                <div className="lvl" style={{ transform: `translateY(${p.y}px)` } as CSSProperties}><div className={`bx plate ${p.cls}`} style={{ "--w": "150px", "--h": "10px", "--d": "150px" } as CSSProperties}><i className="fr"></i><i className="bk"></i><i className="rt"></i><i className="lf"></i><i className="tp"></i></div></div>
              </Fragment>))}
              <div className="bx mem m1" style={{ "--w": "48px", "--h": "10px", "--d": "150px" } as CSSProperties}><i className="fr"></i><i className="bk"></i><i className="rt"></i><i className="lf"></i><i className="tp"></i></div>
              <div className="bx mem m2" style={{ "--w": "48px", "--h": "10px", "--d": "150px" } as CSSProperties}><i className="fr"></i><i className="bk"></i><i className="rt"></i><i className="lf"></i><i className="tp"></i></div>
              <div className="bx mem you m3" style={{ "--w": "48px", "--h": "10px", "--d": "150px" } as CSSProperties}><i className="fr"></i><i className="bk"></i><i className="rt"></i><i className="lf"></i><i className="tp"></i></div>
            </div>
          </div>
          <div className="caps" style={{ marginTop: "12px" } as CSSProperties}>
            <p className="cap cp1">A month of sales, say ₹6,00,000. Counted without GST, from sessions that are done and paid.</p>
            <p className="cap cp2">One part in ten, 10%, is set aside for the Circle: ₹60,000.</p>
            <p className="cap cp3">It is shared between the models. With 3 models, that is ₹20,000 each.</p>
            <p className="cap cp4">The bright block is yours: ₹20,000, just for being a member.</p>
          </div>
        </div>
        <div className="chapX">
          <div className="ex" aria-label="Worked example">
            <div className="row"><span>Net sales in the month</span><b>₹6,00,000</b></div>
            <div className="row"><span>Pool, 10% of sales</span><b>₹60,000</b></div>
            <div className="row"><span>Models in the Circle</span><b>3</b></div>
            <div className="row total"><span>Your share</span><b>₹20,000</b></div>
          </div>
          <p className="iv-note" style={{ marginTop: "12px" } as CSSProperties}>With more models in the Circle, each share is smaller. With more sales, the pool is larger. <span className="iv-ph">[CONFIRM: equal shares, or shares set by the studio]</span></p>
        </div>
      </div>

      <div className="chap">
        <div className="chapH">
          <div className="k">Your promo code</div>
          <div className="iv-big">10%</div>
          <h3>On every booking made with your code</h3>
          <p className="body">You get a personal code. When your followers book with it, you earn 10% of that booking, once the session is done and paid.</p>
        </div>
        <div className="chapS">
          <div className="st2" role="img" aria-label="A tag with the code {code} swings, beside a coin showing 2,000 rupees.">
            <div className="tag3"><div className="c">{code}</div><div className="s">Your code<br />10% back to you</div></div>
            <div className="coin"><i className="c1">₹2,000</i><i className="c2">₹2,000</i></div>
          </div>
        </div>
        <div className="chapX">
          <div className="ex" aria-label="Worked example">
            <div className="row"><span>Booking with your code</span><b>₹20,000</b></div>
            <div className="row total"><span>You earn, 10%</span><b>₹2,000</b></div>
          </div>
          <p className="iv-note" style={{ marginTop: "12px" } as CSSProperties}><span className="iv-ph">[CONFIRM: 10% of the booking value, before or after GST and discounts?]</span></p>
        </div>
      </div>

      <div className="chap">
        <div className="chapH">
          <div className="k">Referrals</div>
          <div className="iv-big">₹500</div>
          <h3>Flat, for each referral booking</h3>
          <p className="body">Our referral programme pays a flat ₹500 for each booking you refer. It works alongside your promo code.</p>
        </div>
        <div className="chapS">
          <div className="st1" role="img" aria-label="Three coins of 500 rupees drop one by one onto a stack.">
            <div className="stk"><div className="cn z0">₹500</div><div className="cn z1">₹500</div><div className="cn z2">₹500</div></div>
          </div>
        </div>
        <div className="chapX">
          <div className="ex" aria-label="Worked example">
            <div className="row"><span>3 referral bookings</span><b>3 × ₹500</b></div>
            <div className="row total"><span>You earn</span><b>₹1,500</b></div>
          </div>
          <p className="iv-note" style={{ marginTop: "12px" } as CSSProperties}><span className="iv-ph">[CONFIRM: can a promo code and a referral both pay on one booking?]</span></p>
        </div>
      </div>

      <div className="chap">
        <div className="chapH">
          <div className="k">Your month, together</div>
          <div className="iv-big">₹23,500</div>
          <h3>All three, stacked</h3>
          <p className="body">This is what one example month adds up to. The blocks are drawn to scale, so you can see where most of it comes from.</p>
        </div>
        <div className="chapS">
          <div className="st3" role="img" aria-label="A tower of three blocks: a tall block for the pool share, a thin block for the promo code and a thinner one for referrals.">
            <div className="world" style={{ transform: "translateY(96px) rotateX(-24deg) rotateY(-34deg)" } as CSSProperties}>
              <div className="lvl" style={{ transform: "translateY(-75px)" } as CSSProperties}><div className="bx iv-tw tw1"><i className="fr"></i><i className="bk"></i><i className="rt"></i><i className="lf"></i><i className="tp"></i></div></div>
              <div className="lvl" style={{ transform: "translateY(-157.5px)" } as CSSProperties}><div className="bx iv-tw tw2"><i className="fr"></i><i className="bk"></i><i className="rt"></i><i className="lf"></i><i className="tp"></i></div></div>
              <div className="lvl" style={{ transform: "translateY(-170.5px)" } as CSSProperties}><div className="bx iv-tw tw3"><i className="fr"></i><i className="bk"></i><i className="rt"></i><i className="lf"></i><i className="tp"></i></div></div>
            </div>
          </div>
        </div>
        <div className="chapX">
          <div className="ex leg" aria-label="Your example month">
            <div className="row"><span><i className="sw" style={{ background: "#4A4A4A" } as CSSProperties}></i>Pool share</span><b>₹20,000</b></div>
            <div className="row"><span><i className="sw" style={{ background: "#BDBDBD" } as CSSProperties}></i>Promo code</span><b>₹2,000</b></div>
            <div className="row"><span><i className="sw" style={{ background: "#FFFFFF" } as CSSProperties}></i>Referrals</span><b>₹1,500</b></div>
            <div className="row total"><span>Your month</span><b>₹23,500</b></div>
          </div>
        </div>
      </div>

      <div className="chap" style={{ display: "flex" } as CSSProperties}>
        <div className="chapH">
          <div className="k">When you are paid</div>
          <h3>Only finished, paid sessions count.</h3>
          <p className="body">You see every booking as it moves along. Money is only paid once it has cleared.</p>
        </div>
        <div className="flow">
          {flow.map((f, i) => (<Fragment key={i}>
            <div className="fl"><div className="iv-n">{f.n}</div><div><h3>{f.title}</h3><p>{f.text}</p></div></div>
          </Fragment>))}
        </div>
      </div>
    </div>
  </section>
</>
)}

{isModel && (
<>
  <section className="iv-sec grey" id="perks">
    <div className="iv-wrap">
      <div className="head">
        <div className="eyebrow">3 · Yours as a member</div>
        <h2>What you get, just for being in.</h2>
      </div>
      <div className="perkw">
        <div className="pkst" role="img" aria-label="Four perk cards turning on a carousel: 40 percent off, two shoots a year, your own code, and your own screen.">
          <div className="cyl">
            <div className="pk" style={{ "--a": "0" } as CSSProperties}><div className="iv-n">40%</div><div className="t">off all services, for your own bookings</div></div>
            <div className="pk" style={{ "--a": "90" } as CSSProperties}><div className="iv-n">2</div><div className="t">shoots a year, one of them a trial shoot</div></div>
            <div className="pk" style={{ "--a": "180" } as CSSProperties}><div className="iv-n">1</div><div className="t">personal promo code, made when you join</div></div>
            <div className="pk" style={{ "--a": "270" } as CSSProperties}><div className="iv-n">Live</div><div className="t">your own screen with earnings, shoots and payouts</div></div>
          </div>
        </div>
        <ul className="perkl">
          {perks.map((p, i) => (<Fragment key={i}>
            <li><b>{p.big}</b><span>{p.text}</span></li>
          </Fragment>))}
        </ul>
      </div>
    </div>
  </section>
</>
)}

  {!isModel && (
  <section className="iv-dark iv-sec" id="paid">
    <div className="iv-wrap">
      <div className="head">
        <div className="eyebrow">2 · How you are paid</div>
        <h2>Paid for the day, on the day it is done.</h2>
        <p className="body">There is no pool and no promo code for crew. Each shoot or service has its own fee, and you see it before you say yes.</p>
      </div>
      <ul className="list">
        <li>The studio puts you on a shoot, with the date, place, call time, brief and mood board.</li>
        <li>The fee for that shoot is written on it, and shown to you before the day.</li>
        <li>When the shoot is marked as done, your fee counts as earned.</li>
        <li>We pay by bank transfer or UPI, and the bank reference appears in your screen.</li>
      </ul>
      <p className="iv-note" style={{ marginTop: "16px" } as CSSProperties}>No fee figures are promised here. The studio sets each one.</p>
    </div>
  </section>
)}
<section className="iv-sec" id="screens">
    <div className="iv-wrap">
      <div className="head">
        <div className="eyebrow">{isModel ? "4" : "3"} · After you sign in</div>
        <h2>A screen made for your role.</h2>
        <p className="body">Everyone in the Circle gets their own screen. Models see earnings and shoots. Photographers see their shoots and briefs. Makeup artists see their services. All of it is filled in by Amour Estilo, so it is always up to date.</p>
      </div>
      <div className="rolewrap">
        <div className="col" style={{ display: "flex", flexDirection: "column", gap: "18px" } as CSSProperties}>
          <div className="iv-tabs" role="group" aria-label="Choose a role to preview">
            {tabs.map((t, i) => (<Fragment key={i}>
              <button type="button" className={`rtab ${t.cls}`} onClick={t.pick} aria-pressed={t.on}>{t.label}</button>
            </Fragment>))}
          </div>
          <p className="body">{cur.foot}</p>
          <p className="iv-note">You will only see the screen for the role you were invited as. This preview shows all three.</p>
        </div>
        <div className="col">
          <div className="phone">
            <div className="scr">
              <div className="tp"><div className="b">AMOUR ESTILO · CIRCLE</div><div className="iv-w">{cur.hello}</div><div className="r">{cur.role}</div></div>
              <div className="bd">
                <div className="cd">
                  {cur.rows.map((r, i) => (<Fragment key={i}>
                    <div className="rw"><span>{r.k}</span>{r.isPh && (<><span className="iv-ph">{r.v}</span></>)}{r.notPh && (<><b>{r.v}</b></>)}</div>
                  </Fragment>))}
                </div>
                <p className="ft">Sample figures, to show the layout.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

{isModel && (
<>
  <section className="iv-sec grey" id="ask">
    <div className="iv-wrap perkw">
      <div className="head" style={{ marginBottom: "0" } as CSSProperties}>
        <div className="eyebrow">5 · What we ask of you</div>
        <h2>Your content, in your own voice.</h2>
        <p className="body">Your earnings grow with the people you reach. We ask you to share your work and show your code with it.</p>
      </div>
      <ul className="list">
        <li>Share your looks, the getting ready and the day, in your own words.</li>
        <li>Tag <span className="iv-ph">[INSTAGRAM HANDLE]</span> and show your code in your bio or story.</li>
        <li>Post <span className="iv-ph">[X posts or reels per month]</span>.</li>
        <li>Mark every post as a paid partnership, as the advertising rules require.</li>
      </ul>
    </div>
  </section>
</>
)}

  <section className="iv-sec iv-dark" id="decide">
    <div className="iv-wrap">
      <div className="decide">
        <div className="eyebrow">{isModel ? "6" : "4"} · Your decision</div>
        <h2>Ready to join the Circle?</h2>
        <p className="lead">Tick the three boxes to continue. Next you read the full agreement and sign it with your name. Only then do you create your sign-in.</p>

        <div className="checks">
          {checks.map((c, i) => (<Fragment key={i}>
            <label className="chk"><input type="checkbox" checked={c.on} onChange={c.toggle} />{c.label}</label>
          </Fragment>))}
        </div>

        {canGo && (<>
          <form action={agree}><button type="submit" className="iv-btn">I agree, continue to the agreement</button></form>
        </>)}
        {cannotGo && (<>
          <div className="iv-btn off" aria-disabled="true">Tick all three to continue</div>
        </>)}

        <div className="after">
          <h3>What happens next</h3>
          <p>1. You read and sign the agreement. 2. You choose a username and password. 3. You open your own screen.</p>
        </div>

        
          <div><form action={decline}><button type="submit" className="linkbtn">No thanks, I do not want to join</button></form></div>
        
        
      </div>
    </div>
  </section>

  <footer className="foot">
    <div className="iv-wrap"><span>© 2026 Amour Estilo, Bengaluru</span><span>This link is personal to you. Please do not share it.</span></div>
  </footer>
</div>

  );
}
