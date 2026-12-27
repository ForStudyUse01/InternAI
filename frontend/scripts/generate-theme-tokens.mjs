// Generates app/theme-tokens.generated.css from lib/theme/palettes.json.
// Run: node scripts/generate-theme-tokens.mjs
// Do not hand-edit the generated CSS — edit palettes.json + this script instead.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const palettes = JSON.parse(readFileSync(join(__dirname, "../lib/theme/palettes.json"), "utf8"));

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const int = parseInt(full, 16);
  return { r: (int >> 16) & 255, g: (int >> 8) & 255, b: int & 255 };
}

function rgbToHex({ r, g, b }) {
  const toHex = (v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function mix(hexA, hexB, ratioB) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return rgbToHex({
    r: a.r + (b.r - a.r) * ratioB,
    g: a.g + (b.g - a.g) * ratioB,
    b: a.b + (b.b - a.b) * ratioB
  });
}

function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const chan = (v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * chan(r) + 0.7152 * chan(g) + 0.0722 * chan(b);
}

function contrastRatio(hexA, hexB) {
  const lA = relativeLuminance(hexA) + 0.05;
  const lB = relativeLuminance(hexB) + 0.05;
  return lA > lB ? lA / lB : lB / lA;
}

// Step 9 (accessibility): if `candidate` doesn't meet `minRatio` against `bg`,
// fall back to whichever of pure black/white contrasts best — preserves each
// palette's chosen text hue when it's already accessible, corrects it when not.
function ensureContrast(candidate, bg, minRatio = 4.5) {
  if (contrastRatio(candidate, bg) >= minRatio) return candidate;
  const black = "#000000";
  const white = "#FFFFFF";
  return contrastRatio(black, bg) >= contrastRatio(white, bg) ? black : white;
}

// Accessibility (WCAG AA): muted / secondary text tones start as textPrimary mixed
// toward bg. Subtle text still renders on raised surfaces (lower contrast), so pull
// the tone back toward textPrimary until it clears 4.5:1 against every backdrop it
// appears on — keeping it as muted as possible while staying legible.
function accessibleSubtleTone(textPrimary, bg, backdrops, startRatio, minRatio = 4.5) {
  const worst = (tone) => Math.min(...backdrops.map((b) => contrastRatio(tone, b)));
  let ratio = startRatio;
  let tone = mix(textPrimary, bg, ratio);
  while (ratio > 0 && worst(tone) < minRatio) {
    ratio = Math.max(0, ratio - 0.01);
    tone = mix(textPrimary, bg, ratio);
  }
  return tone;
}

// Many components use the raw primary hue as a text/icon color on neutral
// surfaces (labels, stat values, link text) rather than as a button fill.
// Some palettes' primary is too light (or, for "midnight", too dark) to read
// there — nudge toward black/white, preserving hue as long as possible,
// instead of swapping to a different token (which would change the color shown).
function accessibleHueOnSurfaces(hex, backdrops, minRatio = 4.5) {
  const worst = (tone) => Math.min(...backdrops.map((b) => contrastRatio(tone, b)));
  if (worst(hex) >= minRatio) return hex;
  const pole = worst(mix(hex, "#000000", 0.5)) > worst(mix(hex, "#FFFFFF", 0.5)) ? "#000000" : "#FFFFFF";
  let ratio = 0;
  let tone = hex;
  while (ratio < 1 && worst(tone) < minRatio) {
    ratio = Math.min(1, ratio + 0.02);
    tone = mix(hex, pole, ratio);
  }
  return tone;
}

function hexToRgbTriplet(hex) {
  const { r, g, b } = hexToRgb(hex);
  return `${r}, ${g}, ${b}`;
}

// Premium restraint: near-neutral surfaces carrying a trace of the theme hue,
// hairline borders, and the theme colour spent only on actions, active
// navigation, links, focus and progress.
function buildTokens(palette, mode) {
  const { primary, accent } = palette;
  const isDark = mode === "dark";
  const tint = (base, ratio) => mix(base, primary, ratio);

  // "Midnight Black" is true black after dark; the other themes sit on a lifted charcoal.
  const black = isDark && palette.id === "midnight";
  const bg = black ? "#000000" : isDark ? tint("#0A0B0D", 0.025) : tint("#F7F8FA", 0.012);
  const surface = black ? "#0A0A0B" : isDark ? tint("#121316", 0.03) : "#FFFFFF";
  const raised = black ? "#111113" : isDark ? tint("#181A1F", 0.035) : tint("#F3F4F6", 0.02);
  const surfaceHover = black ? "#18181B" : isDark ? tint("#1F2127", 0.045) : tint("#EFF0F3", 0.03);
  // The chosen pill in a segmented control sits one step above its track.
  const selected = black ? "#212125" : isDark ? tint("#272A31", 0.06) : "#FFFFFF";
  const modal = black ? "#0F0F11" : isDark ? tint("#17181C", 0.035) : "#FFFFFF";
  const border = isDark ? tint("#24262C", 0.06) : tint("#E6E8EC", 0.035);
  // Input outlines need 3:1 against what they sit on (WCAG 1.4.11).
  const borderStrong = accessibleHueOnSurfaces(tint(isDark ? "#60646D" : "#8A9099", 0.08), [surface, bg], 3);
  const scrollbar = mix(border, borderStrong, 0.45);

  const textPrimary = ensureContrast(isDark ? "#F4F5F7" : tint("#121419", 0.08), bg, 4.5);
  const subtleBackdrops = [bg, surface, raised, surfaceHover, selected];
  const textSecondary = accessibleSubtleTone(textPrimary, bg, subtleBackdrops, 0.2);
  const muted = accessibleSubtleTone(textPrimary, bg, subtleBackdrops, 0.4);

  // A white ("modern", light) or black ("midnight", dark) primary would vanish
  // on the surface, so those two fall back to ink.
  const reads = (min) => Math.min(contrastRatio(primary, surface), contrastRatio(primary, bg)) >= min;
  const fill = !reads(1.6) ? textPrimary : isDark ? accessibleHueOnSurfaces(primary, [surface, bg], 3) : primary;
  const primaryHover = mix(fill, isDark ? "#FFFFFF" : "#000000", 0.12);
  const onPrimary = ensureContrast("#FFFFFF", fill, 4.5);
  const primaryText = accessibleHueOnSurfaces(fill, subtleBackdrops, 4.5);

  // One visible hue per theme: "accent" text follows the primary, so screens
  // never show two competing colours. The palette's own accent stays for charts.
  const accentInk = primaryText;
  const chartAccent = accessibleHueOnSurfaces(accent, [surface], 3);
  const secondary = mix(fill, accentInk, 0.5);
  const onAccent = ensureContrast("#FFFFFF", accentInk, 4.5);

  const successBase = isDark ? "#3DD68C" : "#067647";
  const warningBase = isDark ? "#F5B544" : "#A8480A";
  const dangerBase = isDark ? "#F97E76" : "#B42318";
  const infoBase = isDark ? "#5CB6F8" : "#175CD3";
  // Text color for solid status-colored surfaces (e.g. a filled danger button).
  // successBase/warningBase/infoBase skew light even in dark mode, so white
  // text on them fails contrast — mirror onPrimary/onAccent's black-or-white fallback.
  const onSuccess = ensureContrast("#FFFFFF", successBase, 4.5);
  const onWarning = ensureContrast("#FFFFFF", warningBase, 4.5);
  const onDanger = ensureContrast("#FFFFFF", dangerBase, 4.5);
  const onInfo = ensureContrast("#FFFFFF", infoBase, 4.5);
  const statusBg = (hex) => `rgba(${hexToRgbTriplet(hex)}, ${isDark ? 0.13 : 0.08})`;

  return {
    "ds-bg": bg,
    "ds-deep": bg,
    "ds-surface": surface,
    "ds-surface-raised": raised,
    "ds-surface-hover": surfaceHover,
    "ds-selected": selected,
    "ds-sidebar": surface,
    "ds-navbar": surface,
    "ds-card": surface,
    "ds-input": surface,
    "ds-modal": modal,
    "ds-border": border,
    "ds-border-strong": borderStrong,
    "ds-scrollbar": scrollbar,
    "ds-text": textPrimary,
    "ds-text-secondary": textSecondary,
    "ds-muted": muted,
    "ds-primary": fill,
    "ds-primary-hover": primaryHover,
    "ds-on-primary": onPrimary,
    "ds-primary-text": primaryText,
    "ds-secondary": secondary,
    "ds-accent": accentInk,
    "ds-on-accent": onAccent,
    "ds-success": successBase,
    "ds-success-bg": statusBg(successBase),
    "ds-on-success": onSuccess,
    "ds-warning": warningBase,
    "ds-warning-bg": statusBg(warningBase),
    "ds-on-warning": onWarning,
    "ds-danger": dangerBase,
    "ds-danger-bg": statusBg(dangerBase),
    "ds-on-danger": onDanger,
    "ds-info": infoBase,
    "ds-info-bg": statusBg(infoBase),
    "ds-on-info": onInfo,
    "ds-chart-1": accessibleHueOnSurfaces(fill, [surface], 3),
    "ds-chart-2": chartAccent,
    "ds-chart-3": secondary,
    "ds-chart-4": successBase,
    "ds-chart-5": warningBase,
    "ds-chart-6": infoBase,
    "ds-shadow": isDark ? "rgba(0, 0, 0, 0.5)" : "rgba(16, 24, 40, 0.07)",
    "ds-gradient-from": fill,
    "ds-gradient-to": fill,
    "ds-glass": surface,
    "ds-selection": `rgba(${hexToRgbTriplet(fill)}, 0.22)`,
    "ds-hover": surfaceHover,
    "ds-focus-ring": primaryText,
    "ds-badge-bg": raised,
    "ds-badge-text": primaryText
  };
}

function tokensToDeclarations(tokens) {
  return Object.entries(tokens)
    .map(([key, value]) => `  --${key}: ${value};`)
    .join("\n");
}

const blocks = [];

blocks.push(
  `/* AUTO-GENERATED by scripts/generate-theme-tokens.mjs — do not hand-edit. */\n` +
    `/* Source of truth: lib/theme/palettes.json */\n`
);

// Pre-hydration fallback: matches the ocean/dark theme so SSR output and the
// no-flash bootstrap script (see components/theme/theme-script.tsx) agree
// before JS sets data-theme/data-appearance on <html>.
const fallback = buildTokens(palettes.find((p) => p.id === "ocean"), "dark");
blocks.push(`:root {\n${tokensToDeclarations(fallback)}\n}`);

for (const palette of palettes) {
  for (const mode of ["light", "dark"]) {
    const tokens = buildTokens(palette, mode);
    // The first selector paints the theme picker's preview cards; the contrast test reads the second.
    blocks.push(
      `:root[data-appearance="${mode}"] [data-theme-preview="${palette.id}"],\n` +
        `:root[data-theme="${palette.id}"][data-appearance="${mode}"] {\n${tokensToDeclarations(tokens)}\n}`
    );
  }
}

const css = blocks.join("\n\n") + "\n";
writeFileSync(join(__dirname, "../app/theme-tokens.generated.css"), css, "utf8");

console.log(`Generated ${palettes.length * 2} theme blocks -> app/theme-tokens.generated.css`);
