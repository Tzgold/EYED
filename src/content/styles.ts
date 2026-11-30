import { brand, brandLogoUrl } from '../brand'

export function eyeMarkup(): string {
  return `<img src="${brandLogoUrl()}" alt="" draggable="false" style="width:100%;height:100%;display:block" />`
}

export const tokenCss = `
:host {
  --eyed-icon: 1.35em;
  --eyed-accent: ${brand.colors.accent};
  position: relative;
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
  border: 0;
  background: transparent;
  box-shadow: 0 1px 3px rgba(20, 28, 22, 0.22);
  padding: 0;
  margin: 0;
  width: var(--eyed-icon);
  height: var(--eyed-icon);
  min-width: 16px;
  min-height: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: absolute;
  top: 0;
  right: 0;
  transform: translate(42%, -58%);
  opacity: 1;
  border-radius: 4px;
  line-height: 1;
  overflow: hidden;
}
button img { width: 100%; height: 100%; display: block; }
button:hover { filter: brightness(1.06); }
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
  background:
    radial-gradient(220px 120px at 0 0, rgba(198, 242, 74, 0.45), transparent 70%),
    ${brand.colors.bg};
  color: ${brand.colors.text};
  border: 1px solid rgba(20, 22, 20, 0.08);
  border-radius: 14px;
  box-shadow: 0 18px 48px rgba(20, 28, 22, 0.16);
  font-family: "Segoe UI", ui-sans-serif, system-ui, sans-serif;
  font-size: 13px;
  line-height: 1.35;
}
.head {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 12px 12px 10px;
  border-bottom: 1px solid rgba(20, 22, 20, 0.08);
}
.brand-mark { width: 28px; height: 28px; border-radius: 7px; display: block; flex: none; }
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
  border-top: 1px solid rgba(20, 22, 20, 0.06);
  padding: 8px 12px;
  cursor: pointer;
  font: inherit;
}
button.row.plain, a.row.plain { grid-template-columns: 1fr; }
.mark {
  width: 22px;
  height: 22px;
  border-radius: 7px;
  display: grid;
  place-items: center;
  background: #e7f6c4;
  color: ${brand.colors.accentInk};
  font-size: 11px;
  font-weight: 650;
}
.name { font-weight: 550; }
.detail { color: ${brand.colors.muted}; font-size: 11px; font-family: "Cascadia Mono", ui-monospace, monospace; margin-top: 1px; }
button.row:hover, a.row:hover, button.row:focus-visible, a.row:focus-visible {
  background: rgba(198, 242, 74, 0.38);
  outline: none;
}
.logo { width: 22px; height: 22px; border-radius: 7px; object-fit: cover; display: block; }
`
