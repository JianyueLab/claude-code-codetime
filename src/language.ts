import * as path from 'path';

// Maps common file extensions to CodeTime-friendly language names.
// Kept intentionally compact; unknown extensions fall back to the bare
// extension (or "Other") so the dashboard still groups them sensibly.
const EXT_TO_LANGUAGE: Record<string, string> = {
  ts: 'TypeScript',
  tsx: 'TypeScript',
  mts: 'TypeScript',
  cts: 'TypeScript',
  js: 'JavaScript',
  jsx: 'JavaScript',
  mjs: 'JavaScript',
  cjs: 'JavaScript',
  py: 'Python',
  rb: 'Ruby',
  go: 'Go',
  rs: 'Rust',
  java: 'Java',
  kt: 'Kotlin',
  kts: 'Kotlin',
  swift: 'Swift',
  c: 'C',
  h: 'C',
  cpp: 'C++',
  cc: 'C++',
  cxx: 'C++',
  hpp: 'C++',
  cs: 'C#',
  php: 'PHP',
  scala: 'Scala',
  clj: 'Clojure',
  ex: 'Elixir',
  exs: 'Elixir',
  erl: 'Erlang',
  hs: 'Haskell',
  lua: 'Lua',
  dart: 'Dart',
  r: 'R',
  jl: 'Julia',
  sh: 'Shell',
  bash: 'Shell',
  zsh: 'Shell',
  fish: 'Shell',
  ps1: 'PowerShell',
  sql: 'SQL',
  html: 'HTML',
  htm: 'HTML',
  css: 'CSS',
  scss: 'SCSS',
  sass: 'Sass',
  less: 'Less',
  vue: 'Vue',
  svelte: 'Svelte',
  astro: 'Astro',
  json: 'JSON',
  jsonc: 'JSON',
  yaml: 'YAML',
  yml: 'YAML',
  toml: 'TOML',
  ini: 'INI',
  xml: 'XML',
  md: 'Markdown',
  mdx: 'Markdown',
  rst: 'reStructuredText',
  tex: 'TeX',
  dockerfile: 'Docker',
  makefile: 'Makefile',
  ipynb: 'Jupyter',
  proto: 'Protocol Buffer',
  graphql: 'GraphQL',
  gql: 'GraphQL',
  tf: 'Terraform',
  zig: 'Zig',
  nim: 'Nim',
};

// Filenames (lowercased, no extension) that map directly to a language.
const NAME_TO_LANGUAGE: Record<string, string> = {
  dockerfile: 'Docker',
  makefile: 'Makefile',
  '.gitignore': 'Git Config',
  '.gitattributes': 'Git Config',
};

/** Best-effort language detection from a file path. */
export function detectLanguage(filePath: string): string {
  const base = path.basename(filePath).toLowerCase();
  if (NAME_TO_LANGUAGE[base]) return NAME_TO_LANGUAGE[base];

  const ext = path.extname(base).slice(1);
  if (!ext) return 'Other';
  return EXT_TO_LANGUAGE[ext] ?? ext.toUpperCase();
}
