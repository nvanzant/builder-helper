// Draws the opening: heavy cotton paper with the headline pressed into it in ink,
// lit by a lamp that follows the pointer. The page is complete without it. If
// anything here can't run, the still paper and the plain headline stay.
function paper(cover, fixed) {
  const canvas = cover.querySelector("canvas");
  const title = cover.querySelector("h1");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;

  function program(fragment) {
    const made = gl.createProgram();
    const vertex = "void main() { gl_Position = vec4(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1, 0, 1); }";
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, "#version 300 es\nprecision highp float;\nprecision highp int;\n" + source);
      gl.compileShader(shader);
      gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    if (!gl.getProgramParameter(made, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(made) || "The page could not be drawn");
    return { made, at: (name) => gl.getUniformLocation(made, name) };
  }
  function texture() {
    const made = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, made);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    for (const size of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, size, gl.LINEAR);
    return made;
  }
  // Keeps the edges of the letters smooth.
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  // First: make the paper and press the letters into it. Red and green hold the
  // height, blue the unevenness of the ink, alpha which ink it is.
  const press = program(`
    uniform sampler2D letters; uniform vec2 size; uniform float fine; uniform int repeat;
    out vec4 made;
    float dice(ivec2 p, int salt) {
      p = ((p % repeat) + repeat) % repeat;
      uint n = uint(p.x) * 1597334677u ^ uint(p.y) * 3812015801u ^ uint(salt) * 2798796415u;
      n = (n ^ (n >> 15)) * 2246822519u; n ^= n >> 13; n *= 3266489917u; n ^= n >> 16;
      return float(n) / 4294967295.0;
    }
    // Soft unevenness. Steps are powers of two, so the still paper can repeat.
    float soft(vec2 p, ivec2 stride, int salt) {
      vec2 q = p / vec2(stride); ivec2 i = ivec2(floor(q)); vec2 f = fract(q); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
      ivec2 r = i * stride, s = stride;
      return mix(mix(dice(r, salt), dice(r + ivec2(s.x, 0), salt), f.x),
                 mix(dice(r + ivec2(0, s.y), salt), dice(r + s, salt), f.x), f.y) * 2.0 - 1.0;
    }
    // Cotton fibres: thin ridges that wander, thicker in some places than others.
    float fibre(vec2 p, ivec2 stride, int salt) {
      float ridge = 1.0 - abs(soft(p, stride, salt));
      return ridge * ridge * ridge;
    }
    float pressed(vec2 uv) {
      float sum = 0.0, all = 0.0; vec2 one = fine / size;
      for (int i = 0; i < 40; i++) {
        float k = float(i) + 0.5, r = sqrt(k / 40.0) * 2.4, a = k * 2.39996;
        float w = 1.0 - r * r / 7.0;
        vec4 ink = texture(letters, uv + one * r * vec2(cos(a), sin(a)));
        sum += w * max(ink.r, ink.g); all += w;
      }
      return sum / all;
    }
    void main() {
      vec2 at = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
      // Two steps to a page pixel.
      vec2 p = at / fine * 2.0;
      vec2 bend = vec2(soft(p, ivec2(32), 1), soft(p, ivec2(32), 2)) * 3.0 + vec2(soft(p, ivec2(8), 3), soft(p, ivec2(8), 4)) * 1.2;
      vec2 b = p + bend;
      float tooth = 0.36 * soft(b, ivec2(16), 5) + 0.44 * soft(b, ivec2(8), 6) + 0.26 * soft(b, ivec2(4), 7) + 0.12 * soft(p, ivec2(2), 8);
      float fibres = fibre(b, ivec2(32, 8), 9) + fibre(b, ivec2(8, 32), 10) + 0.7 * fibre(b, ivec2(16), 11);
      float sheet = 1.5 * soft(p, ivec2(128), 12) + 0.8 * soft(p, ivec2(64), 13);
      float height = tooth * 0.60 + fibres * 0.085 + sheet * 0.50;
      vec2 uv = at / size;
      float down = pressed(uv);
      height = height * (1.0 - 0.78 * smoothstep(0.1, 0.9, down)) - 4.6 * down;
      height = clamp((height + 7.0) / 10.0, 0.0, 1.0) * 255.0;
      vec4 ink = texture(letters, uv);
      made = vec4(floor(height) / 255.0, fract(height), 0.5 + 0.5 * clamp(tooth, -1.0, 1.0), 0.5 + 0.5 * (ink.g - ink.r));
    }`);

  // Then: light it.
  const shine = program(`
    uniform sampler2D pressing; uniform vec2 size; uniform vec3 lamp; uniform float fine, even;
    out vec4 result;
    ivec2 edge;
    vec4 look(ivec2 p) { return texelFetch(pressing, clamp(p, ivec2(0), edge), 0); }
    float high(ivec2 p) { vec2 h = look(p).rg; return ((h.r * 255.0 + h.g) / 255.0 * 10.0 - 7.0) * fine; }
    void main() {
      edge = ivec2(size) - 1;
      ivec2 p = ivec2(gl_FragCoord.xy); vec4 made = look(p); float h = high(p);
      vec2 at = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
      ivec2 r = ivec2(1, 0), d = ivec2(0, 1);
      vec3 normal = normalize(vec3(high(p - r) - high(p + r), high(p + d) - high(p - d), 2.0));
      vec3 to = lamp - vec3(at, h); float far = length(to) / fine;
      vec3 l = to / length(to);
      if (even > 0.5) { l = normalize(vec3(-0.34, -0.60, 1.0)); far = 700.0; }
      float open = 1.0, t = 1.0;
      for (int i = 0; i < 14; i++) {
        ivec2 q = p + ivec2(round(vec2(l.x, -l.y) * t));
        open = min(open, 1.0 - smoothstep(0.0, (0.35 + t * 0.05), (high(q) - h - l.z * t) / fine));
        t += 1.0 + t * 0.12;
      }
      // Alpha runs from black ink at 0, through bare paper, to orange at 1.
      vec3 sheet = vec3(0.900, 0.858, 0.770) * (1.0 + (made.b - 0.5) * 0.05);
      float ink = abs(made.a - 0.5) * 2.0;
      float orange = ink * step(0.5, made.a), black = ink - orange;
      vec3 base = mix(mix(sheet, vec3(0.0155, 0.0145, 0.0125) * (1.0 + made.b * 0.3), black), vec3(0.52, 0.128, 0.026), orange);
      float face = max(0.0, dot(normal, l));
      vec3 halfway = normalize(l + vec3(0.0, 0.0, 1.0));
      float gloss = ink * pow(max(0.0, dot(normal, halfway)), 16.0) * 0.03;
      float reach = 1.0 / (1.0 + pow(far / 1500.0, 2.0));
      vec3 warm = vec3(1.0, 0.955, 0.875);
      vec3 lit = base * (vec3(0.44, 0.44, 0.435) + warm * face * open * reach * 0.86) + warm * gloss * open * reach;
      lit = pow(lit / (1.0 + lit * 0.10), vec3(1.0 / 2.2));
      float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      result = vec4(lit + (grain - 0.5) / 255.0, 1.0);
    }`);

  const letters = texture();
  const sheet = texture();
  const board = gl.createFramebuffer();
  gl.bindVertexArray(gl.createVertexArray());
  let fine = 1;

  // The real headline decides where every letter goes, whatever font arrived.
  function set() {
    const sheet = document.createElement("canvas");
    [sheet.width, sheet.height] = [canvas.width, canvas.height];
    const pen = sheet.getContext("2d");
    pen.scale(fine, fine);
    if (!title) return sheet;
    const style = getComputedStyle(title);
    const box = canvas.getBoundingClientRect();
    pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const rise = pen.measureText("B");
    const walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    while (walk.nextNode()) {
      const text = walk.currentNode;
      // Red is pressed in black ink and green in orange.
      pen.fillStyle = text.parentElement === title ? "#f00" : "#0f0";
      for (let i = 0; i < text.length; i++) {
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        const spot = range.getBoundingClientRect();
        if (!spot.width || !text.data[i].trim()) continue;
        const slack = (spot.height - rise.fontBoundingBoxAscent - rise.fontBoundingBoxDescent) / 2;
        pen.fillText(text.data[i], spot.left - box.left, spot.top - box.top + slack + rise.fontBoundingBoxAscent);
      }
    }
    return sheet;
  }

  function make() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    fine = fixed || Math.min(devicePixelRatio || 1, 2, Math.sqrt(6e6 / (box.width * box.height)));
    [canvas.width, canvas.height] = [Math.round(box.width * fine), Math.round(box.height * fine)];
    const { width, height } = canvas;
    gl.bindTexture(gl.TEXTURE_2D, letters);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, set());
    gl.bindTexture(gl.TEXTURE_2D, sheet);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, board);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sheet, 0);
    gl.viewport(0, 0, width, height);
    gl.useProgram(press.made);
    gl.bindTexture(gl.TEXTURE_2D, letters);
    gl.uniform2f(press.at("size"), width, height);
    gl.uniform1f(press.at("fine"), fine);
    gl.uniform1i(press.at("repeat"), fixed ? 1024 : 8192);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    draw();
  }

  // Where the lamp is, in page pixels from the cover's top left corner.
  const rest = () => ({ x: cover.clientWidth * 0.3, y: -cover.clientHeight * 0.12, z: 430 });
  let lamp = { ...rest(), x: calm.matches ? rest().x : -cover.clientWidth * 0.25 };
  let aim = rest();
  let frame = 0;
  let last = 0;
  function draw(even = 0) {
    gl.useProgram(shine.made);
    gl.bindTexture(gl.TEXTURE_2D, sheet);
    gl.uniform2f(shine.at("size"), canvas.width, canvas.height);
    gl.uniform3f(shine.at("lamp"), lamp.x * fine, lamp.y * fine, lamp.z * fine);
    gl.uniform1f(shine.at("fine"), fine);
    gl.uniform1f(shine.at("even"), even);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function move(now) {
    const ease = 1 - Math.exp(-Math.min(0.05, (now - last) / 1000) * 3.2);
    last = now;
    let left = 0;
    for (const axis of ["x", "y", "z"]) {
      lamp[axis] += (aim[axis] - lamp[axis]) * ease;
      left = Math.max(left, Math.abs(aim[axis] - lamp[axis]));
    }
    draw();
    // Nothing is drawn while nothing moves.
    frame = left > 0.4 ? requestAnimationFrame(move) : 0;
  }
  const wake = () => {
    if (frame || calm.matches) return;
    last = performance.now();
    frame = requestAnimationFrame(move);
  };
  if (!fixed) {
    cover.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      const box = canvas.getBoundingClientRect();
      aim = { x: event.clientX - box.left, y: event.clientY - box.top - 160, z: 460 };
      wake();
    });
    cover.addEventListener("pointerleave", () => {
      aim = rest();
      wake();
    });
    // On a phone, scrolling tilts the light instead.
    addEventListener("scroll", () => {
      if (matchMedia("(hover: hover)").matches || scrollY > cover.clientHeight) return;
      const down = scrollY / cover.clientHeight;
      aim = { x: cover.clientWidth * (0.3 + down * 1.6), y: rest().y + scrollY, z: 430 };
      wake();
    }, { passive: true });
    // The headline moves when the page or the text under it changes size.
    const watch = new ResizeObserver(make);
    for (const part of [canvas, title, title.nextElementSibling]) watch.observe(part);
    document.fonts?.ready.then(make);
    canvas.addEventListener("webglcontextlost", () => cover.classList.remove("lit"));
  }
  make();
  if (gl.getError()) return null;
  cover.classList.add("lit");
  wake();
  return { draw, still: (even) => (draw(even), canvas) };
}
