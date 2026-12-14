import type { CSSProperties, ReactNode } from "react";

type Color = { token: string; value: string; cssVar?: string };
type TokenGroup = { title: string; items: Color[] };

const lightGroups: TokenGroup[] = [
  { title: "Brand", items: [{ token: "brand-primary", value: "#E31E24" }, { token: "brand-secondary", value: "#F5E6D3" }] },
  { title: "Surfaces", items: [
    { token: "surface-page", value: "#F7F7F5" }, { token: "surface-default", value: "#FFFFFF" },
    { token: "surface-elevated", value: "#FDFDFB" }, { token: "surface-muted", value: "#F2F2F7" },
    { token: "surface-inverse", value: "#080808" },
  ] },
  { title: "Content", items: [
    { token: "content-primary", value: "#1A1A1A" }, { token: "content-secondary", value: "#6B7280" },
    { token: "content-muted", value: "#9CA3AF" }, { token: "content-inverse", value: "#FFFFFF" },
    { token: "content-brand", value: "#E31E24" },
  ] },
  { title: "Borders", items: [
    { token: "border-default", value: "rgba(0, 0, 0, .03)" }, { token: "border-subtle", value: "#E9E9E6" },
    { token: "border-strong", value: "rgba(0, 0, 0, .1)" }, { token: "border-inverse", value: "rgba(255, 255, 255, .1)" },
  ] },
  { title: "Interactive", items: [
    { token: "interactive-primary", value: "#111111" }, { token: "interactive-primary-hover", value: "#0B0B0B" },
    { token: "interactive-primary-active", value: "#000000" }, { token: "interactive-secondary", value: "rgba(120, 120, 128, .16)" },
    { token: "interactive-destructive", value: "#FF383C" },
  ] },
  { title: "Feedback", items: [
    { token: "feedback-success", value: "#00312D" }, { token: "feedback-warning", value: "#FC6F20" },
    { token: "feedback-error", value: "#5D0D02" }, { token: "feedback-info", value: "#0088FF" },
    { token: "feedback-bg", value: "#FEE8D0" },
  ] },
];

const darkGroups: TokenGroup[] = [
  { title: "Dark surfaces", items: [
    { token: "surface-page", value: "#1C1C1E" }, { token: "surface-default", value: "#2C2C2E" },
    { token: "surface-elevated", value: "#3A3A3C" }, { token: "surface-muted", value: "#48484A" },
    { token: "surface-inverse", value: "#FFFFFF" },
  ] },
  { title: "Dark content", items: [
    { token: "content-primary", value: "#FFFFFF" }, { token: "content-secondary", value: "rgba(235, 235, 245, .6)" },
    { token: "content-muted", value: "rgba(235, 235, 245, .3)" }, { token: "content-inverse", value: "#1A1A1A" },
  ] },
  { title: "Dark borders", items: [
    { token: "border-default", value: "rgba(255, 255, 255, .1)" }, { token: "border-subtle", value: "rgba(84, 84, 88, 1)" },
    { token: "border-strong", value: "rgba(255, 255, 255, .2)" },
  ] },
];

const darkStableFeedback: TokenGroup = { title: "Feedback · unchanged in .dark", items: [
  { token: "feedback-success", value: "#00312D" }, { token: "feedback-warning", value: "#FC6F20" },
  { token: "feedback-error", value: "#5D0D02" }, { token: "feedback-info", value: "#0088FF" },
  { token: "feedback-bg", value: "#FEE8D0" },
] };

const darkStableEditorial: TokenGroup = { title: "Editorial · unchanged in .dark", items: [
  { token: "editorial-accent", value: "#9A8C74" }, { token: "editorial-stone", value: "#FAF9F6" },
  { token: "editorial-charcoal", value: "#1C1C1A" }, { token: "editorial-paper", value: "#EEE8DE" },
  { token: "editorial-cocoa", value: "#342C27" },
] };

const editorialGroups: TokenGroup[] = [
  { title: "Editorial · warm", items: [
    { token: "editorial-accent", value: "#9A8C74" }, { token: "editorial-stone", value: "#FAF9F6" },
    { token: "editorial-charcoal", value: "#1C1C1A" }, { token: "editorial-taupe", value: "#8C8A84" },
    { token: "editorial-hairline", value: "#EAE8E3" }, { token: "editorial-product-bg", value: "#F0EFEB" },
  ] },
  { title: "Editorial · paper & ink", items: [
    { token: "editorial-paper", value: "#EEE8DE" }, { token: "editorial-sand", value: "#D9C6AE" },
    { token: "editorial-terracotta", value: "#963916" }, { token: "editorial-cocoa", value: "#342C27" },
    { token: "editorial-cream", value: "#F7F3EB" }, { token: "editorial-ink-muted", value: "#7A6A56" },
    { token: "editorial-rule", value: "rgba(52, 44, 39, .25)" }, { token: "editorial-rule-light", value: "rgba(247, 243, 235, .3)" },
  ] },
  { title: "Narrative & tiers", items: [
    { token: "story-olive", value: "#514B20" }, { token: "story-sage", value: "#819F9D" },
    { token: "story-rose", value: "#EED1CE" }, { token: "story-wine", value: "#4B1822" },
    { token: "story-header", value: "#C6C0AC" }, { token: "story-indicator", value: "#7D9ECE" },
    { token: "tier-quickwin", value: "#2D6A4F" }, { token: "tier-enhancement", value: "#B8860B" },
    { token: "tier-structural", value: "#8B6914" },
  ] },
];

function Card({ title, children, note }: { title: string; children: ReactNode; note?: string }) {
  return (
    <section style={{ border: "1px solid var(--color-border-subtle)", borderRadius: "var(--radius-xl)", background: "var(--color-surface-default)", padding: 22 }}>
      <header style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{title}</h2>
        {note && <span style={{ color: "var(--color-content-secondary)", fontSize: 12 }}>{note}</span>}
      </header>
      {children}
    </section>
  );
}

function Swatch({ token, value, cssVar: explicitCssVar }: Color) {
  const cssVar = explicitCssVar ?? `--color-${token}`;
  return (
    <div style={{ minWidth: 0, display: "flex", alignItems: "center", gap: 10, padding: 8, border: "1px solid var(--color-border-default)", borderRadius: "var(--radius-md)" }}>
      <span aria-hidden="true" style={{ flex: "0 0 42px", height: 38, borderRadius: "var(--radius-sm)", background: `var(${cssVar})`, border: "1px solid var(--color-border-default)" }} />
      <span style={{ display: "grid", gap: 2, minWidth: 0 }}>
        <code style={{ fontSize: 10, whiteSpace: "normal", wordBreak: "break-word", direction: "ltr", textAlign: "left" }}>{cssVar}</code>
        <span style={{ color: "var(--color-content-secondary)", fontSize: 10, direction: "ltr", textAlign: "left" }}>{value}</span>
      </span>
    </div>
  );
}

function TokenGroupCard({ group, columns = 2 }: { group: TokenGroup; columns?: number }) {
  const grid: CSSProperties = { display: "grid", gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: 10 };
  return (
    <div>
      <h3 style={{ margin: "0 0 8px", color: "var(--color-content-secondary)", fontSize: 12, fontWeight: 700 }}>{group.title}</h3>
      <div style={grid}>
        {group.items[0] && <Swatch {...group.items[0]} />}
        {group.items[1] && <Swatch {...group.items[1]} />}
        {group.items[2] && <Swatch {...group.items[2]} />}
        {group.items[3] && <Swatch {...group.items[3]} />}
        {group.items[4] && <Swatch {...group.items[4]} />}
        {group.items[5] && <Swatch {...group.items[5]} />}
        {group.items[6] && <Swatch {...group.items[6]} />}
        {group.items[7] && <Swatch {...group.items[7]} />}
        {group.items[8] && <Swatch {...group.items[8]} />}
      </div>
    </div>
  );
}

export default function BoardFoundations() {
  return (
    <main lang="fa" dir="rtl" style={{ width: 1560, boxSizing: "border-box", padding: 36, color: "var(--color-content-primary)", background: "var(--color-surface-page)", fontFamily: "var(--font-family-primary)", display: "grid", gap: 22 }}>
      <header style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", borderBottom: "1px solid var(--color-border-subtle)", paddingBottom: 18 }}>
        <div>
          <p style={{ margin: "0 0 8px", fontSize: 11, letterSpacing: ".14em", color: "var(--color-content-secondary)" }}>HOMA · FOUNDATIONS / 01</p>
          <h1 style={{ margin: 0, fontSize: 34, lineHeight: 1.25, fontWeight: 700 }}>رنگ و حالت‌های روشن و تیره</h1>
          <p style={{ margin: "8px 0 0", color: "var(--color-content-secondary)", fontSize: 14 }}>توکن‌های واقعی HOMA · همه نمونه‌ها مستقیم از متغیرهای CSS خوانده می‌شوند.</p>
        </div>
        <span style={{ border: "1px solid var(--color-border-subtle)", borderRadius: "var(--radius-full)", padding: "8px 14px", fontSize: 11, direction: "ltr" }}>src/styles/tokens.css</span>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "start", gap: 18 }}>
        <Card title="روشن · :root" note="light theme values">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
            <div style={{ display: "grid", alignContent: "start", gap: 18 }}>
              <TokenGroupCard group={lightGroups[0]} />
              <TokenGroupCard group={lightGroups[1]} />
              <TokenGroupCard group={lightGroups[2]} />
            </div>
            <div style={{ display: "grid", alignContent: "start", gap: 18 }}>
              <TokenGroupCard group={lightGroups[3]} />
              <TokenGroupCard group={lightGroups[4]} />
              <TokenGroupCard group={lightGroups[5]} />
            </div>
          </div>
        </Card>
        <div className="dark" style={{ display: "grid", gap: 14, alignContent: "start", padding: 18, borderRadius: "var(--radius-2xl)", color: "var(--color-content-primary)", background: "var(--color-surface-page)", border: "1px solid var(--color-border-subtle)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>تیره · .dark</h2>
            <span style={{ color: "var(--color-content-secondary)", fontSize: 11, direction: "ltr" }}>12 semantic overrides</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div style={{ display: "grid", alignContent: "start", gap: 16 }}>
              <TokenGroupCard group={darkGroups[0]} />
              <TokenGroupCard group={darkGroups[1]} />
            </div>
            <TokenGroupCard group={darkGroups[2]} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div style={{ padding: 14, borderRadius: "var(--radius-lg)", background: "var(--color-interactive-primary)", color: "var(--color-content-inverse)", display: "grid", gap: 6 }}>
              <span style={{ fontSize: 11, opacity: .7 }}>Primary action pair · dark mode</span>
              <strong style={{ fontSize: 15 }}>ادامه</strong>
              <code style={{ fontSize: 10, direction: "ltr", textAlign: "right" }}>#111111 / #1A1A1A</code>
            </div>
            <div style={{ padding: 14, borderRadius: "var(--radius-lg)", background: "var(--color-surface-elevated)", color: "var(--color-content-primary)", display: "grid", gap: 6 }}>
              <span style={{ fontSize: 11, color: "var(--color-content-secondary)" }}>Stable across themes</span>
              <strong style={{ fontSize: 15, color: "var(--color-feedback-warning)" }}>هشدار · Warning</strong>
              <code style={{ fontSize: 10, direction: "ltr", textAlign: "right" }}>feedback stays #FC6F20</code>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <TokenGroupCard group={darkStableFeedback} columns={2} />
            <TokenGroupCard group={darkStableEditorial} columns={2} />
          </div>
          <p style={{ margin: 0, color: "var(--color-content-secondary)", fontSize: 11, lineHeight: 1.7 }}>
            Brand, interaction, feedback and editorial values are not overridden in <code>.dark</code>; their swatches below stay live and unchanged.
          </p>
        </div>
      </div>

      <Card title="پالت‌های ادیتوریال و روایی" note="editorial · story · intervention tiers">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1.2fr", gap: 16 }}>
          <TokenGroupCard group={editorialGroups[0]} />
          <TokenGroupCard group={editorialGroups[1]} />
          <TokenGroupCard group={editorialGroups[2]} />
        </div>
      </Card>

      <footer style={{ display: "flex", justifyContent: "space-between", gap: 20, color: "var(--color-content-secondary)", fontSize: 11, borderTop: "1px solid var(--color-border-subtle)", paddingTop: 12 }}>
        <span>Source: <code>src/styles/tokens.css:17–80, 203–230, 320–337</code></span>
        <span>Dark pairs and color-role coverage are documented on the final debt board.</span>
      </footer>
    </main>
  );
}
