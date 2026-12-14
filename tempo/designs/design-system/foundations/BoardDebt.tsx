import type { ReactNode } from "react";

function Item({ number, title, evidence, fix, before, after }: { number: string; title: string; evidence: ReactNode; fix: string; before: ReactNode; after: ReactNode }) {
  return (
    <article style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, padding: 22, border: "1px solid var(--color-border-subtle)", borderRadius: "var(--radius-xl)", background: "var(--color-surface-default)" }}>
      <div>
        <p style={{ margin: "0 0 6px", color: "var(--color-content-secondary)", fontSize: 10, letterSpacing: ".12em" }}>EVIDENCE · {number}</p>
        <h2 style={{ margin: "0 0 12px", fontSize: 18, lineHeight: 1.4 }}>{title}</h2>
        <div style={{ display: "grid", gap: 6, color: "var(--color-content-secondary)", fontSize: 11, lineHeight: 1.7 }}>{evidence}</div>
        <p style={{ margin: "12px 0 0", paddingTop: 10, borderTop: "1px solid var(--color-border-default)", fontSize: 12, lineHeight: 1.7 }}><strong>Fix · </strong>{fix}</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, alignContent: "start" }}>
        <div style={{ border: "1px solid rgba(180, 62, 49, .35)", borderRadius: "var(--radius-lg)", padding: 12, background: "var(--color-surface-page)" }}>
          <strong style={{ display: "block", marginBottom: 8, color: "#9B4438", fontSize: 10 }}>BEFORE · CURRENT</strong>
          {before}
          <span style={{ display: "block", marginTop: 10, color: "var(--color-content-secondary)", fontSize: 9 }}>reimplemented for display</span>
        </div>
        <div style={{ border: "1px solid rgba(45, 106, 79, .35)", borderRadius: "var(--radius-lg)", padding: 12, background: "var(--color-surface-page)" }}>
          <strong style={{ display: "block", marginBottom: 8, color: "#2D6A4F", fontSize: 10 }}>AFTER · PROPOSAL</strong>
          {after}
          <span style={{ display: "block", marginTop: 10, color: "var(--color-content-secondary)", fontSize: 9 }}>reimplemented for display</span>
        </div>
      </div>
    </article>
  );
}

export default function BoardDebt() {
  return (
    <main lang="fa" dir="rtl" style={{ width: 1560, boxSizing: "border-box", padding: 36, color: "var(--color-content-primary)", background: "var(--color-surface-page)", fontFamily: "var(--font-family-primary)", display: "grid", gap: 18 }}>
      <header style={{ borderBottom: "1px solid var(--color-border-subtle)", paddingBottom: 18 }}>
        <p style={{ margin: "0 0 8px", fontSize: 11, letterSpacing: ".14em", color: "var(--color-content-secondary)" }}>HOMA · FOUNDATIONS / 04</p>
        <h1 style={{ margin: 0, fontSize: 34, lineHeight: 1.25, fontWeight: 700 }}>Design System Debt</h1>
        <p style={{ margin: "10px 0 0", maxWidth: 1050, color: "var(--color-content-secondary)", fontSize: 13, lineHeight: 1.8 }}>
          The other storyboards on this canvas depict the target end-state. This one lists the code changes that get there. Prod is deliberately NOT touched in this pass.
        </p>
      </header>

      <Item
        number="01"
        title="Dark mode pairs a dark CTA with near-black foreground ink."
        evidence={<><span><code>src/styles/tokens.css:323–337</code> changes <code>--color-content-inverse</code> to <code>#1A1A1A</code> but leaves <code>--color-interactive-primary</code> at <code>#111111</code>.</span><span><code>src/styles/globals.css:103–110</code> maps <code>primary-foreground</code> to inverse content; <code>src/components/ui/button.tsx:12,31</code> uses that pair by default.</span></>}
        fix="Define a dark-aware action foreground/surface relationship; verify the default production Button on a dark surface and check contrast before choosing the final mapping."
        before={<div className="dark" style={{ minHeight: 86, display: "grid", placeContent: "center", gap: 6, borderRadius: "var(--radius-md)", background: "var(--color-interactive-primary)", color: "var(--color-content-inverse)", textAlign: "center" }}><strong>ادامه</strong><code dir="ltr">#111111 / #1A1A1A</code></div>}
        after={<div className="dark" style={{ minHeight: 86, display: "grid", placeContent: "center", gap: 6, borderRadius: "var(--radius-md)", background: "var(--color-interactive-primary)", color: "var(--color-content-primary)", textAlign: "center" }}><strong>ادامه</strong><code dir="ltr">#111111 / #FFFFFF</code></div>}
      />

      <Item
        number="02"
        title="The HOMA wordmark requests a font-family token that is not defined."
        evidence={<><span><code>src/components/Logo.tsx:21–25</code> sets <code>font-family: var(--font-family-sf-pro)</code>.</span><span><code>src/styles/tokens.css:118–119</code> defines the primary and display stacks, but no <code>--font-family-sf-pro</code> declaration exists under <code>src/</code>; Header and Footer also request that name.</span></>}
        fix="Confirm the intended brand face, then point the App Shell wordmark and other existing callsites at one defined token. Keep the Logo asset and its placement in App Shell."
        before={<div style={{ minHeight: 86, display: "grid", placeContent: "center", fontSize: 26, fontWeight: 700, letterSpacing: ".14em" }}><code dir="ltr" style={{ fontSize: 9, textAlign: "center", color: "var(--color-content-secondary)" }}>var(--font-family-sf-pro) · unresolved</code><span>HOMA</span></div>}
        after={<div style={{ minHeight: 86, display: "grid", placeContent: "center", gap: 4, fontFamily: "var(--font-family-display)", fontSize: 26, fontWeight: 700, letterSpacing: ".14em", textAlign: "center" }}><span>HOMA</span><code dir="ltr" style={{ fontSize: 9, letterSpacing: 0, color: "var(--color-content-secondary)" }}>--font-family-display · candidate</code></div>}
      />

      <Item
        number="03"
        title="The canonical feedback background is declared twice."
        evidence={<><span><code>src/styles/tokens.css:76–80</code> sets <code>--color-feedback-bg: #FEE8D0</code>.</span><span>The same property and value recur at <code>src/styles/tokens.css:224–230</code>; <code>--feedback-bg</code> is also retained at <code>263</code> as an unprefixed alias.</span></>}
        fix="Keep one canonical declaration and make the compatibility alias explicit, so future feedback surface changes cannot split the values."
        before={<div style={{ minHeight: 86, display: "grid", placeContent: "center", gap: 6 }}><span style={{ padding: 12, borderRadius: "var(--radius-md)", background: "var(--color-feedback-bg)" }}>--color-feedback-bg</span><code dir="ltr">declared at 80 and 230</code></div>}
        after={<div style={{ minHeight: 86, display: "grid", placeContent: "center", gap: 6 }}><span style={{ padding: 12, borderRadius: "var(--radius-md)", background: "var(--color-feedback-bg)" }}>canonical token</span><code dir="ltr">one value · aliases documented</code></div>}
      />

      <Item
        number="04"
        title="The standalone animation stylesheet has no active application import or callsite."
        evidence={<><span><code>src/styles/animations.css:247–327</code> defines entrance, spin, bounce, glow and marquee utility classes.</span><span>Repo scan found no import of <code>animations.css</code> from app source and no callers for those utility names. The active UI instead uses per-component <code>motion-safe</code> / <code>motion-reduce</code> patterns.</span><span><code>src/main.tsx:6</code> loads <code>globals.css</code>; <code>src/styles/globals.css:1–2</code> imports Tailwind and tokens.</span></>}
        fix="Decide whether this catalog remains supported. If retained, wire it intentionally and define a reduced-motion rule; otherwise remove it in a separate cleanup after confirming no non-app entrypoint uses it."
        before={<div style={{ minHeight: 86, display: "grid", placeContent: "center", gap: 6 }}><code dir="ltr">.animate-slide-in-bottom</code><code dir="ltr">not loaded by main.tsx</code></div>}
        after={<div style={{ minHeight: 86, display: "grid", placeContent: "center", gap: 6 }}><code dir="ltr">motion-safe / motion-reduce</code><span style={{ fontSize: 10 }}>explicitly supported path</span></div>}
      />

      <footer style={{ borderTop: "1px solid var(--color-border-subtle)", paddingTop: 12, color: "var(--color-content-secondary)", fontSize: 10 }}>
        Evidence is limited to repository source and the shared design guidance. This board records proposals only; no production CSS or components were changed.
      </footer>
    </main>
  );
}
