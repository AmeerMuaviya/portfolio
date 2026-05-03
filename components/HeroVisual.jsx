"use client";
import React from "react";

const lines = [
  { indent: 0, tokens: [{ t: "keyword", v: "const " }, { t: "fn", v: "buildProduct" }, { t: "plain", v: " = (" }, { t: "param", v: "idea" }, { t: "plain", v: ") => {" }] },
  { indent: 1, tokens: [{ t: "keyword", v: "const " }, { t: "plain", v: "stack = [" }, { t: "str", v: '"React"' }, { t: "plain", v: ", " }, { t: "str", v: '"Node.js"' }, { t: "plain", v: ", " }, { t: "str", v: '"MongoDB"' }, { t: "plain", v: "];" }] },
  { indent: 1, tokens: [{ t: "keyword", v: "const " }, { t: "plain", v: "api = " }, { t: "keyword", v: "await " }, { t: "fn", v: "design" }, { t: "plain", v: "(" }, { t: "param", v: "idea" }, { t: "plain", v: ");" }] },
  { indent: 1, tokens: [{ t: "keyword", v: "const " }, { t: "plain", v: "ui = " }, { t: "keyword", v: "await " }, { t: "fn", v: "craft" }, { t: "plain", v: "({ api, stack });" }] },
  { indent: 1, tokens: [{ t: "keyword", v: "return " }, { t: "fn", v: "ship" }, { t: "plain", v: "({ ui, " }, { t: "param", v: "quality" }, { t: "plain", v: ": " }, { t: "str", v: '"production"' }, { t: "plain", v: " });" }] },
  { indent: 0, tokens: [{ t: "plain", v: "};" }] },
  { indent: 0, tokens: [] },
  { indent: 0, tokens: [{ t: "comment", v: "// Shopify · WhatsApp · Enterprise SaaS" }] },
  { indent: 0, tokens: [{ t: "fn", v: "buildProduct" }, { t: "plain", v: "(" }, { t: "str", v: '"your next idea"' }, { t: "plain", v: ");" }] },
];

const techBadges = ["Node.js", "React", "Angular", "MongoDB", "GraphQL", "Express", "SSO", "i18n"];

export default function HeroVisual() {
  return (
    <div className="hv-root" aria-hidden="true">
      {/* Editor window chrome */}
      <div className="hv-window">
        <div className="hv-titlebar">
          <span className="hv-dot hv-dot-red" />
          <span className="hv-dot hv-dot-yellow" />
          <span className="hv-dot hv-dot-green" />
          <span className="hv-filename">engineer.js</span>
        </div>

        <div className="hv-gutter-wrap">
          {/* Line numbers */}
          <div className="hv-gutter">
            {lines.map((_, i) => (
              <span key={i}>{i + 1}</span>
            ))}
          </div>

          {/* Code */}
          <pre className="hv-code">
            {lines.map((line, i) => (
              <div key={i} className="hv-line" style={{ animationDelay: `${i * 0.08}s` }}>
                {"\u00a0".repeat(line.indent * 2)}
                {line.tokens.map((tok, j) => (
                  <span key={j} className={`hv-tok-${tok.t}`}>{tok.v}</span>
                ))}
              </div>
            ))}
            <div className="hv-cursor" />
          </pre>
        </div>
      </div>

      {/* Floating tech badges */}
      <div className="hv-badges">
        {techBadges.map((b, i) => (
          <span key={b} className="hv-badge" style={{ animationDelay: `${0.6 + i * 0.1}s` }}>
            {b}
          </span>
        ))}
      </div>
    </div>
  );
}
