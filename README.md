# Anchor Watch pattern tool

A small site for making the patterns and gradients Anchor Watch draws behind its page. You write a pattern file on the right and see it at once behind the app on the left. The app on the left is a copy of Anchor Watch's front end, running on simulated people and chat, and your file is run exactly the way the app runs it. What you save here is a file the app takes as it is.

- [Use the tool](#use-the-tool)
- [A pattern file](#a-pattern-file)
- [What `draw` is given](#what-draw-is-given)
- [The toolkit](#the-toolkit)
- [Going past the toolkit](#going-past-the-toolkit)
- [Shader patterns](#shader-patterns)
- [Gradients](#gradients)
- [What a file can and cannot do](#what-a-file-can-and-cannot-do)
- [Packing several files into one](#packing-several-files-into-one)
- [Adding a file to Anchor Watch](#adding-a-file-to-anchor-watch)
- [Running and publishing the tool](#running-and-publishing-the-tool)
- [License](#license)

## Use the tool

The panel on the right, from the top:

- **Preview theme.** The theme the app in the frame is shown in, then gradient colors or theme colors, then the gradient.
- **Files.** Five presets come first and are marked so: Slanted lines (the toolkit), Drifting rings (plain canvas, moving), Soft static (pixel by pixel), Iridescent glass (shaders in two layers) and My gradients (gradients only). A preset can be read and shown but not changed or removed. "Open pattern" opens files from your PC. "New pattern" starts a file of your own that holds only a few comment lines saying what goes in it. The dot beside a file is foam when it ran and love when there is a mistake in it. Your own files are kept in your browser, so a reload does not lose them.
- **Pattern name.** The file's name, then the editor. Both are read-only for a preset. The file runs again a moment after you stop typing. A mistake is shown under the editor, with its line where that can be told; otherwise how long the pattern took to draw.
- **The pattern's settings.** The ones the app has in Settings, System, Theme: accent colors (with gradient colors), blur, panel dimming, scale, and movement with its speed for a pattern that moves.
- **Make a gradient.** Pick a name and two to eight colors (the minus and plus buttons take one away or add one); "Add to the file" writes the line into your file. It is off for a preset.
- **File contents.** The patterns and gradients the file declares. Click one to show it. In a file of your own, the bin beside one takes it out of the text (it asks first).
- **Save for Anchor Watch.** "Save this file" saves the file in the editor. "Save my files as one" packs your own files into one.

## A pattern file

A pattern file is a plain JavaScript file (`.js`). It calls `pattern(...)` once for each pattern it holds and `gradient(...)` once for each gradient. One file can hold several of each, or only one kind.

```js
pattern({
  name: 'Slanted lines',
  moves: false,
  draw(ctx, o, kit) {
    kit.ground(ctx, o);
    ctx.fillStyle = kit.inkFill(ctx, o, kit.auto(0.3));
    const gap = 11 * o.scale;
    kit.hatch(ctx, o, gap, -Math.PI / 4, (t) => gap * (0.1 + 0.22 * Math.sin(Math.PI * t)));
  },
});

gradient({ name: 'Harbor night', colors: ['#0E1B2B', '#1E3550', '#3F6384', '#8FB1C7', '#E6D9C2'] });
```

| Part | What it is |
| --- | --- |
| `name` | What the app's list shows. Up to 40 characters. |
| `moves` | `true` if the pattern has a moving form. The app then shows a Movement switch and a speed slider for it. |
| `shader` or `layers` | In place of `draw`: the pattern as shaders, drawn on the graphics card. See [Shader patterns](#shader-patterns). |
| `draw(ctx, o, kit)` | Draws the whole picture. Called once for a still pattern, and again when the window is sized or a setting changes. A moving pattern is drawn about 30 times a second. |

## What `draw` is given

**`ctx`** is a 2D canvas context, the same one a web page draws with: `fillRect`, `arc`, `stroke`, `createLinearGradient`, `drawImage`, `getImageData`, `putImageData` and the rest. It is already scaled for the screen, so you draw in the sizes below and the picture is sharp on any display. It is handed over clean each time: nothing is left from the last picture.

**`o`** says what to draw:

| Field | What it is |
| --- | --- |
| `o.w`, `o.h` | The window's width and height. |
| `o.stops` | The colors to draw in, top to bottom, each as `[red, green, blue]` from 0 to 255. These are the chosen gradient's colors, or five steps of the theme when the user picks "Theme colors". There may be two to eight of them. |
| `o.scale` | The Scale slider. 1 is the pattern's own size; multiply your sizes by it. |
| `o.time` | Seconds of movement so far, at the chosen speed. 0 while the pattern is still. |

A pattern should draw in the colors it is given and not in colors of its own. The app works out the color of its words, borders and accents from the gradient, on the understanding that the gradient is what is behind the panels.

**`kit`** is the toolkit below.

## The toolkit

The toolkit is what the app's own patterns are drawn with. You do not need it, but it does the common things in one line. `t` in the tables is how far down the window something is: 0 at the top, 1 at the bottom.

**Colors**

| Call | What it does |
| --- | --- |
| `kit.at(o.stops, t)` | The gradient's color at `t`. |
| `kit.mix(a, b, k)` | The color `k` of the way from `a` to `b`. |
| `kit.css(color, alpha)` | A color as the canvas takes it: `ctx.fillStyle = kit.css(c, 0.5)`. |
| `kit.hex('#23284F')` | A written color as `[red, green, blue]`. |
| `kit.lum(color)` | How light a color is, 0 to 1. |
| `kit.WHITE`, `kit.BLACK` | The two as colors. |
| `kit.ground(ctx, o)` | Fills the window with the gradient. Nearly every pattern starts with it. |

**Inks.** An ink says what color a mark is, from the color of the ground behind it.

| Call | What it does |
| --- | --- |
| `kit.light(k)` | Lighter than the ground by `k` (0 to 1). `k` may be a function of `t`. |
| `kit.dark(k)` | Darker than the ground by `k`. |
| `kit.auto(k)` | Lighter on dark ground and darker on light ground. The safe choice: it reads on any gradient. |
| `kit.inkFill(ctx, o, ink)` | One fill for every mark, in the ink's color down the window: `ctx.fillStyle = kit.inkFill(ctx, o, kit.auto(0.3))`. |

**Chance.** The same place always gives the same value, so a still pattern does not change when it is drawn again.

| Call | What it does |
| --- | --- |
| `kit.rnd(x, y, seed)` | A chance value from 0 to 1 for a whole-number place. |
| `kit.soft(x, y, seed)` | Smooth chance: values that change gently from place to place. |
| `kit.smooth(a, b, v)` | 0 below `a`, 1 above `b`, a smooth step between. |
| `kit.clamp01(v)` | `v` kept between 0 and 1. |
| `kit.bayer` | The 8 by 8 ordered dither table (values 0 to 63). |

**Marks**

| Call | What it does |
| --- | --- |
| `kit.hatch(ctx, o, gap, angle, half)` | Straight parallel lines `gap` apart at `angle`. `half(t)` is half a line's thickness at `t`. |
| `kit.lines(ctx, o, pitch, y, width)` | Lines from left to right, `pitch` apart. `y(i, x, t)` moves line `i` up or down at `x`; `width(t)` is its thickness. Set `ctx.strokeStyle` first. |
| `kit.marks(ctx, o, dx, dy, stagger, shape)` | A grid of marks `dx` by `dy` apart, every other row shifted if `stagger`. `shape(x, y, t, col, row)` adds one mark to the path (`ctx.moveTo`, `ctx.arc`, `ctx.rect`). Set `ctx.fillStyle` first. |
| `kit.cells(ctx, o, cell, on, ink)` | Square cells of `cell` pixels, each inked or not: `on(x, y, t)` says which. Fast, because it sets one pixel a cell and enlarges. |
| `kit.glyphs(ctx, o, cw, ch, font, size, set, pick, ink)` | A grid of characters from the text `set`, one a cell of `cw` by `ch`. `font(px)` gives the font, `pick(col, row, t)` the place in `set` of each cell's character. |
| `kit.grain()` | A 256 pixel tile of film grain, to draw with `ctx.createPattern`. |
| `kit.sheet()` | A spare canvas to draw on aside, then copy in with `ctx.drawImage`. |

The toolkit only grows. A call that is here stays as it is, so a file written today keeps working.

## Going past the toolkit

The toolkit is a set of shortcuts, not a fence. Three things keep a file from being limited by it:

1. **The canvas is all yours.** Anything a 2D canvas can draw, a pattern can draw: curves, clipping, blending (`ctx.globalCompositeOperation`), gradients of every kind, shadows, text in the fonts on the PC. The "Drifting rings" example uses the toolkit only for colors.
2. **You can set every pixel.** `ctx.createImageData` and `ctx.putImageData` give you the picture as numbers, for noise, plasma, dithering of your own, or any formula. Do it on a small `kit.sheet()` and enlarge it, as "Soft static" does: a full window is a few million pixels.
3. **A file carries its own helpers.** Write functions and tables above your `pattern(...)` call and use them in `draw`. A file can keep things between pictures in its own variables too (a sheet it drew once, a list of points), which is how a costly pattern stays quick. Packing puts each file in a block of its own, so two files' helpers never collide.

What is truly outside a pattern's reach is under [What a file can and cannot do](#what-a-file-can-and-cannot-do).

## Shader patterns

A pattern can be written as shaders in place of `draw`. A shader runs on the graphics card and says what color each pixel is, which is the way to do smooth, flowing or iridescent backgrounds that would be far too slow to draw pixel by pixel. All of it is the background only: the layers below are layers of the pattern, behind the app, not panels.

```js
pattern({
  name: 'Iridescent glass',
  moves: true,
  layers: [
    // The back: slow folding waves in the gradient's colors, with a sheen like oil on water.
    `
    vec4 paint(vec2 p) {
      vec2 q = p / (260.0 * scale);
      float t = time * 0.22;
      // The waves fold over each other a little, so no two places move alike.
      q += 0.35 * vec2(sin(q.y * 1.9 + t), cos(q.x * 1.6 - t * 0.8));
      float wave = sin(q.x * 1.7 + t) + sin(q.y * 2.3 - t * 1.3) + sin((q.x + q.y) * 1.3 + t * 0.7);
      float down = p.y / size.y;
      vec3 base = gradient(down + 0.12 * wave);
      // The sheen: every color of a thin film in turn, as the waves rise and fall.
      vec3 film = 0.5 + 0.5 * cos(6.2832 * (wave * 0.45 + down + vec3(0.0, 0.33, 0.67)));
      return vec4(mix(base, base * (0.45 + 1.1 * film) + 0.08 * film, 0.6), 1.0);
    }
    `,
    // The front: thick fluted glass. Each pane has a flat middle and deep rounded edges that
    // bend the layer behind hard, the way a drop of liquid would.
    `
    // Grain: a chance value for each pixel, the same every frame, so it sits still in the glass.
    float grain(vec2 p) {
      return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    }

    // What is seen through the glass at p when light is bent sideways by bend. Glass bends
    // blue more than red, so the three are read apart, by split.
    vec3 through(vec2 p, float bend, float split) {
      return vec3(
        behind(p + vec2(bend * (1.0 - split), 0.0)).r,
        behind(p + vec2(bend, 0.0)).g,
        behind(p + vec2(bend * (1.0 + split), 0.0)).b);
    }

    vec4 paint(vec2 p) {
      float pane = 72.0 * scale;
      // Across one pane: -1 at its left edge, 0 in the middle, 1 at its right edge.
      float u = fract(p.x / pane) * 2.0 - 1.0;
      // A pane is thick glass: a flat middle, and a deep rounded edge over more than half of
      // each side. d is 0 on the flat and rises to 1 at the seam between two panes.
      float rounding = 0.55;
      float d = clamp((abs(u) - (1.0 - rounding)) / rounding, 0.0, 1.0);
      // The edge leaves the flat gently and then turns over fast, like a drop of liquid.
      float slope = sign(u) * d * d / sqrt(max(1.0 - d * d, 0.03));
      // The flat is a weak lens that enlarges what is behind it. The edge bends light hard:
      // near the seam it shows what is several panes away.
      float noise = grain(p);
      float bend = (-u * 0.18 + slope * 0.9) * pane + noise * 2.0;
      // The edge also smears what passes, a little: four looks side by side, averaged.
      vec3 seen = vec3(0.0);
      for (int i = 0; i < 4; i++) {
        seen += through(p + vec2((float(i) - 1.5) * d * pane * 0.06, 0.0), bend, 0.22 * d);
      }
      seen /= 4.0;
      // Colors come through glass a little richer and brighter than they went in.
      float light = dot(seen, vec3(0.2126, 0.7152, 0.0722));
      seen = mix(vec3(light), seen, 1.25) * 1.05;
      // Light comes from the upper right. A pane's left edge is in its own shade; its right
      // edge catches the light, with a thin bright rim where it turns over into the seam.
      float side = d * sign(u);
      float shade = 1.0 - 0.38 * max(-side, 0.0) * d - 0.12 * d * d;
      float glint = 0.3 * pow(max(side, 0.0), 4.0);
      float rim = 0.22 * smoothstep(0.86, 0.97, d) * (1.0 - smoothstep(0.97, 1.0, d)) * step(0.0, u);
      // A soft sheen across the flats near the top of the window, as on polished glass.
      float sheen = 0.07 * (1.0 - smoothstep(0.0, 0.4, p.y / size.y)) * (1.0 - d);
      return vec4(seen * shade + glint + rim + sheen + noise * 0.04, 1.0);
    }
    `,
  ],
});
```

- **One layer:** `shader:` with one text in place of `layers:`.
- **How the glass above works:** each pane is thick glass with a flat middle and a deep rounded edge on each side. The flat is a weak lens that enlarges what is behind it. The edge leaves the flat gently and then turns over fast, and light bends by how steep it is, so near the seam it shows what is several panes away. Red, green and blue are read at different places on the edges, which pulls the colors apart there, and the edge smears what passes a little. What comes through is made a little richer. The left edge is in shade, the right edge catches the light with a thin bright rim, and the flats near the top of the window carry a soft sheen. The numbers to play with: the pane's width (`72.0`), how much of it is rounded (`0.55`), how hard the edge bends (`0.9`), how much the flat enlarges (`0.18`), how far the colors part (`0.22`), and the noise (`2.0` and `0.04`).
- **Several layers:** `layers: [ ... ]`, up to four, back to front. The first has nothing behind it. Each later one can read the layer before it with `behind(p)`, at any place it likes, so it can bend, blur, tint or cut what passes through. Only the last layer is what is seen.
- **No backticks inside a layer.** A layer's text sits between two backticks, so one inside it, even in a comment, ends the text early and the file no longer reads as a script.
- **What you write:** each layer is the body of a fragment shader (GLSL ES 3.00) that defines `vec4 paint(vec2 p)`. You may add functions of your own above it.

| Given to every layer | What it is |
| --- | --- |
| `p` | The pixel, counted from the window's top left, in the same sizes as `o.w` and `o.h`. |
| `size` | The window's width and height. |
| `time` | Seconds of movement so far; 0 while still. |
| `scale` | The Scale slider. |
| `gradient(t)` | The chosen colors as one color, 0 at the top to 1 at the bottom. Colors run from 0 to 1 in a shader. |
| `stops[8]`, `count` | The colors themselves and how many there are, if you want them one by one. |
| `behind(p)` | The layer before this one, at `p`. Past the window's edge it mirrors back. |

A shader pattern needs WebGL 2 in the browser. Some browsers keep it switched off (LibreWolf does), and a site cannot ask for it: the tool says so at the top of its panel, with where the setting is. In LibreWolf it is Settings, LibreWolf, Fingerprinting, Enable WebGL; in Firefox, `webgl.disabled` in about:config. Anchor Watch itself always has it.

A mistake in a shader is found the first time it is drawn and is shown with the layer and the line it is on. A shader pattern has no canvas and no toolkit: it is either drawn or shaded. A moving shader is light work for a graphics card, but it is work: beside a game it takes from the game.

## Gradients

```js
gradient({ name: 'Plum wine', colors: ['#1C1020', '#3D1F3F', '#74365F', '#B8677A', '#F0B79A'] });
```

Two to eight colors, top to bottom, each written like `#23284F`. That is all there is to write. From those colors the app works out the rest itself: whether words are light or dark, how strong the borders are, the four accent colors (when the user chooses Square or Tetradic), and the shade behind a dialog. A gradient that runs from very dark to very light leaves words hardest to read at the end on their own side; the Panel dimming slider is what the user has for that.

A gradient is read once, when the file is added. After that it is plain colors.

## What a file can and cannot do

A pattern file is someone's script, so the app never runs it in its own page. It runs in a closed box: a frame with an origin of its own, and inside that a worker. This is the same in the app and in this tool.

| | |
| --- | --- |
| **It gets** | A canvas, the colors, the size, the scale, the time and the toolkit. |
| **It has no** | Network, files, storage, page, mouse or keyboard. It cannot see the app, the chat, or anything on the PC. `fetch` is refused; there is no `document`. |
| **No pictures or fonts of its own** | It cannot load an image or a font file. It can draw text in the fonts installed on the PC, and it can build any picture from numbers. |
| **Time to load** | 4 seconds. A file that takes longer is stopped and not added. |
| **Time to draw one picture** | 5 seconds. A pattern that takes longer is stopped, the gradient is shown alone, and the Theme page says so. Aim for under 16 milliseconds if it moves. |
| **Size** | 256 KB of text a file, 64 patterns and 64 gradients a file, 100 files in the app. |

A pattern is either drawn on the 2D canvas or written as shaders. It is not handed the graphics card itself (no WebGL calls of its own), and a shader cannot load a picture.

## Packing several files into one

The tool's "Save all as one file" does it. From a terminal:

```
node pack.mjs "My patterns.js" first.js second.js third.js
```

The result is itself a pattern file. Each file's text is put in a block of its own, and the app finds every pattern and gradient in it.

## Adding a file to Anchor Watch

Settings, System, Theme. Switch Pattern on. The last row of the pattern list is "Add a pattern file" and the last row of the gradient list is "Add a gradient file"; either takes any pattern file, whatever it holds. What the file holds then appears at the foot of the two lists, each with a bin glyph. The bin removes the whole file, after asking, with everything it holds.

Adding a file with the name of one already added puts the new one in its place.

## Running and publishing the tool

The tool stands on its own. It needs Node.js, and its packages installed once:

```
npm install
npm run dev      # the tool at http://localhost:1481
npm run build    # writes the finished site to docs/
```

`docs/` is the finished site: plain files with relative addresses, so they work under any path. To put it on GitHub Pages, push the repository (`docs/` included; `.gitignore` leaves it in), then in the repository's Settings, Pages, choose "Deploy from a branch", branch `main`, folder `/docs`. Build again and push whenever the tool changes.

| Folder or file | What it is |
| --- | --- |
| `src/App.svelte` | The tool: files, editor, gradient maker, save. |
| `src/frame.ts`, `app.html` | The frame: the app's main page, with the microphone switched off for a public page. |
| `src/bridge.svelte.ts` | How the tool sets the frame's pattern and sends it files. |
| `src/examples.js` | The presets. |
| `src/pack.js`, `pack.mjs` | Packing, for the tool and for a terminal. |
| `src/calls.js` | Finds where a file's text declares each pattern and gradient, for the bins in File contents. |
| `app/` | A copy of Anchor Watch's front end, taken on 2026-12-07, so the tool can show a pattern behind something that looks like the app. It runs on simulated people and chat. |
| `icons/` | The icons that front end uses (Lucide). |
| `docs/` | The built site. |

**About `app/`.** It is a copy, not a link: a change in Anchor Watch does not show here, and a change here does not reach Anchor Watch. That is fine for what it is for, a general showing of the app. The parts that matter to a pattern file must match the app, though, or a file would behave differently in the two: `app/lib/patternKit.js` (the toolkit), `app/lib/patternBoxFrame.js` and `app/lib/patternBox.ts` (the closed box), `app/lib/patternFiles.svelte.ts`, `app/lib/pattern.svelte.ts`, `app/lib/patternColors.ts`, `app/lib/patterns.ts` and `app/components/PatternBackdrop.svelte`. When one of those changes in Anchor Watch, copy it over (they are `apps/desktop/src/lib/...` and `apps/desktop/src/components/...` there) and build again. `app/lib/icons.ts` differs from the app's in one line: where the icons are.

## License

MIT: use it, change it and share it, as long as the copyright line and the license stay with it. That covers the tool, the example pattern files and the copy of Anchor Watch's front end in `app/`. The Lucide icons, Svelte and the Tauri API are here under their own licenses. The whole of it is in [LICENSE](LICENSE).

A pattern or gradient file you write is yours. Starting from one of the examples does not change that; keeping the credit line is all the license asks.
