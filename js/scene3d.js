/* ==========================================================================
    5. ESCENA 3D REALISTA (Three.js): SUELO NEVADO, VILLA DE LOS DUENDES,
        ÁRBOL FRONDOSO DE RAMOS VERDES CON CRECIMIENTO CONTINUO, LUCES EN LA
        SUPERFICIE Y ESTRELLA 3D AMARILLA
    ========================================================================== */
const movieScene = document.getElementById('movieScene');
const threeStage = document.getElementById('threeStage');
const movieFinalHeader = document.getElementById('movieFinalHeader');
const movieControls = document.getElementById('movieControls');
const replayMovieBtn = document.getElementById('replayMovieBtn');
const backToClockBtn = document.getElementById('backToClockBtn');

let scene = null;
let camera = null;
let renderer = null;
let threeInitialized = false;
let threeAnimId = null;

let worldGroup = null;
let treeGroup = null;
let seedGroup = null;
let trunkMesh = null;
let innerCoreMesh = null;
let boughInstancedMesh = null;
let boughData = [];
let wireMesh = null;
let wireTotalIndices = 0;
let bulbData = [];
let ornamentData = [];
let starGroup = null;
let starLight = null;
let snow3DPoints = null;
let snow3DPositions = null;

const TREE_HEIGHT = 6.2;
const TREE_BASE_Y = 0.05;
const treeState = { progress: 0 };

// Control de cámara y rotación táctil/ratón
let targetRotY = 0;
let currentRotY = 0;
let autoRotateSpeed = 0.0032;
let isDragging = false;
let lastPointerX = 0;

// Interacción: destello del árbol al hacer clic
let treeSparkleUntil = 0;
let lastThreeFrameTime = performance.now();
let threeFrameCounter = 0;

// Perfil de radio exterior del árbol de pino
function surfaceRadiusAt(t) {
    const clamped = Math.max(0, Math.min(1, t));
    return (1 - Math.pow(clamped, 0.92)) * 2.25 + 0.06;
}

function getResponsiveCameraConfig() {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    if (aspect < 0.75) {
        // Móvil vertical: encuadre más amplio y ligeramente elevado para dejar espacio arriba al título
        return { x: 0, y: 4.1, z: 13.6, lookY: 3.75 };
    } else if (aspect < 1.1) {
        return { x: 0, y: 3.9, z: 11.4, lookY: 3.65 };
    }
    return { x: 0, y: 3.8, z: 10.6, lookY: 3.75 };
}

// --- TEXTURAS PROCEDURALES ---
function createGlowTexture(inner = '#ffffff', mid = '#fde047', outer = 'rgba(250,204,21,0)') {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const gctx = c.getContext('2d');
    const grad = gctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.28, mid);
    grad.addColorStop(1, outer);
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
}

function createSnowGroundTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const gctx = c.getContext('2d');
    gctx.fillStyle = '#e8f1fb';
    gctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1400; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        const r = 0.6 + Math.random() * 1.8;
        gctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.85)' : 'rgba(186,214,242,0.35)';
        gctx.beginPath();
        gctx.arc(x, y, r, 0, Math.PI * 2);
        gctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 6);
    return tex;
}

function createBarkTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const gctx = c.getContext('2d');
    gctx.fillStyle = '#4a2e1b';
    gctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 120; i++) {
        gctx.fillStyle = i % 2 === 0 ? '#362012' : '#5e3c24';
        gctx.fillRect(Math.random() * 128, 0, 2 + Math.random() * 4, 128);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

/**
 * Textura orgánica de pequeño ramo verde de pino con múltiples agujas y ligeras puntas nevadas.
 */
function createPineBoughTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const gctx = c.getContext('2d');
    gctx.clearRect(0, 0, 128, 128);

    // Tallito central
    gctx.strokeStyle = '#1b4328';
    gctx.lineWidth = 4;
    gctx.beginPath();
    gctx.moveTo(64, 122);
    gctx.lineTo(64, 18);
    gctx.stroke();

    // Agujas en ramillete denso
    for (let i = 0; i < 95; i++) {
        const t = i / 95;
        const y = 116 - t * 98;
        const spread = (1 - t * 0.65) * 46;
        const side = i % 2 === 0 ? 1 : -1;
        const len = spread * (0.65 + Math.random() * 0.45);
        const tipX = 64 + side * len;
        const tipY = y - (10 + Math.random() * 18);

        const greens = ['#0f5132', '#146c43', '#198754', '#155e3b', '#1d7a4c'];
        gctx.strokeStyle = greens[i % greens.length];
        gctx.lineWidth = 2.6;
        gctx.lineCap = 'round';
        gctx.beginPath();
        gctx.moveTo(64, y);
        gctx.lineTo(tipX, tipY);
        gctx.stroke();

        // Sutil escarcha en algunas puntas
        if (Math.random() > 0.78) {
            gctx.strokeStyle = 'rgba(226, 242, 255, 0.75)';
            gctx.lineWidth = 1.6;
            gctx.beginPath();
            gctx.moveTo(tipX - side * 5, tipY + 3);
            gctx.lineTo(tipX, tipY);
            gctx.stroke();
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
}

// --- CONSTRUCCIÓN DE LA VILLA NAVIDEÑA DE LOS DUENDES ---
function createElfCottage(wallColor, roofColor) {
    const g = new THREE.Group();

    // Cuerpo de la casita
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 1.35, 1.45),
        new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.78 })
    );
    body.position.y = 0.68;
    g.add(body);

    // Techo a dos aguas con capa de nieve
    const roof = new THREE.Mesh(
        new THREE.ConeGeometry(1.48, 1.05, 4),
        new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.65 })
    );
    roof.position.y = 1.82;
    roof.rotation.y = Math.PI / 4;
    g.add(roof);

    const snowRoof = new THREE.Mesh(
        new THREE.ConeGeometry(1.52, 0.95, 4),
        new THREE.MeshStandardMaterial({ color: 0xf4f9ff, roughness: 0.85 })
    );
    snowRoof.position.y = 1.92;
    snowRoof.rotation.y = Math.PI / 4;
    g.add(snowRoof);

    // Estrellita dorada en la cima del techo
    const roofStar = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.11),
        new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    roofStar.position.y = 2.46;
    g.add(roofStar);

    // Chimenea nevada
    const chimney = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.65, 0.28),
        new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.85 })
    );
    chimney.position.set(0.45, 1.95, -0.25);
    g.add(chimney);

    // Puerta + corona navideña con lazo rojo
    const door = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.72, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x5c3317, roughness: 0.7 })
    );
    door.position.set(0, 0.36, 0.74);
    g.add(door);

    const wreath = new THREE.Mesh(
        new THREE.TorusGeometry(0.11, 0.035, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 })
    );
    wreath.position.set(0, 0.5, 0.78);
    g.add(wreath);

    const wreathBow = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    wreathBow.position.set(0, 0.4, 0.8);
    g.add(wreathBow);

    // Ventanas cálidas iluminadas con marco
    const winMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    [-0.52, 0.52].forEach((wx) => {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.05), frameMat);
        frame.position.set(wx, 0.78, 0.73);
        g.add(frame);

        const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), winMat);
        pane.position.set(wx, 0.78, 0.765);
        g.add(pane);
    });

    // Tira de luces navideñas de colores en el alero frontal
    const eaveColors = [0xff3b3b, 0xfde047, 0x4ade80, 0x38bdf8, 0xfb923c];
    for (let i = 0; i < 9; i++) {
        const lx = -0.82 + (i / 8) * 1.64;
        const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.042, 8, 8),
            new THREE.MeshBasicMaterial({ color: eaveColors[i % eaveColors.length] })
        );
        bulb.position.set(lx, 1.32, 0.78);
        g.add(bulb);
    }

    // Bastones de caramelo en la entrada
    [-0.36, 0.36].forEach((cx) => {
        const cane = new THREE.Mesh(
            new THREE.CylinderGeometry(0.028, 0.028, 0.42, 8),
            new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })
        );
        cane.position.set(cx, 0.21, 0.88);
        g.add(cane);
        const topTip = new THREE.Mesh(
            new THREE.SphereGeometry(0.036, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        topTip.position.set(cx, 0.43, 0.88);
        g.add(topTip);
    });

    return g;
}

function createSnowman3D() {
    const g = new THREE.Group();
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fbff, roughness: 0.85 });

    const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 16), snowMat);
    b1.position.y = 0.32;
    g.add(b1);

    const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 16), snowMat);
    b2.position.y = 0.82;
    g.add(b2);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 16), snowMat);
    head.position.y = 1.22;
    g.add(head);

    // Bufanda roja
    const scarf = new THREE.Mesh(
        new THREE.TorusGeometry(0.19, 0.045, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.7 })
    );
    scarf.position.y = 1.04;
    scarf.rotation.x = Math.PI / 2;
    g.add(scarf);

    // Sombrero de copa
    const brim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.04, 14),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 })
    );
    brim.position.y = 1.39;
    g.add(brim);

    const hatTop = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.15, 0.24, 14),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 })
    );
    hatTop.position.y = 1.52;
    g.add(hatTop);

    // Nariz de zanahoria
    const nose = new THREE.Mesh(
        new THREE.ConeGeometry(0.035, 0.18, 8),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6 })
    );
    nose.position.set(0, 1.22, 0.23);
    nose.rotation.x = Math.PI / 2;
    g.add(nose);

    // Ojos y botones de carbón
    const coalMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    [[-0.06, 1.26, 0.17], [0.06, 1.26, 0.17], [0, 0.88, 0.26], [0, 0.76, 0.27]].forEach(([x, y, z]) => {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), coalMat);
        dot.position.set(x, y, z);
        g.add(dot);
    });

    return g;
}

function createElf3D(tunicColor = 0x16a34a) {
    const g = new THREE.Group();
    const tunic = new THREE.Mesh(
        new THREE.ConeGeometry(0.2, 0.52, 12),
        new THREE.MeshStandardMaterial({ color: tunicColor, roughness: 0.7 })
    );
    tunic.position.y = 0.28;
    g.add(tunic);

    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.6 })
    );
    head.position.y = 0.64;
    g.add(head);

    const hat = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.34, 10),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.65 })
    );
    hat.position.set(0, 0.86, 0);
    hat.rotation.z = 0.18;
    g.add(hat);

    const pom = new THREE.Mesh(
        new THREE.SphereGeometry(0.04, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    pom.position.set(-0.04, 1.03, 0);
    g.add(pom);

    return g;
}

function createVillagePine(scale = 1) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.13, 0.45, 8),
        new THREE.MeshStandardMaterial({ color: 0x5c3a21 })
    );
    trunk.position.y = 0.22;
    g.add(trunk);

    const greenMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 });
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 });

    [[0.85, 0.72, 0.8], [1.45, 0.56, 0.7], [1.95, 0.38, 0.55]].forEach(([y, r, h]) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), greenMat);
        cone.position.y = y;
        g.add(cone);
    });
    const tipSnow = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.36, 10), snowMat);
    tipSnow.position.y = 2.08;
    g.add(tipSnow);

    g.scale.setScalar(scale);
    return g;
}

function createStreetLamp(glowTex) {
    const g = new THREE.Group();
    const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.05, 1.55, 8),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.4 })
    );
    post.position.y = 0.78;
    g.add(post);

    const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    bulb.position.y = 1.6;
    g.add(bulb);

    const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: glowTex, color: 0xfde047, transparent: true, blending: THREE.AdditiveBlending, opacity: 0.85 })
    );
    halo.position.y = 1.6;
    halo.scale.set(1.1, 1.1, 1);
    g.add(halo);
    return g;
}

function buildElfVillage(glowTex) {
    const villageGroup = new THREE.Group();

    // Suelo nevado ondulado amplio
    const groundGeo = new THREE.CircleGeometry(28, 64);
    groundGeo.rotateX(-Math.PI / 2);
    const posAttr = groundGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
        const gx = posAttr.getX(i);
        const gz = posAttr.getZ(i);
        const dist = Math.hypot(gx, gz);
        const hill = dist > 2.6 ? (Math.sin(gx * 0.35) * Math.cos(gz * 0.35) * 0.35 + Math.min(1.2, (dist - 2.6) * 0.04)) : 0;
        posAttr.setY(i, hill);
    }
    groundGeo.computeVertexNormals();
    const groundMesh = new THREE.Mesh(
        groundGeo,
        new THREE.MeshStandardMaterial({
            map: createSnowGroundTexture(),
            color: 0xeff6ff,
            roughness: 0.9,
            metalness: 0.04
        })
    );
    villageGroup.add(groundMesh);

    // Casitas de la villa navideña de los duendes alrededor
    const cottages = [
        { x: -5.8, z: -5.2, ry: 0.55, wall: 0x991b1b, roof: 0x1e3a8a },
        { x: 5.6,  z: -5.6, ry: -0.58, wall: 0x166534, roof: 0x991b1b },
        { x: -7.6, z: 1.2,  ry: 1.28, wall: 0x92400e, roof: 0x7f1d1d },
        { x: 7.4,  z: 0.9,  ry: -1.32, wall: 0x7c2d12, roof: 0x14532d },
        { x: 0.2,  z: -8.6, ry: 0.0,  wall: 0xb91c1c, roof: 0x0f766e }
    ];
    cottages.forEach((c) => {
        const house = createElfCottage(c.wall, c.roof);
        house.position.set(c.x, 0.08, c.z);
        house.rotation.y = c.ry;
        villageGroup.add(house);
    });

    // Muñecos de nieve 3D
    [
        { x: -3.7, z: -3.2, ry: 0.5 },
        { x: 3.9,  z: -2.8, ry: -0.6 },
        { x: -4.8, z: 2.3,  ry: 1.1 }
    ].forEach((s) => {
        const sm = createSnowman3D();
        sm.position.set(s.x, 0.05, s.z);
        sm.rotation.y = s.ry;
        villageGroup.add(sm);
    });

    // Duendes navideños 3D
    [
        { x: -4.3, z: -4.4, ry: 0.4, color: 0x16a34a },
        { x: 4.5,  z: -4.3, ry: -0.5, color: 0xdc2626 },
        { x: 1.8,  z: -6.8, ry: -0.2, color: 0x059669 }
    ].forEach((e) => {
        const elf = createElf3D(e.color);
        elf.position.set(e.x, 0.05, e.z);
        elf.rotation.y = e.ry;
        villageGroup.add(elf);
    });

    // Farolas cálidas
    [[-3.6, -4.8], [3.8, -4.9], [-5.2, -0.8], [5.1, -0.9]].forEach(([lx, lz]) => {
        const lamp = createStreetLamp(glowTex);
        lamp.position.set(lx, 0.05, lz);
        villageGroup.add(lamp);
    });

    // Pinos nevados de fondo
    [
        [-8.5, -6.5, 1.3], [-3.2, -8.2, 1.15], [3.5, -8.4, 1.25],
        [8.4, -6.2, 1.35], [-9.2, -1.8, 1.1], [9.0, -2.0, 1.2]
    ].forEach(([px, pz, sc]) => {
        const pine = createVillagePine(sc);
        pine.position.set(px, 0.05, pz);
        villageGroup.add(pine);
    });

    return villageGroup;
}

// --- CONSTRUCCIÓN DEL ÁRBOL 3D FRONDOSO CON RAMOS VERDES Y LUCES EN LA SUPERFICIE ---
function buildRealisticTree(glowTex) {
    treeGroup = new THREE.Group();

    // 1. Semilla mágica inicial en la base
    seedGroup = new THREE.Group();
    const seedCore = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    seedGroup.add(seedCore);
    const seedHalo = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: glowTex, color: 0xfacc15, transparent: true, blending: THREE.AdditiveBlending })
    );
    seedHalo.scale.set(1.2, 1.2, 1);
    seedGroup.add(seedHalo);
    seedGroup.position.set(0, 0.3, 0);
    seedGroup.visible = false;
    treeGroup.add(seedGroup);

    // 2. Tronco con textura de corteza
    const trunkGeo = new THREE.CylinderGeometry(0.1, 0.34, TREE_HEIGHT * 0.86, 14);
    trunkGeo.translate(0, (TREE_HEIGHT * 0.86) / 2, 0);
    trunkMesh = new THREE.Mesh(
        trunkGeo,
        new THREE.MeshStandardMaterial({ map: createBarkTexture(), roughness: 0.92 })
    );
    trunkMesh.position.y = TREE_BASE_Y;
    trunkMesh.scale.set(1, 0.001, 1);
    treeGroup.add(trunkMesh);

    // 3. Núcleo interior verde oscuro (da volumen denso sin huecos)
    const coreGeo = new THREE.ConeGeometry(1.75, TREE_HEIGHT * 0.9, 20);
    coreGeo.translate(0, (TREE_HEIGHT * 0.9) / 2, 0);
    innerCoreMesh = new THREE.Mesh(
        coreGeo,
        new THREE.MeshStandardMaterial({ color: 0x0b3520, roughness: 0.95 })
    );
    innerCoreMesh.position.y = TREE_BASE_Y + 0.38;
    innerCoreMesh.scale.set(0.001, 0.001, 0.001);
    treeGroup.add(innerCoreMesh);

    // 4. Miles de pequeños ramos verdes de pino instanciados (crecimiento continuo de abajo hacia arriba)
    const boughTex = createPineBoughTexture();
    const boughPlane = new THREE.PlaneGeometry(0.72, 0.78);
    const boughMat = new THREE.MeshStandardMaterial({
        map: boughTex,
        alphaTest: 0.32,
        side: THREE.DoubleSide,
        roughness: 0.82,
        metalness: 0.04
    });

    const BOUGH_COUNT = 2100;
    boughInstancedMesh = new THREE.InstancedMesh(boughPlane, boughMat, BOUGH_COUNT);
    boughData = [];

    const dummy = new THREE.Object3D();
    const colorObj = new THREE.Color();
    const zeroMatrix = new THREE.Matrix4().makeScale(0, 0, 0);

    for (let i = 0; i < BOUGH_COUNT; i++) {
        // Distribución densa de la base a la punta
        const t = 1 - Math.pow(1 - Math.random(), 0.72);
        const y = TREE_BASE_Y + 0.35 + t * (TREE_HEIGHT - 0.35);
        const maxR = surfaceRadiusAt(t);
        const r = maxR * (0.58 + Math.random() * 0.42);
        const angle = Math.random() * Math.PI * 2;

        const px = Math.cos(angle) * r;
        const pz = Math.sin(angle) * r;

        dummy.position.set(px, y, pz);
        dummy.lookAt(px * 2.2, y - 0.32, pz * 2.2);
        dummy.rotateZ((Math.random() - 0.5) * 0.9);
        dummy.rotateX((Math.random() - 0.5) * 0.55);

        const baseScale = (0.72 + Math.random() * 0.55) * (1.05 - t * 0.42);
        dummy.scale.set(baseScale, baseScale, baseScale);
        dummy.updateMatrix();

        boughData.push({
            t,
            pos: dummy.position.clone(),
            quat: dummy.quaternion.clone(),
            scale: baseScale
        });

        // Variación natural de tonos verdes oscuros y frondosos
        colorObj.setHSL(0.37 + (Math.random() - 0.5) * 0.04, 0.52 + Math.random() * 0.16, 0.25 + Math.random() * 0.15);
        boughInstancedMesh.setColorAt(i, colorObj);
        boughInstancedMesh.setMatrixAt(i, zeroMatrix);
    }
    boughInstancedMesh.instanceMatrix.needsUpdate = true;
    if (boughInstancedMesh.instanceColor) boughInstancedMesh.instanceColor.needsUpdate = true;
    treeGroup.add(boughInstancedMesh);

    // 5. Tira de luces con su cable 3D enrollado en espiral sobre la SUPERFICIE EXTERIOR
    const TURNS = 6.5;
    const curvePoints = [];
    const CURVE_SAMPLES = 220;
    for (let i = 0; i <= CURVE_SAMPLES; i++) {
        const p = i / CURVE_SAMPLES;
        const y = TREE_BASE_Y + 0.48 + p * (TREE_HEIGHT - 0.62);
        const r = surfaceRadiusAt(p) + 0.14;
        const a = p * Math.PI * 2 * TURNS;
        curvePoints.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    const spiralCurve = new THREE.CatmullRomCurve3(curvePoints);
    const wireGeo = new THREE.TubeGeometry(spiralCurve, 260, 0.022, 6, false);
    wireTotalIndices = wireGeo.index ? wireGeo.index.count : 0;
    wireGeo.setDrawRange(0, 0);

    wireMesh = new THREE.Mesh(
        wireGeo,
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.25 })
    );
    treeGroup.add(wireMesh);

    // 6. Focos LED brillantes de colores sobre el cable (visibles en la superficie)
    bulbData = [];
    const BULB_COUNT = 148;
    const bulbPalette = [0xffe066, 0xff3b3b, 0x38bdf8, 0x4ade80, 0xfb923c, 0xf472b6, 0xffffff];
    const bulbGeo = new THREE.SphereGeometry(0.058, 10, 10);
    const socketGeo = new THREE.CylinderGeometry(0.028, 0.032, 0.05, 8);
    const socketMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });

    for (let i = 0; i < BULB_COUNT; i++) {
        const p = i / (BULB_COUNT - 1);
        const pt = spiralCurve.getPoint(p);
        const radialOut = new THREE.Vector3(pt.x, 0, pt.z).normalize();
        const bulbPos = pt.clone().addScaledVector(radialOut, 0.05);

        const col = bulbPalette[i % bulbPalette.length];
        const holder = new THREE.Group();
        holder.position.copy(bulbPos);

        const socket = new THREE.Mesh(socketGeo, socketMat);
        socket.position.y = 0.03;
        holder.add(socket);

        const bulbMesh = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: col }));
        holder.add(bulbMesh);

        const halo = new THREE.Sprite(
            new THREE.SpriteMaterial({
                map: glowTex,
                color: col,
                transparent: true,
                blending: THREE.AdditiveBlending,
                opacity: 0.95
            })
        );
        halo.scale.set(0.46, 0.46, 1);
        holder.add(halo);

        holder.scale.setScalar(0.0001);
        treeGroup.add(holder);

        bulbData.push({
            t: p,
            group: holder,
            halo,
            phase: Math.random() * Math.PI * 2,
            speed: 2.2 + Math.random() * 2.5
        });
    }

    // 7. Esferas navideñas metálicas y brillantes en la SUPERFICIE EXTERIOR
    ornamentData = [];
    const ORNAMENT_COUNT = 84;
    const ornamentColors = [0xdc2626, 0xfbbf24, 0xe2e8f0, 0x2563eb, 0xe11d48, 0xf59e0b];
    const ornamentGeo = new THREE.SphereGeometry(0.145, 18, 18);
    const capGeo = new THREE.CylinderGeometry(0.036, 0.042, 0.055, 10);
    const capMat = new THREE.MeshStandardMaterial({ color: 0xfde047, metalness: 0.85, roughness: 0.25 });

    for (let i = 0; i < ORNAMENT_COUNT; i++) {
        const t = 0.06 + (i / ORNAMENT_COUNT) * 0.88;
        const y = TREE_BASE_Y + 0.45 + t * (TREE_HEIGHT - 0.65);
        const r = surfaceRadiusAt(t) + 0.16;
        const angle = i * 2.39996; // ángulo dorado para distribución equilibrada

        const grp = new THREE.Group();
        grp.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);

        const col = ornamentColors[i % ornamentColors.length];
        const sphere = new THREE.Mesh(
            ornamentGeo,
            new THREE.MeshPhysicalMaterial({
                color: col,
                metalness: 0.65,
                roughness: 0.18,
                clearcoat: 1.0,
                clearcoatRoughness: 0.12
            })
        );
        grp.add(sphere);

        const cap = new THREE.Mesh(capGeo, capMat);
        cap.position.y = 0.145;
        grp.add(cap);

        const targetScale = 0.85 + Math.random() * 0.35;
        grp.scale.setScalar(0.0001);
        treeGroup.add(grp);

        ornamentData.push({ t, group: grp, targetScale });
    }

    // 8. Estrella 3D amarilla brillante en la punta del árbol
    starGroup = new THREE.Group();
    const starShape = new THREE.Shape();
    const outerR = 0.48;
    const innerR = 0.21;
    for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? outerR : innerR;
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const sx = Math.cos(a) * rad;
        const sy = -Math.sin(a) * rad;
        if (i === 0) starShape.moveTo(sx, sy);
        else starShape.lineTo(sx, sy);
    }
    starShape.closePath();

    const starGeo = new THREE.ExtrudeGeometry(starShape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.04,
        bevelSegments: 3
    });
    starGeo.center();

    const starMesh = new THREE.Mesh(
        starGeo,
        new THREE.MeshStandardMaterial({
            color: 0xfde047,
            emissive: 0xfacc15,
            emissiveIntensity: 0.95,
            metalness: 0.55,
            roughness: 0.18
        })
    );
    starGroup.add(starMesh);

    const starHalo = new THREE.Sprite(
        new THREE.SpriteMaterial({
            map: glowTex,
            color: 0xfef08a,
            transparent: true,
            blending: THREE.AdditiveBlending,
            opacity: 0.95
        })
    );
    starHalo.scale.set(2.3, 2.3, 1);
    starGroup.add(starHalo);

    starLight = new THREE.PointLight(0xfde047, 0, 9);
    starGroup.add(starLight);

    starGroup.position.set(0, TREE_BASE_Y + TREE_HEIGHT + 0.32, 0);
    starGroup.scale.setScalar(0.0001);
    starGroup.visible = false;
    treeGroup.add(starGroup);

    return treeGroup;
}

function buildSnow3D(glowTex) {
    const SNOW_COUNT = 550;
    const geo = new THREE.BufferGeometry();
    snow3DPositions = new Float32Array(SNOW_COUNT * 3);
    for (let i = 0; i < SNOW_COUNT; i++) {
        snow3DPositions[i * 3]     = (Math.random() - 0.5) * 24;
        snow3DPositions[i * 3 + 1] = Math.random() * 14;
        snow3DPositions[i * 3 + 2] = (Math.random() - 0.5) * 24;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(snow3DPositions, 3));
    const mat = new THREE.PointsMaterial({
        map: glowTex,
        color: 0xffffff,
        size: 0.18,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    snow3DPoints = new THREE.Points(geo, mat);
    return snow3DPoints;
}

const tempMatrix = new THREE.Matrix4();
const tempScaleVec = new THREE.Vector3();

/**
 * Actualiza el crecimiento continuo del árbol 3D desde la base hasta la punta (p: 0 -> 1).
 */
function updateTreeGrowth(p) {
    const clamped = Math.max(0, Math.min(1, p));

    if (trunkMesh) {
        trunkMesh.scale.set(1, Math.max(0.001, clamped), 1);
    }
    if (innerCoreMesh) {
        const s = Math.max(0.001, clamped);
        innerCoreMesh.scale.set(s, s, s);
    }

    // Ramos verdes instanciados creciendo en ola suave
    if (boughInstancedMesh) {
        for (let i = 0; i < boughData.length; i++) {
            const b = boughData[i];
            const local = Math.max(0, Math.min(1, (clamped - b.t * 0.88) / 0.14));
            const eased = local > 0 ? (1 - Math.pow(1 - local, 3)) : 0;
            const s = b.scale * eased;
            tempScaleVec.set(s, s, s);
            tempMatrix.compose(b.pos, b.quat, tempScaleVec);
            boughInstancedMesh.setMatrixAt(i, tempMatrix);
        }
        boughInstancedMesh.instanceMatrix.needsUpdate = true;
    }

    // Cable 3D en espiral
    if (wireMesh && wireTotalIndices > 0) {
        const drawCount = Math.floor(wireTotalIndices * clamped);
        wireMesh.geometry.setDrawRange(0, drawCount);
    }

    // Focos LED
    for (let i = 0; i < bulbData.length; i++) {
        const b = bulbData[i];
        const local = Math.max(0, Math.min(1, (clamped - b.t * 0.9) / 0.1));
        b.group.scale.setScalar(Math.max(0.0001, local));
    }

    // Esferas navideñas
    for (let i = 0; i < ornamentData.length; i++) {
        const o = ornamentData[i];
        const local = Math.max(0, Math.min(1, (clamped - o.t * 0.9) / 0.1));
        const pop = local > 0 ? (1 - Math.pow(1 - local, 3)) : 0;
        o.group.scale.setScalar(Math.max(0.0001, o.targetScale * pop));
    }
}

function projectStarTipToScreen() {
    if (!camera || !treeGroup || !renderer) return null;
    const worldPos = new THREE.Vector3(0, TREE_BASE_Y + TREE_HEIGHT + 0.32, 0);
    treeGroup.localToWorld(worldPos);
    worldPos.project(camera);
    return {
        x: (worldPos.x * 0.5 + 0.5) * window.innerWidth,
        y: (-worldPos.y * 0.5 + 0.5) * window.innerHeight
    };
}

/**
 * Ajusta la calidad gráfica (resolución, nieve 3D, densidad de efectos) según el rendimiento.
 */
function applyGraphicsQuality(quality) {
    if (renderer) {
        const cap = quality === 'low' ? 1 : (quality === 'medium' ? 1.25 : 1.5);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
        renderer.setSize(window.innerWidth, window.innerHeight);
    }
    if (snow3DPoints) {
        snow3DPoints.visible = quality !== 'low';
    }
}

function initThreeScene() {
    if (threeInitialized) return;
    if (typeof THREE === 'undefined') {
        showToast('⚠️ No se pudo cargar el motor 3D. Revisa tu conexión.');
        return;
    }
    threeInitialized = true;
    autoRotateSpeed = prefersReducedMotion() ? 0 : 0.0032;

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a1329, 0.032);

    const cfg = getResponsiveCameraConfig();
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 100);
    camera.position.set(cfg.x, cfg.y, cfg.z);
    camera.lookAt(0, cfg.lookY, 0);

    try {
        renderer = new THREE.WebGLRenderer({ antialias: perfState.quality !== 'low', alpha: true, powerPreference: 'high-performance' });
    } catch (err) {
        threeInitialized = false;
        showToast('⚠️ Tu navegador no compatible con WebGL para la escena 3D.');
        return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    threeStage.innerHTML = '';
    threeStage.appendChild(renderer.domElement);

    // Iluminación cinematográfica
    scene.add(new THREE.AmbientLight(0x9bb8e8, 0.72));
    const keyLight = new THREE.DirectionalLight(0xfff4d6, 1.15);
    keyLight.position.set(6, 11, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.65);
    rimLight.position.set(-7, 6, -6);
    scene.add(rimLight);

    const treeWarmLight = new THREE.PointLight(0xffd27d, 1.2, 11);
    treeWarmLight.position.set(0, 3.2, 2.8);
    scene.add(treeWarmLight);

    const glowTex = createGlowTexture();

    worldGroup = new THREE.Group();
    worldGroup.add(buildElfVillage(glowTex));
    worldGroup.add(buildRealisticTree(glowTex));
    scene.add(worldGroup);

    scene.add(buildSnow3D(glowTex));

    // Interacción táctil y de ratón para girar la escena 3D
    const onDown = (clientX) => {
        isDragging = true;
        lastPointerX = clientX;
    };
    const onMove = (clientX) => {
        if (!isDragging) return;
        const dx = clientX - lastPointerX;
        lastPointerX = clientX;
        targetRotY += dx * 0.008;
    };
    const onUp = () => {
        isDragging = false;
    };

    threeStage.addEventListener('mousedown', (e) => onDown(e.clientX));
    window.addEventListener('mousemove', (e) => onMove(e.clientX));
    window.addEventListener('mouseup', onUp);

    threeStage.addEventListener('touchstart', (e) => {
        if (e.touches.length > 0) onDown(e.touches[0].clientX);
    }, { passive: true });
    threeStage.addEventListener('touchmove', (e) => {
        if (e.touches.length > 0) onMove(e.touches[0].clientX);
    }, { passive: true });
    threeStage.addEventListener('touchend', onUp);

    threeStage.addEventListener('click', (e) => {
        // Clic interactivo sobre el árbol: chispas, nota mágica y pulso de luces
        treeSparkleUntil = performance.now() + 1400;
        spawnSparkBurst(e.clientX, e.clientY, 16);
        playMagicNote(['C5', 'E5', 'G5', 'B5', 'C6'][Math.floor(Math.random() * 5)]);
        if (starGroup && starGroup.visible) {
            const pos = projectStarTipToScreen();
            if (pos) spawnSparkBurst(pos.x, pos.y, 14, ['#ffffff', '#fef08a', '#fde047']);
        }
    });

    applyGraphicsQuality(perfState.quality);
    lastThreeFrameTime = performance.now();
    animateThree();
}

function resizeThree() {
    if (!threeInitialized || !camera || !renderer) return;
    camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    const cfg = getResponsiveCameraConfig();
    camera.position.set(cfg.x, cfg.y, cfg.z);
    camera.lookAt(0, cfg.lookY, 0);
}

function animateThree() {
    threeAnimId = requestAnimationFrame(animateThree);
    if (!renderer || !scene || !camera) return;

    // No renderizar cuando la pestaña está oculta o la escena 3D no se ve
    if (document.hidden || movieScene.classList.contains('hidden')) {
        lastThreeFrameTime = performance.now();
        return;
    }

    const now = performance.now();
    const frameDt = now - lastThreeFrameTime;
    lastThreeFrameTime = now;
    trackFramePerf(frameDt);
    threeFrameCounter++;

    const time = now * 0.001;
    const lowQuality = perfState.quality === 'low';
    const sparkleBoost = now < treeSparkleUntil ? 1.55 : 1;

    if (!isDragging) {
        targetRotY += autoRotateSpeed;
    }
    currentRotY += (targetRotY - currentRotY) * 0.08;
    if (worldGroup) {
        worldGroup.rotation.y = currentRotY;
    }

    // Parpadeo vivo de las luces LED en la superficie
    for (let i = 0; i < bulbData.length; i++) {
        const b = bulbData[i];
        const pulse = Math.min(1, (0.65 + 0.35 * Math.sin(time * b.speed + b.phase)) * sparkleBoost);
        b.halo.material.opacity = pulse;
        const sc = (0.38 + pulse * 0.22) * sparkleBoost;
        b.halo.scale.set(sc, sc, 1);
    }

    // Giro suave de la estrella 3D amarilla
    if (starGroup && starGroup.visible) {
        starGroup.rotation.y = time * 0.9;
    }

    // Nieve 3D cayendo (se omite en calidad baja)
    if (perfState.quality !== 'low' && snow3DPoints && snow3DPositions) {
        const count = snow3DPositions.length / 3;
        const step = perfState.quality === 'medium' ? 2 : 1;
        for (let i = (threeFrameCounter % step); i < count; i += step) {
            let y = snow3DPositions[i * 3 + 1] - 0.025 * step;
            let x = snow3DPositions[i * 3] + Math.sin(time + i) * 0.006;
            if (y < 0) {
                y = 13.5;
                x = (Math.random() - 0.5) * 24;
            }
            snow3DPositions[i * 3] = x;
            snow3DPositions[i * 3 + 1] = y;
        }
        snow3DPoints.geometry.attributes.position.needsUpdate = true;
    }

    if (!lowQuality || threeFrameCounter % 2 === 0) {
        renderer.render(scene, camera);
    }
}

