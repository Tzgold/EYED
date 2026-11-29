import { brand, eyePath } from '../brand'

export const eyeMarkup = `<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="${eyePath}" fill="none" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/><circle cx="8" cy="8.05" r="1.7" fill="${brand.colors.accent}"/></svg>`

export const tokenCss = `
:host {
  --eyed-icon: 1.05em;
  --eyed-accent: ${brand.colors.accent};
  display: inline !important;
  color: inherit;
  font: inherit;
  line-height: inherit;
  letter-spacing: inherit;
  background: transparent;
  padding: 0;
  margin: 0;
  border: 0;
  cursor: pointer;
}
:host(:hover) {
  text-decoration: underline;
  text-decoration-color: var(--eyed-accent);
  text-underline-offset: 0.14em;
}
:host([data-kind="ticker"]) { white-space: nowrap; }
:host([data-size="md"]) { --eyed-icon: 1.25em; }
button {
  appearance: none;
  border: 1px solid rgba(255, 255, 255, 0.72);
  background: #111;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.55);
  padding: 0;
  margin: 0 0 0 0.16em;
  width: calc(var(--eyed-icon) + 0.35em);
  height: calc(var(--eyed-icon) + 0.35em);
  min-width: 16px;
  min-height: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  cursor: pointer;
  vertical-align: -0.2em;
  opacity: 1;
  border-radius: 999px;
  line-height: 1;
}
button svg { width: var(--eyed-icon); height: var(--eyed-icon); display: block; }
button:hover { background: #1c1e12; border-color: var(--eyed-accent); }
button:focus-visible { outline: 1px solid var(--eyed-accent); outline-offset: 1px; }
:host([data-visibility="hover"]) button { opacity: 0; }
:host([data-visibility="hover"]:hover) button,
:host([data-visibility="hover"]:focus-within) button { opacity: 0.95; }
@media (prefers-reduced-motion: reduce) {
  button { transition: none; }
}
`

export const menuCss = `
:host { all: initial; }
.panel {
  width: 292px;
  max-height: min(420px, calc(100vh - 16px));
  overflow: auto;
  box-sizing: border-box;
  background: ${brand.colors.bg};
  color: ${brand.colors.text};
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.38);
  font-family: "Segoe UI", ui-sans-serif, system-ui, sans-serif;
  font-size: 13px;
  line-height: 1.35;
}
.head { padding: 12px 12px 8px; border-bottom: 1px solid rgba(255, 255, 255, 0.08); }
.title { font-weight: 600; letter-spacing: 0.01em; }
.sub, .status { color: ${brand.colors.muted}; font-size: 12px; margin-top: 2px; }
.status { padding: 8px 12px 0; }
button.row, a.row {
  width: 100%;
  box-sizing: border-box;
  display: grid;
  grid-template-columns: 22px 1fr;
  gap: 8px;
  align-items: center;
  text-align: left;
  text-decoration: none;
  color: inherit;
  background: transparent;
  border: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  padding: 8px 12px;
  cursor: pointer;
  font: inherit;
}
button.row.plain, a.row.plain { grid-template-columns: 1fr; }
.mark {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #1c1e18;
  color: ${brand.colors.accent};
  font-size: 11px;
  font-weight: 650;
}
.name { font-weight: 550; }
.detail { color: ${brand.colors.muted}; font-size: 11px; font-family: "Cascadia Mono", ui-monospace, monospace; margin-top: 1px; }
button.row:hover, a.row:hover, button.row:focus-visible, a.row:focus-visible {
  background: rgba(214, 242, 92, 0.08);
  outline: none;
}
.logo { width: 22px; height: 22px; border-radius: 50%; object-fit: cover; display: block; }
`
