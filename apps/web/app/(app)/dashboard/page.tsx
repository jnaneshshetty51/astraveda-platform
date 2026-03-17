const cards = [
  { title: "Revenue today", value: "₹38,400", note: "+12% vs LW" },
  { title: "Outstanding dues", value: "₹72,000", note: "11 clients" },
  { title: "Attendance", value: "92%", note: "3 absences flagged" },
  { title: "Classes live", value: "14", note: "2 waitlisted" },
];

export default function Dashboard() {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div>
        <div style={{ fontSize: 14, color: "var(--muted)" }}>Overview</div>
        <h1 style={{ marginTop: 6, marginBottom: 0, fontSize: 28 }}>Astraveda Command</h1>
      </div>
      <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
        {cards.map((card) => (
          <div key={card.title} style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 14, color: "var(--muted)" }}>{card.title}</div>
            <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>{card.value}</div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 2 }}>{card.note}</div>
          </div>
        ))}
      </div>
      <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 6 }}>Today&apos;s classes</div>
        <div style={{ display: "grid", gap: 8 }}>
          <ClassRow time="6:30 PM" name="Vinyasa Flow" instructor="Priya" capacity="18/20" />
          <ClassRow time="7:30 PM" name="Yin & Restore" instructor="Rahul" capacity="14/16" />
          <ClassRow time="8:30 PM" name="Ashtanga Primary" instructor="Meera" capacity="20/20 · waitlist" />
        </div>
      </div>
    </div>
  );
}

function ClassRow({ time, name, instructor, capacity }: { time: string; name: string; instructor: string; capacity: string }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "10px 0",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div style={{ display: "grid", gap: 2 }}>
        <div style={{ fontWeight: 700 }}>{name}</div>
        <div style={{ color: "var(--muted)", fontSize: 13 }}>
          {time} · {instructor}
        </div>
      </div>
      <div style={{ color: "var(--muted)", fontSize: 13 }}>{capacity}</div>
    </div>
  );
}

