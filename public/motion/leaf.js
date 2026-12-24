/* A leaf under clear water.
   One sheet of water covers the heading and the photo below it, so a ripple
   that starts on the leaf carries on through the letters. Drops gather under
   the letters, fall and land on the leaf. The page underneath is complete
   without this: it is what shows on slow devices and with reduced motion. */
(() => {
  // Let the page finish loading first, so the speed check below is a fair one.
  const calm = () => new Promise((go) => {
    const idle = () => (window.requestIdleCallback ? requestIdleCallback(() => go(), { timeout: 1500 }) : setTimeout(go, 300));
    if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
  });
  const pause = (ms) => new Promise((go) => setTimeout(go, ms));
  const VS = `#version 300 es
  in vec2 p; out vec2 v; void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0,1); }`;
  const VSIM = VS.replace('.5-p.y*.5', 'p.y*.5+.5');
  // x: height now, y: height one step ago
  const STEP = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform sampler2D a; uniform vec2 px; uniform vec4 hit[8]; uniform int hits;
  void main(){ vec2 c=texture(a,v).xy;
    float n=texture(a,v+vec2(px.x,0)).x+texture(a,v-vec2(px.x,0)).x+texture(a,v+vec2(0,px.y)).x+texture(a,v-vec2(0,px.y)).x;
    float m=texture(a,v+px).x+texture(a,v-px).x+texture(a,v+vec2(px.x,-px.y)).x+texture(a,v-vec2(px.x,-px.y)).x;
    float h=2.*c.x-c.y+.3*((4.*n+m)/6.-10./3.*c.x); h=mix(h,c.x,.006)*.988;
    // the edges soak waves up, so nothing bounces back
    vec2 e=min(v,1.-v)/px; h*=mix(.86,1.,smoothstep(0.,14.,min(e.x,e.y)));
    for(int i=0;i<hits;i++){ vec2 q=(v-hit[i].xy)/px/hit[i].z; h+=hit[i].w*exp(-dot(q,q)); }
    o=vec4(h,c.x,0,1); }`;
  const SHOW = `#version 300 es
  precision highp float; in vec2 v; out vec4 o;
  uniform sampler2D a, words, photo; uniform vec2 px, size, pic; uniform vec4 box; uniform float t, round, dot1; uniform vec4 drop[3]; uniform float tail[3];
  float sheet(vec2 q){ vec2 c=(box.xy+box.zw)*.5, h=(box.zw-box.xy)*.5-round; vec2 d=abs(q-c)-h; return length(max(d,0.))+min(max(d.x,d.y),0.)-round; }
  vec3 leaf(vec2 q, float soft){ float s=max(size.x/pic.x,size.y/pic.y)*1.05; vec2 sway=vec2(sin(t*.31+q.y*.004),cos(t*.24+q.x*.003))*5.; return texture(photo,(q+sway-size*vec2(.5,.52))/(pic*s)+vec2(.5,.52),soft).rgb; }
  // light gathered by small waves, as on the floor of a pool
  float glint(vec2 q){ q*=.011; float s=0.; vec2 w=q; for(int i=1;i<5;i++){ float n=float(i); w=q+vec2(cos(t*.34*(1.+.2*n)-w.x)+sin(t*.27+w.y*1.1),sin(t*.3-w.y)+cos(t*.22*(1.+.3*n)+w.x*1.1)); s+=pow(abs(sin(w.x*1.7+w.y)*cos(w.y*1.5-w.x*.6)),9.); } return s*.25; }
  void main(){ vec2 q=v*size;
    vec2 g=vec2(texture(a,v+vec2(px.x,0)).x-texture(a,v-vec2(px.x,0)).x, texture(a,v+vec2(0,px.y)).x-texture(a,v-vec2(0,px.y)).x);
    vec2 swell=vec2(sin(q.y*.021+t*.8)+sin(q.x*.013+q.y*.017-t*.6),cos(q.x*.019-t*.7)+sin(q.y*.012-q.x*.009+t*.5))*.018;
    g*=min(1.,.42/(length(g)+1e-4)); vec2 n=g+swell;
    float inside=smoothstep(.75,-.75,sheet(q+g*16.)*dot1);
    float ink=texture(words,(q+clamp(g*20.,-7.,7.)+swell*26.)/size).a;
    vec3 c=leaf(q+n*40.,0.);
    float lap=texture(a,v+px*2.).x+texture(a,v-px*2.).x+texture(a,v+vec2(px.x,-px.y)*2.).x+texture(a,v-vec2(px.x,-px.y)*2.).x-4.*texture(a,v).x;
    c*=1.+clamp(-lap*1.3,-.2,.34);
    c+=vec3(.75,1.,.7)*c*glint(q+n*60.)*.6*inside;
    float spec=pow(clamp(dot(normalize(vec3(-n*3.2,1.)),normalize(vec3(-.45,-.62,.72))),0.,1.),26.);
    c+=vec3(.9,1.,.94)*spec*.38*inside;
    // inside the letters the leaf is out of focus and never too pale to read
    vec3 w=leaf(q+n*40.,4.3); w*=min(1.,.36/dot(w,vec3(.3,.59,.11))); w=mix(vec3(dot(w,vec3(.3,.59,.11))),w,1.35)*vec3(.62,1.08,.6); c=mix(c,w,ink*(1.-inside));
    float al=max(inside,ink);
    for(int i=0;i<3;i++){ float r=drop[i].z; if(r<.5) continue; vec2 d=q-drop[i].xy; float k=clamp(-d.y/(r*tail[i]),0.,1.);
      float w=d.y>0.?sqrt(max(r*r-d.y*d.y,0.)):r*(1.-k)*(1.-k)*(1.+2.*k); if(d.y<-r*tail[i]||d.y>r) w=0.;
      float e=smoothstep(-.7,.7,(w-abs(d.x))*dot1)*step(.01,w); vec2 u=vec2(d.x/max(w,.6),d.y>0.?d.y/r:-k); float rim=clamp(dot(u,u),0.,1.);
      vec3 b=leaf(q-d*3.4,3.)*mix(1.35,.62,rim*rim)+.16*smoothstep(.2,.9,u.y)*(1.-rim);
      b+=vec3(1.)*smoothstep(.2,.02,length(u-vec2(-.36,-.28)))*.95; c=mix(c,b,e); al=max(al,e*drop[i].w); }
    o=vec4(c*al,al); }`;

  function begin(stage) {
    const canvas = stage.querySelector('canvas'), img = new Image();
    if (canvas.dataset.on || !stage.clientWidth || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    canvas.dataset.on = '1';
    img.onload = () => document.fonts.ready.then(() => { if (stage.isConnected && stage.clientWidth) flow(stage, canvas, img); else delete canvas.dataset.on; });
    // Wait until it is properly in view, so the liquid at the top of the page has
    // stopped and doesn't slow down the speed check.
    new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); calm().then(() => { img.src = canvas.dataset.photo; }); } }, { rootMargin: '-35% 0px' }).observe(stage);
  }

  async function flow(stage, canvas, img) {
    const gl = canvas.getContext('webgl2', { antialias: false, depth: false, powerPreference: 'low-power' });
    // Everything here is half-float, which WebGL2 can always smooth. Don't ask for
    // OES_texture_float_linear: iPhones don't have it and it isn't needed.
    if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return;
    const program = (vs, fs) => {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
      gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('leaf:', gl.getProgramInfoLog(p), gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s))); return null; }
      return { p, u: (n) => gl.getUniformLocation(p, n) };
    };
    const sim = program(VSIM, STEP), show = program(VS, SHOW);
    if (!sim || !show) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const texture = () => {
      const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
      return tex;
    };
    const photo = texture();
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); } catch { return; }
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const words = texture();
    const heading = stage.querySelector('h2'), panel = stage.querySelector('img');
    let now, was, W, H, gw, gh, dpr, box, round, spots, t = 0, light = 0;

    function build() {
      const at = canvas.getBoundingClientRect(); W = at.width; H = at.height;
      dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt([2.4e6, 9e5, 2.6e5][light] / (W * H)));
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      const r = panel.getBoundingClientRect(); box = [r.left - at.left, r.top - at.top, r.right - at.left, r.bottom - at.top];
      round = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 0;
      // Draw the letters exactly where the browser put them.
      const c = Object.assign(document.createElement('canvas'), { width: canvas.width, height: canvas.height }), x = c.getContext('2d', { willReadFrequently: true });
      const css = getComputedStyle(heading); x.scale(canvas.width / W, canvas.height / H); x.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
      const m = x.measureText('x'), range = document.createRange(), walk = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
      const chars = [];
      for (let node; (node = walk.nextNode());) for (let i = 0; i < node.data.length; i++) {
        if (/\s/.test(node.data[i])) continue;
        range.setStart(node, i); range.setEnd(node, i + 1); const b = range.getBoundingClientRect();
        const base = b.top + (b.height + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 - at.top;
        x.fillText(node.data[i], b.left - at.left, base); chars.push({ x: b.left - at.left, w: b.width, base, c: node.data[i] });
      }
      const low = Math.max(...chars.map((k) => k.base)), data = x.getImageData(0, 0, c.width, c.height).data; spots = [];
      for (const k of chars) if (k.base > low - 2 && /[a-z]/.test(k.c)) for (const f of [0.3, 0.5, 0.7]) {
        const cx = k.x + k.w * f, col = Math.round(cx * c.width / W);
        for (let y = c.height - 1; y > 0; y--) if (data[(y * c.width + col) * 4 + 3] > 200) { if (y * H / c.height > k.base - 4 && cx > 16) spots.push([cx, y * H / c.height]); break; }
      }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, words); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      for (const f of [now, was]) if (f) { gl.deleteTexture(f.tex); gl.deleteFramebuffer(f.fb); }
      const cell = 3; gw = Math.round(W / cell); gh = Math.round(H / cell);
      const field = () => {
        const tex = texture(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, gw, gh, 0, gl.RGBA, gl.HALF_FLOAT, null);
        const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { tex, fb };
      };
      now = field(); was = field();
    }

    let hits = [];
    const touch = (x, y, wide, deep) => { if (hits.length < 8) hits.push([x / W, y / H, wide, deep * Math.max(0.6, Math.min(1, W / 900))]); };
    const drops = [0, 1, 2].map((i) => ({ wait: 0.6 + i * 2.1, r: 0 }));
    function rain(dt) {
      for (const d of drops) {
        if (d.wait > 0) {
          if ((d.wait -= dt) <= 0) { const s = spots[Math.floor(Math.random() * spots.length)] || [W / 2, box[1]]; Object.assign(d, { x: s[0], y0: s[1], y: s[1], age: 0, v: 0, r: 0, full: Math.min(15, 8 + W / 180) * (0.8 + Math.random() * 0.4), end: box[1] + (box[3] - box[1]) * (0.22 + Math.random() * 0.5) }); }
          continue;
        }
        d.age += dt;
        if (d.age < 2.6) { const k = d.age / 2.6; d.r = d.full * k * (2 - k); d.y = d.y0 + d.r * (0.35 + k * k * 0.75); d.tail = 1.2 + k * k * 0.7; continue; }
        d.v += 900 * dt; d.y += d.v * dt; d.tail = 1.9 - Math.min(d.v / 900, 0.6);
        if (d.y >= d.end) { touch(d.x, d.end, 3, -0.75); d.r = 0; d.wait = 2.6 + Math.random() * 4.5; }
      }
    }
    const pass = (prog, out, w, h) => { gl.useProgram(prog.p); gl.bindFramebuffer(gl.FRAMEBUFFER, out); gl.viewport(0, 0, w, h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, now.tex); gl.uniform1i(prog.u('a'), 0); gl.uniform2f(prog.u('px'), 1 / gw, 1 / gh); };
    function step() {
      t += 1 / 60; rain(1 / 60);
      if (Math.random() < 0.007) touch(box[0] + Math.random() * (box[2] - box[0]), box[1] + Math.random() * (box[3] - box[1]), 2.2, -0.3);
      pass(sim, was.fb, gw, gh); gl.uniform1i(sim.u('hits'), hits.length);
      if (hits.length) gl.uniform4fv(sim.u('hit'), hits.flat());
      hits = []; gl.drawArrays(gl.TRIANGLES, 0, 3); [now, was] = [was, now];
    }
    function paint() {
      pass(show, null, canvas.width, canvas.height);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, words); gl.uniform1i(show.u('words'), 1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, photo); gl.uniform1i(show.u('photo'), 2);
      gl.uniform2f(show.u('size'), W, H); gl.uniform2f(show.u('pic'), img.naturalWidth, img.naturalHeight); gl.uniform4f(show.u('box'), ...box);
      gl.uniform1f(show.u('round'), round); gl.uniform1f(show.u('t'), t); gl.uniform1f(show.u('dot1'), dpr);
      gl.uniform4fv(show.u('drop'), drops.flatMap((d) => (d.r ? [d.x, d.y, d.r, Math.min(1, d.r / 3)] : [0, 0, 0, 0]))); gl.uniform1fv(show.u('tail'), drops.map((d) => d.tail || 1));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    build();
    // Too slow? Draw it with less detail. Leave the photo still only as a last resort.
    const settle = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    const quick = async () => {
      const enough = light === 2 ? 220 : 130;
      let best = Infinity;
      for (let go = 0; go < 3 && best > enough; go++) {
        if (go) await pause(350);
        step(); paint(); settle();
        const began = performance.now();
        for (let i = 0; i < 4; i++) { step(); paint(); }
        settle();
        best = Math.min(best, performance.now() - began);
      }
      return best <= enough;
    };
    while (!window.__leafTest && !(await quick())) {
      if (light === 2) { canvas.dataset.on = 'too slow'; return; }
      light++; build();
    }
    canvas.dataset.on = 'detail ' + light;

    let seen = false, met = false, last = 0, owed = 0, from = null;
    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      // the first time it comes into view, one big ring opens from the drop on the leaf
      if (seen && !met) { met = true; touch(W / 2, H * 0.62, 5, -0.7); }
    }, { threshold: 0.25 }).observe(stage);
    requestAnimationFrame(function frame(ms) {
      if (!canvas.isConnected) return;
      if (seen && !document.hidden && !document.documentElement.hasAttribute('data-still')) {
        owed = Math.min(owed + (ms - last) / 1000, 0.05);
        while (owed >= 1 / 60) { step(); owed -= 1 / 60; }
        paint(); stage.classList.add('is-live');
      }
      last = ms; requestAnimationFrame(frame);
    });
    let timer, wide = W;
    new ResizeObserver(() => { if (!stage.clientWidth || stage.clientWidth === wide) return; wide = stage.clientWidth; stage.classList.remove('is-live'); seen = false; clearTimeout(timer); timer = setTimeout(() => { build(); seen = true; }, 200); }).observe(stage);
    const where = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    stage.addEventListener('pointermove', (e) => { const p = where(e); if (from) { const far = Math.hypot(p[0] - from[0], p[1] - from[1]); if (far > 5) { touch(...p, 2.4, -Math.min(0.34, far * 0.018)); from = p; } } else from = p; }, { passive: true });
    stage.addEventListener('pointerleave', () => { from = null; });
    stage.addEventListener('pointerdown', (e) => touch(...where(e), 3.4, -1.3), { passive: true });
    canvas.addEventListener('webglcontextlost', () => stage.classList.remove('is-live'));
    if (window.__leafTest) window.__leafTest({ step, paint, touch, settle, size: () => [W, H] });
  }
  window.startLeaf = () => document.querySelectorAll('.leafwater').forEach(begin);
  window.startLeaf();
})();
