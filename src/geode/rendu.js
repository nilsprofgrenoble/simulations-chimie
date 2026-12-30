// La géode en trois dimensions (three.js), chargée seulement quand on l'affiche. Formes : formes.js ; écrans : ../Cristal.jsx.
import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { VARIETES } from '../cristalModele.js';
import { cristaux, touffes, profil, MODELES } from './formes.js';

const Y = new T.Vector3(0, 1, 0), HAUT = 1.75;
const bruit = (x, y, z) => Math.sin(x * 1.7 + 1.3) * Math.sin(y * 2.1 + .7) * Math.sin(z * 1.9 + 2.1) + .5 * Math.sin(x * 4.3 + z * 2.2) * Math.sin(y * 3.9 - x * 1.1) + .25 * Math.sin(x * 9.1 + y * 3) * Math.sin(z * 8.3 - y * 5);
const relief = (x, y, z) => bruit(x * 1.6, y * 1.6, z * 1.6) + .4 * bruit(x * 3.5 + 2, y * 3.9, z * 3.2) + .25 * bruit(z * 6, x * 5.5, y * 5.8);

// Lumière suivie dans le cristal : réfraction à l'entrée (indice 1,54), réflexions internes, partielles ou totales, sur les vraies faces,
// et couleur par absorption le long du chemin (loi de Beer-Lambert).
const SOMMET = `varying vec3 vP, vN, vC, vT; varying float vE; varying mat3 vR;
  void main() { mat4 M = modelMatrix * instanceMatrix; float e = max(length(M[0].xyz), 1e-6); mat3 R = mat3(M) / e;
    vP = position; vN = normal; vE = e; vR = R; vC = transpose(R) * (cameraPosition - M[3].xyz) / e; vT = instanceColor; gl_Position = projectionMatrix * viewMatrix * M * vec4(position, 1.); }`;
const PIXEL = `uniform samplerCube ciel; uniform vec4 plans[13]; uniform vec3 sig, lueur; varying vec3 vP, vN, vC, vT; varying float vE; varying mat3 vR;
  vec3 env(vec3 d) { d = vR * d; return textureLod(ciel, vec3(-d.x, d.yz), 1.).rgb; }
  float fres(float c) { return .0452 + .9548 * pow(1. - clamp(c, 0., 1.), 5.); }
  void main() {
    vec3 n = normalize(vN), D = normalize(vP - vC);
    if (abs(n.y) < .2) n = normalize(n + vec3(0., .022 * smoothstep(.14, .4, vE) * sin(vP.y * 31. + sin(vP.y * 7.) * 3.), 0.));   // stries horizontales du prisme
    float F = fres(-dot(D, n)); vec3 col = env(reflect(D, n)) * F, d = refract(D, n, 1. / 1.54), P = vP, thr = vec3(1. - F);
    for (int k = 0; k < 5; k++) {
      float t = 1e5; vec3 m = vec3(0., 1., 0.); bool pied = false;
      for (int i = 0; i < 13; i++) { float v = dot(plans[i].xyz, d); if (v > 1e-4) { float u = (plans[i].w - dot(plans[i].xyz, P)) / v; if (u < t) { t = max(u, 0.); m = plans[i].xyz; pied = i == 0; } } }
      P += d * t; thr *= exp(-sig * min(t, 6.));
      if (pied) { col += thr * (lueur * 1.1 + .3); thr = vec3(0.); break; }   // le pied, laiteux, renvoie la lumière
      vec3 o = refract(d, -m, 1.54);
      if (dot(o, o) > .5) { float R = fres(dot(o, m)); col += thr * (1. - R) * env(o); thr *= R; }
      d = reflect(d, m);
    }
    col += thr * env(d) * .6 + lueur * .06; col *= mix(.45, 1., smoothstep(0., 1.3, vP.y));
    gl_FragColor = vec4(col * vT, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
const LAMPES = [['#fff', 9, [-5, 6, 4], 3, 6], ['#ffe2c0', 7, [6, 3, 3], 2, 7], ['#b9a4ff', 6, [0, 2, -7], 8, 2], ['#fff', 12, [1, 9, 0], 4, 4], ['#7fc8ff', 4, [-7, -1, -3], 2, 5]];
const jeter = o => o.traverse(x => { x.geometry?.dispose(); [x.material].flat().forEach(m => m?.dispose()); });

/** Un écran de rendu : studio, caméra, halo. L'appelant fournit le canevas et doit appeler fermer(). */
function atelier(canevas) {
  const rendu = new T.WebGLRenderer({ canvas: canevas, antialias: true, powerPreference: 'high-performance' }); rendu.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 100), pivot = new T.Group(), lampe = new T.DirectionalLight('#fff', 1.6);
  lampe.position.set(-4, 6, 5); scene.add(pivot, lampe); cam.position.set(0, Math.sin(.5) * 6.4, Math.cos(.5) * 6.4); cam.lookAt(0, 0, 0);
  const studio = new T.Scene(); studio.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.MeshBasicMaterial({ color: '#75688f', side: T.BackSide })));
  for (const [c, f, p, w, h] of LAMPES) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(f), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); studio.add(m); }
  const cube = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), pm = new T.PMREMGenerator(rendu), air = pm.fromScene(studio, .012);
  rendu.toneMapping = T.NoToneMapping; new T.CubeCamera(.1, 50, cube).update(rendu, studio); rendu.toneMapping = T.ACESFilmicToneMapping; pm.dispose(); jeter(studio); scene.environment = air.texture;
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 112, 10, 128, 128, 190); g.addColorStop(0, '#2b1c3d'); g.addColorStop(1, '#0d0a18'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const fond = new T.CanvasTexture(c); fond.colorSpace = T.SRGBColorSpace; scene.background = fond;
  const cible = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }), compo = new EffectComposer(rendu, cible), passes = [new RenderPass(scene, cam), new UnrealBloomPass(new T.Vector2(256, 256), .28, .55, 1), new OutputPass()]; passes.forEach(p => compo.addPass(p));
  const A = { rendu, scene, cam, pivot, ciel: cube.texture, halo: true, dpr: 1,
    taille(w, h, dpr) { A.dpr = dpr; rendu.setPixelRatio(dpr); rendu.setSize(w, h, false); compo.setPixelRatio(dpr); compo.setSize(w, h); cam.aspect = w / h; cam.fov = w < h ? 2 * Math.atan(Math.tan(16 * Math.PI / 180) * h / w) * 180 / Math.PI : 32; cam.updateProjectionMatrix(); },
    peindre() { if (A.halo) compo.render(); else rendu.render(scene, cam); },
    fermer() { jeter(scene); passes.forEach(p => p.dispose?.()); compo.dispose(); cube.dispose(); air.dispose(); fond.dispose(); rendu.dispose(); rendu.forceContextLoss(); } };
  return A;
}

/** La géode d'une classe. couches : { n, rang, v, chap }, dans l'ordre où elles poussent ; rang : leur place, fixée une fois pour toutes. */
function geode(graine, couches, ciel) {
  const mods = cristaux(graine), parRang = [...couches].sort((a, b) => a.rang - b.rang), places = touffes(graine, parRang, mods), groupe = new T.Group(), par = new Map(), pieces = [];
  const geos = mods.map(m => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(m.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(m.nor, 3)); return g; });
  let a = 0; const pousse = couches.map(c => { const o = { a, n: c.n, chap: c.chap, s: places[parRang.indexOf(c)].s }; a += c.n; return o; });
  couches.forEach((c, i) => { let d = pousse[i].a; for (const x of places[parRang.indexOf(c)].cristaux) {
    const k = c.v * MODELES + x.m, w = c.n * x.part; if (!par.has(k)) par.set(k, []);
    par.get(k).push({ i, a: d, w: Math.max(w, Math.min(2, c.n)), p: x.pos, e: x.e, q: new T.Quaternion().setFromUnitVectors(Y, x.axe).multiply(new T.Quaternion().setFromAxisAngle(Y, x.tour)) }); d += w; } });
  for (const [k, l] of par) {
    const m = k % MODELES, { absorbe, chemin } = VARIETES[Math.floor(k / MODELES)], t = new T.Color(absorbe);
    const im = new T.InstancedMesh(geos[m], new T.ShaderMaterial({ vertexShader: SOMMET, fragmentShader: PIXEL, uniforms: { ciel: { value: ciel }, plans: { value: mods[m].plans.map(P => new T.Vector4(P.n.x, P.n.y, P.n.z, P.d)) }, lueur: { value: t }, sig: { value: new T.Vector3(...[t.r, t.g, t.b].map(x => -Math.log(Math.max(.012, x)) / chemin)) } } }), l.length);
    im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(l.length * 3).fill(1), 3); im.frustumCulled = false; im.userData.l = l; groupe.add(im); l.forEach((p, j) => pieces.push({ ...p, im, j }));
  }
  const NU = 60, NV = 130, roche = new T.PlaneGeometry(1, 1, NV, NU * 2), rp = roche.attributes.position;
  const pierre = new T.Mesh(roche, new T.MeshStandardMaterial({ color: '#2c2630', roughness: .8, metalness: .1, flatShading: true, side: T.DoubleSide, envMapIntensity: .55 })); pierre.frustumCulled = false; groupe.add(pierre);
  const poserRoche = S => { let i = 0; for (let u = 0; u <= NU * 2; u++) for (let v = 0; v <= NV; v++) {
    const ph = v / NV * Math.PI * 2, bas = u > NU, k = bas ? (NU * 2 - u) / NU : u / NU, p = profil(k * S * (1 + .05 * Math.sin(ph * 3 + 1) + .03 * Math.sin(ph * 7))), x = p.x * Math.cos(ph), z = p.x * Math.sin(ph), b = relief(x * 3.1, p.y * 3.1 + (bas ? 5 : 0), z * 3.1);
    rp.setXYZ(i++, x * (bas ? 1 - .1 * Math.max(0, b) : 1), p.y - .1 + (bas ? -(.35 + .2 * S) * Math.sqrt(Math.max(0, 1 - k ** 4)) * (1 + .3 * b) - .06 : .14 * b * .35), z * (bas ? 1 - .1 * Math.max(0, b) : 1)); }
    rp.needsUpdate = true; roche.computeVertexNormals(); };
  const M4 = new T.Matrix4(), E = new T.Vector3(), C = new T.Color(); let vue = -1;
  // étendue de la roche quand t grains sont posés : elle s'élargit doucement avec chaque touffe
  const etendue = t => { let S = .75; for (const c of pousse) { if (t <= c.a) break; const u = Math.min(1, (t - c.a) / c.n); S = Math.max(S, S + (c.s + .55 - S) * u); } return S; };
  return { groupe, total: a, pieces,
    cadre(t) { const S = etendue(t), p = profil(S), bas = p.y - .35 - .1 * S; return { r: Math.max(1.35, p.x + .95, (HAUT - bas) * .66), y: (HAUT + bas) / 2 }; },
    poser(t, chap) {
      const S = etendue(t); if (Math.abs(S - vue) > .012) { vue = S; poserRoche(S); }
      for (const p of pieces) { const u = Math.min(1, Math.max(0, (t - p.a) / p.w)); p.im.setMatrixAt(p.j, M4.compose(p.p, p.q, E.setScalar(Math.max(1e-5, p.e * (1 - (1 - u) ** 3))))); p.im.setColorAt(p.j, C.setScalar(chap !== null && pousse[p.i].chap !== chap ? .16 : 1)); }
      for (const m of groupe.children) if (m.isInstancedMesh) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.boundingSphere = null; }
    } };
}
const cadrer = (A, G, c) => { A.pivot.scale.setScalar(1.8 / c.r); G.groupe.position.y = -c.y; };

/** Une géode vivante dans la boîte donnée : elle tourne seule, on la fait tourner au doigt. toucher(i) : la couche touchée. */
export function vivante(boite, { graine, couches, t, calme = false, tactile = true, toucher }) {
  const canevas = document.createElement('canvas'); canevas.style.cssText = `position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:${tactile ? 'none' : 'pan-y'};cursor:grab`; canevas.setAttribute('aria-hidden', 'true');
  const A = atelier(canevas), G = geode(graine, couches, A.ciel); A.pivot.add(G.groupe); boite.append(canevas);
  const o = new OrbitControls(A.cam, canevas); o.enableDamping = !calme; o.enablePan = false; o.enableZoom = tactile; o.minDistance = 2.4; o.maxDistance = 11; if (!tactile) canevas.style.touchAction = 'pan-y';
  let ici = t ?? G.total, but = ici, vit = 0, chap = null, sale = true, raf = 0, avant = 0, vu = true, main = -1e9, lents = 0, c = { ...G.cadre(ici) }, encore = 0;
  const dessiner = n => {
    raf = 0; if (!vu || document.hidden) return; const reel = (n - avant) / 1000, dt = Math.min(.05, Math.max(0, reel)); avant = n;
    if (vit) { ici = vit > 0 ? Math.min(but, ici + vit * dt) : but; if (ici === but) vit = 0; sale = true; }
    if (sale) { sale = false; G.poser(ici, chap); encore = 40; }
    const x = G.cadre(ici), k = calme ? 1 : 1 - Math.exp(-dt * 3); c.r += (x.r - c.r) * k; c.y += (x.y - c.y) * k; cadrer(A, G, c);
    if (!calme && n - main > 2500) A.pivot.rotation.y += dt * .16;
    o.update(); A.peindre();
    if (reel > .045 && reel < .5) { if (++lents > 40 && (A.halo || A.dpr > 1)) { if (A.dpr <= 1.3) A.halo = false; A.taille(boite.clientWidth, boite.clientHeight, Math.max(1, A.dpr - .35)); lents = 0; } } else lents = Math.max(0, lents - 1);   // appareil lent : image moins fine
    if (!calme || vit || encore-- > 0) lancer();
  };
  const lancer = () => { if (!raf) raf = requestAnimationFrame(dessiner); };
  const ro = new ResizeObserver(() => { const w = boite.clientWidth, h = boite.clientHeight; if (w && h) { A.taille(w, h, Math.min(2, A.dprMax ||= window.devicePixelRatio || 1)); encore = 2; lancer(); } }), io = new IntersectionObserver(e => { vu = e[0].isIntersecting; lancer(); });
  let appui = null; const bas = e => { appui = [e.clientX, e.clientY]; main = performance.now(); }, haut = e => {
    main = performance.now(); if (!appui || !toucher || Math.hypot(e.clientX - appui[0], e.clientY - appui[1]) > 6) return; const b = canevas.getBoundingClientRect(), R = new T.Raycaster();
    R.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), A.cam); const h = R.intersectObjects(G.groupe.children)[0]; if (h?.object.isInstancedMesh) toucher(h.object.userData.l[h.instanceId].i); };
  canevas.addEventListener('pointerdown', bas); canevas.addEventListener('pointerup', haut); o.addEventListener('change', () => { if (calme) { encore = 2; lancer(); } }); document.addEventListener('visibilitychange', lancer); ro.observe(boite); io.observe(boite);
  return {
    montrer(x) { ici = but = x; vit = 0; sale = true; lancer(); },
    pousser(de, a, duree) { if (calme) { this.montrer(a); return; } ici = de; but = a; vit = Math.max(1e-3, a - de) / duree; sale = true; lancer(); },
    eclairer(x) { chap = x; sale = true; lancer(); },
    fermer() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', lancer); o.dispose(); A.fermer(); canevas.remove(); } };
}

// Images fixes (cartes, vitrine) : un seul écran de rendu pour toutes, sinon le navigateur manque de contextes 3D. Fermé quand il ne sert plus.
let studio = null, repos = 0;
export function photo(dest, { graine, couches }) {
  clearTimeout(repos); repos = setTimeout(() => { studio?.fermer(); studio = null; }, 4000);
  studio ||= atelier(document.createElement('canvas')); const A = studio, w = dest.clientWidth, h = dest.clientHeight, d = Math.min(2, window.devicePixelRatio || 1); if (!w || !h) return;
  const G = geode(graine, couches, A.ciel); A.pivot.add(G.groupe); A.taille(w, h, d); G.poser(G.total, null); cadrer(A, G, G.cadre(G.total)); A.peindre();
  dest.width = Math.round(w * d); dest.height = Math.round(h * d); dest.getContext('2d').drawImage(A.rendu.domElement, 0, 0, dest.width, dest.height); A.pivot.remove(G.groupe); jeter(G.groupe);
}
