// One pattern file out of several. Each file's text is put in a block of its own, so two
// files that use the same names for their own helpers do not collide. The app reads the
// result like any pattern file: every pattern(...) and gradient(...) in it is found.

/**
 * @param {{ name: string, source: string }[]} files
 * @returns {string}
 */
export function pack(files) {
  const parts = files.map((f) => `// ---- ${f.name.replace(/[\r\n]/g, ' ')} ----\n{\n${f.source.replace(/\s+$/, '')}\n}\n`);
  return `// Anchor Watch pattern file: ${files.length} ${files.length === 1 ? 'file' : 'files'} packed into one.\n// Add it in Settings, System, Theme, at the foot of the pattern or gradient list.\n\n${parts.join('\n')}`;
}
