const YAML = require("yaml");

// Old articles without a metadata block are plain Markdown.
function parseFrontmatter(source) {
  const text = source.replace(/^\uFEFF/, "");
  const opening = /^---([^\r\n]*)(?:\r?\n|$)/.exec(text);
  if (!opening) return { data: {}, content: text };
  const language = opening[1].trim().toLowerCase();
  if (language && language !== "yaml" && language !== "yml") {
    throw new Error("Only YAML front matter is supported.");
  }
  const remaining = text.slice(opening[0].length);
  const closing = /^---[ \t]*(?:\r?\n|$)/m.exec(remaining);
  if (!closing) throw new Error("Missing closing YAML delimiter.");
  // Preserve the original date semantics: quoted dates stay strings.
  const data = YAML.parse(remaining.slice(0, closing.index), { customTags: ["timestamp"] }) ?? {};
  if (typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Front matter must contain a YAML mapping.");
  }
  return { data, content: remaining.slice(closing.index + closing[0].length) };
}

parseFrontmatter.stringify = (content, data) =>
  `---\n${YAML.stringify(data, { customTags: ["timestamp"] })}---\n${content}`;

module.exports = parseFrontmatter;
