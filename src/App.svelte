<script lang="ts">
  // The tool round the frame: pattern files are opened, written and changed here, and each
  // change is sent into the frame, where Anchor Watch's own main page shows it at once,
  // run exactly as the app runs a pattern file. What is saved from here is a file the app
  // takes as it is (Settings, System, Theme). The examples are presets: always in the list,
  // read and shown but never changed or removed. The visitor's own
  // files are kept in this browser, so a reload does not lose them.
  import Icon from '../app/components/Icon.svelte';
  import Level from '../app/components/Level.svelte';
  import Segmented from '../app/components/Segmented.svelte';
  import Switch from '../app/components/Switch.svelte';
  import { applyTheme, BUILTIN } from '../app/lib/theme';
  import type { Bridge, Now, Tried } from './bridge.svelte';
  import { calls, without } from './calls.js';
  import { examples } from './examples.js';
  import { pack } from './pack.js';

  interface Doc {
    name: string;
    source: string;
  }

  /** The presets: the examples, as they are. */
  const presets: Doc[] = examples.map((x) => ({ name: x.name, source: x.source }));

  const KEY = 'aw.pattern-tool';
  /** The visitor's own files. One that is a preset word for word is left out; one that only has a preset's name is given another. */
  function kept(): Doc[] {
    try {
      const all: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
      if (Array.isArray(all) && all.every((d) => typeof d?.name === 'string' && typeof d?.source === 'string')) {
        const own: Doc[] = [];
        for (const d of all as Doc[]) {
          if (presets.some((x) => x.source === d.source)) continue;
          let name = d.name;
          for (let n = 2; [...presets, ...own].some((x) => x.name === name); n++) name = `${d.name.slice(0, 36)} ${n}`;
          own.push({ name, source: d.source });
        }
        return own;
      }
    } catch {
      // Start afresh.
    }
    return [];
  }

  let docs = $state<Doc[]>(kept());
  /** Every file in the list: the presets, then the visitor's own. */
  const all = $derived([...presets, ...docs]);
  /** The file in the editor, by its place in the list. */
  let at = $state(0);
  const doc = $derived(all[Math.min(at, all.length - 1)]);
  /** A preset is in the editor: it is shown, not changed. */
  const fixed = $derived(presets.includes(doc));
  /** What each file was found to hold when it was last run, by name. */
  let tried = $state<Record<string, Tried>>({});
  const found = $derived(tried[doc.name]);
  /** The file that is asked about before it is removed, or null. */
  let removing = $state<Doc | null>(null);
  /** Where the text of the file in the editor declares each pattern and each gradient, in order. */
  const declared = $derived.by(() => {
    const all = calls(doc.source);
    return { pattern: all.filter((c) => c.kind === 'pattern'), gradient: all.filter((c) => c.kind === 'gradient') };
  });
  /** One can be taken out from the list: the file is the visitor's, and every pattern and gradient it holds was found in its text. */
  const cuttable = $derived(!fixed && !!found?.ok && declared.pattern.length === found.patterns.length && declared.gradient.length === found.gradients.length);
  /** The pattern or gradient that is asked about before it is taken out of the file, or null. */
  let cutting = $state<{ kind: 'pattern' | 'gradient'; index: number; name: string } | null>(null);
  /** The gradient being put together: its name and colors. */
  let mixName = $state('My gradient');
  let mix = $state(['#23284F', '#403D6E', '#826897', '#DBA29E', '#F4C99E']);

  // A shader pattern needs WebGL 2. Some browsers keep it switched off (LibreWolf does, and
  // Firefox with its fingerprinting guard set so), and a page has no way to ask for it as it
  // can for a camera: only the browser's own settings switch it on. So the tool says so.
  const shaders = (() => {
    try {
      return !!document.createElement('canvas').getContext('webgl2');
    } catch {
      return false;
    }
  })();

  let themeName = $state(BUILTIN[0].name);
  let stage: HTMLIFrameElement;
  let bridge = $state.raw<Bridge | null>(null);
  let now = $state.raw<Now | null>(null);
  const look = $derived(now?.settings);
  const shown = $derived(now?.patterns.find((p) => p.id === look?.pattern));

  /** How the app names a file's pattern and gradient (lib/patternFiles.svelte.ts). */
  const patternId = (file: string, i: number) => `own:${file}:${i}`;
  const gradientId = (file: string, i: number) => `own:${file}:g${i}`;

  function setTheme(name: string) {
    themeName = name;
    applyTheme(BUILTIN.find((t) => t.name === name)!.vars);
    bridge?.theme(name);
  }

  /** A name no other file here has. */
  function free(wanted: string, but?: Doc): string {
    const base = wanted.replace(/\.js$/i, '').replace(/[:\\/]/g, ' ').trim().slice(0, 40) || 'Pattern file';
    let name = base;
    for (let n = 2; all.some((d) => d !== but && d.name === name); n++) name = `${base.slice(0, 36)} ${n}`;
    return name;
  }

  /** Runs a file in the frame and notes what came of it. Shows its first pattern if `show`. */
  async function run(d: Doc, show = false) {
    if (!bridge) return;
    const { name, source } = d;
    const result = await bridge.file(name, source);
    // Changed again while it ran: the later run's answer is the one to keep.
    if (d.source !== source || d.name !== name) return;
    tried = { ...tried, [name]: result };
    if (show && result.ok) {
      if (result.patterns.length) bridge.set({ pattern: patternId(name, 0) });
      else if (result.gradients.length) bridge.set({ colors: 'gradient', gradient: gradientId(name, 0) });
    }
  }

  $effect(() => {
    const ready = () => {
      const got = stage.contentWindow?.patternBridge;
      if (!got || bridge) return;
      bridge = got;
      got.theme(themeName);
      got.set({ on: true });
      got.watch((said) => (now = said));
      all.forEach((d, i) => void run(d, i === at));
    };
    const heard = (e: MessageEvent) => {
      if (e.origin === location.origin && e.data === 'pattern-tool-frame-ready') ready();
    };
    window.addEventListener('message', heard);
    // Already up before this page listened.
    ready();
    return () => window.removeEventListener('message', heard);
  });

  // Kept in this browser as they are written.
  $effect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(docs));
    } catch {
      // Not kept; saving a file still works.
    }
  });

  // The file in the editor runs again a moment after the last key.
  let typing: ReturnType<typeof setTimeout> | undefined;
  function typed(text: string) {
    if (fixed) return;
    doc.source = text;
    const d = doc;
    clearTimeout(typing);
    typing = setTimeout(() => void run(d), 250);
  }

  /** Tab puts in two spaces and stays in the editor. */
  function key(e: KeyboardEvent) {
    if (e.key !== 'Tab' || e.shiftKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    const box = e.currentTarget as HTMLTextAreaElement;
    box.setRangeText('  ', box.selectionStart, box.selectionEnd, 'end');
    typed(box.value);
  }

  function open(i: number) {
    at = i;
    void run(all[i], true);
  }

  function add(name: string, source: string) {
    docs.push({ name: free(name), source });
    open(presets.length + docs.length - 1);
  }

  /** What a new file starts with: a few lines saying what goes in it, and nothing else. */
  const BLANK = `// A pattern file for Anchor Watch.
// Declare each pattern with pattern({ name, moves, draw(ctx, o, kit) { ... } }),
// or with layers of shaders in place of draw.
// Declare each gradient with gradient({ name, colors: [...] }): two to eight colors, top to bottom.
// The presets show how each is written.

`;

  function fresh() {
    add('New pattern', BLANK);
  }

  async function opened(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const chosen = [...(input.files ?? [])];
    input.value = '';
    for (const file of chosen) add(file.name, await file.text());
  }

  function rename(text: string) {
    if (fixed) return;
    const d = doc;
    const name = free(text, d);
    if (name === d.name) return;
    bridge?.remove(d.name);
    const { [d.name]: _, ...rest } = tried;
    tried = rest;
    d.name = name;
    void run(d, true);
  }

  function remove() {
    const d = removing;
    removing = null;
    if (!d) return;
    bridge?.remove(d.name);
    const { [d.name]: _, ...rest } = tried;
    tried = rest;
    docs = docs.filter((x) => x !== d);
    open(Math.min(at, presets.length + docs.length - 1));
  }

  /** Takes the pattern or gradient asked about out of the file's text. */
  function cut() {
    const c = cutting;
    cutting = null;
    const spot = c && declared[c.kind][c.index];
    if (!spot || !cuttable) return;
    doc.source = without(doc.source, spot);
    void run(doc, true);
  }

  /** The gradient put together above, written into the file in the editor. */
  function addGradient() {
    if (fixed) return;
    const name = mixName.trim() || 'My gradient';
    const line = `gradient({ name: ${JSON.stringify(name)}, colors: [${mix.map((c) => `'${c.toUpperCase()}'`).join(', ')}] });\n`;
    doc.source = `${doc.source.replace(/\s+$/, '')}\n\n${line}`;
    void run(doc).then(() => {
      const result = tried[doc.name];
      if (result?.ok) bridge?.set({ colors: 'gradient', gradient: gradientId(doc.name, result.gradients.length - 1) });
    });
  }

  /** Hands a text to the browser to save as a file. */
  function save(name: string, text: string) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text], { type: 'text/javascript' }));
    link.download = `${name}.js`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
</script>

<main>
  <!-- Anchor Watch's own main page, on its simulated people and groups. -->
  <iframe class="stage" bind:this={stage} src="./app.html" title="Anchor Watch's main page"></iframe>

  <aside>
    <h1>Pattern tool</h1>
    <p class="muted">Write a pattern or a gradient for Anchor Watch and see it behind the app as you type. Save the file, then add it in the app: Settings, System, Theme.</p>

    {#if !shaders}
      <div class="notice">
        <b>WebGL is switched off in this browser.</b>
        <p>Patterns written as shaders, such as Iridescent glass, cannot be drawn until it is on. Drawn patterns and gradients work as they are.</p>
        <p>A site cannot ask for WebGL; it is a setting of the browser. In LibreWolf: Settings, LibreWolf, Fingerprinting, Enable WebGL. In Firefox: open about:config and set webgl.disabled to false. Then reload this page.</p>
      </div>
    {/if}

    {#if look && bridge}
      <h3>Preview theme</h3>
      <select class="field" aria-label="Preview theme" value={themeName} onchange={(e) => setTheme(e.currentTarget.value)}>
        {#each BUILTIN as t (t.name)}<option value={t.name}>{t.name}</option>{/each}
      </select>
      <div class="seg">
        <Segmented fill label="Pattern drawn in" value={look.colors} onchange={(v) => bridge!.set({ colors: v === 'theme' ? 'theme' : 'gradient' })} options={[{ id: 'gradient', label: 'Gradient colors' }, { id: 'theme', label: 'Theme colors' }]} />
      </div>
      {#if look.colors === 'gradient'}
        <select class="field" aria-label="Gradient" value={look.gradient} onchange={(e) => bridge!.set({ gradient: e.currentTarget.value })}>
          {#each now?.gradients ?? [] as g (g.id)}<option value={g.id}>{g.name}</option>{/each}
        </select>
      {/if}
      <hr />
    {/if}

    <h3>Files</h3>
    <div class="list">
      {#each all as d, i (d)}
        {@const result = tried[d.name]}
        {@const preset = i < presets.length}
        <div class="line">
          <button class="row" class:picked={d === doc} onclick={() => open(i)}>
            <span class="dot" class:bad={result && !result.ok} class:good={result?.ok}></span>
            <span class="name">{d.name}</span>
            {#if preset}<span class="tag">Preset</span>{/if}
          </button>
          {#if !preset}<button class="glyph" aria-label="Remove the file {d.name}" onclick={() => (removing = d)}><Icon name="trash" size={14} /></button>{/if}
        </div>
      {/each}
    </div>
    <div class="buttons">
      <label class="btn">Open pattern <input type="file" accept=".js,text/javascript" multiple class="sr-only" onchange={opened} /></label>
      <button class="btn" onclick={fresh}>New pattern</button>
    </div>

    <h3>Pattern name</h3>
    <input class="field" aria-label="Pattern name" value={doc.name} maxlength="40" spellcheck="false" readonly={fixed} onchange={(e) => (rename(e.currentTarget.value), (e.currentTarget.value = doc.name))} />
    <textarea class="field code" aria-label="The file's text" spellcheck="false" autocomplete="off" readonly={fixed} value={doc.source} oninput={(e) => typed(e.currentTarget.value)} onkeydown={key}></textarea>
    {#if fixed}<p class="muted small">A preset cannot be changed. Start a new pattern to write your own.</p>{/if}
    {#if found && !found.ok && !declared.pattern.length && !declared.gradient.length}
      <p class="muted small">Nothing is declared in the file yet.</p>
    {:else if found && !found.ok}
      <p class="err">{found.line ? `Line ${found.line}: ` : ''}{found.error}</p>
    {:else if now?.fault && shown?.file === doc.name}
      <p class="err">While drawing: {now.fault}</p>
    {:else if found?.ok && now && shown?.file === doc.name}
      <p class="muted small">Drawn in {now.drawn.ms.toFixed(0)} ms at {now.drawn.width} × {now.drawn.height}.</p>
    {/if}

    {#if look && bridge}
      <!-- The settings a pattern has in the app (Settings, System, Theme), in the same order. -->
      <div class="vars">
        {#if look.colors === 'gradient'}
          <div class="var wide">
            <span class="label">Accent colors</span>
            <Segmented
              label="Accent colors"
              value={look.accents}
              onchange={(id) => bridge!.set({ accents: id === 'tetradic' ? 'tetradic' : id === 'theme' ? 'theme' : 'square' })}
              options={[
                { id: 'square', label: 'Square' },
                { id: 'tetradic', label: 'Tetradic' },
                { id: 'theme', label: "The theme's" },
              ]}
            />
          </div>
        {/if}
        <div class="var">
          <span class="label">Blur</span>
          <code>{look.blur} px</code>
          <span class="control"><Level value={look.blur} max={40} step={1} mark={0} label="Blur" valuetext="{look.blur} pixels" oninput={(v) => bridge!.set({ blur: v })} /></span>
        </div>
        <div class="var">
          <span class="label">Panel dimming</span>
          <code>{Math.round(look.dim * 100)}%</code>
          <span class="control"><Level value={Math.round(look.dim * 100)} max={90} step={1} mark={0} label="Panel dimming" oninput={(v) => bridge!.set({ dim: v / 100 })} /></span>
        </div>
        <div class="var">
          <span class="label">Scale</span>
          <code>{look.scale.toFixed(2)}×</code>
          <span class="control"><Level value={Math.round((look.scale - 0.5) * 100)} max={250} step={5} mark={0} label="Scale" valuetext="{look.scale.toFixed(2)} times" oninput={(v) => bridge!.set({ scale: 0.5 + v / 100 })} /></span>
        </div>
        {#if shown?.moves}
          <div class="var">
            <span class="label">Movement</span>
            <Switch checked={look.moving} label="Movement" onchange={(on) => bridge!.set({ moving: on })} />
            <span class="control" class:off={!look.moving} inert={!look.moving}><Level value={Math.round((look.speed - 0.1) * 100)} max={390} step={5} mark={0} label="Movement speed" valuetext="{look.speed.toFixed(2)} times" oninput={(v) => bridge!.set({ speed: 0.1 + v / 100 })} /></span>
          </div>
        {/if}
      </div>
    {/if}

    <hr />
    <h3>Make a gradient</h3>
    <div class="mix">
      <input class="field" aria-label="The gradient's name" bind:value={mixName} maxlength="40" />
      <div class="colors">
        {#each mix as c, i (i)}
          <input type="color" aria-label="Color {i + 1}, from the top" value={c} oninput={(e) => (mix[i] = e.currentTarget.value)} />
        {/each}
        <button class="btn sign" aria-label="One color fewer" disabled={mix.length <= 2} onclick={() => mix.pop()}>−</button>
        <button class="btn sign" aria-label="One more color" disabled={mix.length >= 8} onclick={() => mix.push(mix[mix.length - 1])}>+</button>
      </div>
      <button class="btn" disabled={fixed} onclick={addGradient}>Add to the file</button>
    </div>

    {#if found?.ok && look && bridge}
      <hr />
      <h3>File contents</h3>
      <div class="list short">
        {#each found.patterns as p, i (i)}
          <div class="line">
            <button class="row" class:picked={look.pattern === patternId(doc.name, i)} onclick={() => bridge!.set({ pattern: patternId(doc.name, i) })}>{p.name}{p.moves ? ' (moves)' : ''}</button>
            {#if cuttable}<button class="glyph" aria-label="Delete the pattern {p.name}" onclick={() => (cutting = { kind: 'pattern', index: i, name: p.name })}><Icon name="trash" size={14} /></button>{/if}
          </div>
        {/each}
        {#each found.gradients as g, i (i)}
          <div class="line">
            <button class="row" class:picked={look.colors === 'gradient' && look.gradient === gradientId(doc.name, i)} onclick={() => bridge!.set({ colors: 'gradient', gradient: gradientId(doc.name, i) })}>
              <span class="ramp">{#each g.colors as c, n (n)}<i style:background={c}></i>{/each}</span>
              {g.name}
            </button>
            {#if cuttable}<button class="glyph" aria-label="Delete the gradient {g.name}" onclick={() => (cutting = { kind: 'gradient', index: i, name: g.name })}><Icon name="trash" size={14} /></button>{/if}
          </div>
        {/each}
      </div>
    {/if}

    <hr />
    <h3>Save for Anchor Watch</h3>
    <div class="buttons">
      <button class="btn primary" onclick={() => save(doc.name, doc.source)}>Save this file</button>
      <button class="btn" disabled={docs.length < 2} onclick={() => save('Anchor Watch patterns', pack($state.snapshot(docs)))}>Save my files as one</button>
    </div>
  </aside>
</main>

{#if removing}
  {@const d = removing}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="veil" onclick={() => (removing = null)}>
    <form class="ask" aria-label="Remove file" onclick={(e) => e.stopPropagation()} onsubmit={(e) => (e.preventDefault(), remove())} onkeydown={(e) => e.key === 'Escape' && (removing = null)}>
      <span class="title">Remove {d.name}?</span>
      <p class="muted">It is taken out of the tool. A copy you saved to this PC stays where it is.</p>
      <div class="buttons end">
        <!-- svelte-ignore a11y_autofocus -->
        <button type="button" class="btn" autofocus onclick={() => (removing = null)}>Cancel</button>
        <button class="btn danger">Remove</button>
      </div>
    </form>
  </div>
{/if}

{#if cutting}
  {@const c = cutting}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="veil" onclick={() => (cutting = null)}>
    <form class="ask" aria-label="Delete from the file" onclick={(e) => e.stopPropagation()} onsubmit={(e) => (e.preventDefault(), cut())} onkeydown={(e) => e.key === 'Escape' && (cutting = null)}>
      <span class="title">Delete {c.name}?</span>
      <p class="muted">The {c.kind} is taken out of the text of {doc.name}. The rest of the file stays as it is.</p>
      <div class="buttons end">
        <!-- svelte-ignore a11y_autofocus -->
        <button type="button" class="btn" autofocus onclick={() => (cutting = null)}>Cancel</button>
        <button class="btn danger">Delete</button>
      </div>
    </form>
  </div>
{/if}

<style>
  main {
    height: 100%;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 520px;
    gap: var(--gap);
    padding: var(--gap);
  }

  /* The stand-in for the app's window. */
  .stage {
    width: 100%;
    height: 100%;
    border: var(--border-w) solid var(--border);
    border-radius: var(--r-lg);
    background: var(--c-surface);
  }

  aside {
    display: flex;
    flex-direction: column;
    gap: var(--btn-gap);
    overflow-y: auto;
    padding: var(--pad-2);
    border: var(--border-w) solid var(--border);
    border-radius: var(--r-lg);
    background: var(--c-base);
    user-select: text;
  }
  h1 {
    margin: 0;
    font-size: var(--fs-lg);
    font-weight: var(--fw-bold);
  }
  h3 {
    margin: var(--step) 0 0;
    font-size: var(--fs-sm);
    color: var(--c-subtle);
    font-weight: var(--fw-bold);
  }
  p {
    margin: 0;
  }
  .small {
    font-size: var(--fs-xs);
  }
  /* Between one part of the panel and the next. */
  hr {
    flex: none;
    width: 100%;
    height: 0;
    margin: var(--step) 0 0;
    border: none;
    border-top: var(--border-w) solid var(--border);
  }
  .err {
    color: var(--c-love);
  }
  .notice {
    flex: none;
    display: flex;
    flex-direction: column;
    gap: var(--gap-sm);
    padding: var(--pad-1) var(--pad-2);
    border: var(--border-w) solid var(--c-gold);
    border-radius: var(--r-md);
    background: var(--c-surface);
  }
  .notice b {
    font-weight: var(--fw-bold);
  }
  .notice p {
    color: var(--c-subtle);
  }

  .list {
    flex: none;
    max-height: 240px;
    overflow-y: auto;
    padding: var(--pad-1);
    border: var(--border-w) solid var(--border);
    border-radius: var(--r-md);
    background: var(--c-surface);
  }
  .list.short {
    max-height: 104px;
  }
  .name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tag {
    flex: none;
    font-size: var(--fs-xs);
    color: var(--c-muted);
  }
  [readonly] {
    color: var(--c-subtle);
  }
  .line {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
  }
  .row {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: var(--step);
    width: 100%;
    min-height: 28px;
    padding: 0 var(--step);
    border: none;
    border-radius: var(--r-sm);
    background: none;
    text-align: left;
  }
  .row:hover,
  .row.picked {
    background: var(--c-overlay);
  }
  /* Whether the file ran: foam when it did, love when there is a mistake in it. */
  .dot {
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: var(--r-pill);
    background: var(--c-muted);
  }
  .dot.good {
    background: var(--c-foam);
  }
  .dot.bad {
    background: var(--c-love);
  }
  .glyph {
    flex: none;
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    padding: 0;
    border: none;
    border-radius: var(--r-sm);
    background: none;
    color: var(--c-subtle);
  }
  .glyph:hover:not(:disabled) {
    background: var(--c-overlay);
    color: var(--c-text);
  }

  .buttons {
    display: flex;
    gap: var(--btn-gap);
  }
  .buttons.end {
    justify-content: flex-end;
  }

  .code {
    flex: none;
    height: 360px;
    resize: vertical;
    font: var(--fs-xs) / 1.5 var(--font-mono);
    white-space: pre;
    tab-size: 2;
  }

  .ramp {
    flex: none;
    display: flex;
    overflow: hidden;
    border-radius: var(--r-xs);
  }
  .ramp i {
    width: 10px;
    height: 16px;
  }

  .mix {
    display: flex;
    flex-direction: column;
    gap: var(--btn-gap);
  }
  .colors {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--gap-sm);
  }
  input[type='color'] {
    flex: none;
    width: var(--ctl-h);
    height: var(--ctl-h);
    padding: 0;
    border: var(--border-w) solid var(--border);
    border-radius: var(--r-sm);
    background: none;
    cursor: pointer;
  }
  input[type='color']::-webkit-color-swatch-wrapper {
    padding: var(--gap-sm);
  }
  input[type='color']::-webkit-color-swatch {
    border: none;
    border-radius: calc(var(--r-sm) - var(--gap-sm));
  }

  /* A plus or a minus: as wide as it is tall. */
  .sign {
    width: var(--ctl-h);
    padding: 0;
    font-size: var(--fs-lg);
  }

  /* One setting to a row, as on the app's Theme page: its name, its value, its slider. */
  .vars {
    display: flex;
    flex-direction: column;
    gap: var(--btn-gap);
    margin-top: var(--step);
  }
  .var {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 64px 220px;
    align-items: center;
    gap: var(--step);
    min-height: var(--ctl-h);
  }
  .var.wide {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .var .label {
    color: var(--c-subtle);
  }
  .var code {
    justify-self: end;
    font: var(--fs-xs) var(--font-mono);
    color: var(--c-muted);
  }
  .var > :global(.switch) {
    justify-self: end;
  }
  .control {
    display: flex;
    align-items: center;
  }
  .control.off {
    opacity: 0.4;
  }

  .veil {
    position: fixed;
    inset: 0;
    z-index: 80;
    display: grid;
    place-items: center;
    background: var(--scrim);
  }
  .ask {
    width: min(420px, 90vw);
    display: flex;
    flex-direction: column;
    gap: var(--step);
    padding: var(--pad-2);
    border: var(--border-w) solid var(--border);
    border-radius: var(--r-lg);
    background: var(--c-base);
    box-shadow: var(--shadow);
  }
  .title {
    font-size: var(--fs-lg);
  }
</style>
