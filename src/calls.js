// Finds where a file's text declares each pattern and gradient, so one can be taken out
// of the text without the editor. It reads the text as it stands: comments, strings and
// template text are passed over, and a call is counted only at the file's top level, in
// the order written, which is the order the app lists them in. A file that declares them
// some other way (in a loop, through another name) gives fewer calls than it holds, and
// the tool then leaves the deleting to the editor.

/**
 * @param {string} source
 * @returns {{ kind: 'pattern' | 'gradient', start: number, end: number }[]}
 */
export function calls(source) {
  const found = [];
  const n = source.length;
  /** How deep in brackets of any kind. */
  let depth = 0;
  /** The call being read: closed when the depth comes back to where it began. */
  let open = null;
  // Template text can hold code (${...}) that holds template text: where each began.
  const templates = [];
  let i = 0;

  const text = (quote) => {
    for (i++; i < n && source[i] !== quote; i++) if (source[i] === '\\') i++;
    i++;
  };
  /** From inside template text to its end, or to code inside it. */
  const template = () => {
    for (; i < n; i++) {
      if (source[i] === '\\') i++;
      else if (source[i] === '`') return void i++;
      else if (source[i] === '$' && source[i + 1] === '{') {
        templates.push(depth);
        depth++;
        i += 2;
        return;
      }
    }
  };

  while (i < n) {
    const c = source[i];
    if (c === '/' && source[i + 1] === '/') {
      while (i < n && source[i] !== '\n') i++;
    } else if (c === '/' && source[i + 1] === '*') {
      const end = source.indexOf('*/', i + 2);
      i = end < 0 ? n : end + 2;
    } else if (c === "'" || c === '"') {
      text(c);
    } else if (c === '`') {
      i++;
      template();
    } else if (c === '(' || c === '[' || c === '{') {
      depth++;
      i++;
    } else if (c === ')' || c === ']' || c === '}') {
      depth--;
      i++;
      if (c === '}' && templates.length && templates[templates.length - 1] === depth) {
        templates.pop();
        template();
      } else if (open && depth === 0) {
        found.push({ kind: open.kind, start: open.start, end: i });
        open = null;
      }
    } else if (/[A-Za-z_$]/.test(c)) {
      let j = i + 1;
      while (j < n && /[\w$]/.test(source[j])) j++;
      const word = source.slice(i, j);
      let k = j;
      while (k < n && /\s/.test(source[k])) k++;
      const before = source[i - 1];
      if (depth === 0 && !open && (word === 'pattern' || word === 'gradient') && source[k] === '(' && before !== '.') open = { kind: word, start: i };
      i = j;
    } else {
      i++;
    }
  }
  return found;
}

/**
 * The text without the call at `call`: its semicolon, the rest of its line and the
 * comment lines directly above it go with it.
 * @param {string} source
 * @param {{ start: number, end: number }} call
 */
export function without(source, call) {
  let { start, end } = call;
  while (/[ \t]/.test(source[end] ?? '')) end++;
  if (source[end] === ';') end++;
  while (/[ \t]/.test(source[end] ?? '')) end++;
  if (source[end] === '\r') end++;
  if (source[end] === '\n') end++;
  // Only when the call begins its line is the line, and a comment above it, its own.
  const line = source.lastIndexOf('\n', start - 1) + 1;
  if (!source.slice(line, start).trim()) {
    start = line;
    for (;;) {
      const above = source.lastIndexOf('\n', start - 2) + 1;
      if (start === 0 || !source.slice(above, start).trim().startsWith('//')) break;
      start = above;
    }
  }
  const text = source.slice(0, start) + source.slice(end);
  return text.replace(/\n{3,}/g, '\n\n').replace(/^\n+/, '');
}
