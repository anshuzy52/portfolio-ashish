/* ============================================================
   3D katana finale for the anime intro (Three.js, ES module)
   - Rises from bottom center, spinning, then catches a glint,
     pulls back, and slashes along the diagonal with a glowing
     trail right before the screen cuts/splits.
   - Camera distance adapts to portrait screens so the whole
     swing stays in frame on mobile.
   - If WebGL or the Three.js CDN fails, intro.js still runs and
     the intro ends normally with the slash + panel split.
   ============================================================ */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const intro = document.getElementById("intro");
if (
  intro &&
  window.__introT0 !== undefined &&
  !intro.classList.contains("out")
) {
  try {
    start();
  } catch (error) {
    console.warn("Katana failed:", error);
    const failed = document.getElementById("kat");
    if (failed) {
      failed.remove();
    }
  }
}

function start() {
  const canvas = document.createElement("canvas");
  canvas.id = "kat";
  canvas.setAttribute("aria-hidden", "true");
  const flash = intro.querySelector(".flash");
  intro.insertBefore(canvas, flash);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.setClearColor(0x000000, 0);

  const FOV = 35;
  const camera = new THREE.PerspectiveCamera(
    FOV,
    window.innerWidth / window.innerHeight,
    0.1,
    80
  );
  /* Half-width the swing needs to stay inside the frame. */
  const FIT_HALF_WIDTH = 3.9;
  const TAN_HALF_FOV = Math.tan(THREE.MathUtils.degToRad(FOV / 2));

  function fitCamera() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.position.z = Math.max(
      9,
      FIT_HALF_WIDTH / (TAN_HALF_FOV * camera.aspect)
    );
    camera.updateProjectionMatrix();
  }
  fitCamera();

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(
    new RoomEnvironment(renderer),
    0.04
  ).texture;
  pmrem.dispose();

  const key = new THREE.DirectionalLight(0xffffff, 3);
  key.position.set(2, 3, 5);
  const pink = new THREE.DirectionalLight(0xff6fa5, 5);
  pink.position.set(-4, 1, 2);
  const cyan = new THREE.DirectionalLight(0x5ee7ff, 5);
  cyan.position.set(4, -1, 2);
  const glint = new THREE.PointLight(0xffffff, 0, 8, 2);
  glint.position.set(0.8, 0, 2.5);
  scene.add(key, pink, cyan, glint);

  /* ---------- textures ---------- */
  function hamonTexture() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 128;
    const g = c.getContext("2d");
    const Wc = c.width;
    const Hc = c.height;
    g.fillStyle = "#5f6b78";
    g.fillRect(0, 0, Wc, Hc);
    for (let i = 0; i < 140; i += 1) {
      g.strokeStyle = i % 2 ? "rgba(255,255,255,.05)" : "rgba(10,15,25,.08)";
      const y = Math.random() * Hc * 0.7;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(Wc, y + (Math.random() - 0.5) * 6);
      g.stroke();
    }
    const wave = (x) => {
      const u = x / Wc;
      return (
        0.36 +
        0.05 * Math.sin(u * 38) +
        0.03 * Math.sin(u * 91 + 1.3) +
        0.015 * Math.sin(u * 210)
      );
    };
    g.beginPath();
    g.moveTo(0, Hc);
    for (let x = 0; x <= Wc; x += 4) {
      g.lineTo(x, (1 - wave(x)) * Hc);
    }
    g.lineTo(Wc, Hc);
    g.closePath();
    const gr = g.createLinearGradient(0, 0, 0, Hc);
    gr.addColorStop(0, "#c9d3dc");
    gr.addColorStop(1, "#f4f8fb");
    g.fillStyle = gr;
    g.fill();
    g.beginPath();
    for (let x = 0; x <= Wc; x += 4) {
      const y = (1 - wave(x)) * Hc;
      if (x === 0) {
        g.moveTo(x, y);
      } else {
        g.lineTo(x, y);
      }
    }
    g.strokeStyle = "rgba(255,255,255,.9)";
    g.lineWidth = 2;
    g.shadowColor = "#ffffff";
    g.shadowBlur = 8;
    g.stroke();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }

  function wrapTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#14141f";
    g.fillRect(0, 0, 128, 256);
    for (let y = 0; y < 256; y += 64) {
      for (let x = 0; x < 128; x += 64) {
        g.fillStyle = "#d9d4c6";
        g.beginPath();
        g.moveTo(x + 32, y + 18);
        g.lineTo(x + 46, y + 32);
        g.lineTo(x + 32, y + 46);
        g.lineTo(x + 18, y + 32);
        g.closePath();
        g.fill();
        g.strokeStyle = "rgba(255,111,165,.18)";
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 64, y + 64);
        g.moveTo(x + 64, y);
        g.lineTo(x, y + 64);
        g.stroke();
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
    return t;
  }

  /* ---------- blade ---------- */
  function buildBlade() {
    const L = 3.2;
    const N = 72;
    const sori = 0.16;
    const pos = [];
    const nor = [];
    const uv = [];
    const idx = [];
    /* Across-section UVs: bevels (bright edge) then flats crossing
       the wavy hamon line near the ridge. */
    const vs = [0, 0.28, 0.95, 0.95, 0.28];
    const prof = (s) => {
      let w = 0.15 * (1 - 0.3 * s);
      let t = 0.052 * (1 - 0.45 * s);
      if (s > 0.94) {
        const k = (s - 0.94) / 0.06;
        const f = 1 - k * k;
        w *= f;
        t *= f;
      }
      return [w, t];
    };
    const section = (w, t) => [
      [0.5 * w, 0],
      [-0.05 * w, 0.5 * t],
      [-0.5 * w, 0.5 * t],
      [-0.5 * w, -0.5 * t],
      [-0.05 * w, -0.5 * t]
    ];
    const base0 = section(0.15, 0.052);
    for (let k = 0; k < 5; k += 1) {
      const base = pos.length / 3;
      const p0 = base0[k];
      const q0 = base0[(k + 1) % 5];
      let nx = q0[1] - p0[1];
      let nz = -(q0[0] - p0[0]);
      const nl = Math.hypot(nx, nz) || 1;
      nx /= nl;
      nz /= nl;
      for (let i = 0; i <= N; i += 1) {
        const s = i / N;
        const wt = prof(s);
        const w = wt[0];
        const t = wt[1];
        const pts = section(w, t);
        const cx = sori * s * s;
        const y = s * L;
        const P = pts[k];
        const Q = pts[(k + 1) % 5];
        pos.push(cx + P[0], y, P[1], cx + Q[0], y, Q[1]);
        nor.push(nx, 0, nz, nx, 0, nz);
        uv.push(s, vs[k], s, vs[(k + 1) % 5]);
      }
      for (let i = 0; i < N; i += 1) {
        const a = base + i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        idx.push(a, c, d, a, d, b);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    const mat = new THREE.MeshStandardMaterial({
      map: hamonTexture(),
      metalness: 1,
      roughness: 0.24,
      envMapIntensity: 0.5,
      side: THREE.DoubleSide
    });
    return new THREE.Mesh(geo, mat);
  }

  /* ---------- fittings ---------- */
  const gold = new THREE.MeshStandardMaterial({
    color: 0xd4a64a,
    metalness: 1,
    roughness: 0.3,
    envMapIntensity: 1.3
  });
  const iron = new THREE.MeshStandardMaterial({
    color: 0x16161c,
    metalness: 0.9,
    roughness: 0.45,
    envMapIntensity: 1.2
  });
  const wrap = wrapTexture();
  const wrapMat = new THREE.MeshStandardMaterial({
    map: wrap,
    bumpMap: wrap,
    bumpScale: 0.6,
    roughness: 0.6,
    metalness: 0.1
  });

  const blade = buildBlade();

  const habaki = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.16, 0.085), gold);
  habaki.position.y = 0.08;

  const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 48), iron);
  tsuba.position.y = -0.02;
  tsuba.scale.z = 0.85;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.02, 12, 64), gold);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -0.02;
  rim.scale.y = 0.85;

  const fuchi = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 24), gold);
  fuchi.position.y = -0.11;
  fuchi.scale.z = 0.8;

  const tsuka = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 1.15, 32), wrapMat);
  tsuka.position.y = -0.755;
  tsuka.scale.z = 0.78;

  const kashira = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.095, 0.12, 24), gold);
  kashira.position.y = -1.39;
  kashira.scale.z = 0.8;

  const katana = new THREE.Group();
  katana.add(blade, habaki, tsuba, rim, fuchi, tsuka, kashira);
  katana.position.y = 0.55;

  const pivot = new THREE.Group();
  pivot.add(katana);
  pivot.visible = false;
  scene.add(pivot);

  /* ---------- slash trail ---------- */
  /* Thin crescent hugging the blade's path: transparent at the inner
     and outer edges, brightest along the tip arc, fading in the tail. */
  function trailGeometry() {
    const a0 = Math.PI / 2 + 0.03;
    const len = 0.5;
    const n = 26;
    const rings = [
      { r: 1.95, a: 0 },
      { r: 3.0, a: 0.5 },
      { r: 3.58, a: 1 },
      { r: 3.95, a: 0 }
    ];
    const pos = [];
    const col = [];
    const idx = [];
    for (let i = 0; i <= n; i += 1) {
      const u = i / n;
      const ang = a0 + len * u;
      const fade = Math.pow(1 - u, 1.6);
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      for (let j = 0; j < rings.length; j += 1) {
        const ring = rings[j];
        pos.push(c * ring.r, s * ring.r, 0.05);
        col.push(0.06, 0.62, 1, ring.a * fade);
      }
    }
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < rings.length - 1; j += 1) {
        const a = i * rings.length + j;
        const b = a + 1;
        const c = a + rings.length;
        const d = c + 1;
        idx.push(a, c, d, a, d, b);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 4));
    geo.setIndex(idx);
    return geo;
  }
  const trail = new THREE.Mesh(
    trailGeometry(),
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  pivot.add(trail);

  /* ---------- animation ---------- */
  const TK = 4200;
  const T1 = 5000;
  const T2 = 5400;
  const T3 = 5560;
  const lerp = (a, b, t) => a + (b - a) * t;
  let alive = true;
  let raf = 0;

  function tick() {
    if (!alive) {
      return;
    }
    raf = requestAnimationFrame(tick);
    const t = performance.now() - window.__introT0;
    if (t < TK) {
      return;
    }
    pivot.visible = true;

    if (t < T1) {
      /* Rise from bottom center while spinning. */
      const p = Math.min(1, (t - TK) / (T1 - TK));
      const e = 1 - Math.pow(1 - p, 3);
      pivot.position.set(0, lerp(-7, -1.4, e), 0);
      pivot.rotation.z = 0;
      katana.rotation.y = (1 - e) * Math.PI * 4;
      trail.material.opacity = 0;
      glint.intensity = 0;
    } else if (t < T2) {
      /* Glint sweeps up the blade while it pulls back left. */
      const p = (t - T1) / (T2 - T1);
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      pivot.position.set(0, -1.4, 0);
      pivot.rotation.z = lerp(0, 1.309, e);
      katana.rotation.y = 0;
      glint.position.y = lerp(-1, 3.2, p);
      glint.intensity = 28 * Math.pow(Math.sin(Math.PI * p), 2);
    } else if (t < T3) {
      /* Diagonal slash with the glowing trail. */
      const p = (t - T2) / (T3 - T2);
      const e = p * p;
      pivot.position.set(lerp(0, -1.8, e), lerp(-1.4, -1.0, e), 0);
      pivot.rotation.z = lerp(1.309, -1.047, e);
      glint.intensity = 0;
      trail.material.opacity = Math.min(1, p * 3);
    } else {
      pivot.position.set(-1.8, -1.0, 0);
      pivot.rotation.z = -1.047;
      glint.intensity = 0;
      trail.material.opacity = Math.max(0, 1 - (t - T3) / 250);
      if (trail.material.opacity <= 0) {
        alive = false;
      }
    }
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(tick);

  function onResize() {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    fitCamera();
  }
  window.addEventListener("resize", onResize);

  window.addEventListener("intro:end", function () {
    alive = false;
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", onResize);
    renderer.dispose();
    try {
      renderer.forceContextLoss();
    } catch (error) {}
    canvas.remove();
  });
}
