import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const clamp = (v) => Math.max(0, Math.min(1, v));
const rng = (p, a, b) => clamp((p - a) / (b - a));
const ease = (t) => 1 - Math.pow(1 - t, 3);
const smooth = (t) => t * t * (3 - 2 * t);

/* =========================================================
   3D PUFFER JACKET — deformable model, zips bottom -> top
   ========================================================= */
const Y0 = -1.55; // hem
const Y1 = 1.9; // top of collar
const QUILT_TOP = 1.15;
const ROWS = 7;
const SEG_U = 56;
const SEG_V = 120;

function profile(y) {
  let rx = 1.0;
  let rz = 0.64;
  rx *= 0.95 + 0.05 * smooth(clamp((y - Y0) / 0.7));
  const sh = smooth(clamp((y - 0.95) / 0.6));
  rx = rx * (1 - sh) + 0.5 * sh;
  rz = rz * (1 - sh) + 0.47 * sh;
  if (y > 1.55) {
    rx = 0.5;
    rz = 0.47;
  }
  return [rx, rz];
}

function bulge(y) {
  if (y > 1.55) return 0.03 * Math.sin(Math.PI * clamp((y - 1.55) / (Y1 - 1.55)));
  if (y > QUILT_TOP) return 0.015;
  const h = (QUILT_TOP - Y0) / ROWS;
  const f = (((y - Y0) / h) % 1 + 1) % 1;
  return 0.085 * Math.pow(Math.sin(Math.PI * f), 0.65);
}

// side: -1 left, +1 right. u: 0 = zipper edge, 1 = back seam. v: 0 hem, 1 collar top
function panelPoint(side, u, v, openFn, inset, out) {
  const y = Y0 + v * (Y1 - Y0);
  const open = openFn(y);
  const w = Math.pow(1 - u, 2.4);
  const theta = 0.028 + u * (Math.PI - 0.028) + open * 0.7 * w;
  const [rx, rz] = profile(y);
  const edgeFlat = smooth(clamp(u / 0.05));
  const b = bulge(y) * edgeFlat;
  const flare = open * 0.22 * w;
  out.x = side * (rx + b + flare * 0.4) * Math.sin(theta) * inset;
  out.y = y + open * 0.04 * w;
  out.z = (rz + b + flare) * Math.cos(theta) * inset;
  return theta;
}

function createJacket(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(3, 4, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xc9a4ff, 2.2);
  rim.position.set(-4, 2, -3);
  scene.add(rim);

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0x8f66d8,
    roughness: 0.38,
    metalness: 0.0,
    clearcoat: 0.45,
    clearcoatRoughness: 0.35,
    sheen: 0.6,
    sheenColor: new THREE.Color(0xe2cfff),
    side: THREE.DoubleSide,
  });
  const liningMat = new THREE.MeshStandardMaterial({ color: 0x1c0d2e, roughness: 0.9, side: THREE.DoubleSide });
  const ribMat = new THREE.MeshStandardMaterial({ color: 0x5a3596, roughness: 0.75 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf2eef9, roughness: 0.18, metalness: 1.0 });

  const jacket = new THREE.Group();
  scene.add(jacket);

  // Body panels (outer shell + inner lining) for each side
  const panels = [];
  [-1, 1].forEach((side) => {
    [
      { mat: shellMat, inset: 1.0 },
      { mat: liningMat, inset: 0.975 },
    ].forEach(({ mat, inset }) => {
      const geo = new THREE.PlaneGeometry(1, 1, SEG_U, SEG_V);
      const mesh = new THREE.Mesh(geo, mat);
      jacket.add(mesh);
      panels.push({ side, inset, geo });
    });
  });

  // Sleeves (puffer lathe tubes)
  function makeSleeve(side) {
    const pts = [];
    const N = 70;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      let r = 0.3 - 0.075 * t + 0.04 * Math.pow(Math.sin(Math.PI * ((t * 6) % 1)), 0.65);
      if (t > 0.9) r = 0.205;
      pts.push(new THREE.Vector2(r, -t * 2.45));
    }
    const geo = new THREE.LatheGeometry(pts, 48);
    const sleeve = new THREE.Mesh(geo, shellMat);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.212, 0.212, 0.26, 48), ribMat);
    cuff.position.y = -2.32;
    sleeve.add(cuff);
    const g = new THREE.Group();
    g.add(sleeve);
    g.position.set(side * 0.82, 1.18, -0.04);
    g.rotation.z = side * 0.34;
    g.rotation.x = -0.08;
    return g;
  }
  jacket.add(makeSleeve(-1), makeSleeve(1));

  // Rib hem band
  const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.96, 0.14, 64, 1, true), ribMat);
  hem.scale.set(1, 1, 0.66);
  hem.position.y = Y0 - 0.02;
  hem.material = ribMat.clone();
  hem.material.side = THREE.DoubleSide;
  jacket.add(hem);

  // Zipper teeth (instanced, follow each panel edge)
  const TEETH = 78;
  const toothGeo = new THREE.BoxGeometry(0.06, 0.026, 0.05);
  const teeth = new THREE.InstancedMesh(toothGeo, chromeMat, TEETH * 2);
  jacket.add(teeth);
  const dummy = new THREE.Object3D();
  const tmp = new THREE.Vector3();

  // Slider + ring pull
  const slider = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.22, 0.09), chromeMat);
  slider.add(body);
  const pivot = new THREE.Group();
  pivot.position.set(0, -0.08, 0.05);
  const tab = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.02), chromeMat);
  tab.position.y = -0.08;
  pivot.add(tab);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.024, 16, 40), chromeMat);
  ring.position.y = -0.27;
  pivot.add(ring);
  slider.add(pivot);
  jacket.add(slider);

  function fit() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Close-up framing so the 3D quilted jacket fills the entire screen edge-to-edge
    // and literally zips the viewport shut from bottom to top!
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const visH = 2.55; // shows full quilted torso closely across viewport
    const dist = (visH / 2) / Math.tan(halfFov);
    camera.position.set(0, -0.05, Math.max(2.9, Math.min(dist, 4.6)));
    camera.lookAt(0, -0.05, 0);
    camera.updateProjectionMatrix();
  }
  fit();
  window.addEventListener("resize", fit);

  function update(zip, exit) {
    // zip: 0 = fully open, 1 = zipped to the collar (slider travels bottom -> top)
    const sliderY = Y0 - 0.05 + zip * (Y1 - Y0 - 0.05);
    const openFn = (y) => smooth(clamp((y - sliderY) / 0.95));

    panels.forEach(({ side, inset, geo }) => {
      const pos = geo.attributes.position;
      const uv = geo.attributes.uv;
      for (let i = 0; i < pos.count; i++) {
        panelPoint(side, uv.getX(i), uv.getY(i), openFn, inset, tmp);
        pos.setXYZ(i, tmp.x, tmp.y, tmp.z);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    });

    let k = 0;
    [-1, 1].forEach((side) => {
      for (let i = 0; i < TEETH; i++) {
        const v = (i + (side > 0 ? 0.5 : 0)) / TEETH;
        const theta = panelPoint(side, 0, v * 0.985 + 0.005, openFn, 1.0, tmp);
        dummy.position.set(tmp.x - side * 0.012, tmp.y, tmp.z + 0.012);
        dummy.rotation.set(0, side * theta, 0);
        dummy.updateMatrix();
        teeth.setMatrixAt(k++, dummy.matrix);
      }
    });
    teeth.instanceMatrix.needsUpdate = true;

    const [, rz] = profile(sliderY);
    slider.position.set(0, sliderY, rz + bulge(sliderY) * 0.2 + 0.11);
    pivot.rotation.x = 0.35 + Math.sin(zip * Math.PI * 3) * 0.18;

    // Subtle front-facing angle so the zipper literally splits the screen vertically
    jacket.rotation.y = (1 - zip) * -0.08;
    jacket.rotation.x = 0.02;
    const s = 1 + exit * 0.45;
    jacket.scale.setScalar(s);
    jacket.position.y = exit * 0.2;

    renderer.render(scene, camera);
  }

  return { update };
}

/* =========================================================
   SCROLL-DRIVEN SCENES
   ========================================================= */
function setup() {
  document.body.classList.add("is-ready");

  const $ = (id) => document.getElementById(id);
  const hint = $("scroll-hint");
  const s0p = $("s0-portrait");
  const s0t = $("s0-title");
  const s1 = $("s1");
  const canvas = $("jacket-canvas");
  const s1Sheet = $("s1-sheet");
  const s1Left = $("s1-left");
  const s1Rule = $("s1-rule");
  const s1Pol = $("s1-polaroid");
  const s2 = $("s2");
  const r1 = $("r1");
  const r2 = $("r2");
  const r3 = $("r3");
  const s3 = $("s3");
  const s3i = $("s3-inner");

  let jacket = null;
  try {
    jacket = createJacket(canvas);
  } catch (e) {
    console.error("3D jacket failed", e);
  }

  function render() {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = clamp(window.scrollY / max);
    if (hint) hint.style.opacity = p < 0.06 ? "0.82" : "0";

    // Scene 0
    const a0 = ease(rng(p, 0, 0.2));
    s0p.style.transform = `translate3d(0, ${a0 * -32}px, 0) scale(${1 + a0 * 0.08})`;
    s0p.style.opacity = String(1 - a0);
    s0t.style.transform = `translate3d(0, ${a0 * -68}px, 0)`;
    s0t.style.opacity = String(1 - a0 * 1.15);

    // Scene 1: 3D jacket zips bottom -> top, then pushes into the lilac page
    const vis = rng(p, 0.1, 0.17);
    s1.style.opacity = String(vis);
    s1.style.visibility = vis > 0.01 ? "visible" : "hidden";

    const zip = rng(p, 0.15, 0.37);
    const exit = ease(rng(p, 0.37, 0.46));
    if (jacket && vis > 0.01 && exit < 0.999) jacket.update(zip, exit);
    canvas.style.opacity = String((1 - exit).toFixed(3));

    const sheetIn = ease(rng(p, 0.38, 0.46));
    s1Sheet.style.opacity = String(sheetIn);
    s1Sheet.style.transform = `scale(${0.94 + sheetIn * 0.06})`;
    s1.style.pointerEvents = p > 0.4 && p < 0.56 ? "auto" : "none";

    const lt = ease(rng(p, 0.4, 0.49));
    s1Left.style.opacity = String(lt);
    s1Left.style.transform = `translate3d(${(1 - lt) * -32}px, 0, 0)`;
    s1Rule.style.transform = `scaleX(${lt})`;

    const pl = ease(rng(p, 0.41, 0.5));
    s1Pol.style.opacity = String(pl);
    s1Pol.style.transform = `translate3d(${(1 - pl) * 40}px, 0, 0) rotate(${7 - pl * 5}deg)`;

    // Scene 2
    const bIn = ease(rng(p, 0.54, 0.67));
    s2.style.transform = `translate3d(0, ${(1 - bIn) * 100}%, 0)`;
    [[r1, 0.61], [r2, 0.66], [r3, 0.71]].forEach(([el, a]) => {
      const k = ease(rng(p, a, a + 0.08));
      el.style.opacity = String(k);
      el.style.transform = `translate3d(${(1 - k) * -36}px,0,0)`;
    });

    // Scene 3
    const mIn = ease(rng(p, 0.79, 0.94));
    s3.style.clipPath = `inset(${(1 - mIn) * 100}% 0% 0% 0%)`;
    const mi = ease(rng(p, 0.86, 0.97));
    s3i.style.opacity = String(mi);
    s3i.style.transform = `translate3d(0, ${(1 - mi) * 30}px, 0)`;
  }

  let tick = false;
  window.addEventListener(
    "scroll",
    () => {
      if (tick) return;
      tick = true;
      requestAnimationFrame(() => {
        tick = false;
        render();
      });
    },
    { passive: true }
  );
  window.addEventListener("resize", render);

  document.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = parseFloat(btn.dataset.jump) || 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo({ top: max * target, behavior: "smooth" });
    });
  });

  render();
}

setup();
