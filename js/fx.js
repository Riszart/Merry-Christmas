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
    const baseCount = prefersReducedMotion() ? 18 : (window.innerWidth < 640 ? 48 : 85);
    const count = fxCount(baseCount);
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
    const total = fxCount(count);
    for (let i = 0; i < total; i++) {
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
        const particleCount = fxCount(Math.min(180, Math.max(45, Math.floor(area / 800))));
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

    const frames = 22 + Math.floor(Math.random() * 12);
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

    fireworkFlashes.push({ x, y, radius: 16, maxRadius: 190, color, alpha: 0.9 });
    fireworkFlashes.push({ x, y, radius: 8, maxRadius: 95, color: '#ffffff', alpha: 0.75 });
    playFireworkPop();

    if (shape === 'heart') {
        const total = fxCount(110);
        const scale = 0.28 + Math.random() * 0.10;
        for (let i = 0; i < total; i++) {
            const t = (i / total) * Math.PI * 2;
            const hx = 16 * Math.pow(Math.sin(t), 3);
            const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            fireworkParticles.push({
                x, y,
                vx: hx * scale,
                vy: hy * scale,
                size: 2.9 + Math.random() * 1.8,
                color,
                alpha: 1,
                decay: 0.010 + Math.random() * 0.007,
                gravity: 0.028,
                drag: 0.965,
                twinkle: Math.random() > 0.4
            });
        }
    } else if (shape === 'doubleRing') {
        const outerCount = fxCount(88);
        const innerCount = fxCount(54);
        const outerSpeed = 5.0 + Math.random() * 1.6;
        const innerSpeed = 2.8 + Math.random() * 1.0;

        for (let i = 0; i < outerCount; i++) {
            const a = (i / outerCount) * Math.PI * 2;
            fireworkParticles.push({
                x, y,
                vx: Math.cos(a) * outerSpeed,
                vy: Math.sin(a) * outerSpeed,
                size: 2.8 + Math.random() * 1.6,
                color,
                alpha: 1,
                decay: 0.011 + Math.random() * 0.007,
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
                size: 2.5 + Math.random() * 1.3,
                color: secondColor,
                alpha: 1,
                decay: 0.012 + Math.random() * 0.007,
                gravity: 0.025,
                drag: 0.97,
                twinkle: false
            });
        }
    } else if (shape === 'chrysanthemum') {
        const count = fxCount(130);
        for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const speed = 1.5 + Math.random() * 6.2;
            fireworkParticles.push({
                x, y,
                vx: Math.cos(a) * speed,
                vy: Math.sin(a) * speed,
                size: 2.4 + Math.random() * 2.4,
                color: i % 3 === 0 ? secondColor : color,
                alpha: 1,
                decay: 0.010 + Math.random() * 0.009,
                gravity: 0.042,
                drag: 0.965,
                twinkle: true
            });
        }
    } else {
        // Círculo clásico brillante
        const count = fxCount(96);
        const speed = 4.2 + Math.random() * 2.0;
        for (let i = 0; i < count; i++) {
            const a = (i / count) * Math.PI * 2;
            fireworkParticles.push({
                x, y,
                vx: Math.cos(a) * speed * (0.92 + Math.random() * 0.16),
                vy: Math.sin(a) * speed * (0.92 + Math.random() * 0.16),
                size: 2.6 + Math.random() * 2.0,
                color,
                alpha: 1,
                decay: 0.011 + Math.random() * 0.008,
                gravity: 0.035,
                drag: 0.968,
                twinkle: Math.random() > 0.35
            });
        }
    }
}

function startFireworkShow(durationMs = 3400, onComplete = null) {
    stopFireworkShow();

    // Limitar cohetes/partículas simultáneas para mantener fluidez con el espectáculo intenso
    const launch = (x, y, shape = null) => {
        if (fireworkRockets.length >= 30 || fireworkParticles.length >= 3000) return;
        spawnFireworkRocket(x, y, shape);
    };

    // Salva inicial más notoria
    launch(fxCanvas.width * 0.16, fxCanvas.height * 0.26, 'doubleRing');
    launch(fxCanvas.width * 0.32, fxCanvas.height * 0.18, 'chrysanthemum');
    launch(fxCanvas.width * 0.50, fxCanvas.height * 0.24, 'heart');
    launch(fxCanvas.width * 0.68, fxCanvas.height * 0.17, 'circle');
    launch(fxCanvas.width * 0.84, fxCanvas.height * 0.25, 'chrysanthemum');

    fireworkShowInterval = setInterval(() => {
        launch();
        if (Math.random() > 0.35) {
            setTimeout(() => launch(), 110);
        }
        if (Math.random() > 0.65) {
            setTimeout(() => launch(), 230);
        }
        if (Math.random() > 0.82) {
            setTimeout(() => launch(), 330);
        }
    }, 260);

    fireworkShowTimeout = setTimeout(() => {
        if (fireworkShowInterval) {
            clearInterval(fireworkShowInterval);
            fireworkShowInterval = null;
        }
        fireworkShowTimeout = null;
        // Eliminar cohetes aún en vuelo para que NO suenen más explosiones cuando empiece el árbol
        fireworkRockets.length = 0;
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
    fireworkRockets.length = 0;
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

    const spiralCount = fxCount(24);
    starBloom.spirals = [];
    for (let i = 0; i < spiralCount; i++) {
        starBloom.spirals.push({
            baseAngle: (i / spiralCount) * Math.PI * 2,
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
    const dotCount = fxCount(42);
    for (let i = 0; i < dotCount; i++) {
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
    requestAnimationFrame(animateFx);

    // Pausar todo el trabajo pesado cuando la pestaña está oculta
    if (document.hidden) {
        lastFxTime = now;
        return;
    }

    const dt = Math.min(0.05, Math.max(0, (now - lastFxTime) / 1000));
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
        if (r.trail.length > 16) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;

        // Estela luminosa más gruesa y visible
        for (let j = 0; j < r.trail.length; j++) {
            const tp = r.trail[j];
            const ratio = (j + 1) / r.trail.length;
            ctx.fillStyle = j % 2 === 0 ? '#ffffff' : r.color;
            ctx.globalAlpha = ratio * 0.85;
            ctx.beginPath();
            ctx.arc(tp.x, tp.y, Math.max(0.8, ratio * 3.6), 0, Math.PI * 2);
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
}

