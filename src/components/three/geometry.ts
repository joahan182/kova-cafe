import * as THREE from "three";

/** Coffee bean: an ellipsoid with a carved centre crease on its flat face. */
export function createBeanGeometry() {
  const g = new THREE.SphereGeometry(1, 40, 28);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    // flatten the front face
    if (v.z > 0) v.z *= 0.62;
    // S-shaped crease along the length (y axis)
    const center = Math.sin(v.y * 2.4) * 0.07;
    const d = v.x - center;
    const crease = Math.exp(-(d * d) / 0.006) * Math.max(0, v.z) * 0.75;
    v.z -= crease;
    v.set(v.x * 0.6, v.y * 0.86, v.z * 0.5);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

export const CUP = { top: 0.64, bottom: 0.47, height: 2, wall: 0.012 };
export const radiusAt = (y: number) => {
  const t = (y + CUP.height / 2) / CUP.height;
  return CUP.bottom + (CUP.top - CUP.bottom) * t;
};

/** Clear plastic cup profile with a rolled rim, revolved around Y. */
export function createCupGeometry() {
  const h = CUP.height / 2;
  const pts: THREE.Vector2[] = [];
  pts.push(new THREE.Vector2(0, -h));
  pts.push(new THREE.Vector2(CUP.bottom - 0.03, -h));
  pts.push(new THREE.Vector2(CUP.bottom, -h + 0.03));
  for (let i = 1; i <= 24; i++) {
    const y = -h + (CUP.height * i) / 24;
    pts.push(new THREE.Vector2(radiusAt(y), y));
  }
  // rolled rim
  pts.push(new THREE.Vector2(CUP.top + 0.018, h + 0.008));
  pts.push(new THREE.Vector2(CUP.top + 0.022, h - 0.012));
  pts.push(new THREE.Vector2(CUP.top - CUP.wall, h - 0.02));
  for (let i = 24; i >= 1; i--) {
    const y = -h + (CUP.height * i) / 24 - 0.02;
    pts.push(new THREE.Vector2(radiusAt(y) - CUP.wall, y));
  }
  pts.push(new THREE.Vector2(0, -h + 0.04));
  return new THREE.LatheGeometry(pts, 96);
}

/** Liquid column with marbled latte colours baked into vertex colours. */
export function createLiquidGeometry(colors: { coffee: string; milk: string }, fillTop: number) {
  const h = CUP.height / 2;
  const bottom = -h + 0.045;
  const height = fillTop - bottom;
  const g = new THREE.CylinderGeometry(radiusAt(fillTop) - 0.02, CUP.bottom - 0.02, height, 96, 60, false);
  g.translate(0, bottom + height / 2, 0);
  const coffee = new THREE.Color(colors.coffee);
  const milk = new THREE.Color(colors.milk);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const cols = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const t = (y - bottom) / height; // 0 bottom → 1 top
    // milk poured over espresso: milky band in the middle, swirling
    const swirl = Math.sin(a * 3 + t * 9) * 0.12 + Math.sin(a * 7 - t * 15) * 0.05;
    const band = Math.exp(-Math.pow((t - 0.55 + swirl) / 0.22, 2));
    const base = THREE.MathUtils.smoothstep(t, 0, 0.35);
    c.copy(coffee).lerp(milk, Math.min(1, band * 0.95 + base * 0.15 + (t > 0.85 ? (t - 0.85) * 4 : 0)));
    cols.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(cols, 3));
  return g;
}

/** Cold-foam crown: a soft, slightly lumpy dome that sits above the rim. */
export function createFoamGeometry(fillTop: number) {
  const r = radiusAt(fillTop) - 0.015;
  const g = new THREE.SphereGeometry(1, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = 1 + Math.sin(x * 9) * Math.cos(z * 11) * 0.03;
    p.setXYZ(i, x * r * n, y * 0.32 * n + 0.02, z * r * n);
  }
  g.computeVertexNormals();
  // add a short cylinder skirt so foam meets the liquid
  return g;
}
