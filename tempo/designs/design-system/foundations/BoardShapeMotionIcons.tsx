import type { ReactNode } from "react";
import { AlertTriangle, ArrowLeft, Check, ChevronDown, Globe, Image, Loader2, Menu, Plus, Search, ShoppingBag, Sparkles, ThumbsDown, ThumbsUp, Trash2, User, X, type LucideIcon } from "lucide-react";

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

function Radius({ label, token, value }: { label: string; token: string; value: string }) {
  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 8 }}>
      <div style={{ width: 74, height: 54, border: "2px solid var(--color-brand-primary)", borderRadius: `var(${token})`, background: "var(--color-editorial-cream)" }} />
      <code style={{ fontSize: 10, direction: "ltr" }}>{token}</code>
      <span style={{ color: "var(--color-content-secondary)", fontSize: 10 }}>{label} · {value}</span>
    </div>
  );
}

function Elevation({ name, token, value }: { name: string; token: string; value: string }) {
  return (
    <div style={{ minHeight: 112, display: "grid", alignContent: "end", gap: 10, padding: 12, borderRadius: "var(--radius-lg)", background: "var(--color-surface-page)" }}>
      <div style={{ height: 46, borderRadius: "var(--radius-md)", background: "var(--color-surface-default)", boxShadow: `var(${token})`, border: "1px solid var(--color-border-default)" }} />
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 10 }}><strong>{name}</strong><code dir="ltr">{token}</code></div>
      <code style={{ color: "var(--color-content-secondary)", fontSize: 9, direction: "ltr" }}>{value}</code>
    </div>
  );
}

function Layer({ name, token, value }: { name: string; token: string; value: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 10px", borderBottom: "1px solid var(--color-border-default)", gap: 10 }}>
      <span style={{ fontSize: 11 }}>{name}</span><code style={{ fontSize: 10, direction: "ltr" }}>{token} · {value}</code>
    </div>
  );
}

function IconTile({ icon: Icon, name, source }: { icon: LucideIcon; name: string; source: string }) {
  return (
    <div style={{ minHeight: 82, padding: 12, display: "grid", gridTemplateColumns: "34px 1fr", alignItems: "center", gap: 10, border: "1px solid var(--color-border-subtle)", borderRadius: "var(--radius-md)", background: "var(--color-surface-default)" }}>
      <Icon aria-hidden="true" size={24} />
      <div style={{ display: "grid", gap: 4, minWidth: 0 }}>
        <code style={{ fontSize: 11, direction: "ltr", textAlign: "left" }}>{name}</code>
        <span style={{ color: "var(--color-content-secondary)", fontSize: 9, direction: "ltr", textAlign: "left" }}>{source}</span>
      </div>
    </div>
  );
}

export default function BoardShapeMotionIcons() {
  return (
    <main lang="fa" dir="rtl" style={{ width: 1560, boxSizing: "border-box", padding: 36, color: "var(--color-content-primary)", background: "var(--color-surface-page)", fontFamily: "var(--font-family-primary)", display: "grid", gap: 22 }}>
      <header style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", borderBottom: "1px solid var(--color-border-subtle)", paddingBottom: 18 }}>
        <div>
          <p style={{ margin: "0 0 8px", fontSize: 11, letterSpacing: ".14em", color: "var(--color-content-secondary)" }}>HOMA · FOUNDATIONS / 03</p>
          <h1 style={{ margin: 0, fontSize: 34, lineHeight: 1.25, fontWeight: 700 }}>شکل، عمق، حرکت و آیکن‌ها</h1>
          <p style={{ margin: "8px 0 0", color: "var(--color-content-secondary)", fontSize: 14 }}>رادیوس‌ها و افکت‌های لایه‌ای از توکن‌ها؛ آیکن‌های واقعی مصرف‌شده در برنامه.</p>
        </div>
        <span style={{ border: "1px solid var(--color-border-subtle)", borderRadius: "var(--radius-full)", padding: "8px 14px", fontSize: 11, direction: "ltr" }}>radius · shadow · motion · lucide</span>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "start", gap: 18 }}>
        <Panel title="گوشه‌ها" note="radius scale + button forms">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18, alignItems: "start" }}>
            <Radius label="none" token="--radius-none" value="0" /><Radius label="sm" token="--radius-sm" value="8px" />
            <Radius label="md" token="--radius-md" value="12px" /><Radius label="lg" token="--radius-lg" value="16px" />
            <Radius label="xl" token="--radius-xl" value="20px" /><Radius label="2xl" token="--radius-2xl" value="24px" />
            <Radius label="3xl" token="--radius-3xl" value="28px" /><Radius label="full" token="--radius-full" value="9999px" />
            <Radius label="button" token="--radius-button" value="18px" /><Radius label="button-pill" token="--radius-button-pill" value="100px" />
          </div>
        </Panel>
        <Panel title="سایه و ارتفاع" note="shadow tokens + legacy elevation aliases">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <Elevation name="sm" token="--shadow-sm" value="0px 1px 3px / .08" /><Elevation name="md" token="--shadow-md" value="0px 4px 12px / .10" />
            <Elevation name="lg" token="--shadow-lg" value="0px 8px 24px / .12" /><Elevation name="xl" token="--shadow-xl" value="0px 16px 44px / .10" />
            <Elevation name="button" token="--shadow-button" value="0 10px 30px / .12" /><Elevation name="button hover" token="--shadow-button-hover" value="0 12px 34px / .14" />
            <Elevation name="button focus" token="--shadow-button-focus" value="0 0 0 3px / .18" />
          </div>
          <div style={{ marginTop: 18 }}>
            <h3 style={{ margin: "0 0 10px", fontSize: 11, color: "var(--color-content-secondary)" }}>Elevation aliases · same values, separate names</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Elevation name="elevation-sm" token="--elevation-sm" value="0px 1px 3px / .08" /><Elevation name="elevation-md" token="--elevation-md" value="0px 4px 12px / .10" />
              <Elevation name="elevation-lg" token="--elevation-lg" value="0px 8px 24px / .12" /><Elevation name="elevation-xl" token="--elevation-xl" value="0px 16px 44px / .10" />
            </div>
          </div>
        </Panel>
      </div>

      <Panel title="توکن‌های CTA تیره" note="button-specific tokens used by Studio">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
          <div style={{ padding: 12, borderRadius: "var(--radius-md)", background: "var(--color-surface-muted)" }}><span style={{ display: "block", height: 32, marginBottom: 8, background: "var(--btn-dark-bg)" }} /><code dir="ltr">--btn-dark-bg</code><br/><span style={{ fontSize: 10 }}>#111111</span></div>
          <div style={{ padding: 12, borderRadius: "var(--radius-md)", background: "var(--color-surface-muted)" }}><span style={{ display: "block", height: 32, marginBottom: 8, background: "var(--btn-dark-hover)" }} /><code dir="ltr">--btn-dark-hover</code><br/><span style={{ fontSize: 10 }}>#0B0B0B</span></div>
          <div style={{ padding: 12, borderRadius: "var(--radius-md)", background: "var(--color-surface-muted)" }}><span style={{ display: "block", height: 32, marginBottom: 8, background: "var(--btn-dark-pressed)" }} /><code dir="ltr">--btn-dark-pressed</code><br/><span style={{ fontSize: 10 }}>#000000</span></div>
          <div style={{ padding: 12, borderRadius: "var(--radius-md)", background: "var(--color-surface-muted)" }}><span style={{ display: "block", height: 32, marginBottom: 8, background: "var(--btn-dark-text)" }} /><code dir="ltr">--btn-dark-text</code><br/><span style={{ fontSize: 10 }}>#FFFFFF</span></div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginTop: 10 }}>
          <div style={{ padding: 12, border: "1px solid var(--color-border-subtle)", borderRadius: "var(--radius-md)" }}><code dir="ltr">--btn-dark-radius</code><br/><strong>18px</strong></div>
          <div style={{ padding: 12, border: "1px solid var(--color-border-subtle)", borderRadius: "var(--radius-md)" }}><code dir="ltr">--btn-dark-h-desktop</code><br/><strong>52px</strong></div>
          <div style={{ padding: 12, border: "1px solid var(--color-border-subtle)", borderRadius: "var(--radius-md)" }}><code dir="ltr">--btn-dark-h-mobile</code><br/><strong>48px</strong></div>
          <div style={{ padding: 12, border: "1px solid var(--color-border-subtle)", borderRadius: "var(--radius-md)" }}><code dir="ltr">--btn-dark-shadow(-hover)</code><br/><strong>10×30 / 12×34</strong></div>
        </div>
      </Panel>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "start", gap: 18 }}>
        <Panel title="Glass · blur" note="translucent surfaces + blur scale">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div style={{ height: 122, position: "relative", overflow: "hidden", borderRadius: "var(--radius-lg)", background: "var(--color-editorial-cocoa)" }}>
              <span style={{ position: "absolute", inset: "16px 22px 16px 48%", borderRadius: "var(--radius-md)", background: "var(--color-editorial-terracotta)" }} />
              <span style={{ position: "absolute", inset: 18, borderRadius: "var(--radius-md)", background: "var(--glass-light)", backdropFilter: "blur(var(--blur-md))", border: "1px solid rgba(255,255,255,.35)" }} />
              <span style={{ position: "absolute", insetInlineStart: 28, bottom: 28, color: "var(--color-content-primary)", fontSize: 11 }}>glass-light · .8 · blur-md</span>
            </div>
            <div style={{ height: 122, position: "relative", overflow: "hidden", borderRadius: "var(--radius-lg)", background: "var(--color-editorial-cream)" }}>
              <span style={{ position: "absolute", inset: "16px 22px 16px 48%", borderRadius: "var(--radius-md)", background: "var(--color-story-sage)" }} />
              <span style={{ position: "absolute", inset: 18, borderRadius: "var(--radius-md)", background: "var(--glass-dark)", backdropFilter: "blur(var(--blur-lg))", border: "1px solid rgba(255,255,255,.25)" }} />
              <span style={{ position: "absolute", insetInlineStart: 28, bottom: 28, color: "var(--color-content-inverse)", fontSize: 11 }}>glass-dark · .6 · blur-lg</span>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginTop: 14 }}>
            <div style={{ padding: 10, borderRadius: "var(--radius-md)", background: "var(--color-surface-muted)" }}><code dir="ltr">blur-sm</code><br/><span style={{ fontSize: 11 }}>4px</span></div>
            <div style={{ padding: 10, borderRadius: "var(--radius-md)", background: "var(--color-surface-muted)" }}><code dir="ltr">blur-md</code><br/><span style={{ fontSize: 11 }}>12px</span></div>
            <div style={{ padding: 10, borderRadius: "var(--radius-md)", background: "var(--color-surface-muted)" }}><code dir="ltr">blur-lg</code><br/><span style={{ fontSize: 11 }}>24px</span></div>
            <div style={{ padding: 10, borderRadius: "var(--radius-md)", background: "var(--color-surface-muted)" }}><code dir="ltr">blur-xl</code><br/><span style={{ fontSize: 11 }}>40px</span></div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginTop: 10 }}>
            <div style={{ height: 54, display: "grid", placeContent: "center", borderRadius: "var(--radius-md)", background: "var(--color-editorial-cocoa)" }}><span style={{ padding: 7, borderRadius: "var(--radius-sm)", background: "var(--glass-light)", backdropFilter: "blur(var(--blur-sm))", fontSize: 9 }}>glass-light .8</span></div>
            <div style={{ height: 54, display: "grid", placeContent: "center", borderRadius: "var(--radius-md)", background: "var(--color-editorial-cocoa)" }}><span style={{ padding: 7, borderRadius: "var(--radius-sm)", background: "var(--glass-light-strong)", backdropFilter: "blur(var(--blur-md))", fontSize: 9 }}>glass-light-strong .9</span></div>
            <div style={{ height: 54, display: "grid", placeContent: "center", borderRadius: "var(--radius-md)", background: "var(--color-editorial-cream)" }}><span style={{ padding: 7, borderRadius: "var(--radius-sm)", background: "var(--glass-dark)", backdropFilter: "blur(var(--blur-lg))", fontSize: 9 }}>glass-dark .6</span></div>
            <div style={{ height: 54, display: "grid", placeContent: "center", borderRadius: "var(--radius-md)", background: "var(--color-editorial-cream)" }}><span style={{ padding: 7, borderRadius: "var(--radius-sm)", background: "var(--glass-dark-strong)", backdropFilter: "blur(var(--blur-xl))", fontSize: 9 }}>glass-dark-strong .8</span></div>
          </div>
          <p style={{ margin: "12px 0 0", color: "var(--color-content-secondary)", fontSize: 10 }}>Glass tokens: white .8 / .9 and black .6 / .8. Visual layers use actual surface and editorial tokens.</p>
        </Panel>
        <Panel title="لایه‌بندی" note="z-index tokens">
          <div style={{ display: "grid", gap: 0 }}>
            <Layer name="Base" token="--z-base" value="0" /><Layer name="Dropdown" token="--z-dropdown" value="100" />
            <Layer name="Sticky" token="--z-sticky" value="200" /><Layer name="Fixed" token="--z-fixed" value="300" />
            <Layer name="Modal backdrop" token="--z-modal-backdrop" value="400" /><Layer name="Modal" token="--z-modal" value="500" />
            <Layer name="Popover" token="--z-popover" value="600" /><Layer name="Toast" token="--z-toast" value="700" />
            <Layer name="Tooltip" token="--z-tooltip" value="800" /><Layer name="Loader" token="--z-loader" value="9999" />
          </div>
        </Panel>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: ".85fr 1.15fr", alignItems: "start", gap: 18 }}>
        <Panel title="حرکت و دسترس‌پذیری" note="reduced motion is explicit at call sites">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
            <div style={{ padding: 14, borderRadius: "var(--radius-md)", background: "var(--color-surface-muted)" }}><strong>Fast</strong><br/><code dir="ltr">150ms ease</code></div>
            <div style={{ padding: 14, borderRadius: "var(--radius-md)", background: "var(--color-surface-muted)" }}><strong>Normal</strong><br/><code dir="ltr">200ms ease</code></div>
            <div style={{ padding: 14, borderRadius: "var(--radius-md)", background: "var(--color-surface-muted)" }}><strong>Slow</strong><br/><code dir="ltr">300ms ease</code></div>
          </div>
          <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, padding: 12, borderRadius: "var(--radius-md)", border: "1px solid var(--color-border-subtle)" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 10 }}><span className="motion-safe:animate-spin"><Loader2 size={20} aria-hidden="true" /></span> <code dir="ltr">motion-safe:animate-spin</code></span><span style={{ fontSize: 10, color: "var(--color-content-secondary)" }}>LoadingStatus</span>
            </div>
            <div style={{ padding: 12, borderRadius: "var(--radius-md)", border: "1px solid var(--color-border-subtle)" }}><code dir="ltr">motion-reduce:animate-none · motion-reduce:transition-none</code><br/><span style={{ color: "var(--color-content-secondary)", fontSize: 10 }}>Used by image comparison; animation and transition are omitted for reduced-motion preference.</span></div>
          </div>
          <p style={{ margin: "12px 0 0", color: "var(--color-content-secondary)", fontSize: 10 }}>Global durations come from tokens.css. Reusable loading and comparison controls use Tailwind’s motion-safe / motion-reduce variants at their source.</p>
        </Panel>
        <Panel title="آیکن‌های متداول" note="actual Lucide React components used in src">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
            <IconTile icon={Menu} name="Menu" source="Header.tsx" /><IconTile icon={ShoppingBag} name="ShoppingBag" source="Header.tsx · AddToBasketButton.tsx" />
            <IconTile icon={User} name="User" source="Header.tsx" /><IconTile icon={Search} name="Search" source="ImageSearchMode.tsx" />
            <IconTile icon={Check} name="Check" source="InlineFeedbackWidget.tsx" /><IconTile icon={X} name="X" source="HomeNavigation.tsx" />
            <IconTile icon={ChevronDown} name="ChevronDown" source="FAQ/Page.tsx · accordion.tsx" /><IconTile icon={ArrowLeft} name="ArrowLeft" source="HomeNavigation.tsx" />
            <IconTile icon={AlertTriangle} name="AlertTriangle" source="BasketLine.tsx · ErrorBoundary.tsx" /><IconTile icon={ThumbsUp} name="ThumbsUp" source="InlineFeedbackWidget.tsx" />
            <IconTile icon={ThumbsDown} name="ThumbsDown" source="InlineFeedbackWidget.tsx" /><IconTile icon={Trash2} name="Trash2" source="BasketLine.tsx" />
            <IconTile icon={Plus} name="Plus" source="AddToBasketButton.tsx" /><IconTile icon={Globe} name="Globe" source="LanguageSwitcher.tsx" />
            <IconTile icon={Image} name="Image" source="design-preview.tsx" /><IconTile icon={Sparkles} name="Sparkles" source="GalleryProductCard.tsx" />
          </div>
          <p style={{ margin: "12px 0 0", color: "var(--color-content-secondary)", fontSize: 10 }}>24px Lucide outline geometry, currentColor, stroke width 2. Brand wordmark remains registered with App Shell; it is not duplicated here.</p>
        </Panel>
      </div>

      <footer style={{ borderTop: "1px solid var(--color-border-subtle)", paddingTop: 12, color: "var(--color-content-secondary)", fontSize: 11 }}>
        Sources: <code>src/styles/tokens.css:143–190, 302–317</code> · <code>src/styles/globals.css:96–147</code> · <code>src/components/ui/loading.tsx:28–32</code> · <code>src/components/ui/image-comparison-dialog.tsx:38–51</code> · icon callsites shown per tile.
      </footer>
    </main>
  );
}
