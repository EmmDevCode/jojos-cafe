// =====================================================================
//  Escena 3D: vaso de americano JoJo's + vapor + granos flotando
// =====================================================================
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Ruido "tileable" para el vapor ----------
function makeNoiseTexture(size = 256) {
  const grid = (cells, seed) => {
    const g = [];
    let s = seed;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < cells * cells; i++) g.push(rnd());
    return g;
  };
  const octaves = [[4, 0.5, 7], [8, 0.25, 13], [16, 0.15, 29], [32, 0.1, 41]];
  const grids = octaves.map(([c, , seed]) => grid(c, seed));
  const smooth = (t) => t * t * (3 - 2 * t);
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let v = 0;
      octaves.forEach(([c, amp], o) => {
        const fx = (x / size) * c, fy = (y / size) * c;
        const x0 = Math.floor(fx), y0 = Math.floor(fy);
        const tx = smooth(fx - x0), ty = smooth(fy - y0);
        const G = grids[o];
        const at = (i, j) => G[((j % c + c) % c) * c + ((i % c + c) % c)];
        const a = at(x0, y0), b = at(x0 + 1, y0), d = at(x0, y0 + 1), e = at(x0 + 1, y0 + 1);
        v += amp * ((a * (1 - tx) + b * tx) * (1 - ty) + (d * (1 - tx) + e * tx) * ty);
      });
      const i = (y * size + x) * 4;
      const val = Math.min(255, Math.max(0, v * 255));
      data[i] = data[i + 1] = data[i + 2] = val;
      data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

// ---------- Textura de la superficie del café (crema ligera) ----------
function makeCremaTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(256, 256, 10, 256, 256, 256);
  g.addColorStop(0, '#2a1107');
  g.addColorStop(0.55, '#3d1b0b');
  g.addColorStop(0.82, '#6b3a18');
  g.addColorStop(0.95, '#9a6131');
  g.addColorStop(1, '#5a2c12');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  // vetas de crema en espiral
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 260; i++) {
    const a = Math.random() * Math.PI * 2;
    const rr = 60 + Math.random() * 190;
    const x = 256 + Math.cos(a) * rr, y = 256 + Math.sin(a) * rr;
    ctx.fillStyle = `rgba(150, 90, 40, ${0.03 + Math.random() * 0.06})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 4 + Math.random() * 18, 2 + Math.random() * 5, a + Math.PI / 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // micro burbujas en el borde
  for (let i = 0; i < 500; i++) {
    const a = Math.random() * Math.PI * 2;
    const rr = 225 + Math.random() * 30;
    ctx.fillStyle = `rgba(200, 140, 80, ${0.05 + Math.random() * 0.12})`;
    ctx.beginPath();
    ctx.arc(256 + Math.cos(a) * rr, 256 + Math.sin(a) * rr, 0.8 + Math.random() * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// ---------- Geometría de grano de café ----------
function beanGeometry() {
  const g = new THREE.SphereGeometry(1, 96, 48);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let x = v.x * 0.64, y = v.y * 0.88, z = v.z * 0.5;
    if (z > 0) {
      z *= 0.55; // cara plana
      const cx = 0.09 * Math.sin(y * 3.4); // ranura en "S" como el logo
      const d = x - cx;
      z -= 0.17 * Math.exp(-(d * d) / 0.005) * (1 - Math.pow(Math.abs(v.y), 6));
    }
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  g.scale(0.15, 0.15, 0.15);
  return g;
}


function buildSteam(noise) {
  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(0.7, 2.2, 16, 64);
  geo.translate(0, 1.1, 0);
  const mats = [];
  for (let i = 0; i < 3; i++) {
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uTime: { value: i * 7.3 }, uNoise: { value: noise }, uOpacity: { value: 0.55 }, uSeed: { value: i * 0.33 } },
      vertexShader: /* glsl */ `
        uniform float uTime; uniform sampler2D uNoise; uniform float uSeed; varying vec2 vUv;
        vec2 rot(vec2 v, float a){ float s=sin(a), c=cos(a); return mat2(c,s,-s,c)*v; }
        void main(){
          vec3 p = position;
          float tw = texture2D(uNoise, vec2(0.5 + uSeed, uv.y*0.2 - uTime*0.005)).r;
          p.xz = rot(p.xz, tw * 8.0);
          vec2 wind = vec2(
            texture2D(uNoise, vec2(0.25 + uSeed, uTime*0.01)).r - 0.5,
            texture2D(uNoise, vec2(0.75 + uSeed, uTime*0.01)).r - 0.5
          ) * pow(uv.y, 2.0) * 1.4;
          p.xz += wind;
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime; uniform sampler2D uNoise; uniform float uOpacity; uniform float uSeed; varying vec2 vUv;
        void main(){
          vec2 s = vUv; s.x = s.x*0.5 + uSeed; s.y = s.y*0.3 - uTime*0.03;
          float n = texture2D(uNoise, s).r;
          n = smoothstep(0.42, 0.95, n);
          n *= smoothstep(0.0, 0.15, vUv.x) * smoothstep(1.0, 0.85, vUv.x);
          n *= smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.35, vUv.y);
          gl_FragColor = vec4(0.97, 0.91, 0.83, n * uOpacity);
        }`,
    });
    mats.push(mat);
    const m = new THREE.Mesh(geo, mat);
    m.position.x = (i - 1) * 0.22;
    m.position.z = (i - 1) * 0.05;
    group.add(m);
  }
  return { group, mats };
}


// =====================================================================
//  Vaso para llevar JoJo's: vaso + manga + café + tapa (piezas separables)
// =====================================================================
const CUP_H = 1.7, CUP_RB = 0.48, CUP_RT = 0.7;
const rOut = (y) => CUP_RB + (CUP_RT - CUP_RB) * (y / CUP_H);
const IN_B = 0.04; // fondo interior
const rIn = (y) => rOut(y) - 0.012;
const FILL = 1.5; // nivel del café
const LID_Y = CUP_H - 0.035;
export const MODEL_H = 1.9;

function makeSleeveTexture(logoImg) {
  const W = 2048, H = 340;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#a87547'); g.addColorStop(0.5, '#c0905f'); g.addColorStop(1, '#a87547');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // corrugado del cartón
  for (let i = 0; i < W; i += 7) {
    x.fillStyle = `rgba(60,30,10,${0.05 + (i % 14 ? 0 : 0.03)})`;
    x.fillRect(i, 0, 2, H);
  }
  // fibras
  for (let i = 0; i < 1400; i++) {
    x.fillStyle = `rgba(${Math.random() > 0.5 ? '255,235,200' : '70,35,10'},${Math.random() * 0.08})`;
    x.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 3, 1);
  }
  x.fillStyle = 'rgba(60,28,10,.35)';
  x.fillRect(0, 0, W, 6); x.fillRect(0, H - 6, W, 6);
  // marca al frente (u = 0.5)
  const ink = '#3a1b0b';
  x.fillStyle = ink;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = '700 110px Fraunces, Georgia, serif';
  x.fillText("JoJo's", W / 2, H * 0.43);
  x.font = '800 30px Manrope, system-ui, sans-serif';
  x.letterSpacing = '10px';
  x.fillText('CAFÉ · AMERICANO', W / 2, H * 0.78);
  if (logoImg) {
    const lh = 150, lw = lh * (logoImg.width / logoImg.height);
    x.drawImage(logoImg, W / 2 - 330 - lw / 2, H / 2 - lh / 2, lw, lh);
    x.drawImage(logoImg, W / 2 + 330 - lw / 2, H / 2 - lh / 2, lw, lh);
  }
  // atrás: leyenda pequeña
  x.font = '700 26px Manrope, system-ui, sans-serif';
  x.fillText('100% ARÁBICA · CHIAPAS · TUESTE MEDIO', 0, H / 2);
  x.fillText('100% ARÁBICA · CHIAPAS · TUESTE MEDIO', W, H / 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function buildToGoCup(logoTex, logoImg) {
  const root = new THREE.Group();

  // ---------- Vaso ----------
  const cupG = new THREE.Group();
  const paper = new THREE.MeshPhysicalMaterial({ color: 0xf6f1e8, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5, sheen: 0.3 });
  const paperIn = new THREE.MeshStandardMaterial({ color: 0xe9dfd0, roughness: 0.7, side: THREE.BackSide });
  const pts = [[0, 0], [CUP_RB - 0.02, 0], [CUP_RB, 0.02], [rOut(0.4), 0.4], [rOut(1.0), 1.0], [CUP_RT, CUP_H]]
    .map(([a, b]) => new THREE.Vector2(a, b));
  cupG.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 128), paper));
  const inner = [[rIn(CUP_H), CUP_H], [rIn(IN_B), IN_B], [0, IN_B]].map(([a, b]) => new THREE.Vector2(a, b));
  cupG.add(new THREE.Mesh(new THREE.LatheGeometry(inner, 128), paperIn));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(CUP_RT - 0.004, 0.022, 16, 128), paper);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = CUP_H;
  cupG.add(rim);

  // manga de cartón
  const sA = 0.42, sB = 1.06;
  const sleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(rOut(sB) + 0.014, rOut(sA) + 0.014, sB - sA, 128, 1, true, -Math.PI, Math.PI * 2),
    new THREE.MeshStandardMaterial({ map: makeSleeveTexture(logoImg), roughness: 0.85 })
  );
  sleeve.position.y = (sA + sB) / 2;
  cupG.add(sleeve);

  // logo impreso sobre el papel
  if (logoTex) {
    const yA = 1.14, yB = 1.56, len = 0.46;
    const decal = new THREE.Mesh(
      new THREE.CylinderGeometry(rOut(yB) + 0.003, rOut(yA) + 0.003, yB - yA, 48, 1, true, -len / 2, len),
      new THREE.MeshStandardMaterial({ map: logoTex, transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
    );
    decal.position.y = (yA + yB) / 2;
    cupG.add(decal);
  }
  root.add(cupG);

  // ---------- Café (columna de líquido) ----------
  const coffeeG = new THREE.Group();
  coffeeG.position.y = IN_B;
  const liquidMat = new THREE.MeshPhysicalMaterial({ color: 0x2a1006, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.7 });
  const liquid = new THREE.Mesh(new THREE.BufferGeometry(), liquidMat);
  coffeeG.add(liquid);
  const crema = new THREE.Mesh(
    new THREE.CircleGeometry(rIn(FILL) - 0.006, 96),
    new THREE.MeshStandardMaterial({ map: makeCremaTexture(), roughness: 0.3, color: 0xc9b5a2, envMapIntensity: 0.15 })
  );
  crema.rotation.x = -Math.PI / 2;
  crema.position.y = FILL - IN_B;
  coffeeG.add(crema);
  root.add(coffeeG);

  // nivel del café (0 → vacío, 1 → lleno): la forma sigue la pared del vaso
  let lastLvl = -1;
  function setLevel(f) {
    f = Math.max(0.004, Math.min(1, f));
    if (Math.abs(f - lastLvl) < 0.002) return;
    lastLvl = f;
    const top = IN_B + (FILL - IN_B) * f;
    liquid.geometry.dispose();
    liquid.geometry = new THREE.LatheGeometry(
      [[0, 0], [rIn(IN_B) - 0.006, 0], [rIn(top) - 0.006, top - IN_B]].map(([a, b]) => new THREE.Vector2(a, b)), 96
    );
    crema.position.y = top - IN_B;
    crema.scale.setScalar((rIn(top) - 0.006) / (rIn(FILL) - 0.006));
  }
  setLevel(1);

  // chorro al servir
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1, 20, 1, true), liquidMat);
  stream.visible = false;
  root.add(stream);

  // ---------- Tapa ----------
  const lidG = new THREE.Group();
  const lidMat = new THREE.MeshPhysicalMaterial({ color: 0xfbf8f3, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 });
  const lidPts = [
    [0, 0.12], [0.44, 0.12], [0.5, 0.135], [0.54, 0.17], [0.58, 0.185], [0.66, 0.185], [0.7, 0.15],
    [0.728, 0.1], [0.736, 0.06], [0.73, 0.0], [0.712, 0.0], [0.71, 0.05], [0.69, 0.07], [0, 0.07],
  ].map(([a, b]) => new THREE.Vector2(a, b));
  lidG.add(new THREE.Mesh(new THREE.LatheGeometry(lidPts, 128), lidMat));
  const hole = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.1, 6, 12), new THREE.MeshStandardMaterial({ color: 0x1a0d06, roughness: 0.6 }));
  hole.rotation.z = Math.PI / 2;
  hole.scale.set(1, 1, 0.35);
  hole.position.set(0, 0.186, 0.62);
  lidG.add(hole);
  lidG.position.y = LID_Y;
  root.add(lidG);

  return { root, cupG, coffeeG, lidG, stream, setLevel };
}


const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

export function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.1, 100);
  camera.position.set(0, 0.4, 8);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const key = new THREE.DirectionalLight(0xffdcb0, 2.4);
  key.position.set(3, 4, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff9a4a, 3.2);
  rim.position.set(-4, 2.5, -3);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffe8cc, 0x2a140a, 0.5));

  const noise = makeNoiseTexture();

  // ---------- Vaso ----------
  const cupRoot = new THREE.Group(); // posición/escala
  const cupSpin = new THREE.Group(); // rotación
  const cupCenter = new THREE.Group(); // centrado vertical
  cupRoot.add(cupSpin);
  cupSpin.add(cupCenter);
  scene.add(cupRoot);
  let cup = null;

  const loadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  const ready = (async () => {
    const fontsReady = document.fonts ? Promise.all([
      document.fonts.load('700 110px Fraunces'), document.fonts.load('800 30px Manrope'),
    ]).catch(() => {}) : Promise.resolve();
    const [img] = await Promise.all([loadImg('assets/logo-brown.png'), Promise.race([fontsReady, new Promise((r) => setTimeout(r, 2500))])]);
    let tex = null;
    if (img) { tex = new THREE.Texture(img); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.needsUpdate = true; }
    cup = buildToGoCup(tex, img);
    cupCenter.add(cup.root);
  })();

  const steam = buildSteam(noise);
  scene.add(steam.group);

  // ---------- Granos ----------
  const BEANS = innerWidth < 700 ? 30 : 60;
  const beanMat = new THREE.MeshPhysicalMaterial({ color: 0x4e230e, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.35 });
  const beans = new THREE.InstancedMesh(beanGeometry(), beanMat, BEANS);
  const beanData = [];
  for (let i = 0; i < BEANS; i++) {
    beanData.push({
      x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 12, z: -7 + Math.random() * 8.5,
      s: 0.7 + Math.random() * 0.9,
      rx: Math.random() * 6.28, ry: Math.random() * 6.28, rz: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 0.8, vy: 0.05 + Math.random() * 0.12, par: 0.6 + Math.random() * 1.4,
    });
  }
  scene.add(beans);
  const dummy = new THREE.Object3D();

  const PCOUNT = 240;
  const pPos = new Float32Array(PCOUNT * 3);
  for (let i = 0; i < PCOUNT; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 16;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
    pPos[i * 3 + 2] = -6 + Math.random() * 7;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const sparks = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xe7a35a, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(sparks);

  // ---------- Poses ----------
  const visibleHeight = () => 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const visibleWidth = () => visibleHeight() * camera.aspect;
  function poseFor(name) {
    const hw = visibleWidth() / 2;
    const poses = {
      hero:    { x: hw * 0.4, y: -0.15, z: 0, s: 1.2, rx: 0.32, ry: -0.35, spin: 1 },
      explode: { x: -hw * 0.6, y: -0.1, z: 0, s: 0.78, rx: 0.32, ry: 0.2, spin: 0.25, explode: 1 },
      left:    { x: -hw * 0.52, y: -0.1, z: 0, s: 1.05, rx: 0.2, ry: 0.15, spin: 0 },
      right:   { x: hw * 0.52, y: -0.1, z: 0, s: 1.05, rx: 0.2, ry: -0.2, spin: 0 },
      sizes:   { x: hw * 0.52, y: -0.1, z: 0, s: 1.05, rx: 0.2, ry: -0.2, spin: 0 },
      back:    { x: hw * 0.5, y: 4.8, z: -2, s: 0.8, rx: 0.6, ry: 0, spin: 1, dim: true },
      center:  { x: 0, y: 0.95, z: 0, s: 0.75, rx: 0.2, ry: 0, spin: 1 },
    };
    return { ...(poses[name] || poses.hero) };
  }

  const cur = { x: 0, y: 0, z: 0, s: 1, rx: 0.2, ry: -6 };
  let target = poseFor('hero');
  let currentPose = 'hero';
  let anchor = null; // elemento HTML donde se dibuja el vaso (modo celular)
  let sizeScale = 1, sizeTarget = 1, pulse = 0;
  let spinAngle = 0, explode = 0;
  let seq = 0; // línea de tiempo del armado (vaso → café → tapa)
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  let lastScroll = scrollY, scrollVel = 0, dimCur = 1;
  let frameCb = null;

  addEventListener('pointermove', (e) => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false);
    target = poseFor(currentPose);
  }
  addEventListener('resize', resize);
  resize();

  function targetFromAnchor() {
    const r = anchor.getBoundingClientRect();
    const vh = visibleHeight(), vw = visibleWidth();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const h = MODEL_H + (target.explode ? 2.55 : 0);
    return {
      x: (cx / innerWidth - 0.5) * vw,
      y: -(cy / innerHeight - 0.5) * vh,
      s: Math.min((r.height / innerHeight) * vh / h, (r.width / innerWidth) * vw / 1.8),
    };
  }

  const tmp = new THREE.Vector3();
  const toScreen = (obj, local) => {
    tmp.copy(local);
    obj.localToWorld(tmp);
    tmp.project(camera);
    return [(tmp.x * 0.5 + 0.5) * innerWidth, (-tmp.y * 0.5 + 0.5) * innerHeight];
  };

  const clock = new THREE.Clock();
  function tick() {
    const dt = Math.min(clock.getDelta(), 0.1);
    const t = clock.elapsedTime;
    const k = 1 - Math.exp(-dt * 2.6);

    const sy = window.scrollY;
    scrollVel += ((sy - lastScroll) - scrollVel) * 0.12;
    lastScroll = sy;
    mouse.sx += (mouse.x - mouse.sx) * 0.05;
    mouse.sy += (mouse.y - mouse.sy) * 0.05;

    // posición: pose fija o anclada a un elemento
    if (anchor) {
      const a = targetFromAnchor();
      const ka = 1 - Math.exp(-dt * 14);
      cur.x += (a.x - cur.x) * ka; cur.y += (a.y - cur.y) * ka; cur.s += (a.s - cur.s) * ka;
      cur.z += (0 - cur.z) * k;
    } else {
      for (const key of ['x', 'y', 'z', 's']) cur[key] += (target[key] - cur[key]) * k;
    }
    cur.rx += (target.rx - cur.rx) * k;
    cur.ry += (target.ry - cur.ry) * k;
    if (!reduceMotion) spinAngle += dt * 0.35 * (target.spin || 0) + scrollVel * 0.002;
    sizeScale += (sizeTarget - sizeScale) * (1 - Math.exp(-dt * 6));
    pulse *= Math.exp(-dt * 3);
    explode += ((target.explode || 0) - explode) * (1 - Math.exp(-dt * 3));

    // ---------- armado: vaso → café → tapa ----------
    seq += dt;
    const fill = reduceMotion ? 1 : easeInOut(clamp01((seq - 0.7) / 1.5));
    const lidP = reduceMotion ? 1 : clamp01((seq - 2.35) / 0.85);
    const lidE = easeOutBack(lidP);
    const steamOn = clamp01((seq - 3.1) / 1.2);
    const e = easeInOut(clamp01(explode));
    if (cup) {
      cup.setLevel(fill);
      cup.coffeeG.position.y = IN_B + e * 1.3;
      cup.coffeeG.rotation.y = e * 0.4;
      const lidOpen = 1 - lidE;
      cup.lidG.position.y = LID_Y + lidOpen * 1.6 + e * 2.55;
      cup.lidG.rotation.x = -lidOpen * 0.55 - e * 0.25;
      cup.lidG.position.z = lidOpen * -0.25;
      cup.lidG.scale.setScalar(Math.max(0.001, Math.min(1, lidP * 5)));
      // chorro mientras se sirve
      const pouring = fill > 0.001 && fill < 0.999;
      cup.stream.visible = pouring;
      if (pouring) {
        const surf = IN_B + (FILL - IN_B) * fill;
        const top = 4.2;
        cup.stream.scale.y = top - surf;
        cup.stream.position.set(0, (top + surf) / 2, 0);
      }
      cupCenter.position.y = -MODEL_H / 2 - e * 1.27;
    }

    const bob = reduceMotion ? 0 : Math.sin(t * 1.1) * 0.05;
    cupRoot.position.set(cur.x + (anchor ? 0 : 0), cur.y + bob, cur.z);
    const sc = cur.s * sizeScale * (1 + pulse * 0.08);
    cupRoot.scale.setScalar(sc);
    cupSpin.rotation.set(
      cur.rx + mouse.sy * 0.1 + Math.sin(t * 0.7) * 0.02,
      cur.ry + spinAngle + mouse.sx * 0.35 + (target.spin ? 0 : Math.sin(t * 0.5) * 0.2),
      Math.sin(t * 0.8) * 0.02
    );

    // vapor: sale del orificio de la tapa
    cupRoot.updateMatrixWorld(true);
    if (cup) {
      cup.lidG.localToWorld(steam.group.position.set(0, 0.19, 0.55));
    }
    steam.group.scale.setScalar(sc * 0.8);
    steam.group.quaternion.copy(camera.quaternion);
    const sOp = 0.55 * steamOn * (1 - e) * (cur.y > 4 ? 0 : 1);
    steam.mats.forEach((m) => { m.uniforms.uTime.value += dt; m.uniforms.uOpacity.value = sOp; });

    // granos
    const hw = visibleWidth() / 2;
    dimCur += ((target.dim ? 0.55 : 1) - dimCur) * k;
    beanData.forEach((b, i) => {
      if (!reduceMotion) { b.rx += dt * b.vr; b.ry += dt * b.vr * 0.7; b.y += dt * b.vy; }
      let y = b.y + sy * 0.0016 * b.par;
      y = ((((y + 6) % 12) + 12) % 12) - 6;
      const depth = (camera.position.z - b.z) / camera.position.z;
      dummy.position.set(b.x * hw * depth * 1.1 - mouse.sx * 0.25 * b.par, y * depth * 0.8, b.z);
      dummy.rotation.set(b.rx, b.ry, b.rz);
      dummy.scale.setScalar(b.s * dimCur);
      dummy.updateMatrix();
      beans.setMatrixAt(i, dummy.matrix);
    });
    beans.instanceMatrix.needsUpdate = true;

    sparks.rotation.y = t * 0.01;
    sparks.position.y = (sy * 0.0008) % 2;
    camera.position.x = mouse.sx * 0.18;
    camera.position.y = 0.4 - mouse.sy * 0.1;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);

    // posiciones en pantalla de cada pieza (para las etiquetas)
    if (frameCb && cup) {
      const unit = (innerHeight / visibleHeight()) * sc;
      frameCb({
        explode: e,
        unit,
        lid: toScreen(cup.lidG, new THREE.Vector3(0, 0.12, 0)),
        coffee: toScreen(cup.coffeeG, new THREE.Vector3(0, (FILL - IN_B) * 0.6, 0)),
        cup: toScreen(cup.cupG, new THREE.Vector3(0, 0.75, 0)),
      });
    }
    requestAnimationFrame(tick);
  }

  return {
    ready,
    start() { seq = 0; requestAnimationFrame(tick); },
    setPose(name, el = null) {
      if (name === currentPose && el === anchor) return;
      const prev = currentPose;
      currentPose = name;
      anchor = el;
      target = poseFor(name);
      if (name === 'center' && prev !== 'center') seq = 0; // repetir el armado al cierre
    },
    replay() { seq = 0; },
    setSize(s) { sizeTarget = s; pulse = 1; },
    onFrame(cb) { frameCb = cb; },
  };
}
