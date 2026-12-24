/* ==========================================================================
    1. UTILIDADES Y NOTIFICACIONES FLOTANTES (SIN ALERT NI CONFIRM)
    ========================================================================== */
const toastEl = document.getElementById('toast');
let toastTimer = null;

function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.remove('opacity-0', '-translate-y-2');
    toastEl.classList.add('opacity-100', 'translate-y-0');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toastEl.classList.remove('opacity-100', 'translate-y-0');
        toastEl.classList.add('opacity-0', '-translate-y-2');
    }, 3000);
}

/* ==========================================================================
    2. MÚSICA NAVIDEÑA POLIFÓNICA Y EFECTOS SONOROS (Tone.js)
    ========================================================================== */
const musicBtn = document.getElementById('musicBtn');
const musicIcon = document.getElementById('musicIcon');
const musicLabel = document.getElementById('musicLabel');

let audioReady = false;
let isMusicPlaying = false;
let musicInterval = null;
let musicStep = 0;

let melodySynth = null;
let chordSynth = null;
let sleighBellSynth = null;
let fxSynth = null;

// Popurrí de villancicos: Jingle Bells + We Wish You a Merry Christmas
const christmasScore = [
    // Jingle Bells
    { note: 'E5', dur: '8n', chord: ['C4', 'E4', 'G4'], bell: true },
    { note: 'E5', dur: '8n', chord: null, bell: false },
    { note: 'E5', dur: '4n', chord: ['C4', 'E4', 'G4'], bell: true },
    { note: null, dur: '8n', chord: null, bell: false },

    { note: 'E5', dur: '8n', chord: ['C4', 'E4', 'G4'], bell: true },
    { note: 'E5', dur: '8n', chord: null, bell: false },
    { note: 'E5', dur: '4n', chord: ['C4', 'E4', 'G4'], bell: true },
    { note: null, dur: '8n', chord: null, bell: false },

    { note: 'E5', dur: '8n', chord: ['C4', 'E4', 'G4'], bell: true },
    { note: 'G5', dur: '8n', chord: null, bell: false },
    { note: 'C5', dur: '8n', chord: ['C4', 'E4', 'G4'], bell: true },
    { note: 'D5', dur: '8n', chord: null, bell: false },
    { note: 'E5', dur: '2n', chord: ['C4', 'E4', 'G4'], bell: true },
    { note: null, dur: '4n', chord: null, bell: false },

    { note: 'F5', dur: '8n', chord: ['F3', 'A3', 'C4'], bell: true },
    { note: 'F5', dur: '8n', chord: null, bell: false },
    { note: 'F5', dur: '8n', chord: ['F3', 'A3', 'C4'], bell: true },
    { note: 'F5', dur: '8n', chord: null, bell: false },
    { note: 'F5', dur: '8n', chord: ['C4', 'E4', 'G4'], bell: true },
    { note: 'E5', dur: '8n', chord: null, bell: false },
    { note: 'E5', dur: '8n', chord: ['C4', 'E4', 'G4'], bell: true },
    { note: 'E5', dur: '8n', chord: null, bell: false },

    { note: 'E5', dur: '8n', chord: ['G3', 'B3', 'D4'], bell: true },
    { note: 'D5', dur: '8n', chord: null, bell: false },
    { note: 'D5', dur: '8n', chord: ['G3', 'B3', 'D4'], bell: true },
    { note: 'E5', dur: '8n', chord: null, bell: false },
    { note: 'D5', dur: '4n', chord: ['G3', 'B3', 'D4'], bell: true },
    { note: 'G5', dur: '4n', chord: ['G3', 'B3', 'D4'], bell: true },
    { note: null, dur: '4n', chord: null, bell: false },

    // We Wish You a Merry Christmas
    { note: 'G4', dur: '8n', chord: ['C4', 'E4', 'G4'], bell: true },
    { note: 'C5', dur: '8n', chord: null, bell: false },
    { note: 'C5', dur: '8n', chord: ['C4', 'E4', 'G4'], bell: true },
    { note: 'D5', dur: '8n', chord: null, bell: false },
    { note: 'C5', dur: '8n', chord: ['C4', 'E4', 'G4'], bell: true },
    { note: 'B4', dur: '8n', chord: null, bell: false },
    { note: 'A4', dur: '4n', chord: ['F3', 'A3', 'C4'], bell: true },
    { note: 'A4', dur: '4n', chord: null, bell: false },

    { note: 'A4', dur: '8n', chord: ['D4', 'F4', 'A4'], bell: true },
    { note: 'D5', dur: '8n', chord: null, bell: false },
    { note: 'D5', dur: '8n', chord: ['G3', 'B3', 'D4'], bell: true },
    { note: 'E5', dur: '8n', chord: null, bell: false },
    { note: 'D5', dur: '8n', chord: ['G3', 'B3', 'D4'], bell: true },
    { note: 'C5', dur: '8n', chord: null, bell: false },
    { note: 'B4', dur: '4n', chord: ['G3', 'B3', 'D4'], bell: true },
    { note: 'G4', dur: '4n', chord: null, bell: false },

    { note: 'G4', dur: '8n', chord: ['C4', 'E4', 'G4'], bell: true },
    { note: 'E5', dur: '8n', chord: null, bell: false },
    { note: 'E5', dur: '8n', chord: ['C4', 'E4', 'G4'], bell: true },
    { note: 'F5', dur: '8n', chord: null, bell: false },
    { note: 'E5', dur: '8n', chord: ['A3', 'C4', 'E4'], bell: true },
    { note: 'D5', dur: '8n', chord: null, bell: false },
    { note: 'C5', dur: '4n', chord: ['F3', 'A3', 'C4'], bell: true },
    { note: 'A4', dur: '4n', chord: ['G3', 'B3', 'D4'], bell: true },
    { note: 'G4', dur: '8n', chord: null, bell: false },
    { note: 'G4', dur: '8n', chord: null, bell: false },
    { note: 'A4', dur: '8n', chord: ['F3', 'A3', 'C4'], bell: true },
    { note: 'D5', dur: '8n', chord: ['G3', 'B3', 'D4'], bell: false },
    { note: 'B4', dur: '8n', chord: null, bell: true },
    { note: 'C5', dur: '2n', chord: ['C4', 'E4', 'G4'], bell: true },
    { note: null, dur: '4n', chord: null, bell: false }
];

async function initAudio() {
    if (audioReady) return true;
    try {
        if (typeof Tone === 'undefined') return false;
        await Tone.start();
        const reverb = new Tone.Reverb({ decay: 2.4, wet: 0.35 }).toDestination();

        melodySynth = new Tone.PolySynth(Tone.Synth, {
            oscillator: { type: 'triangle' },
            envelope: { attack: 0.02, decay: 0.25, sustain: 0.2, release: 0.7 }
        }).connect(reverb);
        melodySynth.volume.value = -10;

        chordSynth = new Tone.PolySynth(Tone.Synth, {
            oscillator: { type: 'sine' },
            envelope: { attack: 0.08, decay: 0.4, sustain: 0.35, release: 1.1 }
        }).connect(reverb);
        chordSynth.volume.value = -20;

        sleighBellSynth = new Tone.MetalSynth({
            frequency: 900,
            envelope: { attack: 0.002, decay: 0.09, release: 0.06 },
            harmonicity: 5.1,
            modulationIndex: 28,
            resonance: 3500,
            octaves: 1.2
        }).toDestination();
        sleighBellSynth.volume.value = -28;

        fxSynth = new Tone.PolySynth(Tone.Synth, {
            oscillator: { type: 'sine' },
            envelope: { attack: 0.01, decay: 0.2, sustain: 0.1, release: 0.6 }
        }).connect(reverb);
        fxSynth.volume.value = -12;

        audioReady = true;
        return true;
    } catch (err) {
        return false;
    }
}

async function startChristmasMusic() {
    const ok = await initAudio();
    if (!ok || isMusicPlaying) return;
    isMusicPlaying = true;
    musicIcon.textContent = '🔊';
    musicLabel.textContent = 'Sonando';

    if (musicInterval) clearInterval(musicInterval);
    musicInterval = setInterval(() => {
        if (!isMusicPlaying || !audioReady) return;
        const step = christmasScore[musicStep % christmasScore.length];
        musicStep++;
        try {
            if (step.note && melodySynth) {
                melodySynth.triggerAttackRelease(step.note, step.dur);
            }
            if (step.chord && chordSynth) {
                chordSynth.triggerAttackRelease(step.chord, '2n');
            }
            if (step.bell && sleighBellSynth) {
                sleighBellSynth.triggerAttackRelease('32n');
            }
        } catch (e) {}
    }, 340);
}

function stopChristmasMusic() {
    isMusicPlaying = false;
    if (musicInterval) {
        clearInterval(musicInterval);
        musicInterval = null;
    }
    musicIcon.textContent = '🎵';
    musicLabel.textContent = 'Música';
}

async function toggleMusic() {
    if (isMusicPlaying) {
        stopChristmasMusic();
        showToast('🔇 Música pausada');
    } else {
        await startChristmasMusic();
        showToast('🎶 Música navideña activada');
    }
}

function playMagicNote(note = 'E5') {
    if (!audioReady || !fxSynth) return;
    try {
        fxSynth.triggerAttackRelease(note, '8n');
    } catch (e) {}
}

function playFireworkPop() {
    if (!audioReady || !fxSynth) return;
    try {
        const notes = ['C6', 'E6', 'G6', 'A5', 'D6'];
        const n = notes[Math.floor(Math.random() * notes.length)];
        fxSynth.triggerAttackRelease(n, '16n');
    } catch (e) {}
}

function playStarExplosionSound() {
    if (!audioReady || !fxSynth) return;
    try {
        fxSynth.triggerAttackRelease(['C5', 'E5', 'G5', 'C6', 'E6'], '2n');
    } catch (e) {}
}

musicBtn.addEventListener('click', toggleMusic);

/* ==========================================================================
    3. LIENZO GLOBAL 2D: NIEVE, CHISPAS, DESINTEGRACIÓN, FUEGOS ARTIFICIALES
        Y FLOR LUMINOSA AMARILLA CON IMPLOSIÓN Y EXPLOSIÓN DE ESTRELLA
    ========================================================================== */
const fxCanvas = document.getElementById('fxCanvas');
const ctx = fxCanvas.getContext('2d');
const starFlashOverlay = document.getElementById('starFlashOverlay');

let snowflakes2D = [];
let sparks = [];
let disintegrateParticles = [];
let fireworkRockets = [];
let fireworkParticles = [];
let fireworkFlashes = [];
let fireworkShowInterval = null;
let fireworkShowTimeout = null;

// Estado de la animación de flor amarilla neón -> implosión en vórtice -> explosión de estrella
const starBloom = {
    active: false,
    phase: 'idle', // 'bloom' | 'implode' | 'explode'
    elapsed: 0,
    x: 0,
    y: 0,
    maxRadius: 150,
    spirals: [],
    orbits: [],
    dots: [],
    explosionWaves: [],
    onExplodeCallback: null
};

function resizeCanvas() {
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
    const count = window.innerWidth < 640 ? 48 : 85;
    snowflakes2D = [];
    for (let i = 0; i < count; i++) {
        snowflakes2D.push({
            x: Math.random() * fxCanvas.width,
            y: Math.random() * fxCanvas.height,
            r: 1.0 + Math.random() * 2.4,
            vy: 0.4 + Math.random() * 1.1,
            vx: (Math.random() - 0.5) * 0.5,
            alpha: 0.25 + Math.random() * 0.65,
            phase: Math.random() * Math.PI * 2
        });
    }
}

function spawnSparkBurst(x, y, count = 20, palette = ['#fef08a', '#fde047', '#f59e0b', '#ffffff', '#f87171']) {
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.4 + Math.random() * 5.2;
        sparks.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.8,
            size: 1.5 + Math.random() * 2.8,
            color: palette[Math.floor(Math.random() * palette.length)],
            alpha: 1,
            decay: 0.015 + Math.random() * 0.02
        });
    }
}

/**
 * Desintegra los elementos visibles de la pantalla inicial convirtiéndolos en partículas luminosas.
 */
function disintegrateElementsToParticles(elements) {
    const palette = ['#fef08a', '#fde047', '#fbbf24', '#f87171', '#ffffff', '#bae6fd'];
    elements.forEach((el) => {
        if (!el || el.classList.contains('hidden')) return;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const area = rect.width * rect.height;
        const particleCount = Math.min(180, Math.max(45, Math.floor(area / 650)));
        for (let i = 0; i < particleCount; i++) {
            disintegrateParticles.push({
                x: rect.left + Math.random() * rect.width,
                y: rect.top + Math.random() * rect.height,
                vx: (Math.random() - 0.5) * 2.4,
                vy: -0.9 - Math.random() * 3.1,
                size: 1.5 + Math.random() * 3.0,
                color: palette[Math.floor(Math.random() * palette.length)],
                alpha: 0.95,
                decay: 0.008 + Math.random() * 0.012
            });
        }
    });
}

// --- FUEGOS ARTIFICIALES CON FORMAS (CÍRCULO, ANILLO DOBLE, CORAZÓN, CRISANTEMO) ---
const fireworkColors = [
    '#fde047', '#f43f5e', '#38bdf8', '#4ade80',
    '#c084fc', '#fb923c', '#f472b6', '#ffffff'
];

function spawnFireworkRocket(targetX, targetY, forcedShape = null) {
    const w = fxCanvas.width;
    const h = fxCanvas.height;
    const tx = targetX != null ? targetX : w * (0.15 + Math.random() * 0.70);
    const ty = targetY != null ? targetY : h * (0.14 + Math.random() * 0.34);
    const startX = tx + (Math.random() - 0.5) * 90;
    const startY = h + 10;
    const shapes = ['circle', 'doubleRing', 'heart', 'chrysanthemum'];
    const shape = forcedShape || shapes[Math.floor(Math.random() * shapes.length)];
    const color = fireworkColors[Math.floor(Math.random() * fireworkColors.length)];

    const frames = 28 + Math.floor(Math.random() * 14);
    fireworkRockets.push({
        x: startX,
        y: startY,
        vx: (tx - startX) / frames,
        vy: (ty - startY) / frames,
        targetY: ty,
        color,
        shape,
        trail: []
    });
}

function explodeFirework(rocket) {
    const { x, y, color, shape } = rocket;
    const secondColor = fireworkColors[Math.floor(Math.random() * fireworkColors.length)];

    fireworkFlashes.push({ x, y, radius: 12, maxRadius: 95, color, alpha: 0.55 });
    playFireworkPop();

    if (shape === 'heart') {
        const total = 68;
        const scale = 0.22 + Math.random() * 0.08;
        for (let i = 0; i < total; i++) {
            const t = (i / total) * Math.PI * 2;
            const hx = 16 * Math.pow(Math.sin(t), 3);
            const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            fireworkParticles.push({
                x, y,
                vx: hx * scale,
                vy: hy * scale,
                size: 2.2 + Math.random() * 1.4,
                color,
                alpha: 1,
                decay: 0.012 + Math.random() * 0.008,
                gravity: 0.028,
                drag: 0.965,
                twinkle: Math.random() > 0.4
            });
        }
    } else if (shape === 'doubleRing') {
        const outerCount = 56;
        const innerCount = 34;
        const outerSpeed = 4.2 + Math.random() * 1.4;
        const innerSpeed = 2.2 + Math.random() * 0.8;

        for (let i = 0; i < outerCount; i++) {
            const a = (i / outerCount) * Math.PI * 2;
            fireworkParticles.push({
                x, y,
                vx: Math.cos(a) * outerSpeed,
                vy: Math.sin(a) * outerSpeed,
                size: 2.2 + Math.random() * 1.2,
                color,
                alpha: 1,
                decay: 0.013 + Math.random() * 0.008,
                gravity: 0.032,
                drag: 0.97,
                twinkle: true
            });
        }
        for (let i = 0; i < innerCount; i++) {
            const a = (i / innerCount) * Math.PI * 2;
            fireworkParticles.push({
                x, y,
                vx: Math.cos(a) * innerSpeed,
                vy: Math.sin(a) * innerSpeed,
                size: 2.0 + Math.random() * 1.0,
                color: secondColor,
                alpha: 1,
                decay: 0.014 + Math.random() * 0.008,
                gravity: 0.025,
                drag: 0.97,
                twinkle: false
            });
        }
    } else if (shape === 'chrysanthemum') {
        const count = 82;
        for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const speed = 1.2 + Math.random() * 5.2;
            fireworkParticles.push({
                x, y,
                vx: Math.cos(a) * speed,
                vy: Math.sin(a) * speed,
                size: 1.8 + Math.random() * 1.8,
                color: i % 3 === 0 ? secondColor : color,
                alpha: 1,
                decay: 0.011 + Math.random() * 0.01,
                gravity: 0.042,
                drag: 0.965,
                twinkle: true
            });
        }
    } else {
        // Círculo clásico brillante
        const count = 58;
        const speed = 3.4 + Math.random() * 1.8;
        for (let i = 0; i < count; i++) {
            const a = (i / count) * Math.PI * 2;
            fireworkParticles.push({
                x, y,
                vx: Math.cos(a) * speed * (0.92 + Math.random() * 0.16),
                vy: Math.sin(a) * speed * (0.92 + Math.random() * 0.16),
                size: 2.0 + Math.random() * 1.5,
                color,
                alpha: 1,
                decay: 0.013 + Math.random() * 0.009,
                gravity: 0.035,
                drag: 0.968,
                twinkle: Math.random() > 0.35
            });
        }
    }
}

function startFireworkShow(durationMs = 3400, onComplete = null) {
    stopFireworkShow();
    // Salva inmediata
    spawnFireworkRocket(fxCanvas.width * 0.28, fxCanvas.height * 0.25, 'heart');
    spawnFireworkRocket(fxCanvas.width * 0.72, fxCanvas.height * 0.22, 'doubleRing');

    fireworkShowInterval = setInterval(() => {
        spawnFireworkRocket();
        if (Math.random() > 0.45) {
            setTimeout(() => spawnFireworkRocket(), 180);
        }
    }, 520);

    fireworkShowTimeout = setTimeout(() => {
        if (fireworkShowInterval) {
            clearInterval(fireworkShowInterval);
            fireworkShowInterval = null;
        }
        if (typeof onComplete === 'function') onComplete();
    }, durationMs);
}

function stopFireworkShow() {
    if (fireworkShowInterval) {
        clearInterval(fireworkShowInterval);
        fireworkShowInterval = null;
    }
    if (fireworkShowTimeout) {
        clearTimeout(fireworkShowTimeout);
        fireworkShowTimeout = null;
    }
}

// --- FLOR LUMINOSA AMARILLA -> IMPLOSIÓN EN PUNTO -> EXPLOSIÓN DE ESTRELLA ---
function startYellowStarBloom(screenX, screenY, onExplodeCallback) {
    starBloom.active = true;
    starBloom.phase = 'bloom';
    starBloom.elapsed = 0;
    starBloom.x = screenX;
    starBloom.y = screenY;
    starBloom.maxRadius = Math.min(window.innerWidth, window.innerHeight) * 0.24;
    starBloom.onExplodeCallback = onExplodeCallback;
    starBloom.explosionWaves = [];

    starBloom.spirals = [];
    for (let i = 0; i < 24; i++) {
        starBloom.spirals.push({
            baseAngle: (i / 24) * Math.PI * 2,
            curve: (i % 2 === 0 ? 1 : -1) * (1.1 + Math.random() * 0.9),
            lengthFactor: 0.75 + Math.random() * 0.55
        });
    }

    starBloom.orbits = [];
    for (let i = 0; i < 5; i++) {
        starBloom.orbits.push({
            rx: starBloom.maxRadius * (0.55 + i * 0.14),
            ry: starBloom.maxRadius * (0.24 + i * 0.08),
            rot: (i / 5) * Math.PI,
            speed: (i % 2 === 0 ? 1 : -1) * (0.9 + i * 0.22),
            phase: Math.random() * Math.PI * 2
        });
    }

    starBloom.dots = [];
    for (let i = 0; i < 42; i++) {
        starBloom.dots.push({
            angle: Math.random() * Math.PI * 2,
            dist: 0.25 + Math.random() * 1.1,
            size: 1.2 + Math.random() * 2.2,
            speed: 0.5 + Math.random() * 1.4,
            phase: Math.random() * Math.PI * 2
        });
    }
}

function stopYellowStarBloom() {
    starBloom.active = false;
    starBloom.phase = 'idle';
    starBloom.explosionWaves = [];
}

function drawGoldenPetalLayer(cx, cy, count, radius, widthFactor, rot, alpha) {
    if (radius <= 2 || alpha <= 0.01) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.strokeStyle = '#fde047';
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 14;

    for (let i = 0; i < count; i++) {
        ctx.save();
        ctx.rotate((i / count) * Math.PI * 2);

        const w = radius * widthFactor;
        // Contorno principal del pétalo geométrico
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(w, -radius * 0.48, 0, -radius);
        ctx.quadraticCurveTo(-w, -radius * 0.48, 0, 0);
        ctx.stroke();

        // Nervaduras luminosas internas tipo malla
        ctx.lineWidth = 0.7;
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -radius * 0.94);
        for (let k = 1; k <= 3; k++) {
            const t = k / 4;
            ctx.moveTo(0, -radius * t * 0.7);
            ctx.lineTo(w * (0.68 - t * 0.25), -radius * (t * 0.9 + 0.08));
            ctx.moveTo(0, -radius * t * 0.7);
            ctx.lineTo(-w * (0.68 - t * 0.25), -radius * (t * 0.9 + 0.08));
        }
        ctx.stroke();
        ctx.restore();
    }
    ctx.restore();
}

function drawStarBloom(dt) {
    if (!starBloom.active) return;
    starBloom.elapsed += dt;

    // Actualizar posición proyectada desde la punta 3D del árbol si existe
    if (typeof projectStarTipToScreen === 'function') {
        const pos = projectStarTipToScreen();
        if (pos) {
            starBloom.x = pos.x;
            starBloom.y = pos.y;
        }
    }

    const cx = starBloom.x;
    const cy = starBloom.y;
    const t = starBloom.elapsed;

    // Fases: 0..2.5s florecimiento | 2.5..3.85s implosión en vórtice hacia un punto amarillo | 3.85s explosión
    const bloomEnd = 2.5;
    const implodeEnd = 3.85;

    if (starBloom.phase === 'bloom' && t >= bloomEnd) {
        starBloom.phase = 'implode';
    } else if (starBloom.phase === 'implode' && t >= implodeEnd) {
        starBloom.phase = 'explode';
        starBloom.explosionWaves.push({ r: 6, maxR: starBloom.maxRadius * 1.9, alpha: 1 });
        starBloom.explosionWaves.push({ r: 2, maxR: starBloom.maxRadius * 1.25, alpha: 0.9 });
        spawnSparkBurst(cx, cy, 65, ['#ffffff', '#fef08a', '#fde047', '#f59e0b', '#fbbf24']);
        playStarExplosionSound();

        // Gran destello a pantalla completa
        gsap.fromTo(starFlashOverlay,
            { opacity: 0 },
            { opacity: 0.95, duration: 0.16, ease: 'power2.out', yoyo: true, repeat: 1 }
        );

        if (typeof starBloom.onExplodeCallback === 'function') {
            const cb = starBloom.onExplodeCallback;
            starBloom.onExplodeCallback = null;
            cb();
        }
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    if (starBloom.phase === 'bloom' || starBloom.phase === 'implode') {
        let scaleFactor = 1;
        let swirlSpin = t * 0.45;
        let alphaGlobal = 1;

        if (starBloom.phase === 'bloom') {
            const p = Math.min(1, t / 1.4);
            scaleFactor = 1 - Math.pow(1 - p, 3);
        } else {
            const ip = Math.min(1, (t - bloomEnd) / (implodeEnd - bloomEnd));
            // Contracción acelerada en vórtice como un agujero consumiéndose
            scaleFactor = Math.max(0.03, Math.pow(1 - ip, 2.3));
            swirlSpin = t * 0.45 + ip * ip * 9.5;
            alphaGlobal = 1 - ip * 0.15;
        }

        const curR = starBloom.maxRadius * scaleFactor;

        // 1. Filamentos en espiral
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(swirlSpin * 0.8);
        starBloom.spirals.forEach((sp) => {
            const len = curR * 1.25 * sp.lengthFactor;
            if (len < 3) return;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(253, 224, 71, ${0.52 * alphaGlobal})`;
            ctx.lineWidth = 1.4;
            for (let step = 0; step <= 14; step++) {
                const f = step / 14;
                const a = sp.baseAngle + f * sp.curve;
                const r = f * len;
                const px = Math.cos(a) * r;
                const py = Math.sin(a) * r;
                if (step === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.stroke();
        });
        ctx.restore();

        // 2. Tres capas de pétalos geométricos dorados
        drawGoldenPetalLayer(cx, cy, 8,  curR * 0.98, 0.34, swirlSpin * 0.55, 0.85 * alphaGlobal);
        drawGoldenPetalLayer(cx, cy, 12, curR * 0.72, 0.28, -swirlSpin * 0.75, 0.92 * alphaGlobal);
        drawGoldenPetalLayer(cx, cy, 8,  curR * 0.46, 0.32, swirlSpin * 1.05, 0.95 * alphaGlobal);

        // 3. Órbitas elípticas amarillas con partículas viajeras
        starBloom.orbits.forEach((orb) => {
            const rx = Math.max(1, orb.rx * scaleFactor);
            const ry = Math.max(1, orb.ry * scaleFactor);
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(orb.rot + swirlSpin * 0.35);
            ctx.strokeStyle = `rgba(254, 240, 138, ${0.42 * alphaGlobal})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
            ctx.stroke();

            const dotA = orb.phase + t * orb.speed * 2.2;
            const dx = Math.cos(dotA) * rx;
            const dy = Math.sin(dotA) * ry;
            ctx.fillStyle = '#fef9c3';
            ctx.beginPath();
            ctx.arc(dx, dy, Math.max(1.2, 2.8 * scaleFactor), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        // 4. Polvo luminoso amarillo
        starBloom.dots.forEach((d) => {
            const a = d.angle + swirlSpin * d.speed * 0.5;
            const r = curR * d.dist;
            const px = cx + Math.cos(a) * r;
            const py = cy + Math.sin(a) * r;
            const twinkle = 0.55 + 0.45 * Math.sin(t * 7 + d.phase);
            ctx.fillStyle = `rgba(254, 240, 138, ${twinkle * alphaGlobal})`;
            ctx.beginPath();
            ctx.arc(px, py, Math.max(0.4, d.size * twinkle), 0, Math.PI * 2);
            ctx.fill();
        });

        // 5. Núcleo central (al implosionar se condensa en un punto amarillo ultra brillante)
        const isImploding = starBloom.phase === 'implode';
        const ip = isImploding ? Math.min(1, (t - bloomEnd) / (implodeEnd - bloomEnd)) : 0;
        const coreR = isImploding
            ? Math.max(5, 22 * (1 - ip * 0.65) + Math.sin(t * 45) * 2.5)
            : Math.max(8, 28 * scaleFactor);

        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 2.6);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.28, 'rgba(254, 240, 138, 0.95)');
        grad.addColorStop(0.65, 'rgba(250, 204, 21, 0.55)');
        grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR * 2.6, 0, Math.PI * 2);
        ctx.fill();
    } else if (starBloom.phase === 'explode') {
        // Ondas expansivas tras la explosión del punto amarillo
        for (let i = starBloom.explosionWaves.length - 1; i >= 0; i--) {
            const w = starBloom.explosionWaves[i];
            w.r += (w.maxR - w.r) * 0.14 + 3.5;
            w.alpha -= 0.028;
            if (w.alpha <= 0.01) {
                starBloom.explosionWaves.splice(i, 1);
                continue;
            }
            ctx.strokeStyle = `rgba(254, 240, 138, ${w.alpha})`;
            ctx.lineWidth = 4 * w.alpha + 1;
            ctx.beginPath();
            ctx.arc(cx, cy, Math.max(1, w.r), 0, Math.PI * 2);
            ctx.stroke();
        }
        if (starBloom.explosionWaves.length === 0) {
            starBloom.active = false;
            starBloom.phase = 'idle';
        }
    }

    ctx.restore();
}

let lastFxTime = performance.now();

function animateFx(now) {
    const dt = Math.min(0.05, (now - lastFxTime) / 1000);
    lastFxTime = now;

    ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);

    // 1. Nieve 2D suave
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < snowflakes2D.length; i++) {
        const f = snowflakes2D[i];
        f.y += f.vy;
        f.x += f.vx + Math.sin(now * 0.001 + f.phase) * 0.3;
        if (f.y > fxCanvas.height + 5) {
            f.y = -5;
            f.x = Math.random() * fxCanvas.width;
        }
        if (f.x < -5) f.x = fxCanvas.width + 5;
        if (f.x > fxCanvas.width + 5) f.x = -5;

        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x, f.y, Math.max(0.5, f.r), 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 2. Partículas de desintegración de la pantalla inicial
    for (let i = disintegrateParticles.length - 1; i >= 0; i--) {
        const p = disintegrateParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy -= 0.02;
        p.alpha -= p.decay;
        if (p.alpha <= 0.01) {
            disintegrateParticles.splice(i, 1);
            continue;
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.4, p.size), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // 3. Cohetes de fuegos artificiales
    for (let i = fireworkRockets.length - 1; i >= 0; i--) {
        const r = fireworkRockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 9) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;

        // Estela luminosa
        for (let j = 0; j < r.trail.length; j++) {
            const tp = r.trail[j];
            const ratio = (j + 1) / r.trail.length;
            ctx.fillStyle = r.color;
            ctx.globalAlpha = ratio * 0.65;
            ctx.beginPath();
            ctx.arc(tp.x, tp.y, Math.max(0.5, ratio * 2.5), 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;

        if (r.y <= r.targetY) {
            explodeFirework(r);
            fireworkRockets.splice(i, 1);
        }
    }

    // 4. Destellos radiales de explosiones
    for (let i = fireworkFlashes.length - 1; i >= 0; i--) {
        const fl = fireworkFlashes[i];
        fl.radius += (fl.maxRadius - fl.radius) * 0.2;
        fl.alpha -= 0.04;
        if (fl.alpha <= 0.01) {
            fireworkFlashes.splice(i, 1);
            continue;
        }
        const rVal = Math.max(1, fl.radius);
        const g = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, rVal);
        g.addColorStop(0, fl.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.globalAlpha = fl.alpha;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, rVal, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // 5. Partículas de fuegos artificiales
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = fireworkParticles.length - 1; i >= 0; i--) {
        const p = fireworkParticles[i];
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0.01) {
            fireworkParticles.splice(i, 1);
            continue;
        }
        const flicker = p.twinkle ? (0.65 + 0.35 * Math.sin(now * 0.025 + i)) : 1;
        ctx.globalAlpha = Math.max(0, p.alpha * flicker);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.5, p.size), 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();

    // 6. Chispas interactivas
    for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.08;
        s.alpha -= s.decay;
        if (s.alpha <= 0.01) {
            sparks.splice(i, 1);
            continue;
        }
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(s.x, s.y, Math.max(0.4, s.size), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // 7. Flor luminosa amarilla -> implosión -> explosión
    drawStarBloom(dt);

    requestAnimationFrame(animateFx);
}

/* ==========================================================================
    4. RELOJ EN TIEMPO REAL Y DETECCIÓN DE LAS 00:00 DEL 25 DE DICIEMBRE
    ========================================================================== */
const introScene = document.getElementById('introScene');
const christmasBanner = document.getElementById('christmasBanner');
const clockDate = document.getElementById('clockDate');
const clockTime = document.getElementById('clockTime');
const countdownText = document.getElementById('countdownText');
const previewMidnightBtn = document.getElementById('previewMidnightBtn');
const previewMidnightLabel = document.getElementById('previewMidnightLabel');
const startMovieBtn = document.getElementById('startMovieBtn');

let simulateMidnight = false;

function updateClock() {
    const now = new Date();
    const isRealChristmas = (now.getMonth() === 11 && now.getDate() >= 25);
    const isChristmasNow = simulateMidnight || isRealChristmas;

    if (simulateMidnight) {
        clockDate.textContent = '25 de diciembre · Medianoche';
        clockTime.textContent = '00:00:00';
    } else {
        const dateFormatted = now.toLocaleDateString('es-ES', {
            weekday: 'long',
            day: 'numeric',
            month: 'long'
        });
        clockDate.textContent = dateFormatted.charAt(0).toUpperCase() + dateFormatted.slice(1);
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const ss = String(now.getSeconds()).padStart(2, '0');
        clockTime.textContent = `${hh}:${mm}:${ss}`;
    }

    if (isChristmasNow) {
        if (christmasBanner.classList.contains('hidden')) {
            christmasBanner.classList.remove('hidden');
            gsap.fromTo(christmasBanner,
                { opacity: 0, y: -18, scale: 0.9 },
                { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.6)' }
            );
        }
        countdownText.textContent = '🎄 ¡Ya llegó la Navidad! Que disfrutes este día mágico.';
    } else {
        christmasBanner.classList.add('hidden');
        const targetYear = now.getFullYear();
        const christmasDate = new Date(targetYear, 11, 25, 0, 0, 0);
        const diff = christmasDate.getTime() - now.getTime();
        if (diff > 0) {
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hrs = Math.floor((diff / (1000 * 60 * 60)) % 24);
            const mins = Math.floor((diff / (1000 * 60)) % 60);
            const secs = Math.floor((diff / 1000) % 60);
            countdownText.textContent = `Faltan ${days}d ${hrs}h ${mins}m ${secs}s para las 00:00 del 25 de diciembre`;
        } else {
            countdownText.textContent = '✨ Disfruta la temporada navideña';
        }
    }
}

previewMidnightBtn.addEventListener('click', () => {
    simulateMidnight = !simulateMidnight;
    previewMidnightLabel.textContent = simulateMidnight ? 'Hora real' : 'Simular 00:00';
    updateClock();
    if (simulateMidnight) {
        spawnSparkBurst(window.innerWidth * 0.5, window.innerHeight * 0.25, 28);
        showToast('🕛 Simulando 00:00 del 25 de diciembre');
    } else {
        showToast('🕒 Mostrando hora real');
    }
});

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

function initThreeScene() {
    if (threeInitialized) return;
    threeInitialized = true;

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a1329, 0.032);

    const cfg = getResponsiveCameraConfig();
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 100);
    camera.position.set(cfg.x, cfg.y, cfg.z);
    camera.lookAt(0, cfg.lookY, 0);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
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
        spawnSparkBurst(e.clientX, e.clientY, 16);
        playMagicNote(['C5', 'E5', 'G5', 'B5', 'C6'][Math.floor(Math.random() * 5)]);
    });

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

    const time = performance.now() * 0.001;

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
        const pulse = 0.65 + 0.35 * Math.sin(time * b.speed + b.phase);
        b.halo.material.opacity = pulse;
        const sc = 0.38 + pulse * 0.22;
        b.halo.scale.set(sc, sc, 1);
    }

    // Giro suave de la estrella 3D amarilla
    if (starGroup && starGroup.visible) {
        starGroup.rotation.y = time * 0.9;
    }

    // Nieve 3D cayendo
    if (snow3DPoints && snow3DPositions) {
        const count = snow3DPositions.length / 3;
        for (let i = 0; i < count; i++) {
            let y = snow3DPositions[i * 3 + 1] - 0.025;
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

    renderer.render(scene, camera);
}

/* ==========================================================================
    6. SECUENCIA CINEMATOGRÁFICA DEL ÁRBOL (GSAP)
    ========================================================================== */
let movieTimeline = null;

function playTreeMovie() {
    initThreeScene();
    stopYellowStarBloom();
    if (movieTimeline) movieTimeline.kill();

    // Reiniciar estado
    treeState.progress = 0;
    updateTreeGrowth(0);
    if (starGroup) {
        starGroup.visible = false;
        starGroup.scale.setScalar(0.0001);
    }
    if (starLight) starLight.intensity = 0;

    gsap.set([movieFinalHeader, movieControls], { opacity: 0, pointerEvents: 'none' });

    const cfg = getResponsiveCameraConfig();
    camera.position.set(0, 1.5, cfg.z * 0.72);
    camera.lookAt(0, 0.8, 0);

    if (seedGroup) {
        seedGroup.visible = true;
        seedGroup.position.set(0, 3.2, 0);
        seedGroup.scale.setScalar(0.1);
    }

    const camLook = { y: 0.8 };

    movieTimeline = gsap.timeline();

    // Fase 1: Aparición y caída de la pequeña semilla brillante en el centro inferior
    movieTimeline.to(seedGroup.scale, { x: 1, y: 1, z: 1, duration: 0.55, ease: 'back.out(2)' }, 0);
    movieTimeline.to(seedGroup.position, { y: 0.25, duration: 0.95, ease: 'bounce.out' }, 0.15);
    movieTimeline.call(() => playMagicNote('C5'), null, 0.5);
    movieTimeline.to(seedGroup.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.35, ease: 'power2.in' }, 1.15);
    movieTimeline.set(seedGroup, { visible: false }, 1.5);

    // Fase 2: Crecimiento continuo del árbol frondoso, guirnalda, luces y esferas + paneo de cámara
    movieTimeline.to(treeState, {
        progress: 1,
        duration: 5.2,
        ease: 'power1.inOut',
        onUpdate: () => updateTreeGrowth(treeState.progress)
    }, 1.35);

    movieTimeline.to(camera.position, {
        x: cfg.x,
        y: cfg.y,
        z: cfg.z,
        duration: 5.3,
        ease: 'power2.inOut'
    }, 1.35);

    movieTimeline.to(camLook, {
        y: cfg.lookY,
        duration: 5.3,
        ease: 'power2.inOut',
        onUpdate: () => camera.lookAt(0, camLook.y, 0)
    }, 1.35);

    // Fase 3: Flor luminosa amarilla en la punta -> implosión en punto -> explosión que revela la estrella 3D amarilla
    movieTimeline.call(() => {
        const pos = projectStarTipToScreen() || { x: window.innerWidth * 0.5, y: window.innerHeight * 0.25 };
        playMagicNote('G5');
        startYellowStarBloom(pos.x, pos.y, () => {
            if (starGroup) {
                starGroup.visible = true;
                gsap.fromTo(starGroup.scale,
                    { x: 0.01, y: 0.01, z: 0.01 },
                    { x: 1, y: 1, z: 1, duration: 0.85, ease: 'elastic.out(1, 0.45)' }
                );
            }
            if (starLight) {
                gsap.to(starLight, { intensity: 2.2, duration: 0.6 });
            }
            // Mostrar título arriba de la estrella y controles inferiores
            gsap.to(movieFinalHeader, { opacity: 1, duration: 0.9, ease: 'power2.out' });
            gsap.to(movieControls, { opacity: 1, duration: 0.8, delay: 0.25, pointerEvents: 'auto', ease: 'power2.out' });
        });
    }, null, 6.65);
}

/* ==========================================================================
    7. TRANSICIONES ENTRE PANTALLA INICIAL, FUEGOS ARTIFICIALES Y PELÍCULA 3D
    ========================================================================== */
startMovieBtn.addEventListener('click', () => {
    startMovieBtn.disabled = true;
    startChristmasMusic();

    const targets = Array.from(document.querySelectorAll('.disintegrate-target'));
    disintegrateElementsToParticles(targets);

    gsap.to(targets, {
        opacity: 0,
        scale: 0.92,
        duration: 0.85,
        ease: 'power2.in',
        onComplete: () => {
            introScene.classList.add('hidden');
            // Espectáculo de fuegos artificiales antes de que crezca el árbol
            startFireworkShow(3300, () => {
                movieScene.classList.remove('hidden');
                movieScene.classList.add('flex');
                playTreeMovie();
                startMovieBtn.disabled = false;
            });
        }
    });
});

replayMovieBtn.addEventListener('click', () => {
    stopYellowStarBloom();
    startFireworkShow(2000, () => {
        playTreeMovie();
    });
});

backToClockBtn.addEventListener('click', () => {
    stopFireworkShow();
    stopYellowStarBloom();
    if (movieTimeline) movieTimeline.kill();

    movieScene.classList.add('hidden');
    movieScene.classList.remove('flex');
    introScene.classList.remove('hidden');

    const targets = Array.from(document.querySelectorAll('.disintegrate-target'));
    gsap.set(targets, { opacity: 1, scale: 1 });
    updateClock();
});

/* ==========================================================================
    8. MODAL INTERACTIVO (DEDICATORIA + URL COMPARTIBLE Y TARJETA DE REGALO FESTIVA)
    ========================================================================== */
const interactiveModal = document.getElementById('interactiveModal');
const openInteractiveModalBtn = document.getElementById('openInteractiveModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const nameInput = document.getElementById('nameInput');
const saveNameBtn = document.getElementById('saveNameBtn');
const shareUrlBox = document.getElementById('shareUrlBox');
const shareUrlInput = document.getElementById('shareUrlInput');
const copyShareUrlBtn = document.getElementById('copyShareUrlBtn');
const introTitleText = document.getElementById('introTitleText');
const movieTitleText = document.getElementById('movieTitleText');
const openGiftBtn = document.getElementById('openGiftBtn');

// Elementos del recuadro navideño superpuesto con luces, esferas y fuegos artificiales
const giftCelebrationOverlay = document.getElementById('giftCelebrationOverlay');
const giftMessageCard = document.getElementById('giftMessageCard');
const giftCardTitle = document.getElementById('giftCardTitle');
const giftCardMessage = document.getElementById('giftCardMessage');
const giftLightsTop = document.getElementById('giftLightsTop');
const giftLightsBottom = document.getElementById('giftLightsBottom');
const giftOrnamentsLayer = document.getElementById('giftOrnamentsLayer');
const nextGiftMsgBtn = document.getElementById('nextGiftMsgBtn');
const closeGiftCardBtn = document.getElementById('closeGiftCardBtn');

const giftMessages = [
    '🌟 Que esta Navidad ilumine tu hogar con paz profunda, abrazos sinceros y una alegría que perdure todo el año nuevo.',
    '🎄 Que cada sueño que guardas en tu corazón brille como la estrella más alta y se haga realidad junto a quienes más amas.',
    '✨ El regalo más valioso de estas fiestas es compartir sonrisas, gratitud y momentos mágicos con las personas especiales como tú.',
    '🎁 Que nunca falten motivos para celebrar, salud para disfrutar cada día y luz en tu camino en esta Navidad y siempre.',
    '🕊️ Que la magia de la Nochebuena llene tu vida de esperanza, armonía y bendiciones infinitas. ¡Muy Feliz Navidad!'
];

let currentGiftMsgIndex = -1;
let giftFireworkInterval = null;
let giftDecorBuilt = false;

function openModal() {
    interactiveModal.classList.remove('hidden');
    interactiveModal.classList.add('flex');
}

/**
 * Construye la URL personalizada con ?nombre=... para compartirla por WhatsApp o redes.
 */
function buildPersonalizedUrl(name) {
    const clean = name.trim();
    const encoded = encodeURIComponent(clean);
    const hasHttpOrigin = window.location.protocol === 'http:' || window.location.protocol === 'https:';
    const baseUrl = hasHttpOrigin
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://feliz-navidad-riszart-daryl.netlify.app/';
    return clean ? `${baseUrl}?nombre=${encoded}` : baseUrl;
}

/**
 * Aplica el nombre en ambos saludos (pantalla inicial y árbol 3D) y actualiza la caja del enlace compartible.
 */
function applyRecipientName(rawName, showNotification = false) {
    const val = (rawName || '').trim();
    if (val) {
        const greeting = `¡Feliz Navidad, ${val}!`;
        if (movieTitleText) movieTitleText.textContent = greeting;
        if (introTitleText) introTitleText.textContent = greeting;
        if (shareUrlInput && shareUrlBox) {
            shareUrlInput.value = buildPersonalizedUrl(val);
            shareUrlBox.classList.remove('hidden');
        }
        if (showNotification) {
            showToast(`✨ Saludo dedicado a ${val} y enlace generado`);
            playMagicNote('G5');
        }
    } else {
        if (movieTitleText) movieTitleText.textContent = '¡Feliz Navidad!';
        if (introTitleText) introTitleText.textContent = '¡Feliz Navidad!';
        if (shareUrlBox) shareUrlBox.classList.add('hidden');
        if (showNotification) showToast('Saludo restablecido');
    }
}

function closeModal() {
    interactiveModal.classList.add('hidden');
    interactiveModal.classList.remove('flex');
}

/**
 * Construye las tiras de luces navideñas (arriba y abajo) y las esferas colgantes en toda la pantalla.
 */
function buildGiftScreenDecorations() {
    if (giftDecorBuilt) return;
    giftDecorBuilt = true;

    const lightColors = [
        { bg: '#ff3b3b', glow: 'rgba(255, 59, 59, 0.95)' },
        { bg: '#fde047', glow: 'rgba(253, 224, 71, 0.95)' },
        { bg: '#4ade80', glow: 'rgba(74, 222, 128, 0.95)' },
        { bg: '#38bdf8', glow: 'rgba(56, 189, 248, 0.95)' },
        { bg: '#fb923c', glow: 'rgba(251, 146, 60, 0.95)' },
        { bg: '#f472b6', glow: 'rgba(244, 114, 182, 0.95)' }
    ];

    const bulbCount = window.innerWidth < 640 ? 12 : 22;
    const buildStrand = (container, isBottom) => {
        container.innerHTML = '';
        for (let i = 0; i < bulbCount; i++) {
            const c = lightColors[i % lightColors.length];
            const wrap = document.createElement('div');
            wrap.className = 'flex flex-col items-center';
            wrap.innerHTML = isBottom
                ? `<div class="gift-light-bulb w-3.5 h-5 sm:w-4 sm:h-6 rounded-full" style="background:${c.bg}; box-shadow:0 0 14px ${c.glow}, 0 0 26px ${c.glow}; animation-delay:${(i * 0.16) % 1.6}s;"></div>
                    <div class="w-2 h-2 bg-slate-800 rounded-b-sm"></div>`
                : `<div class="w-2 h-2 bg-slate-800 rounded-t-sm"></div>
                    <div class="gift-light-bulb w-3.5 h-5 sm:w-4 sm:h-6 rounded-full" style="background:${c.bg}; box-shadow:0 0 14px ${c.glow}, 0 0 26px ${c.glow}; animation-delay:${(i * 0.16) % 1.6}s;"></div>`;
            container.appendChild(wrap);
        }
    };
    buildStrand(giftLightsTop, false);
    buildStrand(giftLightsBottom, true);

    // Esferas navideñas colgantes en los bordes y esquinas de toda la pantalla
    const ornamentConfigs = [
        { left: '4%',  h: 70,  size: 40, grad: 'radial-gradient(circle at 32% 30%, #fca5a5, #dc2626 55%, #7f1d1d)', delay: '0s' },
        { left: '12%', h: 125, size: 32, grad: 'radial-gradient(circle at 32% 30%, #fef08a, #f59e0b 55%, #78350f)', delay: '0.6s' },
        { left: '20%', h: 55,  size: 28, grad: 'radial-gradient(circle at 32% 30%, #bae6fd, #0284c7 55%, #0c4a6e)', delay: '1.1s' },
        { left: '78%', h: 62,  size: 30, grad: 'radial-gradient(circle at 32% 30%, #bbf7d0, #16a34a 55%, #14532d)', delay: '0.4s' },
        { left: '86%', h: 130, size: 36, grad: 'radial-gradient(circle at 32% 30%, #fef08a, #eab308 55%, #713f12)', delay: '0.9s' },
        { left: '93%', h: 78,  size: 42, grad: 'radial-gradient(circle at 32% 30%, #fda4af, #e11d48 55%, #881337)', delay: '1.4s' }
    ];

    giftOrnamentsLayer.innerHTML = '';
    ornamentConfigs.forEach((o) => {
        const el = document.createElement('div');
        el.className = 'gift-ornament-hang absolute top-0 flex flex-col items-center';
        el.style.left = o.left;
        el.style.animationDelay = o.delay;
        el.innerHTML = `
            <div class="w-[1.5px] bg-gradient-to-b from-amber-200/80 to-amber-400/90" style="height:${o.h}px;"></div>
            <div class="w-3 h-2 rounded-t-sm bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-500"></div>
            <div class="rounded-full shadow-[0_0_20px_rgba(255,255,255,0.28)] border border-white/25"
                    style="width:${o.size}px; height:${o.size}px; background:${o.grad};"></div>
        `;
        giftOrnamentsLayer.appendChild(el);
    });
}

function launchGiftFireworkVolley() {
    const shapes = ['heart', 'doubleRing', 'chrysanthemum', 'circle'];
    spawnFireworkRocket(fxCanvas.width * (0.14 + Math.random() * 0.25), fxCanvas.height * (0.14 + Math.random() * 0.30), shapes[Math.floor(Math.random() * shapes.length)]);
    spawnFireworkRocket(fxCanvas.width * (0.62 + Math.random() * 0.25), fxCanvas.height * (0.14 + Math.random() * 0.30), shapes[Math.floor(Math.random() * shapes.length)]);
    setTimeout(() => {
        spawnFireworkRocket(fxCanvas.width * (0.30 + Math.random() * 0.40), fxCanvas.height * (0.12 + Math.random() * 0.28), shapes[Math.floor(Math.random() * shapes.length)]);
    }, 220);
}

function showNextGiftMessage() {
    currentGiftMsgIndex = (currentGiftMsgIndex + 1) % giftMessages.length;
    const recipient = (nameInput.value || '').trim();
    giftCardTitle.textContent = recipient ? `¡Feliz Navidad, ${recipient}!` : '¡Feliz Navidad!';
    giftCardMessage.textContent = giftMessages[currentGiftMsgIndex];
}

function openGiftCelebration() {
    buildGiftScreenDecorations();
    showNextGiftMessage();

    // Elevar temporalmente fxCanvas sobre el fondo del regalo para que los fuegos artificiales brillen en toda la pantalla
    fxCanvas.style.zIndex = '58';

    giftCelebrationOverlay.classList.remove('hidden');
    giftCelebrationOverlay.classList.add('flex');

    gsap.fromTo(giftMessageCard,
        { opacity: 0, scale: 0.78, y: 24 },
        { opacity: 1, scale: 1, y: 0, duration: 0.65, ease: 'back.out(1.6)' }
    );

    playStarExplosionSound();
    spawnSparkBurst(window.innerWidth * 0.5, window.innerHeight * 0.5, 42);
    launchGiftFireworkVolley();

    if (giftFireworkInterval) clearInterval(giftFireworkInterval);
    giftFireworkInterval = setInterval(() => {
        launchGiftFireworkVolley();
    }, 850);
}

function closeGiftCelebration() {
    if (giftFireworkInterval) {
        clearInterval(giftFireworkInterval);
        giftFireworkInterval = null;
    }
    giftCelebrationOverlay.classList.add('hidden');
    giftCelebrationOverlay.classList.remove('flex');
    fxCanvas.style.zIndex = '25';
}

openInteractiveModalBtn.addEventListener('click', openModal);
closeModalBtn.addEventListener('click', closeModal);
interactiveModal.addEventListener('click', (e) => {
    if (e.target === interactiveModal) closeModal();
});

saveNameBtn.addEventListener('click', () => {
    applyRecipientName(nameInput.value, true);
});

nameInput.addEventListener('input', () => {
    const val = nameInput.value.trim();
    if (val) {
        shareUrlInput.value = buildPersonalizedUrl(val);
        shareUrlBox.classList.remove('hidden');
    } else {
        shareUrlBox.classList.add('hidden');
    }
});

copyShareUrlBtn.addEventListener('click', () => {
    if (!shareUrlInput.value) return;
    try {
        shareUrlInput.focus();
        shareUrlInput.select();
        shareUrlInput.setSelectionRange(0, 99999);
        document.execCommand('copy');
        showToast('📋 Enlace personalizado copiado. ¡Pégalo y envíalo!');
        playMagicNote('E6');
    } catch (err) {
        showToast('Selecciona el enlace y cópialo manualmente.');
    }
});

openGiftBtn.addEventListener('click', () => {
    openGiftCelebration();
});

nextGiftMsgBtn.addEventListener('click', () => {
    showNextGiftMessage();
    playMagicNote('E6');
    launchGiftFireworkVolley();
    spawnSparkBurst(window.innerWidth * 0.5, window.innerHeight * 0.5, 26);
});

closeGiftCardBtn.addEventListener('click', closeGiftCelebration);
giftCelebrationOverlay.addEventListener('click', (e) => {
    if (e.target === giftCelebrationOverlay) closeGiftCelebration();
});

/* ==========================================================================
    9. INICIALIZACIÓN AL CARGAR LA VENTANA
    ========================================================================== */
window.addEventListener('resize', () => {
    resizeCanvas();
    resizeThree();
});

window.onload = function () {
    resizeCanvas();

    // Leer parámetro ?nombre=... desde la URL para personalizar automáticamente al destinatario
    try {
        const params = new URLSearchParams(window.location.search);
        const nombreParam = params.get('nombre');
        if (nombreParam && nombreParam.trim()) {
            const cleanName = nombreParam.trim().slice(0, 28);
            nameInput.value = cleanName;
            applyRecipientName(cleanName, false);
        }
    } catch (e) {}

    updateClock();
    setInterval(updateClock, 1000);
    requestAnimationFrame(animateFx);

    // Salva inicial de fuegos artificiales de bienvenida al ingresar
    startFireworkShow(3200);
};