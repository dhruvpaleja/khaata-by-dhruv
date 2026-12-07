import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];
const inr = (n, d = 0) => "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });

/* ---------- shared motion ---------- */
function Reveal({ children, delay = 0, className = "", as = "div" }) {
  const C = motion[as];
  return (
    <C className={className} initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }} viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, ease: EASE, delay }}>{children}</C>
  );
}

function useLenis() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf, lenis;
    import("lenis").then(({ default: Lenis }) => {
      lenis = new Lenis({ lerp: 0.1 });
      const loop = (t) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    });
    return () => { cancelAnimationFrame(raf); lenis?.destroy(); };
  }, []);
}

/* ---------- data (copy from khaata.in) ---------- */
const MARKETS = [
  { name: "Amazon", color: "#ff9900", logo: "img/amazon.png", ledger: "Amazon Sales" },
  { name: "Flipkart", color: "#2874f0", logo: "img/flipkart.png", ledger: "Flipkart Sales" },
  { name: "Shopify", color: "#5e8e3e", logo: null, ledger: "Shopify Sales" },
];

// Sample orders (illustrative, not real customer data). Seller is in Maharashtra.
const ORDERS = [
  { id: "408-1173", item: "Cotton kurta, M", amt: 899, gst: 5, st: "Maharashtra" },
  { id: "408-1174", item: "Steel bottle 1L", amt: 649, gst: 18, st: "Karnataka" },
  { id: "408-1175", item: "Yoga mat 6mm", amt: 1299, gst: 18, st: "Maharashtra" },
  { id: "408-1176", item: "Basmati rice 5kg", amt: 745, gst: 5, st: "Gujarat" },
  { id: "408-1177", item: "Phone case", amt: 349, gst: 18, st: "Delhi" },
  { id: "408-1178", item: "Desk lamp", amt: 1549, gst: 18, st: "Maharashtra" },
];
const split = (o) => {
  const taxable = o.amt / (1 + o.gst / 100), tax = o.amt - taxable;
  return o.st === "Maharashtra" ? { taxable, cgst: tax / 2, sgst: tax / 2 } : { taxable, igst: tax };
};

const FEATURES = [
  { icon: "img/ic-Quick_Easy.svg", t: "Quick & easy", d: "Import all your sales at the click of a button and forget manual entry in Tally. Khaata imports nearly 70-100 invoices per minute." },
  { icon: "img/ic-Do_it_Yourself_Solution.svg", t: "Flexible, DIY accounting", d: "No typing or searching. Import for a day, a week or a month. You can even import a single invoice." },
  { icon: "img/ic-All_in_One_Solution.svg", t: "Everything in one entry", d: "CGST, SGST, IGST, GSTINs for B2B buyers, stock items and quantities sold or refunded, shipping and gift-wrap fees." },
  { icon: "img/ic-Reconcile_Feature.svg", t: "Reconciled to the rupee", d: "Khaata checks every import against the marketplace's own report, so your data comes in 100%, without errors." },
  { icon: "img/ic-Reports.svg", t: "Reports that answer things", d: "Simple but detailed reports: profit per product, so you know what to restock, reprice or stop selling." },
  { icon: "img/ic-Safe_Secure.svg", t: "Safe & secure", d: "Every transfer is fully encrypted on standard, secure technology, so your business data stays private." },
];

const QUOTES = [
  { q: "Khaata helps me import my sales and refunds in under 12 minutes, every month.", n: "Sohel Bohra", r: "Business Owner, Pune" },
  { q: "We have fully integrated Khaata in our GST filing workflow. We are able to reconcile and file GST within an hour.", n: "Vishwajeet Dangat", r: "Business Owner, Pune" },
  { q: "As a CA, I had many problems with refunds and credit notes. The Khaata team worked with me to resolve all my Amazon accounting needs.", n: "Sanjeev Ranjan", r: "Chartered Accountant, New Delhi" },
  { q: "We needed batch number and expiry date in our invoices in Tally. Khaata was the only tool able to help us with our custom needs.", n: "Vishal C", r: "Ecommerce manager, Mumbai" },
  { q: "Partial refunds have been an issue for us because of our items. The Khaata team customized it for us.", n: "Kiran M", r: "Business Owner, Hyderabad" },
];

const LOGOS = [
  ["img/amazon.png", "Amazon"], ["img/flipkart.png", "Flipkart"], ["img/tally.png", "Tally"], ["img/swiggy.png", "Swiggy"],
  ["img/zomato.png", "Zomato"], ["img/quickbooks.png", "QuickBooks"],
];

/* ---------- pieces ---------- */
function Logo({ white = false }) {
  return <img src="img/logo.svg" alt="Khaata" className={"h-9 w-auto " + (white ? "brightness-0 invert" : "")} />;
}

function MarketMark({ m, size = 22 }) {
  if (m.logo) return <img src={m.logo} alt="" style={{ height: size, width: size }} className="object-contain" />;
  return <span style={{ height: size, width: size, background: m.color }} className="grid place-items-center rounded-md text-[11px] font-extrabold text-white">S</span>;
}

function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        <Logo />
        <nav className="hidden items-center gap-8 text-[15px] font-semibold text-slate md:flex">
          <a href="#how" className="hover:text-violet">How it works</a>
          <a href="#pricing" className="hover:text-violet">Pricing</a>
          <a href="#customers" className="hover:text-violet">Customers</a>
          <a href="https://khaata.in/blog" className="hover:text-violet">Blog</a>
        </nav>
        <div className="flex items-center gap-2">
          <a href="https://khaata.in/login" className="hidden rounded-full px-4 py-2 text-[15px] font-semibold text-ink hover:bg-mist sm:block">Sign in</a>
          <a href="https://khaata.in/signup" className="rounded-full bg-coral px-4 py-2 text-[15px] font-bold text-white shadow-[0_6px_18px_rgba(255,86,105,.35)] transition hover:-translate-y-0.5">Start free</a>
        </div>
      </div>
    </header>
  );
}

function RotatingMarket({ i }) {
  const m = MARKETS[i];
  return (
    <span className="relative inline-flex h-[1.02em] overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={m.name} style={{ color: m.color }} className="inline-block"
          initial={{ y: "100%", opacity: 0, filter: "blur(6px)" }} animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-100%", opacity: 0, filter: "blur(6px)" }} transition={{ duration: 0.6, ease: EASE }}>
          {m.name}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* The live demo: orders leave the marketplace and land in Tally as GST-split sales vouchers. */
function ImportDemo({ mi }) {
  const m = MARKETS[mi];
  const [n, setN] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => { setN(0); }, [mi]);
  useEffect(() => {
    if (reduce) { setN(ORDERS.length + 1); return; }
    const t = setTimeout(() => setN((x) => (x <= ORDERS.length ? x + 1 : x)), n === 0 ? 700 : 620);
    return () => clearTimeout(t);
  }, [n, reduce]);
  const done = n > ORDERS.length;
  const imported = ORDERS.slice(0, Math.min(n, ORDERS.length));
  const total = imported.reduce((s, o) => s + o.amt, 0);

  return (
    <div className="relative rounded-[22px] border border-line bg-white p-3 shadow-[0_30px_80px_-30px_rgba(13,63,103,.45)] md:p-4">
      <div className="grid gap-3 md:grid-cols-[1fr_1.35fr]">
        {/* source, phone: one incoming order at a time */}
        <div className="flex items-center gap-2 rounded-2xl bg-mist px-3 py-2.5 text-[13px] md:hidden">
          <MarketMark m={m} size={20} />
          <AnimatePresence mode="wait">
            <motion.span key={m.name + n} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.3, ease: EASE }} className="truncate font-semibold text-ink">
              {n < ORDERS.length ? `${ORDERS[n].item} · ${inr(ORDERS[n].amt)}` : `All ${m.name} orders sent`}
            </motion.span>
          </AnimatePresence>
          <span className="ml-auto text-[18px] text-violet">↓</span>
        </div>
        {/* source, desktop */}
        <div className="hidden rounded-2xl bg-mist p-3 md:block">
          <div className="mb-2 flex items-center gap-2 text-[13px] font-bold text-ink"><MarketMark m={m} /> {m.name} orders <span className="ml-auto font-semibold text-muted">today</span></div>
          <ul className="space-y-1.5">
            {ORDERS.map((o, k) => (
              <motion.li key={m.name + o.id} layout
                animate={{ opacity: k < n ? 0.35 : 1, x: k < n ? 6 : 0 }} transition={{ duration: 0.4, ease: EASE }}
                className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 text-[12.5px]">
                <span className="truncate pr-2 text-slate">{o.item}</span>
                <span className="tabnum font-semibold">{inr(o.amt)}</span>
              </motion.li>
            ))}
          </ul>
        </div>
        {/* destination */}
        <div className="rounded-2xl border border-line p-3">
          <div className="mb-2 flex items-center gap-2 text-[13px] font-bold text-ink">
            <img src="img/tally.png" alt="" className="h-5 w-auto" /> Sales vouchers
            <span className="tabnum ml-auto rounded-full bg-violet/10 px-2 py-0.5 text-[12px] font-bold text-violet">{imported.length} imported</span>
          </div>
          <div className="grid grid-cols-[1fr_auto_auto] gap-x-3 border-b border-line pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted">
            <span>Party / ship to</span><span className="text-right">GST</span><span className="text-right">Total</span>
          </div>
          <ul className="min-h-[200px] md:min-h-[214px]">
            <AnimatePresence initial={false}>
              {imported.map((o) => {
                const s = split(o);
                return (
                  <motion.li key={m.name + o.id} initial={{ opacity: 0, y: -10, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ duration: 0.45, ease: EASE }}
                    className="grid grid-cols-[1fr_auto_auto] items-center gap-x-3 border-b border-line/70 py-1.5 text-[12.5px]">
                    <span className="truncate"><b className="font-semibold">{m.ledger}</b> <span className="text-muted">· {o.st}</span></span>
                    <span className="tabnum text-right text-[11.5px] text-slate">{s.igst ? `IGST ${inr(s.igst, 2)}` : `C+S ${inr(s.cgst * 2, 2)}`}</span>
                    <span className="tabnum text-right font-semibold">{inr(o.amt)}</span>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          <div className="mt-2 flex items-center justify-between text-[13px]">
            <AnimatePresence mode="wait">
              {done ? (
                <motion.span key="ok" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-1.5 font-bold text-mint">
                  <svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="currentColor" /><path d="M4.5 8.2l2.2 2.2 4.8-4.8" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
                  Reconciled: {ORDERS.length} of {ORDERS.length} match
                </motion.span>
              ) : (
                <motion.span key="run" className="flex items-center gap-1.5 font-semibold text-muted">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-violet" /> Importing…
                </motion.span>
              )}
            </AnimatePresence>
            <span className="tabnum font-extrabold">{inr(total)}</span>
          </div>
        </div>
      </div>
      <p className="mt-2 text-center text-[11px] text-muted">Sample orders for illustration. Seller in Maharashtra, so in-state orders split CGST + SGST and the rest go IGST.</p>
    </div>
  );
}

function Hero() {
  const [mi, setMi] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setMi((x) => (x + 1) % MARKETS.length), 7500);
    return () => clearInterval(t);
  }, [reduce]);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const yText = useTransform(scrollYProgress, [0, 1], [0, -40]);

  return (
    <section ref={ref} className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-violet/[.07]" />
      <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-16 pt-10 md:grid-cols-[1.02fr_1fr] md:items-center md:px-8 md:pb-24 md:pt-20">
        <motion.div style={{ y: yText }}>
          <Reveal as="p" className="mb-5 inline-flex items-center gap-2 text-[14px] font-semibold text-slate">
            <span className="flex -space-x-1.5">{MARKETS.map((m) => <span key={m.name} className="rounded-full bg-white p-0.5 ring-1 ring-line"><MarketMark m={m} size={18} /></span>)}</span>
            Marketplace sales → Tally, for Indian sellers
          </Reveal>
          <h1 className="display text-[clamp(2.7rem,6.6vw,5.6rem)] text-ink">
            <Reveal as="span" className="block">Your <RotatingMarket i={mi} /></Reveal>
            <Reveal as="span" delay={0.08} className="block">sales, already</Reveal>
            <Reveal as="span" delay={0.16} className="block">in <span className="text-violet">Tally.</span></Reveal>
          </h1>
          <Reveal delay={0.24} as="p" className="mt-6 max-w-xl text-[17px] leading-relaxed text-slate md:text-[19px]">
            Khaata imports every order, refund and GST line from your marketplaces into Tally at the click of a button, about 70-100 invoices a minute, then checks it against the marketplace report.
          </Reveal>
          <Reveal delay={0.32} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="https://khaata.in/signup" className="rounded-full bg-coral px-7 py-4 text-center text-[16px] font-bold text-white shadow-[0_10px_28px_rgba(255,86,105,.4)] transition hover:-translate-y-0.5">Start free: first 100 invoices on us</a>
            <a href="https://khaata.in/" className="rounded-full border-2 border-ink/15 px-7 py-4 text-center text-[16px] font-bold text-ink transition hover:border-ink">Request a demo</a>
          </Reveal>
        </motion.div>
        <motion.div style={{ y }} initial={{ opacity: 0, y: 30, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, ease: EASE, delay: 0.2 }}>
          <ImportDemo mi={mi} />
          <div className="mt-3 flex justify-center gap-2">
            {MARKETS.map((m, k) => (
              <button key={m.name} onClick={() => setMi(k)} aria-label={`Show ${m.name}`}
                className={"flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-semibold transition " + (k === mi ? "border-ink bg-ink text-white" : "border-line bg-white text-slate hover:border-ink/40")}>
                <MarketMark m={m} size={16} /> {m.name}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Ticker() {
  const row = [...LOGOS, ...LOGOS, ...LOGOS, ...LOGOS];
  return (
    <section className="border-y border-line bg-mist/60 py-7">
      <p className="mb-5 text-center text-[13px] font-bold uppercase tracking-[0.14em] text-muted">Works with the places you sell and the books you keep</p>
      <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <div className="marquee flex w-max items-center gap-14">
          {row.map(([src, alt], k) => (
            <div key={k} className="flex items-center gap-3 text-[17px] font-bold text-slate">
              <img src={src} alt={alt} className="h-9 w-auto object-contain" /> {alt}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Steps() {
  const steps = [
    ["Bring your orders", "Your Amazon, Flipkart or Shopify sales and refunds, ready for Tally."],
    ["Pick the dates", "A day, a week, a month, or just one invoice. Refunds and credit notes come with it."],
    ["Push and check", "Entries land in Tally with taxes, GSTINs and stock items, then Khaata reconciles them against the marketplace report."],
  ];
  return (
    <section id="how" className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
      <Reveal as="h2" className="h2 max-w-3xl text-[clamp(2.1rem,4.4vw,3.6rem)]">Month-end bookkeeping in <span className="text-violet">three clicks</span>, not three days.</Reveal>
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {steps.map(([t, d], k) => (
          <Reveal key={t} delay={k * 0.08} className="group relative rounded-3xl border border-line p-7 transition hover:-translate-y-1 hover:shadow-[0_20px_50px_-25px_rgba(13,63,103,.35)]">
            <span className="tabnum text-[56px] font-extrabold leading-none tracking-[-0.06em] text-violet/20 transition group-hover:text-violet">0{k + 1}</span>
            <h3 className="mt-4 text-[22px] font-extrabold tracking-[-0.02em]">{t}</h3>
            <p className="mt-2 leading-relaxed text-slate">{d}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Features() {
  return (
    <section className="bg-ink py-20 text-white md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal as="h2" className="h2 max-w-4xl text-[clamp(2.1rem,4.4vw,3.6rem)]">Built for people who sell every day <span className="text-cyan">and file GST every month.</span></Reveal>
        <p className="mt-4 text-[13px] font-semibold text-white/50 sm:hidden">Swipe →</p>
        <div className="-mx-5 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:mt-12 sm:grid sm:gap-px sm:overflow-hidden sm:rounded-3xl sm:bg-white/10 sm:px-0 sm:pb-0 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, k) => (
            <Reveal key={f.t} delay={(k % 3) * 0.06} className="w-[82%] shrink-0 snap-start rounded-3xl bg-white/[.06] p-7 transition hover:bg-[#173d6c] sm:w-auto sm:rounded-none sm:bg-ink">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-white"><img src={f.icon} alt="" className="h-7 w-auto" /></div>
              <h3 className="mt-5 text-[20px] font-extrabold tracking-[-0.02em]">{f.t}</h3>
              <p className="mt-2 leading-relaxed text-white/75">{f.d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Real pay-as-you-go rates from khaata.in/pricing. */
const rateFor = (n) => (n <= 500 ? 2.5 : n <= 2000 ? 2.2 : 2);
function Pricing() {
  const [n, setN] = useState(800);
  const rate = rateFor(n);
  const cost = n * rate;
  const p = ((n - 50) / (5000 - 50)) * 100;
  return (
    <section id="pricing" className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
      <div className="grid gap-10 md:grid-cols-[1fr_1.1fr] md:items-center">
        <div>
          <Reveal as="h2" className="h2 text-[clamp(2.1rem,4.4vw,3.6rem)]">Pay per invoice. <span className="text-coral">First 100 free.</span></Reveal>
          <Reveal delay={0.08} as="p" className="mt-5 max-w-md text-[17px] leading-relaxed text-slate">No plans to pick. Recharge for the invoices you need, and the bigger the recharge, the lower the rate.</Reveal>
          <Reveal delay={0.14} className="mt-7 grid max-w-md grid-cols-3 gap-2 text-center">
            {[["up to 500", 2.5], ["501-2,000", 2.2], ["2,001-5,000", 2]].map(([r, v]) => (
              <div key={r} className={"rounded-2xl border p-3 transition " + (rate === v ? "border-violet bg-violet/5" : "border-line")}>
                <div className="tabnum text-[22px] font-extrabold">{inr(v, v % 1 ? 1 : 0)}</div>
                <div className="text-[12px] font-semibold text-muted">{r} invoices</div>
              </div>
            ))}
          </Reveal>
        </div>
        <Reveal delay={0.1} className="rounded-[26px] border border-line bg-mist p-6 md:p-9">
          <label htmlFor="inv" className="flex items-baseline justify-between text-[15px] font-semibold text-slate">
            Invoices in one recharge <span className="tabnum text-[28px] font-extrabold text-ink">{n.toLocaleString("en-IN")}</span>
          </label>
          <input id="inv" type="range" min="50" max="5000" step="50" value={n} onChange={(e) => setN(+e.target.value)}
            className="kr mt-5 w-full" style={{ "--p": p + "%" }} />
          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white p-5">
              <div className="text-[13px] font-semibold text-muted">You pay</div>
              <div className="tabnum mt-1 text-[clamp(1.8rem,3.4vw,2.6rem)] font-extrabold tracking-[-0.03em]">{inr(cost)}</div>
              <div className="tabnum text-[13px] text-slate">{inr(rate, rate % 1 ? 1 : 0)} per invoice</div>
            </div>
            <div className="rounded-2xl bg-white p-5">
              <div className="text-[13px] font-semibold text-muted">Import time</div>
              <div className="tabnum mt-1 text-[clamp(1.8rem,3.4vw,2.6rem)] font-extrabold tracking-[-0.03em]">{Math.max(1, Math.round(n / 100))}-{Math.max(1, Math.round(n / 70))} min</div>
              <div className="text-[13px] text-slate">at 70-100 invoices a minute</div>
            </div>
          </div>
          <a href="https://khaata.in/signup" className="mt-6 block rounded-full bg-coral py-4 text-center text-[16px] font-bold text-white transition hover:-translate-y-0.5">Start with 100 free invoices</a>
        </Reveal>
      </div>
    </section>
  );
}

function Customers() {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((x) => (x + 1) % QUOTES.length), 6000);
    return () => clearInterval(t);
  }, [reduce]);
  const q = QUOTES[i];
  return (
    <section id="customers" className="bg-mist py-20 md:py-28">
      <div className="mx-auto max-w-5xl px-5 text-center md:px-8">
        <Reveal as="p" className="text-[13px] font-bold uppercase tracking-[0.14em] text-muted">Sellers and CAs on Khaata</Reveal>
        <div className="relative mt-6 min-h-[260px] md:min-h-[230px]">
          <AnimatePresence mode="wait">
            <motion.figure key={i} initial={{ opacity: 0, y: 18, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -12, filter: "blur(8px)" }} transition={{ duration: 0.6, ease: EASE }}>
              <blockquote className="text-[clamp(1.5rem,3.2vw,2.5rem)] font-bold leading-[1.18] tracking-[-0.03em] text-ink">“{q.q}”</blockquote>
              <figcaption className="mt-6 text-[15px]"><b>{q.n}</b> <span className="text-muted">· {q.r}</span></figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>
        <div className="mt-4 flex justify-center gap-2">
          {QUOTES.map((x, k) => (
            <button key={x.n} onClick={() => setI(k)} aria-label={`Quote from ${x.n}`}
              className={"h-2.5 rounded-full transition-all " + (k === i ? "w-8 bg-violet" : "w-2.5 bg-ink/20")} />
          ))}
        </div>
      </div>
    </section>
  );
}

function BeforeAfter() {
  const [v, setV] = useState(50);
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
      <Reveal as="h2" className="h2 max-w-3xl text-[clamp(2rem,4vw,3.2rem)]">khaata.in today vs. this version</Reveal>
      <Reveal delay={0.06} as="p" className="mt-3 max-w-2xl text-slate">Drag the handle. Left is the live homepage, right is the rebuild.</Reveal>
      <Reveal delay={0.1} className="relative mt-8 overflow-hidden rounded-3xl border border-line shadow-[0_30px_80px_-40px_rgba(13,63,103,.5)]">
        <img src="img/after-hero.png" alt="Rebuilt Khaata homepage" className="block w-full select-none" draggable="false" />
        <img src="img/before-hero.png" alt="Current khaata.in homepage" className="absolute inset-0 block h-full w-full select-none object-cover object-top" draggable="false"
          style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }} />
        <div className="pointer-events-none absolute inset-y-0" style={{ left: `${v}%` }}>
          <div className="absolute inset-y-0 -ml-px w-0.5 bg-white shadow" />
          <div className="absolute top-1/2 -ml-5 -mt-5 grid h-10 w-10 place-items-center rounded-full bg-white text-ink shadow-lg">⇆</div>
        </div>
        <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-3 py-1 text-[12px] font-bold text-white">Live today</span>
        <span className="absolute right-3 top-3 rounded-full bg-violet px-3 py-1 text-[12px] font-bold text-white">Rebuilt</span>
        <input type="range" min="0" max="100" value={v} onChange={(e) => setV(+e.target.value)} aria-label="Compare before and after"
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
      </Reveal>
      <Reveal delay={0.12} className="mt-10 grid gap-4 md:grid-cols-3">
        {[
          ["The first line says what Khaata does", "Today the hero reads “Make money this year”. A seller landing from Google can't tell it's a Tally import tool until the third section."],
          ["Headings in the right font", "The headings ask for “OpenSans-Bold”, which never loads, so they fall back to a Times-style serif. This version loads Open Sans properly."],
          ["No placeholder posts", "Two of the three “From Our Blog” cards still show lorem-ipsum text (“Phasellus Eros”, “Nunc Porttitorid Orci”). Gone here."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-2xl border border-line p-6">
            <h3 className="text-[17px] font-extrabold tracking-[-0.02em]">{t}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-slate">{d}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}

function Cta() {
  return (
    <section className="px-5 pb-20 md:px-8">
      <Reveal className="mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-violet px-6 py-14 text-center text-white md:py-20">
        <h2 className="h2 mx-auto max-w-3xl text-[clamp(2.2rem,5vw,4rem)]">Stop typing invoices into Tally.</h2>
        <p className="mx-auto mt-4 max-w-xl text-[17px] text-white/85">Import your first 100 invoices free and see your month reconciled in minutes.</p>
        <div className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
          <a href="https://khaata.in/signup" className="flex-1 rounded-full bg-white py-4 text-[16px] font-bold text-violet transition hover:-translate-y-0.5">Start free</a>
          <a href="tel:+919650068620" className="flex-1 rounded-full border-2 border-white/40 py-4 text-[16px] font-bold transition hover:border-white">Call +91 96500 68620</a>
        </div>
      </Reveal>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 text-[14px] text-slate md:grid-cols-4 md:px-8">
        <div><Logo /><p className="mt-3 max-w-xs">Marketplace sales into Tally and QuickBooks, reconciled.</p></div>
        <div><b className="text-ink">Company</b><ul className="mt-3 space-y-2"><li>About us</li><li>Our blog</li><li>How it works</li><li>Careers</li></ul></div>
        <div><b className="text-ink">Tools</b><ul className="mt-3 space-y-2"><li>Unit economics</li><li>Revenue reconciliation</li></ul></div>
        <div><b className="text-ink">Information</b><ul className="mt-3 space-y-2"><li>Contact us</li><li>Terms of use</li><li>Partner with us</li><li>Privacy policy</li></ul></div>
      </div>
      <p className="border-t border-line py-4 text-center text-[12px] text-muted">Unsolicited concept by Dhruv Paleja · not Khaata's official site · copy, logos and pricing from khaata.in</p>
    </footer>
  );
}

export default function App() {
  useLenis();
  return (
    <>
      <div className="bg-ink py-1.5 text-center text-[12px] font-semibold text-white/85">Concept by Dhruv Paleja · not Khaata's official site</div>
      <Nav />
      <main>
        <Hero />
        <Ticker />
        <Steps />
        <Features />
        <Pricing />
        <Customers />
        <BeforeAfter />
        <Cta />
      </main>
      <Footer />
    </>
  );
}
