import { createHighlighter, bundledLanguages, type Highlighter, type ThemeRegistration } from "shiki/bundle/full";

// @ts-ignore
const langs = Object.values(import.meta.glob("./languages/*.tmLanguage.json", { query: "?raw", eager: true, import: "default" })).map(JSON.parse);

const rule = (token: string, ...scope: string[]) => ({
  scope,
  settings: { foreground: `var(--shiki-token-${token})` },
});

const theme: ThemeRegistration = {
  name: "css-variables",
  type: "dark",
  colors: {
    "editor.foreground": "var(--shiki-foreground)",
    "editor.background": "var(--shiki-background)",
  },
  tokenColors: [
    rule("punctuation", "punctuation", "meta.brace", "keyword.operator"),
    // Word operators must follow keyword.operator to override it.
    rule(
      "keyword",
      "keyword.operator.word", "keyword.operator.logical.python", "keyword.operator.in",
      "keyword.operator.expression", "keyword.operator.new", "keyword.operator.sizeof",
      "keyword.operator.noexcept", "keyword", "storage.type", "storage.modifier",
      "entity.name.tag", "support.type.property-name.json", "entity.name.tag.yaml",
      "markup.bold", "strong",
    ),
    rule(
      "function",
      "entity.name.function", "support.function", "meta.function-call.generic",
      "entity.name.type", "entity.name.class", "entity.other.inherited-class",
      "support.type", "support.class", "markup.heading",
    ),
    rule(
      "parameter",
      "variable.parameter", "entity.other.attribute-name", "support.type.property-name",
      "meta.property-name", "variable.language", "markup.italic", "emphasis",
    ),
    rule(
      "string-expression",
      "string", "string.quoted", "string.template", "string.interpolated",
      "string.unquoted.plain.out.yaml", "markup.inline.raw", "markup.fenced_code",
    ),
    rule("string", "punctuation.definition.string", "string.regexp", "keyword.other.unit"),
    // Template interpolation ${...} resets.
    rule("keyword", "punctuation.definition.template-expression", "punctuation.section.embedded"),
    { scope: ["meta.template.expression"], settings: { foreground: "var(--shiki-foreground)" } },
    rule("constant", "constant.numeric", "constant.language", "constant.character", "constant.other.placeholder", "support.constant"),
    rule("comment", "comment", "punctuation.definition.comment", "string.quoted.docstring.multi", "string.quoted.docstring.multi punctuation.definition.string"),
    rule("link", "markup.underline.link", "string.other.link"),
    rule("inserted", "markup.inserted", "meta.diff.header.to-file", "punctuation.definition.inserted", "punctuation.definition.to-file.diff"),
    rule("deleted", "markup.deleted", "meta.diff.header.from-file", "punctuation.definition.deleted", "punctuation.definition.from-file.diff"),
    rule("changed", "markup.changed", "punctuation.definition.changed", "meta.diff.range", "punctuation.definition.range.diff"),
  ],
};

// Cached on globalThis: Vite re-evaluates modules on dev reload, which resets module-level state.
const cache = globalThis as { __shikiHighlighter?: Promise<Highlighter> };

export default function getMyHighlighter() {
  cache.__shikiHighlighter ??= createHighlighter({
    themes: [theme],
    langs: [...Object.keys(bundledLanguages).filter(lang => lang !== "mermaid"), ...langs],
  }).catch((err) => {
    delete cache.__shikiHighlighter;
    throw err;
  });
  return cache.__shikiHighlighter;
}

// Rebuild only when this module (theme or custom grammars) changes.
import.meta.hot?.dispose(() => {
  const highlighter = cache.__shikiHighlighter;
  delete cache.__shikiHighlighter;
  highlighter?.then(h => h.dispose(), () => {});
});
