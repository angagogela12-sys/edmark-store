/* Green stirring into clear water.
   A small fluid simulation (velocity, pressure, dye) drawn with WebGL2. The
   dye darkens the way a real liquid does: thin wisps are yellow-green, deep
   parts are dark green. Falls back to the still photo behind the canvas. */
(() => {
  // Let the page finish loading first, so the speed check below is a fair one.
  const calm = () => new Promise((go) => {
    const idle = () => (window.requestIdleCallback ? requestIdleCallback(() => go(), { timeout: 1500 }) : setTimeout(go, 300));
    if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
  });
  const pause = (ms) => new Promise((go) => setTimeout(go, ms));
  function start(canvas) {
    // The liquid is seen in front of this photo.
    const img = new Image();
    img.onload = () => { if (canvas.isConnected) pour(canvas, img); };
    img.src = canvas.dataset.photo;
  }
  async function pour(canvas, img) {
    if (canvas.dataset.ink || !canvas.clientWidth) return;
    canvas.dataset.ink = 'on';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    await calm();
    if (!canvas.isConnected || !canvas.clientWidth) { delete canvas.dataset.ink; return; }
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
    // Everything here is half-float, which WebGL2 can always smooth. Don't ask for
    // OES_texture_float_linear: iPhones don't have it and it isn't needed.
    if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return;

    const VS = `#version 300 es
    in vec2 p; out vec2 v; void main(){ v = p*.5+.5; gl_Position = vec4(p,0,1); }`;
    const HEAD = `#version 300 es
    precision highp float; in vec2 v; out vec4 o; uniform vec2 px; uniform float dt; uniform float asp;
    uniform sampler2D a; uniform sampler2D b;`;
    const shaders = {
      // carry a field along the flow
      advect: `uniform float fade; void main(){ vec2 u = texture(a,v).xy; o = texture(b, v - dt*u/vec2(asp,1.)) * fade; }`,
      // the liquid drifts upwards, slowly; add gentle swirl
      force: `uniform float t; void main(){ vec2 u = texture(a,v).xy; float d = min(texture(b,v).x,1.2);
        float l=texture(b,v-vec2(px.x,0)).x, r=texture(b,v+vec2(px.x,0)).x;
        u.y += dt*d*.03; u.x += dt*(l-r)*.35;
        u += dt*.018*vec2(sin(v.y*7.+t*.31)+sin(v.y*15.-t*.23), cos(v.x*6.*asp-t*.27));
        o = vec4(u*(1.-dt*.5),0,1); }`,
      curl: `void main(){ float l=texture(a,v-vec2(px.x,0)).y,r=texture(a,v+vec2(px.x,0)).y,d=texture(a,v-vec2(0,px.y)).x,u=texture(a,v+vec2(0,px.y)).x; o=vec4((r-l)-(u-d),0,0,1);} `,
      swirl: `void main(){ float l=abs(texture(b,v-vec2(px.x,0)).x),r=abs(texture(b,v+vec2(px.x,0)).x),d=abs(texture(b,v-vec2(0,px.y)).x),u=abs(texture(b,v+vec2(0,px.y)).x),c=texture(b,v).x;
        vec2 g=vec2(u-d,l-r); g/=length(g)+1e-4; o=vec4(texture(a,v).xy+g*c*dt*2.2,0,1);} `,
      div: `void main(){ float l=texture(a,v-vec2(px.x,0)).x,r=texture(a,v+vec2(px.x,0)).x,d=texture(a,v-vec2(0,px.y)).y,u=texture(a,v+vec2(0,px.y)).y;
        vec2 c=texture(a,v).xy; if(v.x<px.x)l=-c.x; if(v.x>1.-px.x)r=-c.x; if(v.y<px.y)d=-c.y; if(v.y>1.-px.y)u=-c.y; o=vec4(.5*(r-l+u-d),0,0,1);} `,
      press: `void main(){ o=vec4((texture(a,v-vec2(px.x,0)).x+texture(a,v+vec2(px.x,0)).x+texture(a,v-vec2(0,px.y)).x+texture(a,v+vec2(0,px.y)).x-texture(b,v).x)*.25,0,0,1);} `,
      grad: `void main(){ vec2 g=vec2(texture(b,v+vec2(px.x,0)).x-texture(b,v-vec2(px.x,0)).x,texture(b,v+vec2(0,px.y)).x-texture(b,v-vec2(0,px.y)).x); o=vec4(texture(a,v).xy-.5*g,0,1);} `,
      splat: `uniform vec2 at; uniform vec3 add; uniform float rad; void main(){ vec2 q=(v-at)*vec2(asp,1.); o=texture(a,v)+vec4(add*exp(-dot(q,q)/rad),0); }`,
      show: `uniform float pic; uniform vec4 near; void main(){ float m=1.-smoothstep(.45,1.,length((v-near.xy)/near.zw)); float d=texture(a,v).x*m; float l=texture(a,v-vec2(px.x*2.,0)).x,r=texture(a,v+vec2(px.x*2.,0)).x,n=texture(a,v+vec2(0,px.y*2.)).x,s=texture(a,v-vec2(0,px.y*2.)).x;
        vec2 cover=asp>pic?vec2(1.,pic/asp):vec2(asp/pic,1.); vec3 water=texture(b,(v-.5)*cover+.5).rgb;
        vec3 c=water*exp(-d*vec3(2.35,.86,1.95)); float lit=clamp((l-r)*.5+(n-s)*-.7,-.1,.1); c*=1.+lit*.45*m;
        c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)/255.; o=vec4(c,1); }`,
    };
    const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const vs = make(gl.VERTEX_SHADER, VS);
    const prog = {};
    for (const [k, src] of Object.entries(shaders)) {
      const p = gl.createProgram();
      gl.attachShader(p, vs); gl.attachShader(p, make(gl.FRAGMENT_SHADER, HEAD + src));
      gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('ink:', k, gl.getProgramInfoLog(p)); return; }
      const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
      prog[k] = { p, u };
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const target = (w, h) => {
      const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
      const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { tex, fb, w, h };
    };
    const pair = (w, h) => { const d = { r: target(w, h), w: target(w, h), swap() { [d.r, d.w] = [d.w, d.r]; } }; return d; };
    const photo = { tex: gl.createTexture(), w: img.naturalWidth, h: img.naturalHeight };
    gl.bindTexture(gl.TEXTURE_2D, photo.tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); } catch { return; }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    let vel, dye, prs, dv, cu, asp;
    // 0 is full detail; slower devices get a lighter version
    let light = 0;
    // Where the product stands, in canvas units with y pointing up.
    let from = { x: 0.7, y: 0.45, w: 0.3, h: 0.5 };
    // across and up from the middle of the product, which way it leans, and when it starts
    const CURLS = [[-0.38, 0.16, -0.7, 0.6], [0.06, 0.36, 0.1, 2.7], [0.34, 0.12, 0.7, 4.8]];
    function build() {
      const pack = document.querySelector('[data-ink-from]');
      if (pack && pack.clientWidth) {
        const p = pack.getBoundingClientRect(), c = canvas.getBoundingClientRect();
        from = { x: (p.left + p.width / 2 - c.left) / c.width, y: 1 - (p.top + p.height / 2 - c.top) / c.height, w: p.width / c.width, h: p.height / c.height };
      }
      for (const t of [vel?.r, vel?.w, dye?.r, dye?.w, prs?.r, prs?.w, dv, cu]) if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); }
      asp = canvas.clientWidth / canvas.clientHeight || 1;
      const dpr = Math.min(devicePixelRatio || 1, [1.5, 1, 0.7][light]);
      canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr;
      const size = (n) => (asp > 1 ? [Math.round(n * asp), n] : [n, Math.round(n / asp)]);
      const [sw, sh] = size([144, 112, 80][light]), [dw, dh] = size((asp > 1 ? [640, 420, 300] : [420, 320, 240])[light]);
      vel = pair(sw, sh); prs = pair(sw, sh); dv = target(sw, sh); cu = target(sw, sh); dye = pair(dw, dh);
    }
    function run(name, out, a, b, set) {
      const { p, u } = prog[name]; gl.useProgram(p);
      gl.uniform2f(u.px, 1 / a.w, 1 / a.h);
      if (name === 'force') gl.uniform2f(u.px, 1 / vel.r.w, 1 / vel.r.h);
      gl.uniform1f(u.dt, dt); gl.uniform1f(u.asp, asp);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.tex); gl.uniform1i(u.a, 0);
      if (b) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b.tex); gl.uniform1i(u.b, 1); }
      if (set) set(u);
      gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.fb : null);
      gl.viewport(0, 0, out ? out.w : canvas.width, out ? out.h : canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    const splat = (field, x, y, add, rad) => { run('splat', field.w, field.r, null, (u) => { gl.uniform2f(u.at, x, y); gl.uniform3f(u.add, ...add); gl.uniform1f(u.rad, rad); }); field.swap(); };
    let dt = 1 / 60, t = 0, seen = true, last = 0, mouse = null;

    function step() {
      t += dt;
      // It blooms from behind the product: three soft curls that swell and rest in
      // turn. The product hides where each one starts.
      for (const [across, up, lean, wait] of CURLS) {
        const e = Math.pow(Math.max(0, Math.sin(t * 0.42 + wait)), 1.5) * (0.8 + 0.2 * Math.sin(t * 3.1 + wait));
        if (e < 0.02) continue;
        const x = from.x + from.w * across, y = from.y + from.h * up + Math.sin(t * 0.7 + wait) * 0.01;
        const a = lean + Math.sin(t * 0.55 + wait * 2) * 0.35 + Math.sin(t * 1.9 + wait) * 0.3;
        splat(dye, x, y, [dt * 13 * e, 0, 0], 0.00034);
        splat(vel, x, y, [Math.sin(a) * dt * 4.2 * e, Math.cos(a) * dt * 4.2 * e, 0], 0.0011);
      }
      if (mouse) {
        splat(vel, mouse.x, mouse.y, [mouse.dx * 2.2, mouse.dy * 2.2, 0], 0.0035);
        mouse = null;
      }
      run('curl', cu, vel.r);
      run('swirl', vel.w, vel.r, cu); vel.swap();
      run('force', vel.w, vel.r, dye.r, (u) => gl.uniform1f(u.t, t)); vel.swap();
      run('div', dv, vel.r);
      for (let i = 0; i < [22, 14, 10][light]; i++) { run('press', prs.w, prs.r, dv); prs.swap(); }
      run('grad', vel.w, vel.r, prs.r); vel.swap();
      run('advect', vel.w, vel.r, vel.r, (u) => gl.uniform1f(u.fade, 1)); vel.swap();
      run('advect', dye.w, vel.r, dye.r, (u) => gl.uniform1f(u.fade, Math.exp(-dt * 0.13))); dye.swap();
    }
    const paint = () => run('show', null, dye.r, photo, (u) => {
      gl.uniform1f(u.pic, photo.w / photo.h);
      // it thins out to nothing a little way from the product
      gl.uniform4f(u.near, from.x, from.y + from.h * 0.12, from.w * 1.1, from.h * 0.86);
    });

    build();
    // Time a few steps, a few times over. Go lighter if they are slow, and keep
    // the still only if even the lightest version can't move.
    dt = 1 / 45;
    const settle = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, new Float32Array(4));
    const quick = async () => {
      const enough = light === 2 ? 190 : 110;
      let best = Infinity;
      for (let go = 0; go < 3 && best > enough; go++) {
        if (go) await pause(350);
        step(); settle();
        const began = performance.now();
        for (let i = 0; i < 4; i++) step();
        settle();
        best = Math.min(best, performance.now() - began);
      }
      return best <= enough;
    };
    while (!window.__inkTest && !(await quick())) {
      if (light === 2) { canvas.dataset.ink = 'too slow'; return; }
      light++; build();
    }
    canvas.dataset.ink = 'detail ' + light;
    // Get to mid-bloom a little at a time, behind the still, so the page never freezes.
    let warm = window.__inkTest ? 1 : 38;
    function frame(now) {
      if (!canvas.isConnected) return;
      if (seen && !document.hidden && !document.documentElement.hasAttribute('data-still')) {
        dt = warm > 0 ? 1 / 45 : Math.min(Math.max((now - last) / 1000, 1 / 120), 1 / 40);
        for (let i = warm > 0 ? 4 : 1; i > 0; i--) step();
        paint();
        if (warm > 0 && --warm === 0) canvas.classList.add('is-live');
      }
      last = now;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(canvas);
    let w = canvas.clientWidth, timer;
    new ResizeObserver(() => { if (!canvas.clientWidth || canvas.clientWidth === w) return; w = canvas.clientWidth; clearTimeout(timer); canvas.classList.remove('is-live'); timer = setTimeout(() => { build(); warm = 38; }, 200); }).observe(canvas);
    let px, py;
    canvas.parentElement.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height;
      if (px !== undefined) { const lim = (n) => Math.max(-0.06, Math.min(0.06, n)); mouse = { x, y, dx: lim((x - px) * asp), dy: lim(y - py) }; }
      px = x; py = y;
    }, { passive: true });
    canvas.addEventListener('webglcontextlost', () => canvas.classList.remove('is-live'));
    if (window.__inkTest) window.__inkTest({ step, paint, setDt: (x) => (dt = x) });
  }
  window.startInk = () => document.querySelectorAll('canvas[data-ink-canvas], canvas.ink').forEach(start);
  window.startInk();
})();
