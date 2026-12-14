import type { CSSProperties, ReactNode } from "react";

function Panel({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section style={{ padding: 22, background: "var(--color-surface-default)", border: "1px solid var(--color-border-subtle)", borderRadius: "var(--radius-xl)" }}>
      <header style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{title}</h2>
        {note && <span style={{ color: "var(--color-content-secondary)", fontSize: 11 }}>{note}</span>}
      </header>
      {children}
    </section>
  );
}

function SpaceRow({ token, value }: { token: string; value: string }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "130px 1fr 48px", gap: 12, alignItems: "center", minHeight: 30 }}>
      <code style={{ fontSize: 11, direction: "ltr" }}>{token}</code>
      <span style={{ display: "block", height: 10, maxWidth: "100%", width: `var(${token})`, minWidth: token === "--space-0" ? 0 : 4, background: "var(--color-brand-primary)", borderRadius: "var(--radius-full)" }} />
      <span style={{ fontSize: 11, direction: "ltr", color: "var(--color-content-secondary)" }}>{value}</span>
    </div>
  );
}

function Breakpoint({ name, width }: { name: string; width: string }) {
  return (
    <div style={{ flex: "1 1 0", minWidth: 96, padding: 14, borderRadius: "var(--radius-lg)", background: "var(--color-surface-muted)", border: "1px solid var(--color-border-subtle)" }}>
      <strong style={{ display: "block", fontSize: 14 }}>{name}</strong>
      <code style={{ display: "block", marginTop: 6, color: "var(--color-content-secondary)", fontSize: 11, direction: "ltr" }}>{width}</code>
    </div>
  );
}

export default function BoardTypographyLayout() {
  const heading: CSSProperties = { margin: 0, fontFamily: "var(--font-family-primary)", fontWeight: 700, lineHeight: 1.2 };
  return (
    <main lang="fa" dir="rtl" style={{ width: 1560, boxSizing: "border-box", padding: 36, color: "var(--color-content-primary)", background: "var(--color-surface-page)", fontFamily: "var(--font-family-primary)", display: "grid", gap: 22 }}>
      <header style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", borderBottom: "1px solid var(--color-border-subtle)", paddingBottom: 18 }}>
        <div>
          <p style={{ margin: "0 0 8px", fontSize: 11, letterSpacing: ".14em", color: "var(--color-content-secondary)" }}>HOMA · FOUNDATIONS / 02</p>
          <h1 style={{ ...heading, fontSize: 34 }}>تایپوگرافی، فاصله و چیدمان</h1>
          <p style={{ margin: "8px 0 0", color: "var(--color-content-secondary)", fontSize: 14 }}>تایپ فارسی پیش‌فرض است؛ اندازه‌ها، فاصله‌ها و سقف‌های محتوا از CSS واقعی می‌آیند.</p>
        </div>
        <span style={{ border: "1px solid var(--color-border-subtle)", borderRadius: "var(--radius-full)", padding: "8px 14px", fontSize: 11, direction: "ltr" }}>globals.css · tokens.css</span>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "1.05fr .95fr", alignItems: "start", gap: 18 }}>
        <Panel title="خانواده فونت" note="local fonts + token stacks">
          <div style={{ display: "grid", gap: 12 }}>
            <div style={{ padding: 16, borderRadius: "var(--radius-lg)", background: "var(--color-surface-page)" }}>
              <span style={{ color: "var(--color-content-secondary)", fontSize: 11 }}>فارسی · Vazirmatn · --font-family-primary</span>
              <p style={{ margin: "8px 0 0", fontSize: 22, lineHeight: 1.5 }}>خانه‌ای برای ایده‌های خوب</p>
            </div>
            <div style={{ padding: 16, borderRadius: "var(--radius-lg)", background: "var(--color-surface-page)", direction: "ltr", textAlign: "left", fontFamily: "Inter, sans-serif" }}>
              <span style={{ color: "var(--color-content-secondary)", fontSize: 11 }}>English · Inter · html[lang="en"]</span>
              <p style={{ margin: "8px 0 0", fontSize: 21, lineHeight: 1.5 }}>A room for better ideas</p>
            </div>
            <div style={{ padding: 16, borderRadius: "var(--radius-lg)", background: "var(--color-surface-page)", direction: "rtl", fontFamily: "'Noto Sans Arabic', sans-serif" }}>
              <span style={{ color: "var(--color-content-secondary)", fontSize: 11 }}>العربية · Noto Sans Arabic · html[lang="ar"]</span>
              <p style={{ margin: "8px 0 0", fontSize: 21, lineHeight: 1.5 }}>منزل لأفكار أجمل</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div style={{ padding: 14, border: "1px solid var(--color-border-subtle)", borderRadius: "var(--radius-lg)", fontFamily: "var(--font-family-display)" }}>
                <span style={{ color: "var(--color-content-secondary)", fontSize: 10 }}>Display · system stack</span>
                <p style={{ margin: "8px 0 0", fontSize: 20 }}>Quietly useful</p>
              </div>
              <div style={{ padding: 14, border: "1px solid var(--color-border-subtle)", borderRadius: "var(--radius-lg)", fontFamily: "var(--font-family-serif)" }}>
                <span style={{ color: "var(--color-content-secondary)", fontSize: 10 }}>Editorial · serif fallback stack</span>
                <p style={{ margin: "8px 0 0", fontSize: 20 }}>Rooms with a story</p>
              </div>
            </div>
          </div>
          <p style={{ margin: "14px 0 0", color: "var(--color-content-secondary)", fontSize: 10, lineHeight: 1.7 }}>Vazirmatn, Inter and Noto Sans Arabic are declared with local font files. Display and editorial families are fallback stacks in tokens.css; Studio keeps Vazirmatn per its visual contract.</p>
        </Panel>

        <Panel title="نردبان تیتر و متن" note="globals.css base type">
          <div style={{ display: "grid", gap: 4 }}>
            <div style={{ padding: "8px 0", borderBottom: "1px solid var(--color-border-default)" }}><h2 style={{ ...heading, fontSize: "var(--text-4xl)", lineHeight: 1.3 }}>یک خانه، چند امکان</h2><code style={{ fontSize: 10, direction: "ltr" }}>h1 · --text-4xl · 36px / 1.3</code></div>
            <div style={{ padding: "8px 0", borderBottom: "1px solid var(--color-border-default)" }}><h3 style={{ ...heading, fontSize: "var(--text-2xl)", lineHeight: 1.4 }}>عنوان بخش</h3><code style={{ fontSize: 10, direction: "ltr" }}>h2 · --text-2xl · 24px / 1.4</code></div>
            <div style={{ padding: "8px 0", borderBottom: "1px solid var(--color-border-default)" }}><h4 style={{ ...heading, fontSize: "var(--text-xl)", lineHeight: 1.4, fontWeight: 600 }}>عنوان فرعی</h4><code style={{ fontSize: 10, direction: "ltr" }}>h3 · --text-xl · 20px / 1.4</code></div>
            <div style={{ padding: "8px 0", borderBottom: "1px solid var(--color-border-default)" }}><p style={{ ...heading, fontSize: "var(--text-lg)", lineHeight: 1.5, fontWeight: 600 }}>تیتر کوچک</p><code style={{ fontSize: 10, direction: "ltr" }}>h4 · --text-lg · 18px / 1.5</code></div>
            <div style={{ padding: "8px 0" }}><p style={{ margin: 0, fontSize: "var(--text-base)", lineHeight: 1.5 }}>متن بدنه برای خواندن آسان و دقیق.</p><code style={{ fontSize: 10, direction: "ltr" }}>body · --text-base · 16px / 1.5</code></div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginTop: 16 }}>
            <div style={{ padding: 10, background: "var(--color-surface-muted)", borderRadius: "var(--radius-md)", fontSize: 12, fontWeight: 400 }}>400 · Regular</div>
            <div style={{ padding: 10, background: "var(--color-surface-muted)", borderRadius: "var(--radius-md)", fontSize: 12, fontWeight: 500 }}>500 · Medium</div>
            <div style={{ padding: 10, background: "var(--color-surface-muted)", borderRadius: "var(--radius-md)", fontSize: 12, fontWeight: 600 }}>600 · Semibold</div>
            <div style={{ padding: 10, background: "var(--color-surface-muted)", borderRadius: "var(--radius-md)", fontSize: 12, fontWeight: 700 }}>700 · Bold</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, marginTop: 10 }}>
            <div style={{ fontSize: "var(--text-xs)" }}>12 · xs</div><div style={{ fontSize: "var(--text-sm)" }}>14 · sm</div>
            <div style={{ fontSize: "var(--text-base)" }}>16 · base</div><div style={{ fontSize: "var(--text-lg)" }}>18 · lg</div><div style={{ fontSize: "var(--text-xl)" }}>20 · xl</div>
            <div style={{ fontSize: "var(--text-2xl)" }}>24 · 2xl</div><div style={{ fontSize: "var(--text-3xl)" }}>30 · 3xl</div>
            <div style={{ fontSize: "var(--text-4xl)" }}>36 · 4xl</div><div style={{ fontSize: "var(--text-5xl)" }}>48 · 5xl</div><div style={{ fontSize: "var(--text-6xl)" }}>64 · 6xl</div>
          </div>
        </Panel>
      </div>

      <Panel title="فاصله‌ها · شبکه ۴px" note="--space-* · values are live widths">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div style={{ display: "grid", gap: 8 }}>
            <SpaceRow token="--space-0" value="0" /><SpaceRow token="--space-1" value="4px" /><SpaceRow token="--space-2" value="8px" /><SpaceRow token="--space-3" value="12px" />
            <SpaceRow token="--space-4" value="16px" /><SpaceRow token="--space-5" value="20px" /><SpaceRow token="--space-6" value="24px" />
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            <SpaceRow token="--space-8" value="32px" /><SpaceRow token="--space-10" value="40px" /><SpaceRow token="--space-12" value="48px" />
            <SpaceRow token="--space-16" value="64px" /><SpaceRow token="--space-20" value="80px" /><SpaceRow token="--space-24" value="96px" />
            <p style={{ margin: 0, fontSize: 10, color: "var(--color-content-secondary)" }}>Named aliases: xs 8 · sm 16 · md 24 · lg 32 · xl 48 · 2xl 64px</p>
          </div>
        </div>
      </Panel>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <Panel title="پهنای محتوا" note="layout constants">
          <div style={{ display: "grid", gap: 16 }}>
            <div><div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 6 }}><code dir="ltr">--max-width-content</code><span>1440px</span></div><div style={{ height: 10, background: "var(--color-brand-primary)", borderRadius: "var(--radius-full)", width: "92%" }} /></div>
            <div><div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 6 }}><code dir="ltr">--max-width-narrow</code><span>680px</span></div><div style={{ height: 10, background: "var(--color-editorial-accent)", borderRadius: "var(--radius-full)", width: "44%" }} /></div>
            <div style={{ padding: "12px 16px", borderRadius: "var(--radius-md)", background: "var(--color-surface-muted)", display: "flex", justifyContent: "space-between", alignItems: "center" }}><span>Header height</span><strong style={{ direction: "ltr" }}>56px · --header-height</strong></div>
          </div>
        </Panel>
        <Panel title="Responsive landmarks" note="Tailwind defaults + documented QA widths">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <Breakpoint name="sm" width="640px" /><Breakpoint name="md" width="768px" /><Breakpoint name="lg" width="1024px" /><Breakpoint name="xl" width="1280px" /><Breakpoint name="2xl" width="1536px" />
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
            <Breakpoint name="phone QA" width="320px" /><Breakpoint name="phone QA" width="390px" /><Breakpoint name="phone QA" width="430px" />
          </div>
          <p style={{ margin: "12px 0 0", color: "var(--color-content-secondary)", fontSize: 10 }}>The application uses Tailwind’s default sm–2xl scale plus local 768px / 480px media rules. Check 320 / 390 / 430px for Studio changes.</p>
        </Panel>
      </div>

      <footer style={{ borderTop: "1px solid var(--color-border-subtle)", paddingTop: 12, color: "var(--color-content-secondary)", fontSize: 11 }}>
        Sources: <code>src/styles/tokens.css:101–197, 282–300</code> · <code>src/styles/globals.css:5–49, 158–280</code> · <code>DESIGN.md:35–106, 154–158</code> · <code>docs/HOMA_STUDIO_VISUAL_CONTRACT.md:9–17</code>
      </footer>
    </main>
  );
}
