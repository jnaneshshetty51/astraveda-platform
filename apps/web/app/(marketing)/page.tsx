import Link from "next/link";
import { CSSProperties } from "react";

const features = [
  {
    title: "Class Management",
    text: "Schedule classes, workshops, and retreats with a drag-and-drop calendar. Handle waitlists and instructor substitutions automatically.",
    image: "/assets/feature-schedule.png",
  },
  {
    title: "Student Experience",
    text: "Give your students a premium booking experience. They can purchase memberships, book spots, and track their attendance from any device.",
    image: "/assets/feature-student.png",
  },
  {
    title: "Revenue & Growth",
    text: "Track payments, sold memberships, and outstanding dues. Get a clear view of your studio's health with real-time analytics.",
    image: "/assets/feature-analytics.png",
  },
];

const testimonials = [
  {
    quote: "Astraveda brought calm to our chaos. We stopped using WhatsApp for bookings and finally have time to focus on teaching.",
    author: "Sara M.",
    role: "Owner, Prana Yoga",
  },
  {
    quote: "The tenant isolation is brilliant. We run two separate branches and viewing them independently yet managing them together is a game changer.",
    author: "Rahul V.",
    role: "Director, Urban Zen",
  },
  {
    quote: "Finally, software that looks and feels as premium as our studio. Our clients love the simplicity of the booking flow.",
    author: "Elena K.",
    role: "Instructor, The Flow Space",
  },
];

const faqs = [
  {
    q: "Is there a free trial?",
    a: "Yes, you can try Astraveda for free for 14 days. No credit card required.",
  },
  {
    q: "Can I migrate my existing data?",
    a: "Absolutely. We offer concierge migration services to move your clients, passes, and class history from MindBody or spreadsheets.",
  },
  {
    q: "Is my data secure?",
    a: "Yes. Each studio's data is isolated in its own tenant. We use industry-standard encryption and backups.",
  },
];

export default function Page() {
  return (
    <div>
      {/* Hero Section */}
      <section className="container" style={{ padding: "80px 24px", display: "flex", flexWrap: "wrap", gap: 64, alignItems: "center", justifyContent: "center" }}>
        <div style={{ maxWidth: 600 }}>
          <div className="pill" style={{ marginBottom: 24 }}>Astraveda Yoga OS</div>
          <h1 style={{ fontSize: 56, lineHeight: 1.1, marginBottom: 24 }}>
            One system to run your <span style={{ color: "var(--accent)" }}>entire yoga center</span>.
          </h1>
          <p className="muted" style={{ fontSize: 20, lineHeight: 1.6, marginBottom: 40 }}>
            Open Astraveda in the morning, run the day, close at night — without WhatsApp, Sheets, or chaos. Built for premium studios.
          </p>
          <div style={{ display: "flex", gap: 16 }}>
            <Link href="/signup" className="cta" style={{ height: 48, padding: "0 32px", fontSize: 16 }}>
              Start free trial
            </Link>
            <Link href="/demo" className="cta secondary" style={{ height: 48, padding: "0 32px", fontSize: 16 }}>
              Book a demo
            </Link>
          </div>
          <div style={{ marginTop: 32, display: "flex", gap: 24, fontSize: 14, color: "var(--muted)" }}>
            <span>✓ No credit card required</span>
            <span>✓ 14-day free trial</span>
          </div>
        </div>

        {/* Hero Visual / Dashboard Preview */}
        <div style={{ flex: 1, display: "flex", justifyContent: "center", perspective: "1000px" }}>
          <div style={{
            position: "relative",
            transform: "rotateY(-5deg) rotateX(5deg)",
            transition: "transform 0.5s ease",
            boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
            borderRadius: 20,
            overflow: "hidden"
          }}>
            <img
              src="/assets/hero-dashboard.png"
              alt="Astraveda Dashboard"
              style={{ width: "100%", maxWidth: 650, borderRadius: 20, border: "1px solid rgba(255,255,255,0.1)" }}
            />
            <div style={{
              position: "absolute",
              inset: 0,
              background: "radial-gradient(circle at 50% 50%, transparent 0%, rgba(0,0,0,0.2) 100%)",
              pointerEvents: "none"
            }} />
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section style={{ borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", padding: "40px 0", background: "rgba(0,0,0,0.2)" }}>
        <div className="container" style={{ padding: "0 24px", textAlign: "center" }}>
          <p className="muted" style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 32 }}>
            Trusted by premium studios worldwide
          </p>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", opacity: 0.7 }}>
            <img src="/assets/studios-logos.png" alt="Trusted Yoga Studios" style={{ height: 60, objectFit: "contain", filter: "grayscale(1) brightness(1.5)" }} />
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: "100px 24px" }}>
        <div className="container">
          <div style={{ textAlign: "center", maxWidth: 600, margin: "0 auto 80px" }}>
            <h2 style={{ fontSize: 36, marginBottom: 16 }}>Everything you need, nothing you don't.</h2>
            <p className="muted" style={{ fontSize: 18 }}>
              We stripped away the clutter found in other tools to focus on what actually matters for running a studio.
            </p>
          </div>
          <div style={{ display: "grid", gap: 100 }}>
            {features.map((f, i) => (
              <div key={f.title} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, alignItems: "center", direction: i % 2 === 1 ? "rtl" : "ltr" }}>
                <div style={{ direction: "ltr" }}>
                  <h3 style={{ fontSize: 28, marginBottom: 16 }}>{f.title}</h3>
                  <p className="muted" style={{ fontSize: 18, lineHeight: 1.6 }}>{f.text}</p>
                </div>
                <div className="card" style={{ height: 300, background: `url(${f.image}) center/cover no-repeat`, filter: "grayscale(20%)" }}></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ padding: "100px 24px", background: "#0c0f14", borderTop: "1px solid var(--border)" }}>
        <div className="container">
          <h2 style={{ fontSize: 36, marginBottom: 64, textAlign: "center" }}>Loved by owners & instructors</h2>
          <div className="grid three">
            {testimonials.map((t) => (
              <div key={t.author} className="card" style={{ padding: 32, border: "1px solid var(--border)", borderRadius: 16, background: "var(--bg)" }}>
                <p style={{ fontSize: 18, lineHeight: 1.6, marginBottom: 24 }}>"{t.quote}"</p>
                <div>
                  <div style={{ fontWeight: 700 }}>{t.author}</div>
                  <div className="muted" style={{ fontSize: 14 }}>{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section style={{ padding: "100px 24px" }}>
        <div className="container" style={{ maxWidth: 700 }}>
          <h2 style={{ fontSize: 32, marginBottom: 48, textAlign: "center" }}>Common Questions</h2>
          <div style={{ display: "grid", gap: 24 }}>
            {faqs.map((faq) => (
              <div key={faq.q} style={{ borderBottom: "1px solid var(--border)", paddingBottom: 24 }}>
                <div style={{ fontWeight: 600, fontSize: 18, marginBottom: 12 }}>{faq.q}</div>
                <div className="muted" style={{ lineHeight: 1.6 }}>{faq.a}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section style={{ padding: "100px 24px", background: "linear-gradient(180deg, rgba(125,214,194,0.1) 0%, var(--bg) 100%)", textAlign: "center" }}>
        <div className="container">
          <h2 style={{ fontSize: 48, marginBottom: 24 }}>Ready to find your calm?</h2>
          <p className="muted" style={{ fontSize: 20, marginBottom: 40, maxWidth: 500, margin: "0 auto 40px" }}>
            Join hundreds of studios running better with Astraveda.
          </p>
          <Link href="/signup" className="cta" style={{ height: 56, padding: "0 48px", fontSize: 18 }}>
            Start your free trial
          </Link>
          <p className="muted" style={{ marginTop: 24, fontSize: 14 }}>14-day free trial · Cancel anytime</p>
        </div>
      </section>
    </div>
  );
}


