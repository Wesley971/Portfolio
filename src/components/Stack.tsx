const items = [
  { name: "React", cat: "Frontend", accent: false },
  { name: "TypeScript", cat: "Langage", accent: false },
  { name: "NestJS", cat: "Backend", accent: false },
  { name: "Prisma", cat: "ORM / BDD", accent: false },
  { name: "Docker", cat: "DevOps", accent: false },
  { name: "Node.js", cat: "Runtime", accent: false },
];

export default function Stack() {
  return (
    <section id="stack">
      <div className="wrap">
        <p className="lbl rv">Stack technique</p>
        <div className="sgrid">
          {items.map((item, i) => (
            <div
              key={item.name}
              className="sitem rv"
              style={{ transitionDelay: `${i * 0.08}s` }}
            >
              <div
                className="sdot"
                style={{ background: item.accent ? "var(--accent)" : "var(--br)" }}
              />
              <div className="sname">{item.name}</div>
              <div className="scat">{item.cat}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
