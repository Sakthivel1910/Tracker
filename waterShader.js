/**
 * Custom WebGL GLSL Water Glass Shader + Ice & Citrus Compositor
 * Renders tapered crystal glass geometry with thickness refraction, Fresnel rim,
 * 4-harmonic overlapping water waves, dynamic slosh, ripples, bubbles, and 100% citrus slice.
 */
window.WaterGlassEngine = (() => {
  const VERT_SRC = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      vUv.y = 1.0 - vUv.y;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision highp float;
    varying vec2 vUv;
    uniform float uTime;
    uniform float uLevel;
    uniform float uSlosh;
    uniform float uRipple;
    uniform vec2  uRes;
    uniform vec3  uAmbientTop;
    uniform vec3  uAmbientBot;

    float waveHeight(float xNorm, float t) {
      float w1 = sin(xNorm * 3.8 + t * 1.9) * 0.011;
      float w2 = sin(xNorm * 7.2 - t * 2.6 + 1.3) * 0.0055;
      float w3 = cos(xNorm * 12.5 + t * 3.4) * 0.0028;
      float w4 = sin(xNorm * 19.0 - t * 4.5 + 2.4) * 0.0014;
      float rip = sin(abs(xNorm) * 18.0 - t * 9.0) * 0.012 * uRipple;
      return w1 + w2 + w3 + w4 + rip + xNorm * uSlosh * 0.085;
    }

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }

    void main() {
      vec2 p = vUv;
      // Glass geometry bounds (x centered at 0.5)
      float topY = 0.125;
      float botY = 0.905;
      float topHalfW = 0.305;
      float botHalfW = 0.220;

      float tyNorm = clamp((p.y - topY) / (botY - topY), 0.0, 1.0);
      float halfW = mix(topHalfW, botHalfW, tyNorm);
      float dx = p.x - 0.5;
      float absX = abs(dx);
      float xNorm = dx / max(0.001, halfW);

      // Soft contact shadow underneath base of tumbler
      float shDist = length(vec2(dx / 0.25, (p.y - (botY + 0.028)) / 0.032));
      float baseShadow = smoothstep(1.25, 0.2, shDist) * 0.32 * step(botY - 0.01, p.y);

      // Elliptical glass top opening rim check
      float topRimDist = length(vec2(dx / topHalfW, (p.y - topY) / 0.034));
      float inRimOval = 1.0 - smoothstep(0.96, 1.02, topRimDist);
      float rimStroke = smoothstep(1.03, 0.97, topRimDist) * smoothstep(0.84, 0.93, topRimDist);

      // Check inside tapered glass body
      float baseCurve = botY + (1.0 - pow(xNorm, 2.0)) * 0.026;
      float wallMask = smoothstep(halfW + 0.008, halfW - 0.004, absX) *
                       smoothstep(topY - 0.005, topY + 0.005, p.y) *
                       smoothstep(baseCurve + 0.008, baseCurve - 0.006, p.y);

      float innerHalf = halfW - 0.016;
      float innerBase = baseCurve - 0.030;
      float innerMask = smoothstep(innerHalf + 0.006, innerHalf - 0.004, absX) *
                        smoothstep(topY + 0.005, topY + 0.012, p.y) *
                        smoothstep(innerBase + 0.006, innerBase - 0.005, p.y);

      // Outer crystal wall Fresnel reflections & vertical specular streaks
      float fresnel = pow(clamp(absX / max(0.001, halfW), 0.0, 1.0), 3.2);
      float streakL = exp(-pow((xNorm + 0.72) * 8.5, 2.0)) * 0.38;
      float streakR = exp(-pow((xNorm - 0.78) * 12.0, 2.0)) * 0.22;
      float thickBaseGlow = smoothstep(innerBase - 0.01, baseCurve, p.y) * wallMask * (0.28 + 0.30 * (1.0 - abs(xNorm)));

      vec3 glassCol = mix(vec3(0.75, 0.85, 0.98), vec3(0.96, 0.98, 1.0), fresnel);
      float glassAlpha = wallMask * (0.06 + fresnel * 0.28 + streakL + streakR) + thickBaseGlow * 0.55;

      // Water surface height with 4 overlapping waves + back-wall wave crest
      float surfBaseY = mix(innerBase - 0.008, topY + 0.062, uLevel);
      float frontWave = waveHeight(xNorm, uTime);
      float backWave = waveHeight(-xNorm * 0.92 + 0.2, uTime * 0.88 + 1.5) * 0.55;
      float surfY = surfBaseY + frontWave;
      float backSurfY = surfBaseY + backWave - 0.010;

      // Back meniscus elliptical pool look
      float inWaterBack = smoothstep(backSurfY - 0.004, backSurfY + 0.004, p.y) *
                          smoothstep(surfY + 0.006, surfY - 0.004, p.y) * innerMask;
      float inWaterBody = smoothstep(surfY - 0.004, surfY + 0.004, p.y) * innerMask;

      float waterVis = smoothstep(0.005, 0.025, uLevel);
      inWaterBack *= waterVis;
      inWaterBody *= waterVis;

      // Water shading: translucent sunlit top -> rich ocean cerulean depths + caustic light ribbons
      float depth = clamp((p.y - surfY) / max(0.05, innerBase - surfY), 0.0, 1.0);
      float caust = sin(xNorm * 9.0 + uTime * 2.1 + depth * 4.0) * cos(xNorm * 6.5 - uTime * 1.7) * 0.5 + 0.5;
      float sheen = smoothstep(0.35, 0.95, caust) * (1.0 - depth * 0.7) * 0.26;

      vec3 colTop = vec3(0.72, 0.93, 1.00);
      vec3 colMid = vec3(0.36, 0.78, 0.98);
      vec3 colDeep = vec3(0.18, 0.56, 0.86);
      vec3 waterCol = mix(colTop, colMid, smoothstep(0.0, 0.45, depth));
      waterCol = mix(waterCol, colDeep, smoothstep(0.4, 1.0, depth));
      waterCol += vec3(0.78, 0.95, 1.0) * sheen;
      waterCol += vec3(1.0) * fresnel * 0.30;

      // Meniscus front wave rim sparkle & back elliptical wave highlight
      float frontCrest = exp(-pow((p.y - surfY) * 165.0, 2.0)) * innerMask * waterVis;
      float backCrest = exp(-pow((p.y - backSurfY) * 180.0, 2.0)) * innerMask * waterVis;

      // Internal micro-bubbles drifting upward inside liquid
      float bubAccum = 0.0;
      for (int i = 0; i < 14; i++) {
        float fi = float(i);
        float bx = (hash(vec2(fi, 1.7)) - 0.5) * 1.55;
        float speed = 0.14 + hash(vec2(fi, 3.1)) * 0.16;
        float by = fract(hash(vec2(fi, 5.2)) - uTime * speed);
        float worldBy = mix(surfY + 0.025, innerBase - 0.015, by);
        float br = 0.0045 + mod(fi, 3.0) * 0.0022;
        float d = length(vec2((xNorm - bx) * halfW, p.y - worldBy));
        bubAccum += smoothstep(br, br * 0.35, d) * step(surfY + 0.012, worldBy) * innerMask * waterVis;
      }

      // Composite layers smoothly with premultiplied-ready output
      vec3 finalCol = vec3(0.0);
      float finalA = 0.0;

      // 1) Shadow below base
      finalCol = mix(finalCol, vec3(0.03, 0.02, 0.08), baseShadow);
      finalA = max(finalA, baseShadow);

      // 2) Back water surface sheen
      vec3 backCol = mix(vec3(0.68, 0.91, 1.0), vec3(0.92, 0.98, 1.0), 0.4 + 0.3 * sin(xNorm * 6.0 + uTime * 2.0));
      finalCol = mix(finalCol, backCol, inWaterBack * 0.65);
      finalA = max(finalA, inWaterBack * 0.68);

      // 3) Main liquid body
      float wAlpha = 0.78 + fresnel * 0.14;
      finalCol = mix(finalCol, waterCol, inWaterBody * wAlpha);
      finalA = max(finalA, inWaterBody * wAlpha);

      // 4) Internal rising bubbles + wave crests
      finalCol += vec3(0.88, 0.97, 1.0) * bubAccum * 0.75;
      finalA = clamp(finalA + bubAccum * 0.35, 0.0, 1.0);
      finalCol = mix(finalCol, vec3(0.92, 0.98, 1.0), frontCrest * 0.9);
      finalCol = mix(finalCol, vec3(0.82, 0.94, 1.0), backCrest * 0.65);
      finalA = max(finalA, max(frontCrest * 0.9, backCrest * 0.65));

      // 5) Refractive crystal outer glass wall & crisp rim
      finalCol = mix(finalCol, glassCol, clamp(glassAlpha, 0.0, 0.85));
      finalA = clamp(max(finalA, glassAlpha), 0.0, 1.0);

      // Edge glass highlight lines + elliptical top rim
      float aboveTopF = step(p.y, topY);
      float edgeLine = (smoothstep(halfW + 0.004, halfW, absX) - smoothstep(halfW, halfW - 0.005, absX)) *
                       smoothstep(topY, topY + 0.01, p.y) * smoothstep(baseCurve + 0.004, baseCurve - 0.004, p.y);
      float rimHi = (edgeLine * 0.78 + rimStroke * 0.82) * (1.0 - 0.12 * aboveTopF);
      finalCol = mix(finalCol, vec3(0.96, 0.99, 1.0), rimHi);
      finalA = clamp(finalA + rimHi * 0.86, 0.0, 1.0);

      gl_FragColor = vec4(finalCol, finalA);
    }
  `;

  function createEngine(glCanvas, overlayCanvas) {
    const gl = glCanvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: true });
    const octx = overlayCanvas.getContext("2d");
    let prog = null, locs = {};

    if (gl) {
      const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
      if (gl.getShaderParameter(vs, gl.COMPILE_STATUS) && gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
        prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          gl.useProgram(prog);
          const buf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
          const aPos = gl.getAttribLocation(prog, "aPos");
          gl.enableVertexAttribArray(aPos);
          gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

          ["uTime", "uLevel", "uSlosh", "uRipple", "uRes", "uAmbientTop", "uAmbientBot"].forEach(n => {
            locs[n] = gl.getUniformLocation(prog, n);
          });
        } else {
          console.warn("Water shader link failed:", gl.getProgramInfoLog(prog));
          prog = null;
        }
      } else {
        console.warn("Water shader compile failed:", gl.getShaderInfoLog(fs), gl.getShaderInfoLog(vs));
      }
    }

    const cubes = [
      { ox: -27, rot: -0.20, phase: 0.2, size: 21 },
      { ox: 1,   rot: 0.16,  phase: 1.9, size: 23 },
      { ox: 26,  rot: -0.11, phase: 3.4, size: 19 }
    ];

    const renderFrame = (t, pct, slosh, ripple) => {
      const w = 210, h = 220;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const pw = Math.round(w * dpr), ph = Math.round(h * dpr);

      if (gl && prog) {
        if (glCanvas.width !== pw || glCanvas.height !== ph) {
          glCanvas.width = pw; glCanvas.height = ph;
        }
        gl.viewport(0, 0, pw, ph);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        gl.uniform1f(locs.uTime, t);
        gl.uniform1f(locs.uLevel, pct);
        gl.uniform1f(locs.uSlosh, slosh);
        gl.uniform1f(locs.uRipple, ripple);
        gl.uniform2f(locs.uRes, pw, ph);
        gl.uniform3f(locs.uAmbientTop, 0.7, 0.85, 1.0);
        gl.uniform3f(locs.uAmbientBot, 0.15, 0.45, 0.75);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      // HiDPI Overlay for 3D Ice Cubes bobbing along the shader wave & 100% Lemon Slice
      if (overlayCanvas.width !== pw || overlayCanvas.height !== ph) {
        overlayCanvas.width = pw; overlayCanvas.height = ph;
      }
      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      octx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const topY = h * 0.125;
      const botY = h * 0.875;

      // 3D Faceted Ice Cubes bobbing cleanly at shader water surface
      if (pct > 0.04) {
        const surfY = (botY - 4) + ((topY + 14) - (botY - 4)) * pct;
        cubes.forEach(c => {
          const xNorm = c.ox / 55;
          const waveDy = (Math.sin(xNorm * 3.8 + t * 1.9) * 0.011 + xNorm * slosh * 0.085) * h;
          const bob = Math.sin(t * 1.5 + c.phase) * 2.2;
          const iy = Math.min(botY - 12, surfY + waveDy + 5 + bob);
          const tilt = c.rot + Math.cos(t * 1.2 + c.phase) * 0.09 + slosh * 0.08;

          octx.save();
          octx.translate(cx + c.ox, iy);
          octx.rotate(tilt);
          const s = c.size;
          const iceG = octx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
          iceG.addColorStop(0, "rgba(255, 255, 255, 0.76)");
          iceG.addColorStop(0.5, "rgba(224, 242, 254, 0.44)");
          iceG.addColorStop(1, "rgba(186, 230, 253, 0.24)");
          octx.fillStyle = iceG;
          octx.strokeStyle = "rgba(255, 255, 255, 0.88)";
          octx.lineWidth = 1.25;
          octx.beginPath();
          octx.roundRect(-s / 2, -s / 2, s, s, 5);
          octx.fill();
          octx.stroke();

          // Crisp translucent crystalline facet shine (diagonal bevel + soft corner sparkle, no hard glyphs)
          octx.save();
          octx.beginPath();
          octx.roundRect(-s / 2, -s / 2, s, s, 5);
          octx.clip();
          const facetG = octx.createLinearGradient(-s / 2, -s / 2, s * 0.25, s * 0.25);
          facetG.addColorStop(0, "rgba(255, 255, 255, 0.42)");
          facetG.addColorStop(0.5, "rgba(255, 255, 255, 0.08)");
          facetG.addColorStop(1, "rgba(186, 230, 253, 0)");
          octx.fillStyle = facetG;
          octx.beginPath();
          octx.moveTo(-s * 0.5, -s * 0.5);
          octx.lineTo(s * 0.35, -s * 0.5);
          octx.lineTo(-s * 0.5, s * 0.35);
          octx.closePath();
          octx.fill();
          octx.fillStyle = "rgba(255, 255, 255, 0.72)";
          octx.beginPath();
          octx.arc(-s * 0.22, -s * 0.22, 1.4, 0, Math.PI * 2);
          octx.fill();
          octx.restore();
          octx.restore();
        });
      }

      // Subtle cut-glass measurement ticks on right glass wall (matching reference video)
      octx.strokeStyle = "rgba(255, 255, 255, 0.34)";
      octx.lineWidth = 1.25;
      octx.lineCap = "round";
      [0.25, 0.5, 0.75].forEach(tk => {
        const ty = (botY - 6) - tk * (botY - topY - 22);
        const rx = cx + (w * 0.22 + (w * 0.305 - w * 0.22) * ((botY - ty) / (botY - topY))) - 7;
        octx.beginPath(); octx.moveTo(rx - 8, ty); octx.lineTo(rx, ty); octx.stroke();
      });

      // 100% Goal Celebration: Crisp Golden Lemon Slice resting on top-right tumbler rim!
      if (pct >= 0.96) {
        const lx = cx + w * 0.305 - 5;
        const ly = topY + 2;
        octx.save();
        octx.translate(lx, ly);
        octx.rotate(0.28);

        // Soft warm citrus bloom
        const lg = octx.createRadialGradient(0, 0, 6, 0, 0, 28);
        lg.addColorStop(0, "rgba(253, 224, 71, 0.45)");
        lg.addColorStop(1, "rgba(253, 224, 71, 0)");
        octx.fillStyle = lg;
        octx.beginPath(); octx.arc(0, 0, 28, 0, Math.PI * 2); octx.fill();

        // Outer rind, pith, and 8 citrus wedges
        octx.fillStyle = "#eab308";
        octx.beginPath(); octx.arc(0, 0, 20, 0, Math.PI * 2); octx.fill();
        octx.fillStyle = "#fef9c3";
        octx.beginPath(); octx.arc(0, 0, 17, 0, Math.PI * 2); octx.fill();
        octx.fillStyle = "#fde047";
        for (let s = 0; s < 8; s++) {
          octx.beginPath();
          octx.moveTo(0, 0);
          octx.arc(0, 0, 14.5, s * (Math.PI / 4) + 0.08, (s + 1) * (Math.PI / 4) - 0.08);
          octx.closePath();
          octx.fill();
        }
        octx.restore();
      }
    };

    return { renderFrame, hasWebGL: !!(gl && prog) };
  }

  return { createEngine };
})();

