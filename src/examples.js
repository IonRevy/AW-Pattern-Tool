// The files the tool starts a new one from. Each is a whole pattern file as the app takes it.

export const examples = [
  {
    name: 'Slanted lines',
    about: 'Made with the toolkit',
    source: `// A pattern file for Anchor Watch. It calls pattern(...) once for each pattern it holds.
// draw is given the canvas to draw on (ctx), what to draw (o) and the toolkit (kit):
//   o.w, o.h   the window's size
//   o.stops    the colors, top to bottom, each as [red, green, blue]
//   o.scale    the Scale slider: 1 is the pattern's own size
//   o.time     seconds of movement so far (0 while still)

pattern({
  name: 'Slanted lines',
  moves: false,
  draw(ctx, o, kit) {
    // The gradient itself, top to bottom.
    kit.ground(ctx, o);
    // One color for every mark, a little lighter or darker than the ground behind it.
    ctx.fillStyle = kit.inkFill(ctx, o, kit.auto(0.3));
    // Lines 11 pixels apart at 45 degrees, thickest in the middle of the window.
    const gap = 11 * o.scale;
    kit.hatch(ctx, o, gap, -Math.PI / 4, (t) => gap * (0.1 + 0.22 * Math.sin(Math.PI * t)));
  },
});
`,
  },
  {
    name: 'Drifting rings',
    about: 'Plain canvas drawing, with movement',
    source: `// Drawn with the canvas itself: the toolkit is only asked for colors.
// moves: true gives the pattern a Movement switch; o.time then counts up in seconds.

pattern({
  name: 'Drifting rings',
  moves: true,
  draw(ctx, o, kit) {
    kit.ground(ctx, o);
    const step = 84 * o.scale;
    ctx.lineWidth = 1.5 * o.scale;
    for (let y = 0; y < o.h + step; y += step) {
      // t runs from 0 at the top of the window to 1 at the bottom.
      const t = Math.min(1, y / o.h);
      const here = kit.at(o.stops, t);
      ctx.strokeStyle = kit.css(kit.auto(0.35)(here, t, o.stops), 0.8);
      for (let x = 0; x < o.w + step; x += step) {
        const swell = Math.sin(o.time * 0.8 + x * 0.011 + y * 0.017);
        ctx.beginPath();
        ctx.arc(x, y, step * (0.3 + 0.12 * swell), 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  },
});
`,
  },
  {
    name: 'Soft static',
    about: 'Set pixel by pixel',
    source: `// Every pixel set by hand. That is slow at full size, so it is done on a small sheet,
// one pixel for each cell, which is then drawn enlarged over the window.

let small;

pattern({
  name: 'Soft static',
  moves: false,
  draw(ctx, o, kit) {
    const cell = Math.max(2, Math.round(4 * o.scale));
    const W = Math.ceil(o.w / cell);
    const H = Math.ceil(o.h / cell);
    small ??= kit.sheet();
    small.width = W;
    small.height = H;
    const pen = small.getContext('2d');
    const picture = pen.createImageData(W, H);
    for (let y = 0; y < H; y++) {
      const color = kit.at(o.stops, y / H);
      for (let x = 0; x < W; x++) {
        // soft() is smooth chance: the same place always gives the same value, 0 to 1.
        const v = 0.75 + 0.5 * (kit.soft(x / 6, y / 6) - 0.5) + 0.25 * (kit.rnd(x, y) - 0.5);
        const i = (y * W + x) * 4;
        picture.data[i] = color[0] * v;
        picture.data[i + 1] = color[1] * v;
        picture.data[i + 2] = color[2] * v;
        picture.data[i + 3] = 255;
      }
    }
    pen.putImageData(picture, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(small, 0, 0, W * cell, H * cell);
  },
});
`,
  },
  {
    name: 'Iridescent glass',
    about: 'Shaders in two layers, with movement',
    source: "// A pattern drawn by shaders, on the graphics card. Instead of draw it has layers: each is\n// a fragment shader that says what color the pixel at p is, in  vec4 paint(vec2 p).\n// The first layer is the back. Each later one can look through to the layer before it\n// with behind(p), so it can bend, tint or cut what passes. Only the last layer is seen.\n//\n// Every layer is given:\n//   p             the pixel, from the window's top left\n//   size          the window's size\n//   time, scale   as in a drawn pattern (time stays 0 while still)\n//   gradient(t)   the chosen colors, 0 at the top to 1 at the bottom\n//   behind(p)     the layer before this one, at p\n\npattern({\n  name: 'Iridescent glass',\n  moves: true,\n  layers: [\n    // The back: slow folding waves in the gradient's colors, with a sheen like oil on water.\n    `\n    vec4 paint(vec2 p) {\n      vec2 q = p / (260.0 * scale);\n      float t = time * 0.22;\n      // The waves fold over each other a little, so no two places move alike.\n      q += 0.35 * vec2(sin(q.y * 1.9 + t), cos(q.x * 1.6 - t * 0.8));\n      float wave = sin(q.x * 1.7 + t) + sin(q.y * 2.3 - t * 1.3) + sin((q.x + q.y) * 1.3 + t * 0.7);\n      float down = p.y / size.y;\n      vec3 base = gradient(down + 0.12 * wave);\n      // The sheen: every color of a thin film in turn, as the waves rise and fall.\n      vec3 film = 0.5 + 0.5 * cos(6.2832 * (wave * 0.45 + down + vec3(0.0, 0.33, 0.67)));\n      return vec4(mix(base, base * (0.45 + 1.1 * film) + 0.08 * film, 0.6), 1.0);\n    }\n    `,\n    // The front: thick fluted glass. Each pane has a flat middle and deep rounded edges that\n    // bend the layer behind hard, the way a drop of liquid would.\n    `\n    // Grain: a chance value for each pixel, the same every frame, so it sits still in the glass.\n    float grain(vec2 p) {\n      return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;\n    }\n\n    // What is seen through the glass at p when light is bent sideways by bend. Glass bends\n    // blue more than red, so the three are read apart, by split.\n    vec3 through(vec2 p, float bend, float split) {\n      return vec3(\n        behind(p + vec2(bend * (1.0 - split), 0.0)).r,\n        behind(p + vec2(bend, 0.0)).g,\n        behind(p + vec2(bend * (1.0 + split), 0.0)).b);\n    }\n\n    vec4 paint(vec2 p) {\n      float pane = 72.0 * scale;\n      // Across one pane: -1 at its left edge, 0 in the middle, 1 at its right edge.\n      float u = fract(p.x / pane) * 2.0 - 1.0;\n      // A pane is thick glass: a flat middle, and a deep rounded edge over more than half of\n      // each side. d is 0 on the flat and rises to 1 at the seam between two panes.\n      float rounding = 0.55;\n      float d = clamp((abs(u) - (1.0 - rounding)) / rounding, 0.0, 1.0);\n      // The edge leaves the flat gently and then turns over fast, like a drop of liquid.\n      float slope = sign(u) * d * d / sqrt(max(1.0 - d * d, 0.03));\n      // The flat is a weak lens that enlarges what is behind it. The edge bends light hard:\n      // near the seam it shows what is several panes away.\n      float noise = grain(p);\n      float bend = (-u * 0.18 + slope * 0.9) * pane + noise * 2.0;\n      // The edge also smears what passes, a little: four looks side by side, averaged.\n      vec3 seen = vec3(0.0);\n      for (int i = 0; i < 4; i++) {\n        seen += through(p + vec2((float(i) - 1.5) * d * pane * 0.06, 0.0), bend, 0.22 * d);\n      }\n      seen /= 4.0;\n      // Colors come through glass a little richer and brighter than they went in.\n      float light = dot(seen, vec3(0.2126, 0.7152, 0.0722));\n      seen = mix(vec3(light), seen, 1.25) * 1.05;\n      // Light comes from the upper right. A pane's left edge is in its own shade; its right\n      // edge catches the light, with a thin bright rim where it turns over into the seam.\n      float side = d * sign(u);\n      float shade = 1.0 - 0.38 * max(-side, 0.0) * d - 0.12 * d * d;\n      float glint = 0.3 * pow(max(side, 0.0), 4.0);\n      float rim = 0.22 * smoothstep(0.86, 0.97, d) * (1.0 - smoothstep(0.97, 1.0, d)) * step(0.0, u);\n      // A soft sheen across the flats near the top of the window, as on polished glass.\n      float sheen = 0.07 * (1.0 - smoothstep(0.0, 0.4, p.y / size.y)) * (1.0 - d);\n      return vec4(seen * shade + glint + rim + sheen + noise * 0.04, 1.0);\n    }\n    `,\n  ],\n});\n",
  },
  {
    name: 'My gradients',
    about: 'Gradients only',
    source: `// A file can hold gradients too, with patterns or on its own. A gradient is a name and
// two to eight colors, top to bottom.

gradient({ name: 'Harbor night', colors: ['#0E1B2B', '#1E3550', '#3F6384', '#8FB1C7', '#E6D9C2'] });
gradient({ name: 'Plum wine', colors: ['#1C1020', '#3D1F3F', '#74365F', '#B8677A', '#F0B79A'] });
`,
  },
];
