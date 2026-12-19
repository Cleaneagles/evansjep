// Deliberately small, bounded syntax. Untrusted HTML, SVG, CSS and script are never interpreted.
export function parseFlow(source: string): string[] | null {
  const steps = source
    .trim()
    .split(/\r?\n/)
    .map((x) => x.trim());
  return steps.length >= 2 &&
    steps.length <= 8 &&
    new Set(steps).size === steps.length &&
    steps.every(
      (s) =>
        s.length > 0 &&
        s.length <= 100 &&
        !/[<>]/u.test(s) &&
        [...s].every((c) => c.charCodeAt(0) >= 32),
    )
    ? steps
    : null;
}
export type MathToken = { kind: "number" | "identifier" | "operator"; value: string; power?: string };
export function parseEquation(source: string): MathToken[] | null {
  const input = source.trim();
  if (!input || input.length > 180 || !/^[a-zA-Z0-9. +*/^=()≤≥−-]+$/u.test(input)) return null;
  const tokens = input.match(/\d+(?:\.\d+)?|[a-zA-Z]+|[+*/=()≤≥−-]|\^/gu) ?? [];
  if (tokens.join("") !== input.replaceAll(" ", "") || tokens.length > 40) return null;
  const result: MathToken[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token === "^") {
      const previous = result.at(-1);
      const exponent = tokens[i + 1];
      if (
        !previous ||
        previous.kind === "operator" ||
        previous.power ||
        !/^\d{1,3}$/.test(exponent ?? "")
      )
        return null;
      previous.power = exponent;
      i++;
    } else {
      result.push({
        kind: /^\d/.test(token) ? "number" : /^[a-zA-Z]+$/.test(token) ? "identifier" : "operator",
        value: token,
      });
    }
  }
  return result.length ? result : null;
}
