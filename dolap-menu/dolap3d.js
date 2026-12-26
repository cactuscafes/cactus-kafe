/* Cactus menü — 3 boyutlu dönme dolap (Podyum Park'taki dolaptan esinlenen altın-yeşil model).
 * Kabinler menüdeki kategorilerden kurulur; sürükleyince döner, kabine/ada dokununca
 * kabin yere iner ve kategori açılır. WebGL yoksa bölüm gizlenir, kategori listesi yeter. */
import * as T from './three-dolap.min.js?v=1';

const bolum = document.getElementById('dolap-menu'), sahneEl = document.getElementById('dmSahne'), adlarEl = document.getElementById('dmAdlar');
const AZ = matchMedia('(prefers-reduced-motion:reduce)').matches;
const FOTO = { waffle: 'waffle', kokteyl: 'kokteyl', sicak: 'sicak', soguk: 'soguk', vitamin: 'serinletici', tatlilar: 'waffle', cay: 'cay', tost: 'tost', mesrubat: 'mesrubat' };
const KOL = 16, Z = 0.085, KZ = 0.3;

try { kur(); } catch (e) { console.warn('dolap3d', e); bolum.hidden = true; }

function kur() {
  const cizici = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  cizici.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  cizici.outputColorSpace = T.SRGBColorSpace;
  cizici.toneMapping = T.ACESFilmicToneMapping; cizici.toneMappingExposure = 0.92;
  sahneEl.prepend(cizici.domElement);
  cizici.domElement.setAttribute('aria-hidden', 'true');

  const sahne = new T.Scene();
  const pm = new T.PMREMGenerator(cizici);
  sahne.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture; sahne.environmentIntensity = 0.55;
  const kamera = new T.PerspectiveCamera(26, 1, 0.1, 30);

  sahne.add(new T.HemisphereLight(0xfff1d6, 0x10241a, 0.55));
  const ana = new T.DirectionalLight(0xffe7c2, 2.1); ana.position.set(2.6, 3.2, 3.4); sahne.add(ana);
  const kenar = new T.DirectionalLight(0xa9d3c0, 0.9); kenar.position.set(-3, 1, -1.5); sahne.add(kenar);
  const gobek = new T.PointLight(0xffc878, 1.6, 3.2, 1.8); gobek.position.set(0, 0, 0.7); sahne.add(gobek);

  const altin = new T.MeshStandardMaterial({ color: 0xd9b36c, metalness: 1, roughness: 0.27 });
  const koyuAltin = new T.MeshStandardMaterial({ color: 0xc2a468, metalness: 0.9, roughness: 0.38 });
  const fildisi = new T.MeshStandardMaterial({ color: 0xf3ead6, metalness: 0.15, roughness: 0.4 });

  // İki nokta arasına boru
  const YUK = new T.Vector3(0, 1, 0);
  function boru(a, b, r, kose = 8) {
    const yon = new T.Vector3().subVectors(b, a), g = new T.CylinderGeometry(r, r, yon.length(), kose, 1);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(YUK, yon.clone().normalize()));
    const o = new T.Vector3().addVectors(a, b).multiplyScalar(0.5); g.translate(o.x, o.y, o.z); return g;
  }
  const v = (x, y, z) => new T.Vector3(x, y, z);
  const kutup = (r, a, z) => v(Math.sin(a) * r, Math.cos(a) * r, z);
  const birles = (l, m) => new T.Mesh(T.mergeGeometries(l), m);

  // ── Ayaklar ve zemin ──
  const YER = -1.62;
  sahne.add(birles([
    boru(v(0, 0.03, 0.15), v(-0.6, YER, 0.15), 0.021, 14), boru(v(0, 0.03, 0.15), v(0.6, YER, 0.15), 0.021, 14),
    boru(v(0, 0.03, -0.15), v(-0.6, YER, -0.5), 0.021, 14), boru(v(0, 0.03, -0.15), v(0.6, YER, -0.5), 0.021, 14)
  ], fildisi));
  // Kaide: koyu yeşil mine, altın kenar
  const kaide = new T.CylinderGeometry(0.98, 1.0, 0.045, 96); kaide.scale(1, 1, 0.62); kaide.translate(0, YER - 0.022, -0.13);
  const kaideM = new T.Mesh(kaide, new T.MeshStandardMaterial({ color: 0x1f4c36, metalness: 0.3, roughness: 0.3 })); sahne.add(kaideM);
  const kenarG = new T.TorusGeometry(0.985, 0.009, 10, 128); kenarG.rotateX(Math.PI / 2); kenarG.scale(1, 1, 0.62); kenarG.translate(0, YER, -0.13);
  sahne.add(new T.Mesh(kenarG, altin));

  // ── Teker ──
  const teker = new T.Group(); sahne.add(teker);
  const govde = [], ince = [];
  for (const z of [Z, -Z]) {
    const c1 = new T.TorusGeometry(1, 0.0125, 12, 160); c1.translate(0, 0, z); govde.push(c1);
    const c2 = new T.TorusGeometry(0.9, 0.005, 8, 128); c2.translate(0, 0, z); ince.push(c2);
    const c3 = new T.TorusGeometry(0.3, 0.0055, 8, 96); c3.translate(0, 0, z); ince.push(c3);
    for (let i = 0; i < KOL; i++) {
      const a = i / KOL * Math.PI * 2, b = (i + 0.5) / KOL * Math.PI * 2, c = (i + 1) / KOL * Math.PI * 2;
      ince.push(boru(kutup(0.07, a, z), kutup(1, a, z), 0.0058, 8));
      ince.push(boru(kutup(0.9, a, z), kutup(1, b, z), 0.003, 5), boru(kutup(0.9, c, z), kutup(1, b, z), 0.003, 5));
    }
  }
  for (let i = 0; i < KOL * 2; i++) { const a = i / KOL * Math.PI; ince.push(boru(kutup(1, a, Z), kutup(1, a, -Z), 0.0045, 6)); }
  teker.add(birles(govde, altin), birles(ince, koyuAltin));
  const mil = new T.CylinderGeometry(0.045, 0.045, 0.42, 32); mil.rotateX(Math.PI / 2);
  const flans = z => { const g = new T.CylinderGeometry(0.085, 0.085, 0.018, 48); g.rotateX(Math.PI / 2); g.translate(0, 0, z); return g; };
  teker.add(birles([mil, flans(Z), flans(-Z)], altin));
  const kapak = new T.Mesh(new T.SphereGeometry(0.052, 32, 16), altin); kapak.scale.z = 0.5; kapak.position.z = 0.21; sahne.add(kapak);

  // ── LED şeritler: kollarda ve çemberde; renk göbekten dışa doğru yayılır ──
  const yer = [], faz = [], boy = [];
  const ekle = (p, f, b) => { yer.push(p.x, p.y, p.z); faz.push(f); boy.push(b); };
  for (let i = 0; i < KOL; i++) for (let k = 0; k < 24; k++) { const r = 0.12 + k * 0.0372; ekle(kutup(r, i / KOL * Math.PI * 2, Z + 0.012), r, 0.8); if (k % 2) ekle(kutup(r, i / KOL * Math.PI * 2, -Z - 0.012), r, 0.5); }
  for (let i = 0; i < 176; i++) { const a = i / 176 * Math.PI * 2; ekle(kutup(1, a, Z + 0.018), 1, 1.12); if (i % 2) ekle(kutup(1, a, -Z - 0.014), 1, 0.7); }
  const ag = new T.BufferGeometry();
  ag.setAttribute('position', new T.BufferAttribute(new Float32Array(yer), 3));
  ag.setAttribute('faz', new T.BufferAttribute(new Float32Array(faz), 1));
  ag.setAttribute('boy', new T.BufferAttribute(new Float32Array(boy), 1));
  const isik = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, premultipliedAlpha: true,
    uniforms: { t: { value: 0 }, z: { value: 0 }, olcek: { value: 1 }, r1: { value: new T.Color(0x35b6ff) }, r2: { value: new T.Color(0x35b6ff) } },
    vertexShader: 'attribute float faz;attribute float boy;uniform float t,z,olcek;uniform vec3 r1,r2;varying vec3 vr;varying float vp;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=boy*olcek/-m.z;vr=mix(r1,r2,smoothstep(0.,.3,t*.75-faz));vp=.82+.18*sin(faz*13.-z*3.);}',
    fragmentShader: 'varying vec3 vr;varying float vp;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float c=smoothstep(.17,.07,d),h=pow(1.-d,3.);vec3 k=mix(vr,vec3(1.),c*.8)*(c+h*.62)*vp;gl_FragColor=vec4(k,min(1.,max(k.r,max(k.g,k.b))*.45));}'
  });
  const ampul = new T.Points(ag, isik); ampul.frustumCulled = false; teker.add(ampul);
  const DALGA = [0xffa63d, 0xfff1d6, 0x3fe39a]; let dalgaI = 0, dalgaT = 0, ledZ = 0;

  // ── Kabin: şemsiye çatı, askı, tekne; içinde kategorinin fotoğrafı ──
  const KR = 0.222, KY = -0.305, FR = 0.83; // kapsül yarıçapı, askıdan merkeze
  // Önünde yuvarlak pencere açık mine küre (kutbu +z)
  const PEN = Math.asin(FR), PZ = KR * Math.cos(PEN);
  const govdeG = new T.SphereGeometry(KR, 64, 32, 0, Math.PI * 2, PEN, Math.PI - PEN); govdeG.rotateX(Math.PI / 2);
  const halka = (aci, kal) => { const g = new T.TorusGeometry(KR * Math.sin(aci), kal, 10, 64); g.rotateX(Math.PI / 2);  g.translate(0, KY + KR * Math.cos(aci), 0); return g; };
  const cember = new T.TorusGeometry(KR * FR, 0.0115, 14, 80), disk = new T.CircleGeometry(KR * FR, 64);
  const topuz = new T.SphereGeometry(0.017, 16, 12); topuz.translate(0, KY - KR - 0.012, 0);
  const askiG = T.mergeGeometries([boru(v(0, 0, -0.2), v(0, 0, 0.012), 0.01, 12), boru(v(0, 0, 0), v(0, KY + KR, 0), 0.0075, 10), new T.SphereGeometry(0.02, 18, 12), halka(0.42, 0.006), halka(Math.PI - 0.42, 0.006), topuz].map(g => g.index ? g : g));
  const emaye = new T.MeshStandardMaterial({ color: 0x2a6a4a, metalness: 0.35, roughness: 0.2, side: T.DoubleSide });
  // Cam: fotoğrafın önünde yumuşak parlama
  const camC = document.createElement('canvas'); camC.width = camC.height = 128; { const x = camC.getContext('2d'), g = x.createLinearGradient(10, 0, 90, 128); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(0.32, 'rgba(255,255,255,.06)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.14)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  const camM = new T.MeshBasicMaterial({ map: new T.CanvasTexture(camC), transparent: true, toneMapped: false, depthWrite: false });
  const yukleyici = new T.TextureLoader();

  let kabinler = [], N = 0, ADIM = Math.PI / 4, imza = '';
  function menudenOku() {
    const sube = window.AKTIF_SUBE || 'podyum', liste = document.getElementById('cat-list-' + sube); if (!liste) return [];
    return [...liste.querySelectorAll('.cat-section[data-kat]')].map(k => {
      const id = k.id.replace(/^cat-/, '').replace('-' + sube, '');
      return { el: k.id, id, ad: k.dataset.kat.replace(/^[^\p{L}\p{N}]+/u, '').trim(), foto: 'dolap-menu/k-' + (FOTO[id] || 'waffle') + '.jpg' };
    }).filter(k => k.ad);
  }
  function kabinKur() {
    const kat = menudenOku(); if (!kat.length) return;
    const im = kat.map(k => k.el + k.ad).join('|'); if (im === imza) return; imza = im;
    kabinler.forEach(k => { sahne.remove(k.g); k.dugme.remove(); }); altta = -1;
    N = kat.length; ADIM = Math.PI * 2 / N;
    const olc = Math.min(1.12, 9 / N);
    kabinler = kat.map((k, i) => {
      const g = new T.Group();
      const doku = yukleyici.load(k.foto, iste); doku.colorSpace = T.SRGBColorSpace; doku.anisotropy = 8;
      const foto = new T.Group(); foto.position.set(0, KY, 0);
      const cam = new T.Mesh(disk, camM); cam.position.z = 0.004; cam.renderOrder = 2;
      const resim = new T.Mesh(disk, new T.MeshBasicMaterial({ map: doku, toneMapped: false })), cer = new T.Mesh(cember, altin);
      resim.position.z = PZ - 0.003; cam.position.z = PZ - 0.001; cer.position.z = PZ;
      foto.add(new T.Mesh(govdeG, emaye), resim, cam, cer);
      g.add(new T.Mesh(askiG, altin), foto);
      g.scale.setScalar(olc); sahne.add(g);
      const dugme = document.createElement('button'); dugme.type = 'button'; dugme.textContent = k.ad;
      dugme.addEventListener('click', () => { if (!surukledi) bin(i); });
      adlarEl.appendChild(dugme);
      return { ...k, g, foto, dugme, olc };
    });
    iste();
  }

  // ── Hareket ──
  // aci: tekerin dönüşü (saat yönü +). i. kabin aci + i*ADIM + PI konumunda; 0'da ilk kategori en altta.
  let aci = AZ ? 0 : -1.5, hiz = 0, hedef = 0, sal = 0, tut = false, surukledi = false, sonA = 0, sonT = 0, binen = null, yaw = 0, gorunur = true, kare = 0, onceki = 0;
  function bin(i) {
    if (binen) return;
    const k = kabinler[i]; let h = -i * ADIM; h += Math.round((aci - h) / (Math.PI * 2)) * Math.PI * 2;
    hedef = h; hiz = 0; binen = k; k.dugme.classList.add('secili'); iste();
    setTimeout(() => { binen = null; k.dugme.classList.remove('secili'); window.kategoriyeGit && window.kategoriyeGit(k.el); }, AZ ? 0 : Math.min(750, 260 + Math.abs(h - aci) * 260));
  }
  const im = e => { const r = sahneEl.getBoundingClientRect(); const m = merkez(); return Math.atan2(e.clientX - r.left - m.x, -(e.clientY - r.top - m.y)); };
  sahneEl.addEventListener('pointerdown', e => { tut = true; surukledi = false; hiz = 0; sonA = im(e); sonT = e.timeStamp; });
  addEventListener('pointermove', e => {
    if (!tut) return;
    let d = im(e) - sonA; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
    if (!surukledi) { if (Math.abs(d) < 0.035) return; surukledi = true; hedef = null; sahneEl.classList.add('tut'); }
    const dt = Math.max(8, e.timeStamp - sonT); aci += d; hiz = hiz * 0.5 + d / dt * 0.5; sonA += d; sonT = e.timeStamp; iste();
  });
  const birak = e => { if (!tut) return; tut = false; sahneEl.classList.remove('tut'); if (e.timeStamp - sonT > 90) hiz = 0; if (surukledi) hedef = null; iste(); setTimeout(() => { surukledi = false; }, 60); };
  addEventListener('pointerup', birak); addEventListener('pointercancel', birak);
  // Kabinin kendisine dokunma
  const isin = new T.Raycaster(), nokta = new T.Vector2();
  cizici.domElement.addEventListener('click', e => {
    if (surukledi) return; const r = cizici.domElement.getBoundingClientRect();
    nokta.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); isin.setFromCamera(nokta, kamera);
    let en = -1, uz = 0.3; kabinler.forEach((k, i) => { const u = isin.ray.distanceToPoint(k.g.localToWorld(gec.set(0, KY, 0))); if (u < uz) { uz = u; en = i; } });
    if (en >= 0) bin(en);
  });

  // ── Yerleşim ──
  let altta = -1;
  let G = 0, Y = 0; const gec = new T.Vector3();
  function merkez() { gec.set(0, 0, 0).project(kamera); return { x: (gec.x + 1) / 2 * G, y: (1 - gec.y) / 2 * Y }; }
  function boyutla() {
    G = sahneEl.clientWidth; Y = sahneEl.clientHeight; if (!G || !Y) return;
    cizici.setSize(G, Y, false); kamera.aspect = G / Y;
    const yv = Math.tan(kamera.fov * Math.PI / 360), uz = Math.max(2.98 / 2 / yv, 2.62 / 2 / (yv * kamera.aspect)) + 0.35;
    kamera.userData.uz = uz; kamera.updateProjectionMatrix();
    isik.uniforms.olcek.value = 0.105 * Y * cizici.getPixelRatio() / (2 * yv); iste();
  }
  function kameraYer() {
    const uz = kamera.userData.uz || 6, a = 0.27 + yaw;
    kamera.position.set(Math.sin(a) * uz, -0.7, Math.cos(a) * uz); kamera.lookAt(-0.02, -0.38, 0.1);
  }

  // ── Çizim döngüsü: hareket yokken yalnız ışıklar için saniyede ~24 kare, görünmüyorken hiç ──
  function iste() { if (!kare && gorunur) kare = requestAnimationFrame(ciz); }
  function ciz(zaman) {
    kare = 0; const dt = Math.min(50, zaman - onceki || 16);
    const hareketli = tut || Math.abs(hiz) > 1e-5 || (hedef !== null && Math.abs(hedef - aci) > 5e-4) || Math.abs(sal) > 1e-3;
    if (!hareketli && !AZ && dt < 40 && zaman - onceki < 40) { kare = requestAnimationFrame(ciz); return; }
    onceki = zaman;
    const eski = aci;
    if (!tut) {
      if (hedef !== null) { const s = 1 - Math.exp(-dt / (binen ? 130 : 330)); aci += (hedef - aci) * s; if (Math.abs(hedef - aci) < 5e-4) aci = hedef; hiz = 0; }
      else { aci += hiz * dt; hiz *= Math.exp(-dt / 420); if (Math.abs(hiz) < 0.00035) hedef = Math.round(aci / ADIM) * ADIM; }
    }
    const w = (aci - eski) / dt; sal += (T.MathUtils.clamp(-w * 130, -0.3, 0.3) - sal) * (1 - Math.exp(-dt / 160)); if (Math.abs(sal) < 1e-3) sal = 0;
    yaw += (T.MathUtils.clamp(w * 45, -0.16, 0.16) - yaw) * (1 - Math.exp(-dt / 300));
    if (!AZ) { dalgaT += dt / 1000; ledZ += dt / 1000; if (dalgaT > 6) { dalgaT = 0; dalgaI = (dalgaI + 1) % DALGA.length; } }
    isik.uniforms.z.value = ledZ; isik.uniforms.t.value = dalgaT; isik.uniforms.r1.value.setHex(DALGA[dalgaI], ''); isik.uniforms.r2.value.setHex(DALGA[(dalgaI + 1) % DALGA.length], '');
    gobek.color.copy(isik.uniforms.r1.value).lerp(isik.uniforms.r2.value, Math.min(1, dalgaT * 0.75));
    kameraYer(); teker.rotation.z = -aci;
    const kutu = [];
    kabinler.forEach((k, i) => {
      const a = aci + i * ADIM + Math.PI;
      k.g.position.set(Math.sin(a), Math.cos(a), KZ); k.g.rotation.z = sal; k.g.updateMatrixWorld(); k.foto.lookAt(kamera.position); k.foto.rotateZ(sal); // pencere her kabinde kürenin tam ortasında
    });
    sahne.updateMatrixWorld(); kamera.updateMatrixWorld();
    kabinler.forEach(k => {
      k.g.localToWorld(gec.set(0, KY - KR - 0.045, 0.1)).project(kamera);
      const yari = k.dugme.offsetWidth / 2 + 4, x = Math.max(yari, Math.min(G - yari, (gec.x + 1) / 2 * G));
      k.dugme.style.transform = `translate(${x.toFixed(1)}px,${((1 - gec.y) / 2 * Y).toFixed(1)}px) translate(-50%,0)`;
    });
    cizici.render(sahne, kamera);
    if (N) { let i = Math.round(-aci / ADIM) % N; if (i < 0) i += N; if (i !== altta) { altta = i; kabinler.forEach((k, j) => k.dugme.classList.toggle('altta', j === i)); } }
    if (!bolum.classList.contains('hazir') && N) bolum.classList.add('hazir');
    if (!AZ || hareketli || hedef === null) iste();
  }

  new ResizeObserver(boyutla).observe(sahneEl);
  new IntersectionObserver(e => { gorunur = e[0].isIntersecting && !document.hidden; if (gorunur) iste(); }, { rootMargin: '60px' }).observe(sahneEl);
  document.addEventListener('visibilitychange', () => { const r = sahneEl.getBoundingClientRect(); gorunur = !document.hidden && r.bottom > 0 && r.top < innerHeight; if (gorunur) iste(); });
  cizici.domElement.addEventListener('webglcontextlost', () => { bolum.hidden = true; });
  const liste = document.getElementById('cat-list-podyum'); let zam;
  if (liste) new MutationObserver(() => { clearTimeout(zam); zam = setTimeout(kabinKur, 80); }).observe(liste, { childList: true });
  boyutla(); kabinKur();
}
