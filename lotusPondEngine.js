/**
 * Single Continuous Lotus Pond Environment Engine (WebGL2 + Segmented Sprite Layers)
 *
 * Purely automatic, peaceful living pond renderer using the user's exact 16:9 artwork
 * (assets/lotus-pond/clean-background.png & segmented layers in manifest.json):
 * - Continuous multi-frequency procedural water waves & subtle color reflections (no cursor/click ripples)
 * - Dual-layer underwater golden caustics drifting across stationary submerged rocks
 * - Slow-breathing diagonal sunlight shafts & subtle foliage-shadow sifting
 * - Unified procedural WindController driving hanging wisteria, foliage, hydrangeas,
 *   lotus blooms/buds, floating lily pads (with contact shadows), and drifting petals
 * - Aspect-preserving cover transform so the pond flows continuously behind all pages & glass UI
 */
window.LotusPondEngine = (() => {
  const BG_VERT = `#version 300 es
    in vec2 aPos;
    out vec2 vUv;
    uniform vec4 uUvCrop; // xy = scale, zw = offset in [0..1] artwork space

    void main() {
      vec2 screenUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
      vUv = screenUv * uUvCrop.xy + uUvCrop.zw;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const BG_FRAG = `#version 300 es
    precision highp float;
    in vec2 vUv;
    out vec4 fragColor;

    uniform sampler2D uTexBg;
    uniform sampler2D uTexWaterMask;
    uniform sampler2D uTexDepth;
    uniform sampler2D uTexUnderwater;
    uniform sampler2D uTexCaustics;
    uniform sampler2D uTexSunlight;
    uniform float uTime;
    uniform float uFreeze;
    uniform float uWindPow;
    uniform vec2 uWindDir;

    float hash21(vec2 p) {
      p = fract(p * vec2(127.1, 311.7));
      p += dot(p, p + 41.53);
      return fract(p.x * p.y);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
        mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = rot * p * 2.02;
        a *= 0.5;
      }
      return v;
    }

    // Organic dual-layer cellular/interference caustics underneath the water surface
    float causticPattern(vec2 p, float t) {
      vec2 q1 = p + vec2(sin(p.y * 1.4 + t * 0.42), cos(p.x * 1.3 - t * 0.36)) * 0.38;
      vec2 q2 = p * 1.24 - vec2(cos(p.y * 1.1 - t * 0.31), sin(p.x * 1.5 + t * 0.39)) * 0.34;
      float w1 = abs(sin(q1.x * 2.1 + fbm(q1 * 1.3 + t * 0.06) * 3.6));
      float w2 = abs(cos(q2.y * 2.0 - fbm(q2 * 1.4 - t * 0.05) * 3.4 + 0.8));
      float netA = pow(1.0 - min(w1, w2), 4.2);

      vec2 q3 = p * 0.82 + vec2(t * 0.045, -t * 0.032);
      float w3 = abs(sin(q3.x * 2.4 + q3.y * 1.6 + fbm(q3 * 1.5) * 3.2));
      float netB = pow(1.0 - w3, 4.6);
      return mix(netA, netB, 0.38);
    }

    void main() {
      vec2 clampedUv = clamp(vUv, vec2(0.001), vec2(0.999));
      if (uFreeze > 0.5) {
        fragColor = vec4(texture(uTexBg, clampedUv).rgb, 1.0);
        return;
      }

      float waterMask = texture(uTexWaterMask, clampedUv).r;
      float depthVal  = texture(uTexDepth, clampedUv).r;       // 1 = deep upper-left, 0 = shallow pebbles
      float underVal  = texture(uTexUnderwater, clampedUv).r;  // shallow visible pond rocks
      float caustMask = texture(uTexCaustics, clampedUv).r;
      float sunMask   = texture(uTexSunlight, clampedUv).r;

      // 1) Continuous Natural Pond Wave Trains & Flowing Surface Ripples
      vec2 pAspect = vec2(clampedUv.x * 1.77778, clampedUv.y);
      vec2 driftA = uWindDir * (uTime * 0.085);
      vec2 driftB = vec2(-uWindDir.y, uWindDir.x) * (uTime * 0.058);

      float nSlow = fbm(pAspect * 5.2 + driftA);
      float nMid  = fbm(pAspect * 10.8 - driftB + nSlow * 0.72);
      float nFine = noise(pAspect * 22.0 + vec2(uTime * 0.38, -uTime * 0.29));

      // Travelling directional wavelets (smooth organic swells + fine surface shimmer)
      float w1 = sin(pAspect.x * 15.5 + pAspect.y * 8.0 - uTime * 1.45 + nSlow * 4.4);
      float w2 = cos(pAspect.y * 19.5 - pAspect.x * 10.0 + uTime * 1.18 + nMid * 4.2);
      float w3 = sin((pAspect.x * 0.8 + pAspect.y * 0.6) * 27.0 - uTime * 1.75 + nFine * 3.0);
      float w4 = cos((pAspect.x - pAspect.y * 1.15) * 12.0 + uTime * 0.92 + nSlow * 2.6);

      // Subtle organic wavelets gently radiating around floating lily-pad & flower edges
      float wmR = texture(uTexWaterMask, clamp(clampedUv + vec2(0.004, 0.0), 0.001, 0.999)).r;
      float wmL = texture(uTexWaterMask, clamp(clampedUv - vec2(0.004, 0.0), 0.001, 0.999)).r;
      float wmD = texture(uTexWaterMask, clamp(clampedUv + vec2(0.0, 0.007), 0.001, 0.999)).r;
      float wmU = texture(uTexWaterMask, clamp(clampedUv - vec2(0.0, 0.007), 0.001, 0.999)).r;
      vec2 edgeDir = vec2(wmR - wmL, wmD - wmU);
      float edgeBand = smoothstep(0.18, 0.88, waterMask) * (1.0 - smoothstep(0.75, 1.0, min(min(wmR, wmL), min(wmD, wmU))));
      float edgeWave = sin(length(edgeDir) * 28.0 - uTime * 1.55 + nSlow * 3.2) * edgeBand;

      vec2 waveSlope = vec2(
        w1 * 0.52 + w3 * 0.26 + w4 * 0.22 + (nMid - 0.5) * 1.25 + edgeDir.x * edgeWave * 1.8,
        w2 * 0.52 - w3 * 0.24 + w4 * 0.20 + (nSlow - 0.5) * 1.25 + edgeDir.y * edgeWave * 1.8
      );

      // Smooth optical displacement scaled by water depth (stronger over shallow stones, gentle in deep teal)
      float amp = mix(0.0036, 0.0019, depthVal) * (0.78 + 0.28 * uWindPow);
      float rockRefract = 1.0 + underVal * 0.52;
      vec2 refrUv = clamp(clampedUv + waveSlope * amp * rockRefract * waterMask, vec2(0.001), vec2(0.999));

      // Guard mask edges so nearby flowers/pads never bleed into water refraction
      float dstWm = texture(uTexWaterMask, refrUv).r;
      vec2 safeUv = mix(clampedUv, refrUv, smoothstep(0.18, 0.68, dstWm));
      vec3 col = texture(uTexBg, safeUv).rgb;

      // 2) Continuous Underwater Golden Caustics (8-15s cycle) across stationary rocks
      float cZone = clamp(caustMask * 0.90 + underVal * 0.36 * (1.0 - depthVal * 0.72), 0.0, 1.0);
      if (cZone > 0.02) {
        vec2 cUv = pAspect * 7.8 + waveSlope * 0.11 + vec2(uTime * 0.036, -uTime * 0.026);
        float cPat = causticPattern(cUv, uTime * 0.85);
        // Depth-based light absorption keeps deep upper-left quiet & shallow rocks luminous
        float depthAbsorb = mix(1.0, 0.25, depthVal);
        float cDelta = (cPat - 0.14) * 0.18 * cZone * waterMask * depthAbsorb;
        col += vec3(0.94, 0.90, 0.58) * cDelta;
      }

      // 3) Slow-Breathing Diagonal Sunlight Shafts (15-30s gentle intensity + overhead foliage sift)
      if (sunMask > 0.01) {
        float leafSift = fbm(vec2(clampedUv.x * 5.2 - clampedUv.y * 4.0, uTime * 0.075));
        float sunBreath = 0.042 * sin(uTime * 0.28 + leafSift * 3.0) + 0.028 * (leafSift - 0.5);
        col += vec3(0.96, 0.92, 0.70) * sunMask * waterMask * sunBreath;
      }

      // 4) Natural Color Reflections & Visible Wave Crest Highlights (no neon/artificial lines)
      vec3 surfN = normalize(vec3(waveSlope.x * 0.34, waveSlope.y * 0.34, 1.0));
      vec3 lightDir = normalize(vec3(0.56, -0.50, 0.66));
      float spec = pow(max(0.0, dot(surfN, lightDir)), 24.0);
      float crest = clamp(0.5 + 0.5 * (waveSlope.x * 0.65 + waveSlope.y * 0.65), 0.0, 1.0);

      // Emerald & teal water shadow/highlight wave rhythm
      col += mix(vec3(-0.020, 0.004, 0.010), vec3(0.028, 0.052, 0.040), crest) * waterMask * (0.55 + 0.35 * sunMask);
      // Soft golden-aqua specular shimmer gliding along wave crests
      col += mix(vec3(0.76, 0.94, 0.90), vec3(0.98, 0.94, 0.76), sunMask) * spec * (0.088 + 0.075 * sunMask) * waterMask;

      // Subtle reflected lavender/rose tint in ripples near left hydrangeas & lower lotus clusters
      float pinkZone = smoothstep(0.48, 0.92, clampedUv.y) * (1.0 - smoothstep(0.18, 0.45, abs(clampedUv.x - 0.52)));
      float lavZone  = (1.0 - smoothstep(0.05, 0.32, clampedUv.x)) * smoothstep(0.42, 0.85, clampedUv.y);
      col += vec3(0.032, 0.010, 0.020) * (crest - 0.5) * pinkZone * waterMask;
      col += vec3(0.020, 0.014, 0.034) * (crest - 0.5) * lavZone * waterMask;

      fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `;

  // Subdivided Textured Sprite Mesh Shader (Lily Pads, Lotuses, Petals, Hydrangeas, Wisteria, Foliage)
  const SPRITE_VERT = `#version 300 es
    in vec2 aGrid;
    out vec2 vTexUv;
    out float vShadowMask;

    uniform vec4 uRect;        // u, v, uw, vh in [0..1] artwork space
    uniform vec4 uUvCrop;      // xy = scale, zw = offset (inverse maps artwork UV -> screen UV)
    uniform int uMode;         // 1=lilyPad, 2=lotus/bud, 3=petal, 4=hydrangea, 5=wisteria, 6=foliage
    uniform float uTime;
    uniform float uFreeze;
    uniform vec4 uMotion;      // dx, dy, rotRad, phase
    uniform float uWindPow;
    uniform vec2 uWindDir;
    uniform float uShadowPass;

    void main() {
      vTexUv = aGrid;
      vShadowMask = uShadowPass;

      vec2 imgUv = vec2(uRect.x + aGrid.x * uRect.z, uRect.y + aGrid.y * uRect.w);
      if (uFreeze < 0.5) {
        vec2 center = uRect.xy + uRect.zw * 0.5;
        vec2 rel = imgUv - center;

        if (uMode == 1 || uMode == 3) {
          // Lily Pads (5-10s) & Floating Petals: gentle water-synced float, tilt & subtle edge undulation
          float c = cos(uMotion.z), s = sin(uMotion.z);
          vec2 rotRel = vec2(rel.x * c - rel.y * s, rel.x * s + rel.y * c);
          float rimWave = sin(uTime * 1.45 + uMotion.w + aGrid.x * 3.1 + aGrid.y * 2.7) * 0.00055;
          imgUv = center + rotRel + uMotion.xy + vec2(rimWave, rimWave * 0.65);
          if (uShadowPass > 0.5) {
            imgUv += vec2(0.0014, 0.0022);
          }
        } else if (uMode == 2) {
          // Lotus flowers & buds (5-9s): base anchored, visible upper petal breathing & gentle sway
          float stemMask = pow(1.0 - aGrid.y, 1.25);
          float ph = uMotion.w;
          float petalBreath = sin(uTime * 1.28 + ph + aGrid.x * 3.2) * 0.0016 * (0.35 + 0.65 * abs(aGrid.x - 0.5) * 2.0);
          float petalLift = cos(uTime * 1.05 + ph + aGrid.y * 2.4) * 0.0009;
          imgUv.x += (uMotion.x + petalBreath) * stemMask;
          imgUv.y += (uMotion.y + petalLift) * stemMask * 0.90;
        } else if (uMode == 4) {
          // Left Hydrangeas: rooted along lower-left corner, graceful cluster sway in breeze
          float distRoot = clamp(length(vec2(imgUv.x * 1.78, 1.0 - imgUv.y)) * 1.45, 0.0, 1.0);
          float ph = imgUv.y * 7.5 + imgUv.x * 5.2;
          float gust = sin(uTime * 1.05 + ph) * 0.0028 * uWindPow + cos(uTime * 1.85 + ph * 1.2) * 0.0009;
          imgUv.x += gust * 1.30 * distRoot;
          imgUv.y += sin(uTime * 1.25 + ph * 0.8) * 0.0014 * distRoot;
        } else if (uMode == 5) {
          // Hanging Wisteria (5-9s): upper attachment stationary (aGrid.y=0), natural pendulum tip lag
          float tipWeight = pow(aGrid.y, 1.45);
          float ph = uMotion.w;
          float swing = sin(uTime * (1.02 + uMotion.z * 0.28) + ph - aGrid.y * 1.55) * (0.0034 + 0.0028 * uWindPow);
          float secondary = sin(uTime * 2.15 + aGrid.x * 3.5 + aGrid.y * 4.8 + ph) * 0.00085;
          imgUv.x += (swing + secondary + uWindDir.x * 0.0016 * uWindPow) * tipWeight;
          imgUv.y += abs(swing) * 0.30 * tipWeight;
        } else if (uMode == 6) {
          // Hanging Green Leaves & Branches (4-7s): top-right anchored, visible leaf edge bending
          float tip = pow(clamp((1.0 - aGrid.x) * 0.72 + aGrid.y * 0.75, 0.0, 1.0), 1.30);
          float ph = aGrid.x * 6.0 + aGrid.y * 4.5;
          float leafFlutter = sin(uTime * 1.48 + ph) * 0.0028 * uWindPow + cos(uTime * 2.55 + ph * 1.4) * 0.00095;
          imgUv.x += leafFlutter * tip;
          imgUv.y += cos(uTime * 1.28 + ph) * 0.0014 * tip;
        }
      }

      // Convert artwork UV -> viewport screen UV using inverse of cover crop, then -> NDC
      vec2 screenUv = (imgUv - uUvCrop.zw) / max(uUvCrop.xy, vec2(0.0001));
      vec2 ndc = vec2(screenUv.x * 2.0 - 1.0, 1.0 - screenUv.y * 2.0);
      gl_Position = vec4(ndc, 0.0, 1.0);
    }
  `;

  const SPRITE_FRAG = `#version 300 es
    precision highp float;
    in vec2 vTexUv;
    in float vShadowMask;
    out vec4 fragColor;

    uniform sampler2D uTexSprite;

    void main() {
      vec4 tex = texture(uTexSprite, vTexUv);
      if (tex.a < 0.015) discard;
      if (vShadowMask > 0.5) {
        fragColor = vec4(0.015, 0.055, 0.065, tex.a * 0.15);
        return;
      }
      fragColor = tex;
    }
  `;

  function createEngine(canvas) {
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true
    });
    if (!gl) return null;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn("LotusPond shader compile error:", gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    };

    const makeProg = (vSrc, fSrc) => {
      const vs = compile(gl.VERTEX_SHADER, vSrc);
      const fs = compile(gl.FRAGMENT_SHADER, fSrc);
      if (!vs || !fs) return null;
      const p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        console.warn("LotusPond program link error:", gl.getProgramInfoLog(p));
        return null;
      }
      return p;
    };

    const bgProg = makeProg(BG_VERT, BG_FRAG);
    const spProg = makeProg(SPRITE_VERT, SPRITE_FRAG);
    if (!bgProg || !spProg) return null;

    const quadVao = gl.createVertexArray();
    gl.bindVertexArray(quadVao);
    const qBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, qBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const gridN = 14;
    const gridVerts = [];
    const gridIdx = [];
    for (let y = 0; y <= gridN; y++) {
      for (let x = 0; x <= gridN; x++) {
        gridVerts.push(x / gridN, y / gridN);
      }
    }
    for (let y = 0; y < gridN; y++) {
      for (let x = 0; x < gridN; x++) {
        const i0 = y * (gridN + 1) + x;
        const i1 = i0 + 1;
        const i2 = i0 + (gridN + 1);
        const i3 = i2 + 1;
        gridIdx.push(i0, i2, i1, i1, i2, i3);
      }
    }
    const gridVao = gl.createVertexArray();
    gl.bindVertexArray(gridVao);
    const gvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, gvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(gridVerts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const giBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, giBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(gridIdx), gl.STATIC_DRAW);
    const gridTriCount = gridIdx.length;

    let pendingAssets = 0;
    let readyCallback = null;
    const loadTex = (url) => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      pendingAssets++;
      const img = new Image();
      img.onload = () => {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        pendingAssets--;
        if (pendingAssets === 0 && readyCallback) readyCallback();
      };
      img.onerror = () => {
        pendingAssets--;
        if (pendingAssets === 0 && readyCallback) readyCallback();
      };
      img.src = url;
      return tex;
    };

    const texBg = loadTex("assets/lotus-pond/clean-background.png");
    const texWaterMask = loadTex("assets/lotus-pond/water-mask.png");
    const texDepth = loadTex("assets/lotus-pond/depth-map.png");
    const texUnder = loadTex("assets/lotus-pond/underwater-mask.png");
    const texCaustics = loadTex("assets/lotus-pond/caustics-mask.png");
    const texSunlight = loadTex("assets/lotus-pond/sunlight-mask.png");

    const layerState = {
      loaded: false,
      lilyPads: [],
      lotuses: [],
      petals: [],
      hydrangeas: null,
      wisteria: [],
      foliage: null
    };

    fetch("assets/lotus-pond/manifest.json")
      .then(r => r.json())
      .then(m => {
        layerState.lilyPads = (m.lilyPads || []).filter(Boolean).map((item, idx) => ({
          ...item,
          phase: idx * 1.17,
          cycle: 5.5 + (idx % 6) * 0.85,
          rxAmp: 0.0015 + (idx % 3) * 0.00055,
          ryAmp: 0.0019 + (idx % 4) * 0.00058,
          rotAmp: (1.05 + (idx % 5) * 0.28) * Math.PI / 180,
          tex: loadTex(item.src)
        }));
        layerState.lotuses = (m.lotuses || []).filter(Boolean).map((item, idx) => ({
          ...item,
          phase: idx * 1.45,
          cycle: 5.5 + (idx % 4) * 1.1,
          tex: loadTex(item.src)
        }));
        layerState.petals = (m.petals || []).filter(Boolean).map((item, idx) => ({
          ...item,
          phase: idx * 1.9,
          tex: loadTex(item.src)
        }));
        if (m.hydrangeas) {
          layerState.hydrangeas = { ...m.hydrangeas, tex: loadTex(m.hydrangeas.src) };
        }
        layerState.wisteria = (m.wisteriaSprays || []).filter(Boolean).map((item, idx) => ({
          ...item,
          phase: idx * 1.32,
          speedScale: [1.0, 0.88, 0.74, 0.92, 0.68][idx] || 0.85,
          tex: loadTex(item.src)
        }));
        if (m.foliage) {
          layerState.foliage = { ...m.foliage, tex: loadTex(m.foliage.src) };
        }
        layerState.loaded = true;
      })
      .catch(err => console.warn("Manifest load warning:", err));

    const bgLoc = {
      uvCrop: gl.getUniformLocation(bgProg, "uUvCrop"),
      bg: gl.getUniformLocation(bgProg, "uTexBg"),
      waterMask: gl.getUniformLocation(bgProg, "uTexWaterMask"),
      depth: gl.getUniformLocation(bgProg, "uTexDepth"),
      under: gl.getUniformLocation(bgProg, "uTexUnderwater"),
      caustics: gl.getUniformLocation(bgProg, "uTexCaustics"),
      sunlight: gl.getUniformLocation(bgProg, "uTexSunlight"),
      time: gl.getUniformLocation(bgProg, "uTime"),
      freeze: gl.getUniformLocation(bgProg, "uFreeze"),
      windPow: gl.getUniformLocation(bgProg, "uWindPow"),
      windDir: gl.getUniformLocation(bgProg, "uWindDir")
    };
    const spLoc = {
      rect: gl.getUniformLocation(spProg, "uRect"),
      uvCrop: gl.getUniformLocation(spProg, "uUvCrop"),
      mode: gl.getUniformLocation(spProg, "uMode"),
      time: gl.getUniformLocation(spProg, "uTime"),
      freeze: gl.getUniformLocation(spProg, "uFreeze"),
      motion: gl.getUniformLocation(spProg, "uMotion"),
      windPow: gl.getUniformLocation(spProg, "uWindPow"),
      windDir: gl.getUniformLocation(spProg, "uWindDir"),
      shadowPass: gl.getUniformLocation(spProg, "uShadowPass"),
      sprite: gl.getUniformLocation(spProg, "uTexSprite")
    };

    const ART_ASPECT = 16 / 9;
    let simTime = 0;

    const computeCoverCrop = (pw, ph) => {
      const viewAspect = pw / Math.max(1, ph);
      if (Math.abs(viewAspect - ART_ASPECT) < 0.002) {
        return [1.0, 1.0, 0.0, 0.0];
      }
      if (viewAspect > ART_ASPECT) {
        // Wider than 16:9: full width, centered vertical slice
        const sy = ART_ASPECT / viewAspect;
        return [1.0, sy, 0.0, (1.0 - sy) * 0.5];
      }
      // Taller than 16:9: full height, centered horizontal slice
      const sx = viewAspect / ART_ASPECT;
      return [sx, 1.0, (1.0 - sx) * 0.5, 0.0];
    };

    const renderFrame = (dt, pw, ph, freeze = false, motionScale = 1.0) => {
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }

      if (!freeze) simTime += dt * Math.max(0.1, motionScale);

      // Shared Procedural WindController (calm natural swells returning softly to stillness)
      const windWave = 0.52 + 0.34 * Math.sin(simTime * 0.21) + 0.14 * Math.cos(simTime * 0.39 + 1.1);
      const windPow = freeze ? 0 : windWave * (0.45 + 0.55 * motionScale);
      const wAng = 2.65 + Math.sin(simTime * 0.14) * 0.24;
      const wDirX = Math.cos(wAng), wDirY = Math.sin(wAng);

      const [cropSx, cropSy, cropOx, cropOy] = computeCoverCrop(pw, ph);

      // Pass 1: Continuous Pond Water, Underwater Rocks Refraction, Caustics & Sunlight
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, pw, ph);
      gl.disable(gl.BLEND);
      gl.useProgram(bgProg);
      gl.bindVertexArray(quadVao);
      gl.uniform4f(bgLoc.uvCrop, cropSx, cropSy, cropOx, cropOy);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texBg); gl.uniform1i(bgLoc.bg, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texWaterMask); gl.uniform1i(bgLoc.waterMask, 1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, texDepth); gl.uniform1i(bgLoc.depth, 2);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, texUnder); gl.uniform1i(bgLoc.under, 3);
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, texCaustics); gl.uniform1i(bgLoc.caustics, 4);
      gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, texSunlight); gl.uniform1i(bgLoc.sunlight, 5);
      gl.uniform1f(bgLoc.time, simTime);
      gl.uniform1f(bgLoc.freeze, freeze ? 1.0 : 0.0);
      gl.uniform1f(bgLoc.windPow, windPow);
      gl.uniform2f(bgLoc.windDir, wDirX, wDirY);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (!layerState.loaded) return;

      // Pass 2: Separated Animated Foliage, Lily Pads, Lotuses, Hydrangeas & Wisteria
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(spProg);
      gl.bindVertexArray(gridVao);
      gl.uniform4f(spLoc.uvCrop, cropSx, cropSy, cropOx, cropOy);
      gl.uniform1f(spLoc.time, simTime);
      gl.uniform1f(spLoc.freeze, freeze ? 1.0 : 0.0);
      gl.uniform1f(spLoc.windPow, windPow);
      gl.uniform2f(spLoc.windDir, wDirX, wDirY);

      const drawSprite = (item, mode, dx, dy, rot, phase, withShadow = false) => {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, item.tex);
        gl.uniform1i(spLoc.sprite, 0);
        gl.uniform4f(spLoc.rect, item.u, item.v, item.uw, item.vh);
        gl.uniform1i(spLoc.mode, mode);
        gl.uniform4f(spLoc.motion, dx, dy, rot, phase);

        if (withShadow && !freeze) {
          gl.uniform1f(spLoc.shadowPass, 1.0);
          gl.drawElements(gl.TRIANGLES, gridTriCount, gl.UNSIGNED_SHORT, 0);
        }
        gl.uniform1f(spLoc.shadowPass, 0.0);
        gl.drawElements(gl.TRIANGLES, gridTriCount, gl.UNSIGNED_SHORT, 0);
      };

      // 2A) 30 Independent Floating Lily Pads (7-14s natural cycle)
      for (let i = 0; i < layerState.lilyPads.length; i++) {
        const pad = layerState.lilyPads[i];
        const freq = (Math.PI * 2) / pad.cycle;
        const bobX = Math.sin(simTime * freq + pad.phase) * pad.rxAmp * (0.72 + 0.34 * windPow);
        const bobY = Math.cos(simTime * freq * 0.85 + pad.phase * 1.3) * pad.ryAmp;
        const rot  = Math.sin(simTime * freq * 0.72 + pad.phase) * pad.rotAmp;
        drawSprite(pad, 1, bobX, bobY, rot, pad.phase, true);
      }

      // 2B) 6 Lotus Blooms & Buds (calm visible sway + petal breathing)
      for (let i = 0; i < layerState.lotuses.length; i++) {
        const lot = layerState.lotuses[i];
        const freq = (Math.PI * 2) / lot.cycle;
        const swayX = Math.sin(simTime * freq + lot.phase) * 0.0021 * (0.68 + 0.42 * windPow);
        const swayY = Math.cos(simTime * freq * 0.88 + lot.phase) * 0.0018;
        drawSprite(lot, 2, swayX, swayY, 0, lot.phase, false);
      }

      // 2C) 4 Slow-Drifting Floating Pink Petals
      for (let i = 0; i < layerState.petals.length; i++) {
        const pet = layerState.petals[i];
        const driftX = Math.sin(simTime * 0.44 + pet.phase) * 0.0095 + wDirX * 0.0032 * windPow;
        const driftY = Math.cos(simTime * 0.37 + pet.phase * 1.4) * 0.011 + wDirY * 0.0032 * windPow;
        const rot = Math.sin(simTime * 0.52 + pet.phase) * 0.24;
        drawSprite(pet, 3, driftX, driftY, rot, pet.phase, true);
      }

      // 2D) Left Hydrangeas
      if (layerState.hydrangeas) {
        drawSprite(layerState.hydrangeas, 4, 0, 0, 0, 0, false);
      }

      // 2E) Upper-Right Wisteria Sprays (5-10s pendulum motion, upper stem stationary)
      for (let i = 0; i < layerState.wisteria.length; i++) {
        const sp = layerState.wisteria[i];
        drawSprite(sp, 5, 0, 0, sp.speedScale, sp.phase, false);
      }

      // 2F) Hanging Top-Right Green Leaves & Branches (4-8s breeze flutter)
      if (layerState.foliage) {
        drawSprite(layerState.foliage, 6, 0, 0, 0, 0, false);
      }
    };

    const isReady = () => layerState.loaded && pendingAssets === 0;
    const onReady = (cb) => {
      if (isReady()) cb();
      else readyCallback = cb;
    };
    const getDebug = () => ({
      simTime: +simTime.toFixed(3),
      pads: layerState.lilyPads.length,
      lotuses: layerState.lotuses.length,
      wisteria: layerState.wisteria.length
    });

    return { renderFrame, isReady, onReady, getDebug };
  }

  return { createEngine };
})();
