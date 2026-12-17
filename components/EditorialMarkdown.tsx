import { createElement, isValidElement, type ReactNode } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { parseEquation, parseFlow } from "../lib/editorial-notation";

function Notation({ children }: { children?: ReactNode }) {
  if (
    isValidElement<{ className?: string; children?: ReactNode }>(children) &&
    typeof children.props.children === "string"
  ) {
    const source = children.props.children;
    if (children.props.className === "language-ej-flow") {
      const steps = parseFlow(source);
      if (steps)
        return (
          <figure className="editorial-notation">
            <figcaption>Architecture flow (in order)</figcaption>
            <ol className="editorial-flow">
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </figure>
        );
    }
    if (children.props.className === "language-ej-equation") {
      const tokens = parseEquation(source);
      if (tokens) {
        const nodes = tokens.map((token, i) => {
          const term = createElement(
            token.kind === "number" ? "mn" : token.kind === "identifier" ? "mi" : "mo",
            null,
            token.value,
          );
          return createElement(
            token.power ? "msup" : "mrow",
            { key: i + ":" + token.value },
            term,
            ...(token.power ? [createElement("mn", null, token.power)] : []),
          );
        });
        return (
          <figure className="editorial-notation">
            <figcaption>Equation</figcaption>
            {createElement(
              "math",
              { display: "block", "aria-label": source.trim() },
              createElement("mrow", null, ...nodes),
            )}
            <p className="equation-transcript">{source.trim()}</p>
          </figure>
        );
      }
    }
  }
  // Malformed blocks remain escaped code, not partially rendered instructions.
  return <pre>{children}</pre>;
}
export function EditorialMarkdown({ body }: { body: string }) {
  return (
    <Markdown
      skipHtml
      remarkPlugins={[remarkGfm]}
      disallowedElements={["img"]}
      components={{
        pre: ({ children }) => <Notation>{children}</Notation>,
        // Article title is the page h1. User headings begin at the next level.
        h1: ({ children }) => <h2>{children}</h2>,
        a: ({ href, children }) =>
          href?.startsWith("https://") ? (
            <a href={href} rel="noreferrer">
              {children}
            </a>
          ) : (
            <span>{children}</span>
          ),
      }}
    >
      {body}
    </Markdown>
  );
}
