import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const canvas = document.querySelector('#canvas');

// 1. Escena y renderizador
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f172a);
scene.fog = new THREE.Fog(0x0f172a, 18, 42);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 2.8, 7.5);

const renderizador = new THREE.WebGLRenderer({ canvas, antialias: true });
renderizador.setSize(window.innerWidth, window.innerHeight);
renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderizador.shadowMap.enabled = true;
renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
renderizador.toneMapping = THREE.ACESFilmicToneMapping;

// 2. Iluminación mixta: luz general, luz principal tipo sol con sombras y luces focales
const luzAmb = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.85);
scene.add(luzAmb);

const luzSol = new THREE.DirectionalLight(0xfffbeb, 1.3);
luzSol.position.set(8, 12, 8);
luzSol.castShadow = true;
luzSol.shadow.mapSize.width = 2048;
luzSol.shadow.mapSize.height = 2048;
luzSol.shadow.bias = -0.0005;
const d = 14;
luzSol.shadow.camera.left = -d;
luzSol.shadow.camera.right = d;
luzSol.shadow.camera.top = d;
luzSol.shadow.camera.bottom = -d;
scene.add(luzSol);

const puntosFocales = [
  [-7.2, 5.2, -2.5],
  [0, 5.2, -3.5],
  [7.2, 5.2, -2.5],
];
puntosFocales.forEach(([x, y, z]) => {
  const foco = new THREE.SpotLight(0x38bdf8, 16, 12, Math.PI / 5, 0.45, 1.2);
  foco.position.set(x, y + 1.5, z + 1.5);
  foco.target.position.set(x, 1.0, z);
  scene.add(foco);
  scene.add(foco.target);
});

// 3. Texturas procedurales (concreto, madera, metal y vidrio)
function crearTexturaCanvas(w, h, fn, rx = 1, ry = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  fn(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const texPiso = crearTexturaCanvas(512, 512, (ctx, w, h) => {
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 3000; i++) {
    const v = 45 + Math.floor(Math.random() * 20);
    ctx.fillStyle = `rgb(${v},${v + 8},${v + 16})`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
  }
  ctx.strokeStyle = 'rgba(148,163,184,0.22)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);
}, 10, 10);

const texMadera = crearTexturaCanvas(512, 512, (ctx, w, h) => {
  ctx.fillStyle = '#9a6b43';
  ctx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 3) {
    const delta = Math.sin(y * 0.08) * 10;
    ctx.fillStyle = `rgb(${154 + delta},${107 + delta * 0.7},${67 + delta * 0.4})`;
    ctx.fillRect(0, y, w, 3);
  }
}, 2, 1);

const matPiso = new THREE.MeshStandardMaterial({ map: texPiso, roughness: 0.55, metalness: 0.15 });
const matMadera = new THREE.MeshStandardMaterial({ map: texMadera, roughness: 0.42, metalness: 0.08 });
const matMetal = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.85 });
const matMetalOscuro = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.75 });
const matMuro = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 });
const matVidrio = new THREE.MeshPhysicalMaterial({
  color: 0xbae6fd,
  transparent: true,
  opacity: 0.32,
  roughness: 0.1,
});

// Piso y muros del taller
const piso = new THREE.Mesh(new THREE.PlaneGeometry(24, 20), matPiso);
piso.rotation.x = -Math.PI / 2;
piso.receiveShadow = true;
scene.add(piso);

const muroFondo = new THREE.Mesh(new THREE.BoxGeometry(24, 5.5, 0.3), matMuro);
muroFondo.position.set(0, 2.75, -8.5);
muroFondo.receiveShadow = true;
scene.add(muroFondo);

const muroIzq = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5.5, 18), matMuro);
muroIzq.position.set(-12, 2.75, 0.5);
muroIzq.receiveShadow = true;
scene.add(muroIzq);

const muroDer = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5.5, 18), matMuro);
muroDer.position.set(12, 2.75, 0.5);
muroDer.receiveShadow = true;
scene.add(muroDer);

function crearMesa(ancho = 4.0, alto = 0.95, fondo = 1.9) {
  const mesa = new THREE.Group();
  const tablero = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.1, fondo), matMadera);
  tablero.position.y = alto;
  tablero.castShadow = true;
  tablero.receiveShadow = true;
  mesa.add(tablero);

  const pataGeo = new THREE.BoxGeometry(0.1, alto, 0.1);
  [
    [-ancho / 2 + 0.15, alto / 2, -fondo / 2 + 0.15],
    [ancho / 2 - 0.15, alto / 2, -fondo / 2 + 0.15],
    [-ancho / 2 + 0.15, alto / 2, fondo / 2 - 0.15],
    [ancho / 2 - 0.15, alto / 2, fondo / 2 - 0.15],
  ].forEach(([x, y, z]) => {
    const pata = new THREE.Mesh(pataGeo, matMetalOscuro);
    pata.position.set(x, y, z);
    pata.castShadow = true;
    mesa.add(pata);
  });
  return mesa;
}

const interactivos = [];

// Helper reutilizable para construir la figura detallada de la placa BBC micro:bit
function crearFiguraMicrobit(escala = 1) {
  const boardGroup = new THREE.Group();

  const pcb = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.25, 0.018),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.45 })
  );
  pcb.castShadow = true;
  boardGroup.add(pcb);

  const matOro = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.9 });
  [-0.12, -0.06, 0, 0.06, 0.12].forEach((px) => {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.035, 0.022), matOro);
    pin.position.set(px, -0.108, 0.002);
    boardGroup.add(pin);
  });

  [-0.11, 0.11].forEach((bx) => {
    const marcoBtn = new THREE.Mesh(
      new THREE.BoxGeometry(0.042, 0.042, 0.024),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4 })
    );
    marcoBtn.position.set(bx, 0.01, 0.004);
    boardGroup.add(marcoBtn);

    const centroBtn = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.022, 0.028),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
    );
    centroBtn.position.set(bx, 0.01, 0.005);
    boardGroup.add(centroBtn);
  });

  const ledMat = new THREE.MeshStandardMaterial({
    color: 0xf87171,
    emissive: 0xef4444,
    emissiveIntensity: 0.95,
  });
  for (let fila = -2; fila <= 2; fila++) {
    for (let col = -2; col <= 2; col++) {
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.013, 0.022), ledMat);
      led.position.set(col * 0.024, 0.015 + fila * 0.024, 0.004);
      boardGroup.add(led);
    }
  }

  boardGroup.scale.setScalar(escala);
  return boardGroup;
}

// 4. Ficha Técnica / Mampara Institucional en escena (Logos arriba y alta nitidez)
function crearFichaTecnica() {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 2400;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 2048, 2400);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 2048, 340);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 340, 2048, 24);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText('ITSFCP · INGENIERÍA EN SISTEMAS COMPUTACIONALES', 1024, 140);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText('AA PROYECTO GRAFICACIÓN · EVI 3D', 1024, 245);

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6;
  ctx.strokeRect(340, 415, 500, 240);
  ctx.strokeRect(1208, 415, 500, 240);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText('LOGO INSTITUCIÓN', 590, 550);
  ctx.fillText('LOGO CARRERA', 1458, 550);

  ctx.fillStyle = '#020617';
  ctx.font = 'bold 68px sans-serif';
  ctx.fillText('FICHA TÉCNICA', 1024, 755);

  const datos = [
    ['Alumna:', 'Kary Yareana Espinoza Balam (251k0037)'],
    ['Carrera:', 'Ingeniería en Sistemas Computacionales'],
    ['Semestre / Grupo:', '3er Semestre · Grupo 3B'],
    ['Asignatura:', 'Graficación'],
    ['Docente:', 'MTI. Paloma Gongora Sabido'],
    ['Temática:', 'Taller de IoT, Robótica y Sistemas Embebidos'],
  ];

  ctx.textAlign = 'left';
  let y = 895;
  datos.forEach(([k, v]) => {
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(140, y - 54, 1768, 168);

    ctx.fillStyle = '#0369a1';
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText(k, 180, y);

    ctx.fillStyle = '#020617';
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText(v, 180, y + 66);
    y += 200;
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderizador.capabilities.getMaxAnisotropy();
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;

  const cargarImg = (src) =>
    new Promise((res) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => res(null);
      img.src = src;
    });

  const dibujarLogoAjustado = (img, boxX, boxY, boxW, boxH) => {
    const escala = Math.min(boxW / img.width, boxH / img.height);
    const drawW = img.width * escala;
    const drawH = img.height * escala;
    const drawX = boxX + (boxW - drawW) / 2;
    const drawY = boxY + (boxH - drawH) / 2;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  };

  Promise.all([
  cargarImg('./public/logos/logo_institucion.png'),
  cargarImg('./public/logos/logo_carrera.png'),
]).then(([imgInst, imgCar]) => {
    if (imgInst) dibujarLogoAjustado(imgInst, 346, 421, 488, 228);
    if (imgCar) dibujarLogoAjustado(imgCar, 1214, 421, 488, 228);
    if (imgInst || imgCar) tex.needsUpdate = true;
  });

  const grupo = new THREE.Group();
  grupo.position.set(-4.2, 0, 3.0);
  grupo.rotation.y = Math.PI / 6;

  const marco = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.4, 0.12), matMetal);
  marco.position.y = 1.35;
  marco.castShadow = true;
  grupo.add(marco);

  const placa = new THREE.Mesh(
    new THREE.PlaneGeometry(1.86, 2.24),
    new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: 0xffffff,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    })
  );
  placa.position.set(0, 1.35, 0.065);
  placa.userData = {
    etiqueta: 'Identidad Institucional',
    titulo: 'Ficha Técnica · AA proyecto graficación',
    desc: 'Proyecto de Entorno Virtual Interactivo 3D del Taller de IoT, Robótica y Sistemas Embebidos.',
    lista: [
      'Alumna: Kary Yareana Espinoza Balam (251k0037)',
      'Grupo: 3B · Ingeniería en Sistemas Computacionales',
      'Incluye exploración libre y recorrido guiado',
    ],
  };
  grupo.add(placa);
  interactivos.push(placa);
  scene.add(grupo);
}
crearFichaTecnica();

// 5. Estación 1: Hardware y PCB con mayor detalle
const est1 = new THREE.Group();
est1.position.set(-7.2, 0, -2.5);
est1.rotation.y = Math.PI / 10;
est1.add(crearMesa());

const tapetePcb = new THREE.Mesh(
  new THREE.BoxGeometry(3.3, 0.02, 1.45),
  new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75 })
);
tapetePcb.position.set(0, 1.01, 0.05);
tapetePcb.receiveShadow = true;
est1.add(tapetePcb);

const motherboard = new THREE.Mesh(
  new THREE.BoxGeometry(1.22, 0.05, 1.22),
  new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.32, metalness: 0.45 })
);
motherboard.position.set(-0.42, 1.045, 0.05);
motherboard.castShadow = true;
motherboard.receiveShadow = true;
est1.add(motherboard);

const socketCpu = new THREE.Mesh(
  new THREE.BoxGeometry(0.36, 0.05, 0.36),
  new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.25, metalness: 0.85 })
);
socketCpu.position.set(-0.42, 1.09, -0.12);
socketCpu.castShadow = true;
est1.add(socketCpu);

const bloqueCpu = new THREE.Mesh(
  new THREE.BoxGeometry(0.28, 0.05, 0.28),
  new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.7 })
);
bloqueCpu.position.set(-0.42, 1.135, -0.12);
bloqueCpu.castShadow = true;
est1.add(bloqueCpu);

[-0.64, -0.2].forEach((vx) => {
  const vrm = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.14, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.8 })
  );
  vrm.position.set(vx, 1.14, -0.12);
  vrm.castShadow = true;
  est1.add(vrm);
});

const matCap = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.5 });
for (let i = 0; i < 6; i++) {
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.08, 12), matCap);
  cap.position.set(-0.72 + i * 0.12, 1.11, 0.11);
  cap.castShadow = true;
  est1.add(cap);
}

for (let i = 0; i < 4; i++) {
  const slot = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.045, 0.045),
    new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.5 })
  );
  slot.position.set(-0.42, 1.09, 0.22 + i * 0.085);
  slot.castShadow = true;
  est1.add(slot);
}

const ioPanel = new THREE.Mesh(
  new THREE.BoxGeometry(0.18, 0.18, 0.45),
  new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.3, metalness: 0.85 })
);
ioPanel.position.set(-0.92, 1.16, -0.25);
ioPanel.castShadow = true;
est1.add(ioPanel);

const gpuCarcasa = new THREE.Mesh(
  new THREE.BoxGeometry(0.56, 0.34, 1.02),
  new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.6 })
);
gpuCarcasa.position.set(-1.35, 1.19, 0.08);
gpuCarcasa.castShadow = true;
est1.add(gpuCarcasa);

const aroVentilador = new THREE.Mesh(
  new THREE.TorusGeometry(0.14, 0.016, 12, 24),
  new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xb91c1c, emissiveIntensity: 0.4 })
);
aroVentilador.rotation.y = Math.PI / 2;
aroVentilador.position.set(-1.065, 1.19, 0.08);
est1.add(aroVentilador);

const aspasVentilador = new THREE.Group();
aspasVentilador.position.set(-1.06, 1.19, 0.08);
const matAspa = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });
for (let i = 0; i < 7; i++) {
  const aspa = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.036, 0.22), matAspa);
  aspa.rotation.x = (i * Math.PI * 2) / 7;
  aspasVentilador.add(aspa);
}
est1.add(aspasVentilador);

const disipador = new THREE.Group();
disipador.position.set(0.52, 1.02, -0.25);

const baseDisipador = new THREE.Mesh(
  new THREE.BoxGeometry(0.36, 0.05, 0.56),
  new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.25, metalness: 0.85 })
);
baseDisipador.position.y = 0.025;
baseDisipador.castShadow = true;
disipador.add(baseDisipador);

for (let i = 0; i < 12; i++) {
  const aleta = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.016), matMetal);
  aleta.position.set(0, 0.22, -0.24 + i * 0.043);
  aleta.castShadow = true;
  disipador.add(aleta);
}
est1.add(disipador);

const fuenteModulo = new THREE.Mesh(
  new THREE.BoxGeometry(0.46, 0.48, 0.46),
  new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.55 })
);
fuenteModulo.position.set(1.24, 1.26, 0.24);
fuenteModulo.castShadow = true;
est1.add(fuenteModulo);

const rejillaFuente = new THREE.Mesh(
  new THREE.CylinderGeometry(0.14, 0.14, 0.02, 20),
  new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.7 })
);
rejillaFuente.position.set(1.24, 1.505, 0.24);
est1.add(rejillaFuente);

const acentoRojo = new THREE.Mesh(
  new THREE.BoxGeometry(0.47, 0.04, 0.14),
  new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.6 })
);
acentoRojo.position.set(1.24, 1.41, 0.24);
est1.add(acentoRojo);

const hitEst1 = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.2, 1.6), new THREE.MeshBasicMaterial({ visible: false }));
hitEst1.position.set(0, 1.55, 0);
hitEst1.userData = {
  etiqueta: 'Estación 1 · Hardware y PCB',
  titulo: 'Placa Base, Ventilador, Disipador y Módulo de Potencia',
  desc: 'Banco detallado de hardware con placa base, zócalo y bloque de CPU, VRM, capacitores, ranuras de expansión, ventilador activo, disipador de aletas y fuente.',
  lista: [
    'Placa base con socket CPU, VRM, capacitores y 4 ranuras',
    'Módulo de ventilación con aro iluminado y disipador de 12 aletas',
    'Bloque de potencia con acento indicador y rejilla superior',
  ],
};
est1.add(hitEst1);
interactivos.push(hitEst1);
scene.add(est1);

// 6. Estación 2: Brazo Robótico articulado detallado
const est2 = new THREE.Group();
est2.position.set(0, 0, -3.5);
est2.add(crearMesa(4.4, 0.95, 2.0));

const robotBrazo = new THREE.Group();
robotBrazo.position.set(0, 1.0, 0);

const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.14, 28), matMetalOscuro);
pedestal.position.y = 0.07;
pedestal.castShadow = true;
pedestal.receiveShadow = true;
robotBrazo.add(pedestal);

const anilloGiro = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.12, 24), matMetal);
anilloGiro.position.y = 0.2;
anilloGiro.castShadow = true;
robotBrazo.add(anilloGiro);

const hombro = new THREE.Group();
hombro.position.set(0, 0.26, 0);

const soporteHombro = new THREE.Mesh(
  new THREE.BoxGeometry(0.28, 0.26, 0.26),
  new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.7 })
);
soporteHombro.position.y = 0.13;
soporteHombro.castShadow = true;
hombro.add(soporteHombro);

const ejeHombro = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 20), matMetal);
ejeHombro.rotation.x = Math.PI / 2;
ejeHombro.position.y = 0.22;
ejeHombro.castShadow = true;
hombro.add(ejeHombro);

const brazoPrincipal = new THREE.Group();
brazoPrincipal.position.set(0, 0.22, 0);

const viga1 = new THREE.Mesh(
  new THREE.BoxGeometry(0.16, 0.78, 0.16),
  new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.32, metalness: 0.25 })
);
viga1.position.y = 0.39;
viga1.castShadow = true;
brazoPrincipal.add(viga1);

const refuerzo1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.45, 0.06), matMetalOscuro);
refuerzo1.position.set(0, 0.35, 0);
refuerzo1.castShadow = true;
brazoPrincipal.add(refuerzo1);

const codo = new THREE.Group();
codo.position.set(0, 0.78, 0);

const ejeCodo = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.26, 18), matMetal);
ejeCodo.rotation.x = Math.PI / 2;
ejeCodo.castShadow = true;
codo.add(ejeCodo);

const antebrazo = new THREE.Mesh(
  new THREE.BoxGeometry(0.68, 0.12, 0.12),
  new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.25 })
);
antebrazo.position.set(0.32, 0, 0);
antebrazo.castShadow = true;
codo.add(antebrazo);

const muneca = new THREE.Group();
muneca.position.set(0.66, 0, 0);

const bloqueMuneca = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.12, 16), matMetalOscuro);
bloqueMuneca.rotation.z = Math.PI / 2;
bloqueMuneca.position.x = 0.05;
bloqueMuneca.castShadow = true;
muneca.add(bloqueMuneca);

const garraSup = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.04), matMetal);
garraSup.position.set(0.16, 0.045, 0);
garraSup.castShadow = true;
muneca.add(garraSup);

const garraInf = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.04), matMetal);
garraInf.position.set(0.16, -0.045, 0);
garraInf.castShadow = true;
muneca.add(garraInf);

codo.add(muneca);
brazoPrincipal.add(codo);
hombro.add(brazoPrincipal);
robotBrazo.add(hombro);
est2.add(robotBrazo);

const loaderGLTF = new GLTFLoader();
loaderGLTF.load(
  './models/modelo_externo.glb',
  (gltf) => {
    const m = gltf.scene;
    m.position.set(1.15, 1.0, 0);
    m.scale.setScalar(0.75);
    m.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    est2.add(m);
  },
  undefined,
  () => {}
);

const hitEst2 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.5, 1.7), new THREE.MeshBasicMaterial({ visible: false }));
hitEst2.position.set(0, 1.7, 0);
hitEst2.userData = {
  etiqueta: 'Estación 2 · Robótica',
  titulo: 'Brazo Robótico Articulado con Pinza',
  desc: 'Brazo robótico de múltiples articulaciones con base giratoria, hombro, codo, muñeca y pinza mecánica en movimiento continuo.',
  lista: [
    'Base giratoria, articulación de hombro y codo articulado',
    'Muñeca con pinza superior/inferior de apertura y cierre',
    'Sombras suaves proyectadas sobre la mesa',
  ],
};
est2.add(hitEst2);
interactivos.push(hitEst2);
scene.add(est2);

// 7. Estación 3: Cutebot con figura micro:bit encima y placa micro:bit sola
const est3 = new THREE.Group();
est3.position.set(7.2, 0, -2.5);
est3.rotation.y = -Math.PI / 10;
est3.add(crearMesa());

const cuadroCutebot = new THREE.Mesh(
  new THREE.BoxGeometry(0.62, 0.04, 0.48),
  new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.35 })
);
cuadroCutebot.position.set(-0.55, 1.02, -0.2);
cuadroCutebot.castShadow = true;
est3.add(cuadroCutebot);

function crearRobotMicrobit() {
  const robot = new THREE.Group();

  const chasis = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.28, 0.05, 24),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35, metalness: 0.4 })
  );
  chasis.scale.set(1.15, 1, 0.85);
  chasis.position.y = 0.07;
  chasis.castShadow = true;
  robot.add(chasis);

  const matNeumatico = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
  const matRin = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.25, metalness: 0.85 });

  [-0.28, 0.28].forEach((zPos) => {
    const rueda = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 20), matNeumatico);
    rueda.rotation.x = Math.PI / 2;
    rueda.position.set(-0.03, 0.11, zPos);
    rueda.castShadow = true;
    robot.add(rueda);

    const rin = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.055, 16), matRin);
    rin.rotation.x = Math.PI / 2;
    rin.position.set(-0.03, 0.11, zPos);
    robot.add(rin);
  });

  const portapilas = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.075, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
  );
  portapilas.position.set(-0.11, 0.13, 0);
  portapilas.castShadow = true;
  robot.add(portapilas);

  // Figura detallada de la placa micro:bit encima del Cutebot (mirando hacia el frente/+X local)
  const placaMBEncima = crearFiguraMicrobit(0.76);
  placaMBEncima.rotation.y = Math.PI / 2;
  placaMBEncima.position.set(0.02, 0.21, 0);
  robot.add(placaMBEncima);

  const carcasaSensor = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.09, 0.2),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
  );
  carcasaSensor.position.set(0.22, 0.13, 0);
  carcasaSensor.castShadow = true;
  robot.add(carcasaSensor);

  [-0.05, 0.05].forEach((zOjo) => {
    const ojo = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.035, 16), matRin);
    ojo.rotation.z = Math.PI / 2;
    ojo.position.set(0.255, 0.13, zOjo);
    robot.add(ojo);
  });

  const hitRobot = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.38, 0.65), new THREE.MeshBasicMaterial({ visible: false }));
  hitRobot.position.set(0.02, 0.17, 0);
  hitRobot.userData = {
    etiqueta: 'Prototipo Robótico · Cutebot',
    titulo: 'Robot Móvil Cutebot con micro:bit y Sensor Ultrasónico',
    desc: 'Vehículo embebido estático con placa BBC micro:bit detallada encima y sensor ultrasónico frontal.',
    lista: [
      'Controlador: BBC micro:bit con matriz LED 5×5 y botones',
      'Sensor: Módulo ultrasónico de distancia frontal',
    ],
  };
  robot.add(hitRobot);
  interactivos.push(hitRobot);

  return robot;
}

const robotMicrobit = crearRobotMicrobit();
robotMicrobit.position.set(-0.55, 1.04, -0.2);
robotMicrobit.rotation.y = -Math.PI / 2 + Math.PI / 10;
est3.add(robotMicrobit);

function crearPlacaMicrobitSola() {
  const grupoMB = new THREE.Group();

  const soporteCuadro = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.035, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })
  );
  soporteCuadro.position.y = 0.0175;
  soporteCuadro.castShadow = true;
  grupoMB.add(soporteCuadro);

  const boardGroup = crearFiguraMicrobit(1);
  boardGroup.position.set(0, 0.17, 0.02);
  boardGroup.rotation.x = -0.35;
  grupoMB.add(boardGroup);

  const hitMB = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.42), new THREE.MeshBasicMaterial({ visible: false }));
  hitMB.position.set(0, 0.17, 0);
  hitMB.userData = {
    etiqueta: 'Placa Oficial · BBC micro:bit',
    titulo: 'Placa BBC micro:bit',
    desc: 'Microcontrolador educativo con matriz LED 5×5, botones programables A y B, sensores integrados y pines de conexión.',
    lista: [
      'Matriz LED 5×5 programable y botones A / B',
      'Pines de borde: 0, 1, 2, 3V y GND',
      'Exhibición individual de la placa en su base',
    ],
  };
  grupoMB.add(hitMB);
  interactivos.push(hitMB);

  return grupoMB;
}

const placaMicrobitSola = crearPlacaMicrobitSola();
placaMicrobitSola.position.set(0.55, 1.0, -0.2);
est3.add(placaMicrobitSola);

const hitEst3 = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.2, 1.6), new THREE.MeshBasicMaterial({ visible: false }));
hitEst3.position.set(0, 1.55, -0.2);
hitEst3.userData = {
  etiqueta: 'Estación 3 · Sistemas Embebidos',
  titulo: 'Cutebot y Placa micro:bit',
  desc: 'Exhibición de robótica y microcontroladores con el Cutebot y la placa BBC micro:bit.',
  lista: [
    'Izquierda: Cutebot con micro:bit encima y sensor ultrasónico',
    'Derecha: Placa BBC micro:bit individual',
  ],
};
est3.add(hitEst3);
interactivos.push(hitEst3);
scene.add(est3);

// 8. Navegación dual: Exploración libre (WASD + ratón) y Recorrido guiado
const controls = new OrbitControls(camera, renderizador.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.maxPolarAngle = Math.PI / 2 - 0.05;
controls.target.set(0, 1.3, -2.0);
controls.update();

const paradas = [
  { pos: new THREE.Vector3(-2.9, 1.55, 4.7), target: new THREE.Vector3(-4.2, 1.35, 3.0) },
  { pos: new THREE.Vector3(-6.2, 2.3, 0.5), target: new THREE.Vector3(-7.2, 1.25, -2.5) },
  { pos: new THREE.Vector3(0, 2.4, -0.3), target: new THREE.Vector3(0, 1.25, -3.5) },
  { pos: new THREE.Vector3(6.2, 2.3, 0.5), target: new THREE.Vector3(7.2, 1.25, -2.5) },
];

let modoGuiado = false;
let enTransicion = false;
let indiceParada = 0;
let progreso = 0;
let espera = 0;
const posIni = new THREE.Vector3();
const tgtIni = new THREE.Vector3();
const posFin = new THREE.Vector3();
const tgtFin = new THREE.Vector3();

const btnLibre = document.querySelector('#btn-libre');
const btnGuiado = document.querySelector('#btn-guiado');

function actualizarBotonesModo() {
  btnLibre.classList.toggle('active', !modoGuiado);
  btnGuiado.classList.toggle('active', modoGuiado);
}

function irAParada(idx, continuarAutomatico = false) {
  indiceParada = idx % paradas.length;
  posIni.copy(camera.position);
  tgtIni.copy(controls.target);
  posFin.copy(paradas[indiceParada].pos);
  tgtFin.copy(paradas[indiceParada].target);
  progreso = 0;
  espera = 0;
  enTransicion = true;
  modoGuiado = continuarAutomatico;
  actualizarBotonesModo();
}

function detenerGuiado() {
  if (modoGuiado || enTransicion) {
    modoGuiado = false;
    enTransicion = false;
    actualizarBotonesModo();
  }
}

btnLibre.addEventListener('click', detenerGuiado);
btnGuiado.addEventListener('click', () => irAParada(0, true));
controls.addEventListener('start', detenerGuiado);

document.querySelectorAll('.est-btn').forEach((btn) => {
  btn.addEventListener('click', () => irAParada(Number(btn.dataset.est), false));
});

const teclas = {};
window.addEventListener('keydown', (e) => {
  teclas[e.code] = true;
  if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
    detenerGuiado();
  }
});
window.addEventListener('keyup', (e) => {
  teclas[e.code] = false;
});

// 9. Raycaster para interacción al hacer clic
const raycaster = new THREE.Raycaster();
const puntero = new THREE.Vector2();
const tarjeta = document.querySelector('#tarjeta-info');

document.querySelector('#cerrar-tarjeta').addEventListener('click', () => tarjeta.classList.add('oculta'));

function calcularPuntero(ev) {
  const rect = canvas.getBoundingClientRect();
  puntero.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
  puntero.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
}

canvas.addEventListener('pointermove', (ev) => {
  calcularPuntero(ev);
  raycaster.setFromCamera(puntero, camera);
  const golpes = raycaster.intersectObjects(interactivos, false);
  canvas.style.cursor = golpes.length > 0 ? 'pointer' : 'grab';
});

canvas.addEventListener('click', (ev) => {
  calcularPuntero(ev);
  raycaster.setFromCamera(puntero, camera);
  const golpes = raycaster.intersectObjects(interactivos, false);
  if (golpes.length > 0) {
    const info = golpes[0].object.userData;
    document.querySelector('#info-etiqueta').textContent = info.etiqueta;
    document.querySelector('#info-titulo').textContent = info.titulo;
    document.querySelector('#info-desc').textContent = info.desc;
    document.querySelector('#info-lista').innerHTML = info.lista.map((x) => `<li>${x}</li>`).join('');
    tarjeta.classList.remove('oculta');
  }
});

// 10. Redimensionar ventana
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderizador.setSize(window.innerWidth, window.innerHeight);
  renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// 11. Bucle de animación matemática y navegación
const clock = new THREE.Clock();
const adelante = new THREE.Vector3();
const derecha = new THREE.Vector3();

function animar() {
  requestAnimationFrame(animar);
  const delta = clock.getDelta();
  const tiempo = clock.getElapsedTime();

  // Animación matemática continua
  aspasVentilador.rotation.x = tiempo * 8.0;

  hombro.rotation.y = Math.sin(tiempo * 0.85) * 0.65;
  brazoPrincipal.rotation.z = Math.sin(tiempo * 1.1) * 0.22;
  codo.rotation.z = Math.sin(tiempo * 1.5) * 0.28 - 0.18;
  const aperturaPinza = 0.045 + (Math.sin(tiempo * 2.4) * 0.5 + 0.5) * 0.025;
  garraSup.position.y = aperturaPinza;
  garraInf.position.y = -aperturaPinza;

  // Navegación guiada o libre
  if (enTransicion) {
    progreso = Math.min(progreso + delta / 2.0, 1);
    const ease = progreso < 0.5 ? 4 * progreso * progreso * progreso : 1 - Math.pow(-2 * progreso + 2, 3) / 2;
    camera.position.lerpVectors(posIni, posFin, ease);
    controls.target.lerpVectors(tgtIni, tgtFin, ease);
    if (progreso >= 1) enTransicion = false;
  } else if (modoGuiado) {
    espera += delta;
    if (espera >= 3.2) {
      irAParada(indiceParada + 1, true);
    }
  } else {
    const vel = 5.0 * delta;
    camera.getWorldDirection(adelante);
    adelante.y = 0;
    adelante.normalize();
    derecha.crossVectors(adelante, camera.up).normalize();

    const mov = new THREE.Vector3();
    if (teclas['KeyW'] || teclas['ArrowUp']) mov.add(adelante);
    if (teclas['KeyS'] || teclas['ArrowDown']) mov.sub(adelante);
    if (teclas['KeyD'] || teclas['ArrowRight']) mov.add(derecha);
    if (teclas['KeyA'] || teclas['ArrowLeft']) mov.sub(derecha);

    if (mov.lengthSq() > 0) {
      mov.normalize().multiplyScalar(vel);
      camera.position.add(mov);
      controls.target.add(mov);
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, -10.5, 10.5);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, -7.0, 8.0);
    }
  }

  controls.update();
  renderizador.render(scene, camera);
}

animar();