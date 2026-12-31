const clamp = (v) => Math.max(0, Math.min(1, v));
const rng = (p, a, b) => clamp((p - a) / (b - a));
const ease = (t) => 1 - Math.pow(1 - t, 3);

function setup() {
  const hint = document.getElementById("scroll-hint");
  const s0p = document.getElementById("s0-portrait");
  const s0t = document.getElementById("s0-title");
  const s1 = document.getElementById("s1");
  const s1Sheet = document.getElementById("s1-sheet");
  const s1Left = document.getElementById("s1-left");
  const s1Rule = document.getElementById("s1-rule");
  const s1Pol = document.getElementById("s1-polaroid");
  const s2 = document.getElementById("s2");
  const plane = document.getElementById("paper-plane");
  const r1 = document.getElementById("r1");
  const r2 = document.getElementById("r2");
  const r3 = document.getElementById("r3");
  const s3 = document.getElementById("s3");
  const s3i = document.getElementById("s3-inner");

  function render() {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = clamp(window.scrollY / max);

    if (hint) hint.style.opacity = p < 0.08 ? "0.85" : "0";

    // Scene 0: Red halftone hero push-out
    const a0 = ease(rng(p, 0, 0.26));
    s0p.style.transform = `translate3d(0, ${a0 * -32}px, 0) scale(${1 + a0 * 0.09})`;
    s0p.style.opacity = String(1 - a0 * 0.55);
    s0t.style.transform = `translate3d(0, ${a0 * -70}px, 0)`;
    s0t.style.opacity = String(1 - a0 * 1.15);

    // Scene 1: Keep completely hidden at scroll 0 so it never covers the portrait
    const s1Vis = rng(p, 0.14, 0.22);
    s1.style.opacity = String(s1Vis);
    s1.style.visibility = s1Vis > 0.01 ? "visible" : "hidden";

    // Real jagged crumpled paper wad unfolding into a flat notebook page
    const u = ease(rng(p, 0.14, 0.4));
    const lerp = (a, b) => (a + (b - a) * u).toFixed(2);
    const poly = [
      `${lerp(36, 0)}% ${lerp(34, 0)}%`,
      `${lerp(52, 25)}% ${lerp(24, 0)}%`,
      `${lerp(66, 55)}% ${lerp(31, 0)}%`,
      `${lerp(74, 82)}% ${lerp(22, 0)}%`,
      `${lerp(79, 100)}% ${lerp(40, 0)}%`,
      `${lerp(71, 100)}% ${lerp(56, 38)}%`,
      `${lerp(80, 100)}% ${lerp(70, 74)}%`,
      `${lerp(68, 100)}% ${lerp(79, 100)}%`,
      `${lerp(54, 68)}% ${lerp(72, 100)}%`,
      `${lerp(38, 34)}% ${lerp(81, 100)}%`,
      `${lerp(24, 0)}% ${lerp(70, 100)}%`,
      `${lerp(29, 0)}% ${lerp(52, 58)}%`,
      `${lerp(20, 0)}% ${lerp(38, 22)}%`
    ].join(", ");
    s1Sheet.style.clipPath = `polygon(${poly})`;
    s1Sheet.style.transform = `translate3d(0,0,0) rotate(${(1 - u) * -14}deg) scale(${0.58 + u * 0.42})`;
    s1Sheet.style.setProperty("--crease", String((1 - u).toFixed(3)));
    s1.style.pointerEvents = p > 0.2 && p < 0.56 ? "auto" : "none";

    const lt = ease(rng(p, 0.28, 0.42));
    s1Left.style.opacity = String(lt);
    s1Left.style.transform = `translate3d(${(1 - lt) * -36}px, 0, 0)`;
    s1Rule.style.transform = `scaleX(${lt})`;

    const pl = ease(rng(p, 0.3, 0.45));
    s1Pol.style.opacity = String(pl);
    s1Pol.style.transform = `translate3d(${(1 - pl) * 44}px, 0, 0) rotate(${8 - pl * 6}deg)`;

    // Scene 2: Cobalt blueprint wipe + flying paper plane
    const bIn = ease(rng(p, 0.48, 0.64));
    s2.style.transform = `translate3d(0, ${(1 - bIn) * 100}%, 0)`;
    const fly = rng(p, 0.52, 0.84);
    plane.style.transform = `translate3d(${fly * 130}vw, ${Math.sin(fly * Math.PI) * -42}px, 0) rotate(${-10 + fly * 18}deg)`;

    const k1 = ease(rng(p, 0.56, 0.65));
    const k2 = ease(rng(p, 0.62, 0.71));
    const k3 = ease(rng(p, 0.68, 0.77));
    r1.style.opacity = String(k1); r1.style.transform = `translate3d(${(1 - k1) * -40}px,0,0)`;
    r2.style.opacity = String(k2); r2.style.transform = `translate3d(${(1 - k2) * -40}px,0,0)`;
    r3.style.opacity = String(k3); r3.style.transform = `translate3d(${(1 - k3) * -40}px,0,0)`;

    // Scene 3: Warm map finale wipes up
    const mIn = ease(rng(p, 0.76, 0.94));
    s3.style.clipPath = `inset(${(1 - mIn) * 100}% 0 0 0)`;
    const mi = ease(rng(p, 0.84, 0.96));
    s3i.style.opacity = String(mi);
    s3i.style.transform = `translate3d(0, ${(1 - mi) * 32}px, 0)`;
  }

  let tick = false;
  window.addEventListener("scroll", () => {
    if (tick) return;
    tick = true;
    requestAnimationFrame(() => { tick = false; render(); });
  }, { passive: true });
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

window.addEventListener("DOMContentLoaded", setup);
