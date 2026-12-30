// La géode en trois dimensions (three.js), chargée seulement quand on l'affiche. Formes : formes.js ; écrans : ../Cristal.jsx.
// fond « nuit » : plein écran, tableau, fin de séance. fond « clair » : la géode est posée directement sur la page blanche (canevas transparent).
import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { Pass, FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { VARIETES } from '../cristalModele.js';
import { cristaux, touffes, cubes, coquille, profil, MODELES } from './formes.js';

const Y = new T.Vector3(0, 1, 0), HAUT = 1.75, GRAINS = 80, QUEUE = 18;
const bruit = (x, y, z) => Math.sin(x * 1.7 + 1.3) * Math.sin(y * 2.1 + .7) * Math.sin(z * 1.9 + 2.1) + .5 * Math.sin(x * 4.3 + z * 2.2) * Math.sin(y * 3.9 - x * 1.1) + .25 * Math.sin(x * 9.1 + y * 3) * Math.sin(z * 8.3 - y * 5);
const relief = (x, y, z) => bruit(x * 1.6, y * 1.6, z * 1.6) + .4 * bruit(x * 3.5 + 2, y * 3.9, z * 3.2) + .25 * bruit(z * 6, x * 5.5, y * 5.8);
const borne = x => Math.min(1, Math.max(0, x)), lisse = (a, b, x) => { x = borne((x - a) / (b - a)); return x * x * (3 - 2 * x); };

// Lumière suivie dans le cristal : réfraction à l'entrée (indice 1,54), réflexions internes, partielles ou totales, sur les vraies faces,
// et couleur par absorption le long du chemin (loi de Beer-Lambert). À la sortie, on voit le studio et les cristaux voisins (« avant » : l'image précédente).
const SOMMET = `varying vec3 vP, vN, vC, vT; varying float vE, vS; varying mat3 vR;
  void main() { mat4 M = modelMatrix * instanceMatrix; float e = max(length(M[0].xyz), 1e-6); mat3 R = mat3(M) / e;
    vP = position; vN = normal; vE = e; vR = R; vC = transpose(R) * (cameraPosition - M[3].xyz) / e; vT = instanceColor; vS = fract(sin(dot(instanceMatrix[3].xyz, vec3(12.9, 78.2, 37.7))) * 4375.5); gl_Position = projectionMatrix * viewMatrix * M * vec4(position, 1.); }`;
const PIXEL = `uniform samplerCube ciel; uniform sampler2D avant; uniform vec2 ecran; uniform vec4 plans[13]; uniform vec3 sig, lueur; uniform float haut, feu, trans, clair; varying vec3 vP, vN, vC, vT; varying float vE, vS; varying mat3 vR;
  vec3 env(vec3 d) { d = vR * d; return textureLod(ciel, vec3(-d.x, d.yz), 1.).rgb; }
  vec3 dehors(vec3 d) {
    vec3 w = vR * d, v = (viewMatrix * vec4(w, 0.)).xyz, e = textureLod(ciel, vec3(-w.x, w.yz), 1.).rgb; vec4 q = texture2D(avant, gl_FragCoord.xy / ecran + v.xy * .13);
    vec3 b = min(q.rgb, vec3(1.1)) * .95; b = mix(b, mix(vec3(1.05, 1.1, 1.2), b, clamp(q.a, 0., 1.)), clair); return mix(e, b + e * .1, smoothstep(.05, -.45, v.z) * .8 * trans); }
  float fres(float c) { return .0452 + .9548 * pow(1. - clamp(c, 0., 1.), 5.); }
  float nuage(vec3 p) { p += vS * 9.; return .5 + .25 * sin(p.x * 3.1 + 2. * sin(p.y * 1.7)) + .25 * sin(p.z * 3.7 + 2.2 * sin(p.x * 2.1 + p.y)); }
  void main() {
    vec3 n = normalize(vN), D = normalize(vP - vC), face = n; float bord = 1e5; vec3 nb = n;
    for (int i = 1; i < 13; i++) { float g = plans[i].w - dot(plans[i].xyz, vP); if (dot(plans[i].xyz, n) < .995 && g < bord) { bord = g; nb = plans[i].xyz; } }
    float arete = 1. - smoothstep(0., .045, bord);   // arêtes à peine émoussées : elles accrochent la lumière
    if (abs(n.y) < .2) n = normalize(n + vec3(0., .024 * smoothstep(.14, .4, vE) * sin(vP.y * 31. + sin(vP.y * 7.) * 3.), 0.));   // stries horizontales du prisme
    float F = fres(-dot(D, n)); vec3 col = env(reflect(D, n)) * F * 1.25, d = refract(D, n, 1. / 1.54), P = vP, thr = vec3(1. - F);
    for (int k = 0; k < 5; k++) {
      float t = 1e5; vec3 m = vec3(0., 1., 0.); bool pied = false;
      for (int i = 0; i < 13; i++) { float v = dot(plans[i].xyz, d); if (v > 1e-4) { float u = (plans[i].w - dot(plans[i].xyz, P)) / v; if (u < t) { t = max(u, 0.); m = plans[i].xyz; pied = i == 0; } } }
      if (k < 2) {   // voiles laiteux près du pied ; dans certains cristaux, une fracture irisée (interférences dans une lame mince)
        for (int j = 1; j < 4; j++) { vec3 q = P + d * t * float(j) * .25; col += thr * smoothstep(.62, .95, nuage(q)) * (1. - smoothstep(.1, .75, q.y / haut)) * (.2 + .8 * lueur) * .09; }
        vec3 nf = normalize(vec3(sin(vS * 40.), .8, cos(vS * 40.))); float w = (haut * (.35 + .3 * vS) * nf.y - dot(nf, P)) / dot(nf, d); vec3 q = P + d * w;
        if (w > 0. && w < t && vS > .45) { float z = 1. - smoothstep(.45, .62, length(q.xz) + .25 * nuage(q * 2.)); vec3 ir = .5 + .5 * cos(6.283 * vec3(1., 1.2, 1.45) * (abs(dot(nf, d)) * 1.6 + nuage(q) * 1.3)); col += thr * ir * ir * z * .3; }
      }
      float y = clamp((P.y + d.y * t * .5) / haut, 0., 1.); P += d * t; thr *= exp(-sig * min(t, 6.) * mix(.5, 1.3, smoothstep(.05, .85, y)));   // couleur plus dense vers la pointe
      if (pied) { col += thr * (lueur * .8 + .08); thr = vec3(0.); break; }   // le pied, laiteux, renvoie la lumière
      vec3 o = refract(d, -m, 1.54);
      if (dot(o, o) > .5) { float R = fres(dot(o, m)); col += thr * (1. - R) * dehors(o); thr *= R; }
      d = reflect(d, m);
    }
    col += thr * env(d) * .6 + lueur * .025 + arete * (env(reflect(D, normalize(face + nb))) * .3 + lueur * .1);
    col *= mix(.3, 1.08, smoothstep(0., 1.7, vP.y)) * feu;
    gl_FragColor = vec4(col * vT, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
// Studios : ambiance, puis panneaux lumineux (ou sombres) [couleur, force, position, largeur, hauteur]
const STUDIOS = {
  nuit: ['#75688f', [['#fff', 9, [-5, 6, 4], 3, 6], ['#ffe2c0', 7, [6, 3, 3], 2, 7], ['#b9a4ff', 6, [0, 2, -7], 8, 2], ['#fff', 12, [1, 9, 0], 4, 4], ['#7fc8ff', 4, [-7, -1, -3], 2, 5]]],
  clair: ['#c9d3e6', [['#fff', 7, [-5, 6, 4], 4, 6], ['#fff4e6', 5, [6, 3, 3], 2, 7], ['#fff', 5, [0, 2, -7], 9, 3], ['#fff', 9, [1, 9, 0], 5, 5], ['#22304f', 1, [-3.5, 0, 6.5], 1.6, 7], ['#1d2a48', 1, [7, -1, -2], 3, 6], ['#2b3a5c', 1, [-7, 0, -2], 2.4, 7], ['#8ea0c2', 1, [0, -7, 0], 12, 12]]],
  or: ['#4a3f2c', [['#fff', 5, [-5, 5, 4], 3, 5], ['#fff1d0', 3.5, [5, 1, 4], 1.2, 8], ['#fff', 3, [0, 1, 7], 7, 1], ['#ffe9b8', 3, [-6, -2, 3], 1.5, 6], ['#fff', 5, [1, 8, 0], 4, 3], ['#fff', 3, [4, -3, 5], 3, 1], ['#1a1208', 1, [2, 3, 6], 3, 2], ['#ffe2a8', 3, [0, 2, -7], 8, 2], ['#120c04', 1, [0, -7, 0], 9, 9]]] };
const jeter = o => o.traverse(x => { x.geometry?.dispose(); [x.material].flat().forEach(m => { m?.map?.dispose(); m?.dispose(); }); });
const quad = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
/** Garde l'image en demi-taille : à l'image suivante, les quartz y lisent ce qui se trouve derrière eux. */
class Copie extends Pass {
  constructor() { super(); this.needsSwap = false; this.rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }); this.q = new FullScreenQuad(new T.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: quad, fragmentShader: 'uniform sampler2D t; varying vec2 u; void main() { gl_FragColor = min(texture2D(t, u), vec4(4.)); }', depthTest: false, depthWrite: false })); }
  setSize(w, h) { this.rt.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1)); }
  render(r, _, lu) { this.q.material.uniforms.t.value = lu.texture; r.setRenderTarget(this.rt); this.q.render(r); }
  dispose() { this.rt.dispose(); this.q.material.dispose(); this.q.dispose(); }
}
// Lumières ajoutées à l'image. Avec alpha 0 elles s'additionnent ; sur fond clair, elles recouvrent.
const MELANGE = { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor };
const ETOILE = `uniform float clair; varying float vA; varying vec3 vCo; void main() { vec2 q = gl_PointCoord * 2. - 1.; float r = length(q), b = max(0., 1. - abs(q.x)) * exp(-abs(q.y) * 34.) + max(0., 1. - abs(q.y)) * exp(-abs(q.x) * 34.);
  gl_FragColor = vec4(vCo * vA * (exp(-r * r * 26.) * 1.6 + exp(-r * 5.) * .22 + b * b * .9) * smoothstep(1., .7, r), 0.); if (clair > .5) { float a = clamp(vA * (exp(-r * r * 16.) * 1.2 + b * b * .8), 0., 1.); gl_FragColor = vec4(vCo * a, a); } }`;
const FLOU = 'varying float vA; varying vec3 vCo; void main() { float r = length(gl_PointCoord * 2. - 1.); gl_FragColor = vec4(vCo * vA * (exp(-r * r * 7.) - .001) * smoothstep(1., .8, r), 0.); }';
const POINT = 'attribute float ta, al; attribute vec3 co; uniform float px; varying float vA; varying vec3 vCo; void main() { vA = al; vCo = co; vec4 p = modelViewMatrix * vec4(position, 1.); gl_PointSize = al > .002 ? ta * px / -p.z : 0.; gl_Position = projectionMatrix * p; }';
const HASARD = 'float ha(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5); }';
/** Roche sombre, avec de minuscules paillettes qui s'allument quand elle tourne. fonte : la fait disparaître grain par grain. */
function matierePierre(o, fonte = null) {
  const m = new T.MeshStandardMaterial({ color: '#1d1822', roughness: .85, metalness: .05, flatShading: true, envMapIntensity: .5, side: T.DoubleSide, ...o });
  m.onBeforeCompile = x => { if (fonte) x.uniforms.fonte = fonte; x.vertexShader = x.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position;');
    x.fragmentShader = x.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vL; uniform float fonte; ${HASARD}`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float hg = ha(floor(vL * 70.)); totalEmissiveRadiance += vec3(1., .92, .85) * step(.955, hg) * smoothstep(.42, .1, length(fract(vL * 70.) - .5)) * pow(abs(sin(hg * 991. + dot(normalize(vViewPosition), vec3(9., 13., 7.)) * 3. + dot(mat3(viewMatrix) * vec3(1., 0., 0.), vec3(5.)))), 14.) * 2.2;
      diffuseColor.rgb *= .7 + .6 * smoothstep(-.6, .8, sin(vL.x * 7. + 2. * sin(vL.y * 9.)) * sin(vL.z * 8. + 2. * sin(vL.x * 5.)));
      ${fonte ? 'float nf = ha(floor(vL * 46.)) * .35 + .65 * (.5 + .25 * sin(vL.x * 9. + 3. * sin(vL.y * 5.)) + .25 * sin(vL.z * 8. + 2. * sin(vL.x * 6.))); if (nf < fonte * 1.06 - .03) discard; totalEmissiveRadiance += vec3(1., .55, 1.6) * 2.5 * (1. - smoothstep(0., .07, nf - fonte * 1.06 + .03)) * step(.001, fonte);' : ''}`); };
  return m;
}

/** Un écran de rendu : studio, caméra, halo, sol. L'appelant fournit le canevas et doit appeler fermer(). */
function atelier(canevas, fond = 'nuit') {
  const clair = fond === 'clair', rendu = new T.WebGLRenderer({ canvas: canevas, antialias: true, alpha: true, powerPreference: 'high-performance' }); rendu.setClearColor(0, 0); rendu.toneMapping = T.ACESFilmicToneMapping; rendu.toneMappingExposure = clair ? 1.12 : 1;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 100), pivot = new T.Group(), lampe = new T.DirectionalLight('#fff', 1.6);
  lampe.position.set(-4, 6, 5); scene.add(pivot, lampe); cam.position.set(0, Math.sin(.42) * 6.4, Math.cos(.42) * 6.4); cam.lookAt(0, 0, 0);
  const pm = new T.PMREMGenerator(rendu), cube = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
  const eclairage = ([amb, lampes], cible) => { const s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.MeshBasicMaterial({ color: amb, side: T.BackSide })));
    for (const [c, f, p, w, h] of lampes) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(f), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); }
    const air = pm.fromScene(s, .012); if (cible) { const tm = rendu.toneMapping; rendu.toneMapping = T.NoToneMapping; new T.CubeCamera(.1, 50, cible).update(rendu, s); rendu.toneMapping = tm; } jeter(s); return air; };
  const air = eclairage(STUDIOS[fond], cube), or = eclairage(STUDIOS.or); pm.dispose(); scene.environment = air.texture;
  let decor = null; if (!clair) { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), g = x.createRadialGradient(256, 215, 10, 256, 250, 330); g.addColorStop(0, '#21163a'); g.addColorStop(1, '#050309'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); decor = new T.CanvasTexture(c); decor.colorSpace = T.SRGBColorSpace; scene.background = decor; }
  const cible = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }), compo = new EffectComposer(rendu, cible), copie = new Copie(), halo = new UnrealBloomPass(new T.Vector2(256, 256), .34, .55, 1); halo.enabled = !clair;
  const passes = [new RenderPass(scene, cam), copie, halo, new OutputPass()]; passes.forEach(p => compo.addPass(p));
  const U = { ciel: { value: cube.texture }, avant: { value: copie.rt.texture }, ecran: { value: new T.Vector2(1, 1) }, trans: { value: 1 }, clair: { value: clair ? 1 : 0 }, feu: { value: 1 } }, px = { value: 1 };
  // sol mat : l'ombre de la pierre et des taches de lumière colorée, une par touffe (la lumière a traversé les quartz)
  const lueurs = document.createElement('canvas'); lueurs.width = lueurs.height = 256; const lx = lueurs.getContext('2d'), tl = new T.CanvasTexture(lueurs); tl.colorSpace = T.SRGBColorSpace;
  const sol = new T.Mesh(new T.PlaneGeometry(8, 8), new T.ShaderMaterial({ ...MELANGE, uniforms: { l: { value: tl }, clair: U.clair }, vertexShader: 'varying vec2 vU; varying vec3 vL; void main() { vU = uv; vL = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D l; uniform float clair; varying vec2 vU; varying vec3 vL; float ha(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
      float br(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(ha(i), ha(i + vec2(1., 0.)), f.x), mix(ha(i + vec2(0., 1.)), ha(i + 1.), f.x), f.y); }
      void main() { float r = length(vL.xy), bord = 1. - smoothstep(mix(2.4, 1.7, clair), mix(3.9, 2.75, clair), r), g = .75 + .3 * br(vL.xy * 7.) + .2 * br(vL.xy * 31.), pied = exp(-pow(r / 1.02, 4.));
        vec3 c = texture2D(l, vU).rgb * bord, nuit = (vec3(.075, .06, .115) * exp(-r * r * .13) * bord + c * .42) * g * (1. - .9 * pied);
        float om = .42 * pied + .15 * exp(-pow(r / 1.45, 2.)), a = clamp(om + max(c.r, max(c.g, c.b)) * .36, 0., .85) * bord;
        gl_FragColor = mix(vec4(nuit, .6 * pied), vec4((vec3(.10, .12, .2) * om * .6 + c * .33) * bord, a), clair); }` })); sol.rotation.x = -Math.PI / 2; sol.renderOrder = -1; const socle = new T.Group(); socle.add(sol); scene.add(socle);
  const nuee = (n, pixel) => { const g = new T.BufferGeometry(); for (const [k, d] of [['position', 3], ['co', 3], ['ta', 1], ['al', 1]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(n * d), d)); const o = new T.Points(g, new T.ShaderMaterial({ ...MELANGE, uniforms: { px, clair: U.clair }, vertexShader: POINT, fragmentShader: pixel })), a = g.attributes; o.frustumCulled = false;
    o.poser = (i, p, c, ta, al) => { a.position.setXYZ(i, p.x, p.y, p.z); a.co.setXYZ(i, c.r, c.g, c.b); a.ta.setX(i, ta); a.al.setX(i, al); }; o.fait = () => { for (const k in a) a[k].needsUpdate = true; }; return o; };
  const A = { rendu, scene, cam, pivot, socle, U, or: or.texture, clair, nuee, halo: true, dpr: 1,
    taille(w, h, dpr) { A.dpr = dpr; rendu.setPixelRatio(dpr); rendu.setSize(w, h, false); compo.setPixelRatio(dpr); compo.setSize(w, h); cam.aspect = w / h; cam.fov = w < h ? 2 * Math.atan(Math.tan(16 * Math.PI / 180) * h / w) * 180 / Math.PI : 32; cam.updateProjectionMatrix(); rendu.getDrawingBufferSize(U.ecran.value); px.value = U.ecran.value.y / Math.tan(cam.fov * Math.PI / 360) / 2; },
    eclairerSol(taches, ech) { lx.globalCompositeOperation = 'source-over'; lx.fillStyle = '#000'; lx.fillRect(0, 0, 256, 256); lx.globalCompositeOperation = 'lighter';
      for (const { x, z, u, c } of taches) { const d = Math.hypot(x, z) || 1e-3, f = Math.max(d, 1.1) / d * 1.28 * ech * 32, X = 128 + x * f, Z = 128 + z * f, r = 30 * Math.sqrt(u), g = lx.createRadialGradient(X, Z, 0, X, Z, r), q = a => `${c}${Math.round(a * 255).toString(16).padStart(2, '0')}`; g.addColorStop(0, q(.5)); g.addColorStop(.4, q(.22)); g.addColorStop(1, q(0)); lx.fillStyle = g; lx.fillRect(X - r, Z - r, 2 * r, 2 * r); } tl.needsUpdate = true; },
    peindre() { U.trans.value = A.halo ? 1 : 0; if (A.halo) compo.render(); else rendu.render(scene, cam); },
    fermer() { jeter(scene); passes.forEach(p => p.dispose?.()); compo.dispose(); cube.dispose(); air.dispose(); or.dispose(); tl.dispose(); decor?.dispose(); rendu.dispose(); rendu.forceContextLoss(); } };
  return A;
}

/** La géode d'une classe. couches : { n, rang, v, chap }, dans l'ordre où elles poussent ; rang : leur place, fixée une fois pour toutes. etoiles : [{ chap, e }], la pyrite. */
function geode(graine, couches, etoiles, A) {
  const mods = cristaux(graine), parRang = [...couches].sort((a, b) => a.rang - b.rang), places = touffes(graine, parRang, mods), groupe = new T.Group(), par = new Map(), pieces = [], pointes = [];
  const geos = mods.map(m => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(m.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(m.nor, 3)); return g; });
  let a = 0; const pousse = couches.map(c => { const l = places[parRang.indexOf(c)], o = { a, n: c.n, chap: c.chap, s: l.s, coul: VARIETES[c.v].coul, bouts: l.cristaux.map(x => x.pos.clone().addScaledVector(x.axe, mods[x.m].haut * x.e * .8)) }; a += c.n; return o; }), total = a;
  couches.forEach((c, i) => { let d = pousse[i].a; for (const x of places[parRang.indexOf(c)].cristaux) {
    const k = c.v * MODELES + x.m, w = c.n * x.part; if (!par.has(k)) par.set(k, []);
    par.get(k).push({ i, chap: c.chap, a: d, w: Math.max(w, Math.min(2, c.n)), p: x.pos, e: x.e, q: new T.Quaternion().setFromUnitVectors(Y, x.axe).multiply(new T.Quaternion().setFromAxisAngle(Y, x.tour)) });
    if (x.e > .14) pointes.push({ p: x.pos.clone().addScaledVector(x.axe, mods[x.m].haut * x.e), fin: d + w, chap: c.chap }); d += w; } });
  const maille = (geo, mat, l) => { const im = new T.InstancedMesh(geo, mat, l.length); im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(l.length * 3).fill(1), 3); im.frustumCulled = false; im.userData.l = l; groupe.add(im); l.forEach((p, j) => pieces.push({ ...p, im, j })); };
  for (const [k, l] of par) {
    const m = k % MODELES, { absorbe, chemin } = VARIETES[Math.floor(k / MODELES)], t = new T.Color(absorbe);
    maille(geos[m], new T.ShaderMaterial({ vertexShader: SOMMET, fragmentShader: PIXEL, uniforms: { ...A.U, haut: { value: mods[m].haut }, plans: { value: mods[m].plans.map(P => new T.Vector4(P.n.x, P.n.y, P.n.z, P.d)) }, lueur: { value: t }, sig: { value: new T.Vector3(...[t.r, t.g, t.b].map(x => -Math.log(Math.max(.012, x)) / chemin)) } } }), l);
  }
  // Pyrite : un amas s'éclaire avec ses quartz. Un amas pousse avec sa touffe ; un chapitre sans touffe arrive à la fin.
  const rangs = new Map(parRang.map((c, i) => [i, couches.indexOf(c)])), dep = new Map(), lc = cubes(graine, parRang, etoiles, places).map(c => {
    const i = rangs.get(c.i) ?? -1, b = pousse[i] || { a: Math.max(0, total - 2), n: Math.min(2, total) }, d = dep.get(i) ?? b.a, w = b.n * c.part; if (i >= 0) dep.set(i, d + w);
    return { i, chap: c.chap, etoile: true, a: d, w: i < 0 ? b.n : Math.max(w, Math.min(2, b.n)), p: c.pos, e: c.e, q: new T.Quaternion().setFromUnitVectors(Y, c.axe).multiply(new T.Quaternion().setFromEuler(new T.Euler(c.incl[0], c.tour, c.incl[1]))) }; });
  if (lc.length) {
    const g = new T.BoxGeometry(1, 1, 1, 4, 4, 4), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.set(n.getX(i) * .8 + p.getX(i) * .4, n.getY(i) * .8 + p.getY(i) * .4, n.getZ(i) * .8 + p.getZ(i) * .4).normalize(); n.setXYZ(i, v.x, v.y, v.z); }   // faces à peine bombées : les reflets glissent
    const m = new T.MeshStandardMaterial({ color: '#eedc96', metalness: 1, roughness: .16, envMap: A.or, envMapIntensity: A.clair ? 1.7 : 1 });
    m.onBeforeCompile = o => {   // stries des faces de la pyrite, perpendiculaires d'une face à sa voisine
      o.vertexShader = o.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL, vNL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position; vNL = step(.49, abs(position)) * step(.75, abs(normal));');
      o.fragmentShader = o.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL, vNL;').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat cS = abs(vNL.x) > .5 ? vL.y : abs(vNL.y) > .5 ? vL.z : vL.x, st = sin(cS * 44. + 2.5 * sin(cS * 17.)); roughnessFactor += .035 * st; diffuseColor.rgb *= .985 + .015 * st;'); };
    maille(g, m, lc);
  }
  const NU = 60, NV = 130, roche = new T.PlaneGeometry(1, 1, NV, NU * 2), rp = roche.attributes.position;
  const pierre = new T.Mesh(roche, matierePierre(A.clair ? { color: '#4b4352' } : {})); pierre.frustumCulled = false; groupe.add(pierre);
  let bas = 0; const poserRoche = S => { let i = 0; bas = 0; for (let u = 0; u <= NU * 2; u++) for (let v = 0; v <= NV; v++) {
    const ph = v / NV * Math.PI * 2, sous = u > NU, k = sous ? (NU * 2 - u) / NU : u / NU, p = profil(k * S * (1 + .05 * Math.sin(ph * 3 + 1) + .03 * Math.sin(ph * 7))), x = p.x * Math.cos(ph), z = p.x * Math.sin(ph), b = relief(x * 3.1, p.y * 3.1 + (sous ? 5 : 0), z * 3.1), f = sous ? 1 - .1 * Math.max(0, b) : 1;
    const y = p.y - .1 + (sous ? -(.35 + .2 * S) * Math.sqrt(Math.max(0, 1 - k ** 4)) * (1 + .3 * b) - .06 : .14 * b * .35); if (y < bas) bas = y; rp.setXYZ(i++, x * f, y, z * f); }
    rp.needsUpdate = true; roche.computeVertexNormals(); };
  const M4 = new T.Matrix4(), E = new T.Vector3(), C = new T.Color(), marge = lc.length ? .8 : .55, S0 = pousse.length ? .75 : .7 + .55 * Math.sqrt(etoiles.length); let vue = -1;
  // étendue de la roche quand t grains sont posés : elle s'élargit doucement avec chaque touffe
  const etendue = t => { let S = S0; for (const c of pousse) { if (t <= c.a) break; const u = Math.min(1, (t - c.a) / c.n); S = Math.max(S, S + (c.s + marge - S) * u); } return S; };
  const part = (p, t) => (p.w > 0 ? borne((t - p.a) / p.w) : 1);
  return { groupe, total, pieces, pointes, pousse, sol: () => bas,
    cadre(t) { const S = etendue(t), p = profil(S), fond = p.y - .35 - .1 * S; return { r: Math.max(1.35, p.x + .95, (HAUT - fond) * .66), y: (HAUT + fond) / 2 }; },
    taches: (t, chap) => pousse.map((c, i) => ({ x: c.bouts[0].x, z: c.bouts[0].z, u: chap !== null && c.chap !== chap ? 0 : part({ a: c.a, w: c.n }, t), c: c.coul, i })).filter(x => x.u > 0),
    poser(t, chap) {
      const S = etendue(t); if (Math.abs(S - vue) > .012) { vue = S; poserRoche(S); }
      for (const p of pieces) { p.im.setMatrixAt(p.j, M4.compose(p.p, p.q, E.setScalar(Math.max(1e-5, p.e * (1 - (1 - part(p, t)) ** 3))))); p.im.setColorAt(p.j, C.setScalar(chap !== null && p.chap !== chap ? .16 : 1)); }
      for (const m of groupe.children) if (m.isInstancedMesh) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.boundingSphere = null; }
    } };
}
const cadrer = (A, G, c) => { const k = 1.8 / c.r; A.pivot.scale.setScalar(k); G.groupe.position.y = -c.y; A.socle.position.y = (G.sol() - c.y) * k + .04; A.socle.rotation.y = A.pivot.rotation.y; };

/** La mise en scène de nuit : faisceau, poussières, scintillements, grains de lumière qui volent, pierre qui s'ouvre. */
function spectacle(A, G) {
  const blanc = new T.Color('#fff'), P = new T.Vector3(), Q = new T.Vector3(), R = new T.Vector3(), O = new T.Vector3(), NP = 150, NE = 60, eclairs = [], eclats = A.nuee(NE, ETOILE), vol = A.nuee(GRAINS * QUEUE, ETOILE); G.groupe.add(eclats); A.scene.add(vol); vol.visible = false;
  let poudre = null, rai = null, coques = null, coeur = null, lampe = null, fonte = null, ouvre = -1, grains = null, h = 0; const pluie = Array.from({ length: NP }, () => [Math.random() * 6.28, .4 + Math.random() * 2.9, Math.random() * 4.6, .05 + Math.random() * .1, Math.random() * 6.28]);
  if (!A.clair) {
    poudre = A.nuee(NP, FLOU); A.scene.add(poudre);
    rai = new T.Mesh(new T.CylinderGeometry(.35, 2.7, 6.4, 64, 1, true), new T.ShaderMaterial({ ...MELANGE, uniforms: { h: { value: 0 } }, vertexShader: 'varying vec2 vU; varying vec3 vN, vV; void main() { vU = uv; vN = normalMatrix * normal; vec4 p = modelViewMatrix * vec4(position, 1.); vV = -p.xyz; gl_Position = projectionMatrix * p; }',
      fragmentShader: 'uniform float h; varying vec2 vU; varying vec3 vN, vV; void main() { float f = pow(abs(dot(normalize(vN), normalize(vV))), 2.6), r = .8 + .2 * sin(vU.x * 44. + h * .25) * sin(vU.x * 17. - h * .17); gl_FragColor = vec4(vec3(.72, .66, 1.) * f * r * .03 * smoothstep(0., .5, vU.y) * smoothstep(1., .8, vU.y), 0.); }' })); rai.position.set(-.5, 2, -.4); rai.rotation.z = .16; A.scene.add(rai);
  }
  const preparer = () => {
    fonte = { value: 0 }; const teintes = ['#5b5560', '#8a7a78', '#d9cfc6', '#a78fb4', '#efe6ee', '#7d6596', '#cdbbe0', '#5d4683'].map(c => new T.Color(c));
    coques = [1, -1].map(s => { const { pos, bande, idx } = coquille(s), g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(bande.flatMap(k => teintes[k].toArray()), 3)); g.setIndex(idx); g.computeVertexNormals(); const o = new T.Mesh(g, matierePierre({ vertexColors: true, color: '#8d8790', flatShading: false }, fonte)); o.userData.s = s; A.scene.add(o); return o; });
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 12; i++) { const a = i / 12; g.addColorStop(a, `rgba(${255 - 90 * a},${240 - 140 * a},255,${Math.exp(-a * a * 6) * (1 - a)})`); } x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    coeur = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); lampe = new T.PointLight('#c79bff', 0, 8, 1.4); lampe.position.set(0, .3, .6); coeur.position.y = .1; A.scene.add(coeur, lampe);
  };
  // 0 à 1,3 s : la pierre se fissure ; 1,3 à 3,6 s : elle s'ouvre, puis s'efface
  const ouverture = dt => {
    if (ouvre < 0) return; ouvre += dt; const x = ouvre, fend = lisse(.5, 1.4, x), ecart = lisse(1.35, 3.6, x), l = fend * (1 - lisse(1.8, 3.4, x)), t = x < 1.4 ? fend * .012 : 0, r = 1.84; fonte.value = lisse(2.5, 4.4, x);
    for (const o of coques) { const s = o.userData.s; o.visible = fonte.value < 1; o.scale.set(r, r * .92, r); o.position.set(s * (fend * .035 + ecart * 1.5) + Math.sin(x * 71) * t, Math.sin(x * 83) * t - ecart * .22 + .02, ecart * .25); o.rotation.set(0, -s * ecart * .35, -s * ecart * .62); }
    coeur.visible = l > .002; coeur.scale.setScalar(3 + ecart * 3); coeur.material.color.setScalar(l * 2.6); lampe.intensity = fend * (1 - lisse(2.4, 4.4, x)) * 26; A.U.feu.value = 1 + 2 * l;
    if (x > 4.5) { ouvre = -1; for (const o of [...coques, coeur, lampe]) { A.scene.remove(o); if (o !== lampe) jeter(o); } coques = null; A.U.feu.value = 1; }
  };
  return {
    ouvrir() { if (A.clair || coques) return; preparer(); ouvre = 0; ouverture(0); },
    /** Un grain de lumière par bonne réponse (80 au plus) part du bas de l'écran et vole jusqu'à une touffe des couches qui poussent entre de et a. */
    lancer(de, a) {
      const l = []; for (const c of G.pousse) { const n = Math.min(a, c.a + c.n) - Math.max(de, c.a); if (n > 0) for (let i = 0; i < n; i++) l.push(c); }
      const pas = Math.max(1, l.length / GRAINS), g = []; for (let i = 0; i < l.length; i += pas) { const c = l[Math.floor(i)]; g.push({ t0: i / l.length * Math.min(4.2, .6 + l.length * .13), d: 1.35 + Math.random() * .5, vers: c.bouts[Math.floor(Math.random() ** 2.2 * c.bouts.length)], x: (Math.random() - .5) * 3.6, w: (Math.random() - .5) * 2.4, h: .7 + Math.random() * 1.1, c: new T.Color(c.coul).lerp(blanc, A.clair ? 0 : .35) }); }
      grains = { t: 0, de, a, g }; if (g.length) return -Math.atan2(g[0].vers.x, g[0].vers.z); return null;   // angle où ces touffes nous font face
    },
    arreter() { grains = null; vol.visible = false; },
    /** Rend le nombre de grains arrivés à montrer, ou null si rien ne vole. */
    avancer(dt, t, chap) {
      h += dt; ouverture(dt); let vu = null;
      if (grains) { grains.t += dt; let k = 0, arrives = 0, reste = false; P.set(0, -1.25, -3.1).applyMatrix4(A.cam.matrixWorld); R.setFromMatrixColumn(A.cam.matrixWorld, 0); vol.visible = true;
        for (const g of grains.g) { const u = (grains.t - g.t0) / g.d; if (u >= 1) { arrives++; if (!g.la) { g.la = true; eclairs.push({ p: g.vers, c: g.c, v: 1 }); } } else reste = true; Q.copy(g.vers); G.groupe.localToWorld(Q);
          for (let q = 0; q < QUEUE; q++, k++) { const v = u - q * .0075; if (v <= 0 || v >= 1) { vol.poser(k, Q, blanc, 0, 0); continue; } const e = v * v * (3 - 2 * v), s = Math.sin(Math.PI * e); O.copy(P).addScaledVector(R, g.x * .55).lerp(Q, e).addScaledVector(R, s * g.w * .5 + Math.sin(v * 9 + g.x * 5) * .05 * (1 - e)); O.y += s * g.h * .55; vol.poser(k, O, g.c, (q ? .13 : .34) * (1 - q / QUEUE * .6), (q ? .34 : 1.5) * (1 - q / QUEUE) * lisse(0, .12, v)); } }
        while (k < GRAINS * QUEUE) vol.poser(k++, Q, blanc, 0, 0); vol.fait();
        const but = grains.de + (grains.a - grains.de) * (grains.g.length ? arrives / grains.g.length : 1); vu = Math.min(but, t + Math.max(but - t, .4) * dt * 4); if (!reste && but - vu < .05) { vu = grains.a; this.arreter(); } }
      let k = 0; A.cam.getWorldPosition(P);
      for (let i = eclairs.length - 1; i >= 0; i--) { const e = eclairs[i]; e.v -= dt * 1.7; if (e.v <= 0) eclairs.splice(i, 1); else if (k < 30) eclats.poser(k++, e.p, e.c, .75 * (1.3 - e.v), e.v * e.v * 1.6); }
      G.pointes.forEach((p, i) => { if (k >= NE || t < p.fin || (chap !== null && p.chap !== chap)) return; Q.copy(p.p).applyMatrix4(G.groupe.matrixWorld).sub(P).normalize(); const v = Math.max(0, Math.sin(Q.x * 95 + Q.y * 70 + A.pivot.rotation.y * 9 + i * 2.4 + h * .35)) ** 26; if (v > .02) eclats.poser(k++, p.p, blanc, .42 + .15 * (i % 3), v * 1.05); });
      while (k < NE) eclats.poser(k++, Q, blanc, 0, 0); eclats.fait();
      if (poudre) { pluie.forEach((g, i) => { const a = g[0] + h * g[3] * .5, y = -1.4 + (g[2] + h * g[3] * .5) % 4.6; Q.set(Math.cos(a) * g[1], y, Math.sin(a) * g[1]); const d = Math.abs(Q.x + .5 + (y - 2) * .16) / (1.5 - y * .3); poudre.poser(i, Q, blanc, .018 + g[3] * .17, (.1 + .5 * Math.exp(-d * d * 1.5)) * (.5 + .5 * Math.sin(h * .7 + g[4])) * .6); }); poudre.fait(); rai.material.uniforms.h.value = h; }
      return vu;
    } };
}

/** Une géode vivante dans la boîte donnée : elle tourne seule, on la fait tourner au doigt. toucher(i, chap) : la couche touchée ; chap : le chapitre d'un amas de pyrite, sinon null. fond : « nuit » ou « clair ». */
export function vivante(boite, { graine, couches, etoiles = [], t, calme = false, tactile = true, fond = 'nuit', toucher }) {
  const canevas = document.createElement('canvas'); canevas.style.cssText = `position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:${tactile ? 'none' : 'pan-y'};cursor:grab`; canevas.setAttribute('aria-hidden', 'true');
  const A = atelier(canevas, fond), G = geode(graine, couches, etoiles, A), S = spectacle(A, G); A.pivot.add(G.groupe); boite.append(canevas);
  if (fond === 'clair') A.cam.position.multiplyScalar(.84);
  const o = new OrbitControls(A.cam, canevas); o.enableDamping = !calme; o.enablePan = false; o.enableZoom = tactile; o.minDistance = 2.4; o.maxDistance = 9; o.minPolarAngle = .25; o.maxPolarAngle = 1.5; if (!tactile) canevas.style.touchAction = 'pan-y';   // on ne passe pas sous le sol
  let ici = t ?? G.total, but = ici, vit = 0, chap = null, sale = true, raf = 0, avant = 0, vu = true, main = -1e9, lents = 0, c = { ...G.cadre(ici) }, encore = 0, cap = null;
  const dessiner = n => {
    raf = 0; if (!vu || document.hidden) return; const reel = (n - avant) / 1000, dt = Math.min(.05, Math.max(0, reel)); avant = n;
    if (vit) { ici = vit > 0 ? Math.min(but, ici + vit * dt) : but; if (ici === but) vit = 0; sale = true; }
    if (!calme) { const x = S.avancer(dt, ici, chap); if (x !== null) { if (x !== ici) sale = true; ici = but = x; } }
    if (sale) { sale = false; G.poser(ici, chap); A.eclairerSol(G.taches(ici, chap), 1.8 / G.cadre(ici).r); encore = 40; }
    const x = G.cadre(ici), k = calme ? 1 : 1 - Math.exp(-dt * 3); c.r += (x.r - c.r) * k; c.y += (x.y - c.y) * k;
    if (cap !== null) { const d = Math.atan2(Math.sin(cap - A.pivot.rotation.y), Math.cos(cap - A.pivot.rotation.y)); A.pivot.rotation.y += d * k; if (Math.abs(d) < .02) cap = null; } else if (!calme && n - main > 2500) A.pivot.rotation.y += dt * .16;
    cadrer(A, G, c); o.update(); A.peindre();
    if (reel > .045 && reel < .5) { if (++lents > 40 && (A.halo || A.dpr > .6)) { if (A.dpr <= 1.3 && A.halo) A.halo = false; else A.taille(boite.clientWidth, boite.clientHeight, Math.max(A.halo ? 1 : .6, A.dpr - .35)); lents = 0; } } else lents = Math.max(0, lents - 1);   // appareil lent : image plus simple, puis moins fine
    if (!calme || vit || encore-- > 0) lancer();
  };
  const lancer = () => { if (!raf) raf = requestAnimationFrame(dessiner); };
  const ro = new ResizeObserver(() => { const w = boite.clientWidth, h = boite.clientHeight; if (w && h) { A.taille(w, h, Math.min(2, A.dprMax ||= window.devicePixelRatio || 1)); encore = 2; lancer(); } }), io = new IntersectionObserver(e => { vu = e[0].isIntersecting; lancer(); });
  let appui = null; const bas = e => { appui = [e.clientX, e.clientY]; main = performance.now(); cap = null; }, haut = e => {
    main = performance.now(); if (!appui || !toucher || Math.hypot(e.clientX - appui[0], e.clientY - appui[1]) > 6) return; const b = canevas.getBoundingClientRect(), R = new T.Raycaster();
    R.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), A.cam); const m = R.intersectObjects(G.groupe.children.filter(x => x.isMesh))[0], p = m?.object.isInstancedMesh && m.object.userData.l[m.instanceId]; if (p) toucher(p.i, p.etoile ? p.chap : null); };
  canevas.addEventListener('pointerdown', bas); canevas.addEventListener('pointerup', haut); o.addEventListener('change', () => { if (calme) { encore = 2; lancer(); } }); document.addEventListener('visibilitychange', lancer); ro.observe(boite); io.observe(boite);
  return {
    montrer(x) { S.arreter(); ici = but = x; vit = 0; sale = true; lancer(); },
    pousser(de, a, duree) { if (calme) { this.montrer(a); return; } S.arreter(); ici = de; but = a; vit = Math.max(1e-3, a - de) / duree; sale = true; lancer(); },
    seance(de, a) { if (calme) { this.montrer(a); return; } ici = but = de; vit = 0; sale = true; cap = S.lancer(de, a); lancer(); },
    ouvrir() { if (!calme) { S.ouvrir(); lancer(); } },
    eclairer(x) { chap = x; sale = true; lancer(); },
    fermer() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', lancer); o.dispose(); A.fermer(); canevas.remove(); } };
}

// Images fixes (cartes, vitrine) : un seul écran de rendu pour toutes, sinon le navigateur manque de contextes 3D. Fermé quand il ne sert plus.
let studio = null, repos = 0;
export function photo(dest, { graine, couches, etoiles = [] }) {
  clearTimeout(repos); repos = setTimeout(() => { studio?.fermer(); studio = null; }, 4000);
  studio ||= atelier(document.createElement('canvas')); const A = studio, w = dest.clientWidth, h = dest.clientHeight, d = Math.min(2, window.devicePixelRatio || 1); if (!w || !h) return;
  const G = geode(graine, couches, etoiles, A); A.pivot.add(G.groupe); A.taille(w, h, d); G.poser(G.total, null); const c = G.cadre(G.total); cadrer(A, G, c); A.eclairerSol(G.taches(G.total, null), 1.8 / c.r); A.peindre(); A.peindre();   // la seconde fois, les quartz voient leurs voisins
  dest.width = Math.round(w * d); dest.height = Math.round(h * d); dest.getContext('2d').drawImage(A.rendu.domElement, 0, 0, dest.width, dest.height); A.pivot.remove(G.groupe); jeter(G.groupe);
}
