import{At as e,Bt as t,Dt as n,Ft as r,G as i,Gt as a,J as o,K as s,Kt as c,Lt as l,M as u,N as d,Nt as f,Ot as p,P as m,Rt as h,Tt as g,U as _,V as v,Vt as ee,W as y,Wt as b,X as te,Y as x,Z as S,_t as ne,ct as re,ft as C,gt as w,ht as T,i as ie,it as E,j as ae,jt as D,kt as O,lt as k,ot as A,rt as j,t as oe,ut as M,wt as N,yt as P,zt as se}from"./theme-Bps33s5Y.js";function ce(e){let t=[],n=e.length,r=0,i=null,a=[],o=0,s=t=>{for(o++;o<n&&e[o]!==t;o++)e[o]===`\\`&&o++;o++},c=()=>{for(;o<n;o++)if(e[o]===`\\`)o++;else if(e[o]==="`")return void o++;else if(e[o]===`$`&&e[o+1]===`{`){a.push(r),r++,o+=2;return}};for(;o<n;){let l=e[o];if(l===`/`&&e[o+1]===`/`)for(;o<n&&e[o]!==`
`;)o++;else if(l===`/`&&e[o+1]===`*`){let t=e.indexOf(`*/`,o+2);o=t<0?n:t+2}else if(l===`'`||l===`"`)s(l);else if(l==="`")o++,c();else if(l===`(`||l===`[`||l===`{`)r++,o++;else if(l===`)`||l===`]`||l===`}`)r--,o++,l===`}`&&a.length&&a[a.length-1]===r?(a.pop(),c()):i&&r===0&&(t.push({kind:i.kind,start:i.start,end:o}),i=null);else if(/[A-Za-z_$]/.test(l)){let t=o+1;for(;t<n&&/[\w$]/.test(e[t]);)t++;let a=e.slice(o,t),s=t;for(;s<n&&/\s/.test(e[s]);)s++;let c=e[o-1];r!==0||i||a!==`pattern`&&a!==`gradient`||e[s]!==`(`||c===`.`||(i={kind:a,start:o}),o=t}else o++}return t}function le(e,t){let{start:n,end:r}=t;for(;/[ \t]/.test(e[r]??``);)r++;for(e[r]===`;`&&r++;/[ \t]/.test(e[r]??``);)r++;e[r]===`\r`&&r++,e[r]===`
`&&r++;let i=e.lastIndexOf(`
`,n-1)+1;if(!e.slice(i,n).trim())for(n=i;;){let t=e.lastIndexOf(`
`,n-2)+1;if(n===0||!e.slice(t,n).trim().startsWith(`//`))break;n=t}return(e.slice(0,n)+e.slice(r)).replace(/\n{3,}/g,`

`).replace(/^\n+/,``)}var ue=[{name:`Slanted lines`,about:`Made with the toolkit`,source:`// A pattern file for Anchor Watch. It calls pattern(...) once for each pattern it holds.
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
`},{name:`Drifting rings`,about:`Plain canvas drawing, with movement`,source:`// Drawn with the canvas itself: the toolkit is only asked for colors.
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
`},{name:`Soft static`,about:`Set pixel by pixel`,source:`// Every pixel set by hand. That is slow at full size, so it is done on a small sheet,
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
`},{name:`Iridescent glass`,about:`Shaders in two layers, with movement`,source:`// A pattern drawn by shaders, on the graphics card. Instead of draw it has layers: each is
// a fragment shader that says what color the pixel at p is, in  vec4 paint(vec2 p).
// The first layer is the back. Each later one can look through to the layer before it
// with behind(p), so it can bend, tint or cut what passes. Only the last layer is seen.
//
// Every layer is given:
//   p             the pixel, from the window's top left
//   size          the window's size
//   time, scale   as in a drawn pattern (time stays 0 while still)
//   gradient(t)   the chosen colors, 0 at the top to 1 at the bottom
//   behind(p)     the layer before this one, at p

pattern({
  name: 'Iridescent glass',
  moves: true,
  layers: [
    // The back: slow folding waves in the gradient's colors, with a sheen like oil on water.
    \`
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
    \`,
    // The front: thick fluted glass. Each pane has a flat middle and deep rounded edges that
    // bend the layer behind hard, the way a drop of liquid would.
    \`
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
    \`,
  ],
});
`},{name:`My gradients`,about:`Gradients only`,source:`// A file can hold gradients too, with patterns or on its own. A gradient is a name and
// two to eight colors, top to bottom.

gradient({ name: 'Harbor night', colors: ['#0E1B2B', '#1E3550', '#3F6384', '#8FB1C7', '#E6D9C2'] });
gradient({ name: 'Plum wine', colors: ['#1C1020', '#3D1F3F', '#74365F', '#B8677A', '#F0B79A'] });
`}];function de(e){let t=e.map(e=>`// ---- ${e.name.replace(/[\r\n]/g,` `)} ----\n{\n${e.source.replace(/\s+$/,``)}\n}\n`);return`// Anchor Watch pattern file: ${e.length} ${e.length===1?`file`:`files`} packed into one.\n// Add it in Settings, System, Theme, at the foot of the pattern or gradient list.\n\n${t.join(`
`)}`}var fe=C(`<option> </option>`),pe=C(`<select class="field" aria-label="Gradient"></select>`),me=C(`<h3 class="svelte-1n46o8q">Preview theme</h3> <select class="field" aria-label="Preview theme"></select> <div class="seg"><!></div> <!> <hr class="svelte-1n46o8q"/>`,1),he=C(`<span class="tag svelte-1n46o8q">Preset</span>`),ge=C(`<button class="glyph svelte-1n46o8q"><!></button>`),_e=C(`<div class="line svelte-1n46o8q"><button><span></span> <span class="name svelte-1n46o8q"> </span> <!></button> <!></div>`),ve=C(`<p class="muted small svelte-1n46o8q">A preset cannot be changed. Start a new pattern to write your own.</p>`),ye=C(`<p class="muted small svelte-1n46o8q">Nothing is declared in the file yet.</p>`),be=C(`<p class="err svelte-1n46o8q"> </p>`),xe=C(`<p class="muted small svelte-1n46o8q"> </p>`),Se=C(`<div class="var wide svelte-1n46o8q"><span class="label svelte-1n46o8q">Accent colors</span> <!></div>`),Ce=C(`<div class="var svelte-1n46o8q"><span class="label svelte-1n46o8q">Movement</span> <!> <span><!></span></div>`),we=C(`<div class="vars svelte-1n46o8q"><!> <div class="var svelte-1n46o8q"><span class="label svelte-1n46o8q">Blur</span> <code class="svelte-1n46o8q"> </code> <span class="control svelte-1n46o8q"><!></span></div> <div class="var svelte-1n46o8q"><span class="label svelte-1n46o8q">Panel dimming</span> <code class="svelte-1n46o8q"> </code> <span class="control svelte-1n46o8q"><!></span></div> <div class="var svelte-1n46o8q"><span class="label svelte-1n46o8q">Scale</span> <code class="svelte-1n46o8q"> </code> <span class="control svelte-1n46o8q"><!></span></div> <!></div>`),Te=C(`<input type="color" class="svelte-1n46o8q"/>`),Ee=C(`<div class="line svelte-1n46o8q"><button> </button> <!></div>`),De=C(`<i class="svelte-1n46o8q"></i>`),Oe=C(`<div class="line svelte-1n46o8q"><button><span class="ramp svelte-1n46o8q"></span> </button> <!></div>`),ke=C(`<hr class="svelte-1n46o8q"/> <h3 class="svelte-1n46o8q">File contents</h3> <div class="list short svelte-1n46o8q"><!> <!></div>`,1),Ae=C(`<div class="veil svelte-1n46o8q"><form class="ask svelte-1n46o8q" aria-label="Remove file"><span class="title svelte-1n46o8q"> </span> <p class="muted svelte-1n46o8q">It is taken out of the tool. A copy you saved to this PC stays where it is.</p> <div class="buttons end svelte-1n46o8q"><button type="button" class="btn">Cancel</button> <button class="btn danger">Remove</button></div></form></div>`),je=C(`<div class="veil svelte-1n46o8q"><form class="ask svelte-1n46o8q" aria-label="Delete from the file"><span class="title svelte-1n46o8q"> </span> <p class="muted svelte-1n46o8q"> </p> <div class="buttons end svelte-1n46o8q"><button type="button" class="btn">Cancel</button> <button class="btn danger">Delete</button></div></form></div>`),Me=C(`<main class="svelte-1n46o8q"><iframe class="stage svelte-1n46o8q" src="./app.html" title="Anchor Watch's main page"></iframe> <aside class="svelte-1n46o8q"><h1 class="svelte-1n46o8q">Pattern tool</h1> <p class="muted svelte-1n46o8q">Write a pattern or a gradient for Anchor Watch and see it behind the app as you type. Save the file, then add it in the app: Settings, System, Theme.</p> <!> <h3 class="svelte-1n46o8q">Files</h3> <div class="list svelte-1n46o8q"></div> <div class="buttons svelte-1n46o8q"><label class="btn">Open pattern <input type="file" accept=".js,text/javascript" multiple="" class="sr-only"/></label> <button class="btn">New pattern</button></div> <h3 class="svelte-1n46o8q">Pattern name</h3> <input class="field svelte-1n46o8q" aria-label="Pattern name" maxlength="40" spellcheck="false"/> <textarea class="field code svelte-1n46o8q" aria-label="The file's text" spellcheck="false" autocomplete="off"></textarea> <!> <!> <!> <hr class="svelte-1n46o8q"/> <h3 class="svelte-1n46o8q">Make a gradient</h3> <div class="mix svelte-1n46o8q"><input class="field" aria-label="The gradient's name" maxlength="40"/> <div class="colors svelte-1n46o8q"><!> <button class="btn sign svelte-1n46o8q" aria-label="One color fewer">−</button> <button class="btn sign svelte-1n46o8q" aria-label="One more color">+</button></div> <button class="btn">Add to the file</button></div> <!> <hr class="svelte-1n46o8q"/> <h3 class="svelte-1n46o8q">Save for Anchor Watch</h3> <div class="buttons svelte-1n46o8q"><button class="btn primary">Save this file</button> <button class="btn">Save my files as one</button></div></aside></main> <!> <!>`,1);function Ne(re,C){ee(C,!0);let T=ue.map(e=>({name:e.name,source:e.source})),Ne=`aw.pattern-tool`;function Pe(){try{let e=JSON.parse(localStorage.getItem(Ne)??`null`);if(Array.isArray(e)&&e.every(e=>typeof e?.name==`string`&&typeof e?.source==`string`)){let t=[];for(let n of e){if(T.some(e=>e.source===n.source))continue;let e=n.name;for(let r=2;[...T,...t].some(t=>t.name===e);r++)e=`${n.name.slice(0,36)} ${r}`;t.push({name:e,source:n.source})}return t}}catch{}return[]}let F=r(D(Pe())),I=l(()=>[...T,...P(F)]),L=r(0),R=l(()=>P(I)[Math.min(P(L),P(I).length-1)]),z=l(()=>T.includes(P(R))),B=r(D({})),V=l(()=>P(B)[P(R).name]),H=r(null),U=l(()=>{let e=ce(P(R).source);return{pattern:e.filter(e=>e.kind===`pattern`),gradient:e.filter(e=>e.kind===`gradient`)}}),Fe=l(()=>!P(z)&&!!P(V)?.ok&&P(U).pattern.length===P(V).patterns.length&&P(U).gradient.length===P(V).gradients.length),W=r(null),Ie=r(`My gradient`),G=D([`#23284F`,`#403D6E`,`#826897`,`#DBA29E`,`#F4C99E`]),Le=r(D(oe[0].name)),K,q=r(null),J=r(null),Y=l(()=>P(J)?.settings),Re=l(()=>P(J)?.patterns.find(e=>e.id===P(Y)?.pattern)),ze=(e,t)=>`own:${e}:${t}`,X=(e,t)=>`own:${e}:g${t}`;function Be(e){f(Le,e,!0),ie(oe.find(t=>t.name===e).vars),P(q)?.theme(e)}function Ve(e,t){let n=e.replace(/\.js$/i,``).replace(/[:\\/]/g,` `).trim().slice(0,40)||`Pattern file`,r=n;for(let e=2;P(I).some(e=>e!==t&&e.name===r);e++)r=`${n.slice(0,36)} ${e}`;return r}async function Z(e,t=!1){if(!P(q))return;let{name:n,source:r}=e,i=await P(q).file(n,r);e.source===r&&e.name===n&&(f(B,{...P(B),[n]:i},!0),t&&i.ok&&(i.patterns.length?P(q).set({pattern:ze(n,0)}):i.gradients.length&&P(q).set({colors:`gradient`,gradient:X(n,0)})))}g(()=>{let e=()=>{let e=K.contentWindow?.patternBridge;e&&!P(q)&&(f(q,e),e.theme(P(Le)),e.set({on:!0}),e.watch(e=>f(J,e)),P(I).forEach((e,t)=>void Z(e,t===P(L))))},t=t=>{t.origin===location.origin&&t.data===`pattern-tool-frame-ready`&&e()};return window.addEventListener(`message`,t),e(),()=>window.removeEventListener(`message`,t)}),g(()=>{try{localStorage.setItem(Ne,JSON.stringify(P(F)))}catch{}});let He;function Ue(e){if(P(z))return;P(R).source=e;let t=P(R);clearTimeout(He),He=setTimeout(()=>void Z(t),250)}function We(e){if(e.key!==`Tab`||e.shiftKey||e.ctrlKey||e.altKey)return;e.preventDefault();let t=e.currentTarget;t.setRangeText(`  `,t.selectionStart,t.selectionEnd,`end`),Ue(t.value)}function Ge(e){f(L,e,!0),Z(P(I)[e],!0)}function Ke(e,t){P(F).push({name:Ve(e),source:t}),Ge(T.length+P(F).length-1)}function qe(){Ke(`New pattern`,`// A pattern file for Anchor Watch.
// Declare each pattern with pattern({ name, moves, draw(ctx, o, kit) { ... } }),
// or with layers of shaders in place of draw.
// Declare each gradient with gradient({ name, colors: [...] }): two to eight colors, top to bottom.
// The presets show how each is written.

`)}async function Je(e){let t=e.currentTarget,n=[...t.files??[]];t.value=``;for(let e of n)Ke(e.name,await e.text())}function Ye(e){if(P(z))return;let t=P(R),n=Ve(e,t);if(n===t.name)return;P(q)?.remove(t.name);let{[t.name]:r,...i}=P(B);f(B,i,!0),t.name=n,Z(t,!0)}function Xe(){let e=P(H);if(f(H,null),!e)return;P(q)?.remove(e.name);let{[e.name]:t,...n}=P(B);f(B,n,!0),f(F,P(F).filter(t=>t!==e),!0),Ge(Math.min(P(L),T.length+P(F).length-1))}function Ze(){let e=P(W);f(W,null);let t=e&&P(U)[e.kind][e.index];t&&P(Fe)&&(P(R).source=le(P(R).source,t),Z(P(R),!0))}function Qe(){if(P(z))return;let e=P(Ie).trim()||`My gradient`,t=`gradient({ name: ${JSON.stringify(e)}, colors: [${G.map(e=>`'${e.toUpperCase()}'`).join(`, `)}] });\n`;P(R).source=`${P(R).source.replace(/\s+$/,``)}\n\n${t}`,Z(P(R)).then(()=>{let e=P(B)[P(R).name];e?.ok&&P(q)?.set({colors:`gradient`,gradient:X(P(R).name,e.gradients.length-1)})})}function $e(e,t){let n=document.createElement(`a`);n.href=URL.createObjectURL(new Blob([t],{type:`text/javascript`})),n.download=`${e}.js`,n.click(),setTimeout(()=>URL.revokeObjectURL(n.href),1e3)}var et=Me(),tt=p(et),nt=n(tt);v(nt,e=>K=e,()=>K);var rt=e(nt,2),it=e(n(rt),4),at=t=>{var r=me(),i=e(p(r),2);j(i,21,()=>oe,e=>e.name,(e,t)=>{var n=fe(),r=O(n,!0),i={};N(()=>{k(r,P(t).name),i!==(i=P(t).name)&&(n.value=(n.__value=i)??``)}),M(e,n)}),c(i);var s;o(i);var l=e(i,2),d=n(l);u(d,{fill:!0,label:`Pattern drawn in`,get value(){return P(Y).colors},onchange:e=>P(q).set({colors:e===`theme`?`theme`:`gradient`}),options:[{id:`gradient`,label:`Gradient colors`},{id:`theme`,label:`Theme colors`}]}),c(l);var f=e(l,2),m=e=>{var t=pe();j(t,21,()=>P(J)?.gradients??[],e=>e.id,(e,t)=>{var n=fe(),r=O(n,!0),i={};N(()=>{k(r,P(t).name),i!==(i=P(t).id)&&(n.value=(n.__value=i)??``)}),M(e,n)}),c(t);var n;o(t),N(()=>{n!==(n=P(Y).gradient)&&(t.value=(t.__value=n)??``,x(t,n))}),w(`change`,t,e=>P(q).set({gradient:e.currentTarget.value})),M(e,t)};A(f,e=>{P(Y).colors===`gradient`&&e(m)}),a(2),N(()=>{s!==(s=P(Le))&&(i.value=(i.__value=s)??``,x(i,s))}),w(`change`,i,e=>Be(e.currentTarget.value)),M(t,r)};A(it,e=>{P(Y)&&P(q)&&e(at)});var ot=e(it,4);j(ot,22,()=>P(I),e=>e,(t,r,a)=>{let o=l(()=>P(B)[r.name]),s=l(()=>P(a)<T.length);var u=_e(),d=n(u);let p;var h=n(d);let g;var _=e(h,2),v=O(_,!0),ee=e(_,2),y=e=>{var t=he();M(e,t)};A(ee,e=>{P(s)&&e(y)}),c(d);var b=e(d,2),te=e=>{var t=ge(),a=n(t);m(a,{name:`trash`,size:14}),c(t),N(()=>i(t,`aria-label`,`Remove the file ${r.name??``}`)),w(`click`,t,()=>f(H,r,!0)),M(e,t)};A(b,e=>{P(s)||e(te)}),c(u),N(()=>{p=S(d,1,`row svelte-1n46o8q`,null,p,{picked:r===P(R)}),g=S(h,1,`dot svelte-1n46o8q`,null,g,{bad:P(o)&&!P(o).ok,good:P(o)?.ok}),k(v,r.name)}),w(`click`,d,()=>Ge(P(a))),M(t,u)}),c(ot);var st=e(ot,2),ct=n(st),lt=e(n(ct));c(ct);var ut=e(ct,2);c(st);var Q=e(st,4);y(Q);var $=e(Q,2);se($);var dt=e($,2),ft=e=>{var t=ve();M(e,t)};A(dt,e=>{P(z)&&e(ft)});var pt=e(dt,2),mt=e=>{var t=ye();M(e,t)},ht=e=>{var t=be(),n=O(t);N(()=>k(n,`${P(V).line?`Line ${P(V).line}: `:``}${P(V).error??``}`)),M(e,t)},gt=e=>{var t=be(),n=O(t);N(()=>k(n,`While drawing: ${P(J).fault??``}`)),M(e,t)},_t=e=>{var t=xe(),n=O(t);N(e=>k(n,`Drawn in ${e??``} ms at ${P(J).drawn.width??``} × ${P(J).drawn.height??``}.`),[()=>P(J).drawn.ms.toFixed(0)]),M(e,t)};A(pt,e=>{P(V)&&!P(V).ok&&!P(U).pattern.length&&!P(U).gradient.length?e(mt):P(V)&&!P(V).ok?e(ht,1):P(J)?.fault&&P(Re)?.file===P(R).name?e(gt,2):P(V)?.ok&&P(J)&&P(Re)?.file===P(R).name&&e(_t,3)});var vt=e(pt,2),yt=t=>{var r=we(),i=n(r),a=t=>{var r=Se(),i=e(n(r),2);u(i,{label:`Accent colors`,get value(){return P(Y).accents},onchange:e=>P(q).set({accents:e===`tetradic`?`tetradic`:e===`theme`?`theme`:`square`}),options:[{id:`square`,label:`Square`},{id:`tetradic`,label:`Tetradic`},{id:`theme`,label:`The theme's`}]}),c(r),M(t,r)};A(i,e=>{P(Y).colors===`gradient`&&e(a)});var o=e(i,2),s=e(n(o),2),f=O(s),p=e(s,2),m=n(p);d(m,{get value(){return P(Y).blur},max:40,step:1,mark:0,label:`Blur`,get valuetext(){return`${P(Y).blur??``} pixels`},oninput:e=>P(q).set({blur:e})}),c(p),c(o);var h=e(o,2),g=e(n(h),2),_=O(g),v=e(g,2),ee=n(v);{let e=l(()=>Math.round(P(Y).dim*100));d(ee,{get value(){return P(e)},max:90,step:1,mark:0,label:`Panel dimming`,oninput:e=>P(q).set({dim:e/100})})}c(v),c(h);var y=e(h,2),b=e(n(y),2),te=O(b),x=e(b,2),ne=n(x);{let e=l(()=>Math.round((P(Y).scale-.5)*100)),t=l(()=>P(Y).scale.toFixed(2));d(ne,{get value(){return P(e)},max:250,step:5,mark:0,label:`Scale`,get valuetext(){return`${P(t)??``} times`},oninput:e=>P(q).set({scale:.5+e/100})})}c(x),c(y);var re=e(y,2),C=t=>{var r=Ce(),i=e(n(r),2);ae(i,{get checked(){return P(Y).moving},label:`Movement`,onchange:e=>P(q).set({moving:e})});var a=e(i,2);let o;var s=n(a);{let e=l(()=>Math.round((P(Y).speed-.1)*100)),t=l(()=>P(Y).speed.toFixed(2));d(s,{get value(){return P(e)},max:390,step:5,mark:0,label:`Movement speed`,get valuetext(){return`${P(t)??``} times`},oninput:e=>P(q).set({speed:.1+e/100})})}c(a),c(r),N(()=>{o=S(a,1,`control svelte-1n46o8q`,null,o,{off:!P(Y).moving}),a.inert=!P(Y).moving}),M(t,r)};A(re,e=>{P(Re)?.moves&&e(C)}),c(r),N((e,t)=>{k(f,`${P(Y).blur??``} px`),k(_,`${e??``}%`),k(te,`${t??``}×`)},[()=>Math.round(P(Y).dim*100),()=>P(Y).scale.toFixed(2)]),M(t,r)};A(vt,e=>{P(Y)&&P(q)&&e(yt)});var bt=e(vt,6),xt=n(bt);y(xt);var St=e(xt,2),Ct=n(St);j(Ct,17,()=>G,E,(e,t,n)=>{var r=Te();y(r),i(r,`aria-label`,`Color ${n+1}, from the top`),N(()=>s(r,P(t))),w(`input`,r,e=>G[n]=e.currentTarget.value),M(e,r)});var wt=e(Ct,2),Tt=e(wt,2);c(St);var Et=e(St,2);c(bt);var Dt=e(bt,2),Ot=t=>{var r=ke(),a=e(p(r),4),o=n(a);j(o,17,()=>P(V).patterns,E,(t,r,a)=>{var o=Ee(),s=n(o);let l;var u=O(s),d=e(s,2),p=e=>{var t=ge(),o=n(t);m(o,{name:`trash`,size:14}),c(t),N(()=>i(t,`aria-label`,`Delete the pattern ${P(r).name??``}`)),w(`click`,t,()=>f(W,{kind:`pattern`,index:a,name:P(r).name},!0)),M(e,t)};A(d,e=>{P(Fe)&&e(p)}),c(o),N(e=>{l=S(s,1,`row svelte-1n46o8q`,null,l,{picked:e}),k(u,`${P(r).name??``}${P(r).moves?` (moves)`:``}`)},[()=>P(Y).pattern===ze(P(R).name,a)]),w(`click`,s,()=>P(q).set({pattern:ze(P(R).name,a)})),M(t,o)});var s=e(o,2);j(s,17,()=>P(V).gradients,E,(t,r,a)=>{var o=Oe(),s=n(o);let l;var u=n(s);j(u,21,()=>P(r).colors,E,(e,t)=>{var n=De();let r;N(()=>r=te(n,``,r,{background:P(t)})),M(e,n)}),c(u);var d=e(u);c(s);var p=e(s,2),h=e=>{var t=ge(),o=n(t);m(o,{name:`trash`,size:14}),c(t),N(()=>i(t,`aria-label`,`Delete the gradient ${P(r).name??``}`)),w(`click`,t,()=>f(W,{kind:`gradient`,index:a,name:P(r).name},!0)),M(e,t)};A(p,e=>{P(Fe)&&e(h)}),c(o),N(e=>{l=S(s,1,`row svelte-1n46o8q`,null,l,{picked:e}),k(d,` ${P(r).name??``}`)},[()=>P(Y).colors===`gradient`&&P(Y).gradient===X(P(R).name,a)]),w(`click`,s,()=>P(q).set({colors:`gradient`,gradient:X(P(R).name,a)})),M(t,o)}),c(a),M(t,r)};A(Dt,e=>{P(V)?.ok&&P(Y)&&P(q)&&e(Ot)});var kt=e(Dt,6),At=n(kt),jt=e(At,2);c(kt),c(rt),c(tt);var Mt=e(tt,2),Nt=t=>{let r=l(()=>P(H));var i=Ae(),o=n(i),s=n(o),u=O(s),d=e(s,4),p=n(d);h(p,!0),a(2),c(d),c(o),c(i),N(()=>k(u,`Remove ${P(r).name??``}?`)),w(`click`,i,()=>f(H,null)),w(`click`,o,e=>e.stopPropagation()),ne(`submit`,o,e=>(e.preventDefault(),Xe())),w(`keydown`,o,e=>e.key===`Escape`&&f(H,null)),w(`click`,p,()=>f(H,null)),M(t,i)};A(Mt,e=>{P(H)&&e(Nt)});var Pt=e(Mt,2),Ft=t=>{let r=l(()=>P(W));var i=je(),o=n(i),s=n(o),u=O(s),d=e(s,2),p=O(d),m=e(d,2),g=n(m);h(g,!0),a(2),c(m),c(o),c(i),N(()=>{k(u,`Delete ${P(r).name??``}?`),k(p,`The ${P(r).kind??``} is taken out of the text of ${P(R).name??``}. The rest of the file stays as it is.`)}),w(`click`,i,()=>f(W,null)),w(`click`,o,e=>e.stopPropagation()),ne(`submit`,o,e=>(e.preventDefault(),Ze())),w(`keydown`,o,e=>e.key===`Escape`&&f(W,null)),w(`click`,g,()=>f(W,null)),M(t,i)};A(Pt,e=>{P(W)&&e(Ft)}),N(()=>{s(Q,P(R).name),Q.readOnly=P(z),$.readOnly=P(z),s($,P(R).source),wt.disabled=G.length<=2,Tt.disabled=G.length>=8,Et.disabled=P(z),jt.disabled=P(F).length<2}),w(`change`,lt,Je),w(`click`,ut,qe),w(`change`,Q,e=>(Ye(e.currentTarget.value),e.currentTarget.value=P(R).name)),w(`input`,$,e=>Ue(e.currentTarget.value)),w(`keydown`,$,We),_(xt,()=>P(Ie),e=>f(Ie,e)),w(`click`,wt,()=>G.pop()),w(`click`,Tt,()=>G.push(G[G.length-1])),w(`click`,Et,Qe),w(`click`,At,()=>$e(P(R).name,P(R).source)),w(`click`,jt,()=>$e(`Anchor Watch patterns`,de(b(P(F))))),M(re,et),t()}T([`change`,`click`,`input`,`keydown`]),re(Ne,{target:document.getElementById(`app`)});