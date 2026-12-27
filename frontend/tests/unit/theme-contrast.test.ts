// Guards the ten themes in both appearances against unreadable colour pairs.
// Reads the generated CSS, so it checks what ships, not the generator's intent.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const css = readFileSync("app/theme-tokens.generated.css", "utf8");

const blocks = [...css.matchAll(/:root\[data-theme="(\w+)"\]\[data-appearance="(\w+)"\] \{([^}]*)\}/g)].map(
  ([, theme, appearance, body]) => ({
    name: `${theme} ${appearance}`,
    tokens: Object.fromEntries([...body.matchAll(/--ds-([\w-]+): (#[0-9a-fA-F]{6});/g)].map(([, k, v]) => [k, v]))
  })
);

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const SURFACES = ["bg", "surface", "surface-raised", "surface-hover", "selected"];
const TEXT = ["text", "text-secondary", "muted", "primary-text", "accent"];
const PAIRS: [string, string, number][] = [
  ...TEXT.flatMap((fg) => SURFACES.map((bg): [string, string, number] => [fg, bg, 4.5])),
  ...["success", "warning", "danger", "info"].map((fg): [string, string, number] => [fg, "surface", 4.5]),
  ["on-primary", "primary", 4.5],
  ["on-accent", "accent", 4.5],
  ["border-strong", "surface", 3],
  ["chart-1", "surface", 3],
  ["chart-2", "surface", 3]
];

describe("theme tokens", () => {
  test("all ten themes ship in light and dark", () => {
    expect(blocks).toHaveLength(20);
  });

  test.each(blocks)("$name keeps every colour pair readable", ({ tokens }) => {
    const failures = PAIRS.filter(([fg, bg, min]) => !tokens[fg] || !tokens[bg] || contrast(tokens[fg], tokens[bg]) < min).map(
      ([fg, bg, min]) => `${fg} ${tokens[fg]} on ${bg} ${tokens[bg]} needs ${min}`
    );
    expect(failures).toEqual([]);
  });
});

// Without this selector the theme picker's preview cards all show the active theme.
test("every theme block also paints its picker preview", () => {
  const missing = blocks.filter(({ name }) => {
    const [theme, appearance] = name.split(" ");
    return !new RegExp(
      `:root\\[data-appearance="${appearance}"\\] \\[data-theme-preview="${theme}"\\],\\s*:root\\[data-theme="${theme}"\\]\\[data-appearance="${appearance}"\\]`
    ).test(css);
  });
  expect(missing.map((block) => block.name)).toEqual([]);
});

// Tailwind 3 emits no CSS for `utility-[var(--ds-x)]/10`, so the tint or border silently disappears.
test("no theme class relies on an opacity modifier", () => {
  const dropped = ["app", "components", "lib"].flatMap((dir) =>
    readdirSync(dir, { recursive: true, encoding: "utf8" })
      .filter((file) => /\.tsx?$/.test(file) && /\[var\(--ds-[\w-]+\)\]\/\d/.test(readFileSync(join(dir, file), "utf8")))
  );
  expect(dropped).toEqual([]);
});
