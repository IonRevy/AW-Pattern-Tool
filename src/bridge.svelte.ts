// What the page in the frame hands to the tool round it. The two are separate pages, each
// with its own copy of Svelte, so the tool cannot watch the app's pattern settings itself:
// the frame watches them and says what they are now.
import { pattern, type GradientChoice, type PatternChoice, type PatternSettings } from '../app/lib/pattern.svelte';
import { files } from '../app/lib/patternFiles.svelte';
import { BUILTIN, saveTheme } from '../app/lib/theme';

export interface Now {
  settings: PatternSettings;
  drawn: { ms: number; width: number; height: number };
  /** What went wrong drawing the pattern shown, or null. */
  fault: string | null;
  patterns: PatternChoice[];
  gradients: GradientChoice[];
}

/** What a file was found to hold, or the mistake in it. */
export type Tried =
  | { ok: true; patterns: { name: string; moves: boolean }[]; gradients: { name: string; colors: string[] }[] }
  | { ok: false; error: string; line?: number };

export interface Bridge {
  set: (change: Partial<PatternSettings>) => void;
  /** One of the themes that come with the app, by name. */
  theme: (name: string) => void;
  /** Runs a file as the app would and puts it among the frame's files (in place of the one of that name). */
  file: (name: string, source: string) => Promise<Tried>;
  remove: (name: string) => void;
  /** Calls `tell` now and whenever any of it changes. */
  watch: (tell: (now: Now) => void) => void;
}

export const bridge: Bridge = {
  set: (change) => pattern.set(change),
  theme: (name) => saveTheme({ ...BUILTIN.find((t) => t.name === name)!.vars }),
  file: async (name, source) => {
    try {
      const kept = await files.add(name, source);
      return { ok: true, patterns: kept.patterns, gradients: kept.gradients };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : String(err), line: (err as { line?: number }).line };
    } finally {
      pattern.filed();
    }
  },
  remove: (name) => {
    files.remove(name);
    pattern.filed();
  },
  watch: (tell) => {
    $effect.root(() => {
      $effect(() => tell({ settings: pattern.settings, drawn: pattern.drawn, fault: pattern.fault, patterns: pattern.patterns, gradients: pattern.gradients }));
    });
  },
};
