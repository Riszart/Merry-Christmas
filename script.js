    /* ==========================================================================
        1. UTILIDADES GLOBALES (NOTIFICACIONES Y DIBUJO DE PÉTALOS LUMINOSOS)
        ========================================================================== */
    const toastEl = document.getElementById('toast');
    let toastTimer = null;

    function showToast(message) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.classList.remove('opacity-0', '-translate-y-2');
        toastEl.classList.add('opacity-100', 'translate-y-0');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.classList.remove('opacity-100', 'translate-y-0');
            toastEl.classList.add('opacity-0', '-translate-y-2');
        }, 2800);
    }

    /**
     * Dibuja una capa concéntrica de pétalos geométricos neón en color amarillo dorado.
     */
    function drawGoldenPetalLayer(ctx, cx, cy, count, radius, widthFactor, rotation, alpha, strokeColor, fillColor) {
        if (radius <= 2 || alpha <= 0.01) return;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rotation);
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

        for (let i = 0; i < count; i++) {
            ctx.save();
            ctx.rotate((i / count) * Math.PI * 2);

            const w = radius * widthFactor;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(w, radius * 0.45, 0, radius);
            ctx.quadraticCurveTo(-w, radius * 0.45, 0, 0);
            ctx.closePath();

            ctx.fillStyle = fillColor;
            ctx.fill();
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = 1.35;
            ctx.shadowColor = '#facc15';
            ctx.shadowBlur = 10;
            ctx.stroke();

            // Nervadura luminosa interna estilo malla
            ctx.beginPath();
            ctx.moveTo(0, radius * 0.14);
            ctx.lineTo(0, radius * 0.92);
            ctx.strokeStyle = 'rgba(255, 253, 224, 0.55)';
            ctx.lineWidth = 0.75;
            ctx.stroke();

            ctx.restore();
        }
        ctx.restore();
    }

    /* ==========================================================================
        2. MOTOR DE AUDIO NAVIDEÑO (Tone.js)
        ========================================================================== */
    let audioInitialized = false;
    let isMusicPlaying = false;
    let userMutedMusic = false;
    let bellSynth = null;
    let padSynth = null;
    let sleighBellSynth = null;
    let sparkleSynth = null;
    let fireworkNoise = null;
    let melodyLoop = null;

    async function initAudio() {
        if (audioInitialized || typeof Tone === 'undefined') return;
        try {
            await Tone.start();
            const reverb = new Tone.Reverb({ decay: 2.8, wet: 0.36 }).toDestination();

            // Sintetizador principal tipo celesta/campanillas navideñas
            bellSynth = new Tone.PolySynth(Tone.Synth, {
                oscillator: { type: 'triangle' },
                envelope: { attack: 0.015, decay: 0.42, sustain: 0.16, release: 1.15 }
            }).connect(reverb);
            bellSynth.volume.value = -9;

            // Acompañamiento cálido de acordes suaves
            padSynth = new Tone.PolySynth(Tone.Synth, {
                oscillator: { type: 'sine' },
                envelope: { attack: 0.18, decay: 0.5, sustain: 0.45, release: 1.4 }
            }).connect(reverb);
            padSynth.volume.value = -19;

            // Cascabeles navideños rítmicos suaves
            sleighBellSynth = new Tone.MetalSynth({
                frequency: 950,
                envelope: { attack: 0.004, decay: 0.09, release: 0.06 },
                harmonicity: 5.1,
                modulationIndex: 18,
                resonance: 3400,
                octaves: 1.2
            }).connect(reverb);
            sleighBellSynth.volume.value = -27;

            sparkleSynth = new Tone.Synth({
                oscillator: { type: 'sine' },
                envelope: { attack: 0.01, decay: 0.25, sustain: 0.05, release: 0.6 }
            }).connect(reverb);
            sparkleSynth.volume.value = -14;

            fireworkNoise = new Tone.NoiseSynth({
                noise: { type: 'pink' },
                envelope: { attack: 0.005, decay: 0.22, sustain: 0, release: 0.18 }
            }).connect(reverb);
            fireworkNoise.volume.value = -18;

            // Popurrí navideño reconocible: "Jingle Bells" + "We Wish You a Merry Christmas" con acordes
            const christmasScore = [
                // Jingle Bells (estribillo completo)
                { note: 'E5', dur: '8n', chord: ['C4', 'E4', 'G4'], bell: true },
                { note: 'E5', dur: '8n', bell: false },
                { note: 'E5', dur: '4n', bell: true },
                { note: null, bell: false },
                { note: 'E5', dur: '8n', chord: ['C4', 'E4', 'G4'], bell: true },
                { note: 'E5', dur: '8n', bell: false },
                { note: 'E5', dur: '4n', bell: true },
                { note: null, bell: false },
                { note: 'E5', dur: '8n', chord: ['C4', 'E4', 'G4'], bell: true },
                { note: 'G5', dur: '8n', bell: false },
                { note: 'C5', dur: '8n', bell: true },
                { note: 'D5', dur: '8n', bell: false },
                { note: 'E5', dur: '2n', chord: ['C4', 'E4', 'G4'], bell: true },
                { note: null, bell: false },
                { note: null, bell: true },
                { note: null, bell: false },

                { note: 'F5', dur: '8n', chord: ['F3', 'A3', 'C4'], bell: true },
                { note: 'F5', dur: '8n', bell: false },
                { note: 'F5', dur: '8n', bell: true },
                { note: 'F5', dur: '8n', bell: false },
                { note: 'F5', dur: '8n', chord: ['C4', 'E4', 'G4'], bell: true },
                { note: 'E5', dur: '8n', bell: false },
                { note: 'E5', dur: '8n', bell: true },
                { note: 'E5', dur: '8n', bell: false },
                { note: 'E5', dur: '8n', chord: ['G3', 'B3', 'D4'], bell: true },
                { note: 'D5', dur: '8n', bell: false },
                { note: 'D5', dur: '8n', bell: true },
                { note: 'E5', dur: '8n', bell: false },
                { note: 'D5', dur: '4n', chord: ['G3', 'B3', 'D4'], bell: true },
                { note: null, bell: false },
                { note: 'G5', dur: '4n', chord: ['G3', 'B3', 'D4'], bell: true },
                { note: null, bell: false },

                // We Wish You a Merry Christmas
                { note: 'G4', dur: '8n', bell: false },
                { note: 'C5', dur: '8n', chord: ['C4', 'E4', 'G4'], bell: true },
                { note: 'C5', dur: '16n', bell: false },
                { note: 'D5', dur: '16n', bell: false },
                { note: 'C5', dur: '8n', bell: true },
                { note: 'B4', dur: '8n', bell: false },
                { note: 'A4', dur: '4n', chord: ['F3', 'A3', 'C4'], bell: true },
                { note: 'A4', dur: '4n', bell: false },

                { note: 'D5', dur: '8n', chord: ['D3', 'F#3', 'A3'], bell: true },
                { note: 'D5', dur: '16n', bell: false },
                { note: 'E5', dur: '16n', bell: false },
                { note: 'D5', dur: '8n', bell: true },
                { note: 'C5', dur: '8n', bell: false },
                { note: 'B4', dur: '4n', chord: ['G3', 'B3', 'D4'], bell: true },
                { note: 'G4', dur: '4n', bell: false },

                { note: 'E5', dur: '8n', chord: ['C4', 'E4', 'G4'], bell: true },
                { note: 'E5', dur: '16n', bell: false },
                { note: 'F5', dur: '16n', bell: false },
                { note: 'E5', dur: '8n', bell: true },
                { note: 'D5', dur: '8n', bell: false },
                { note: 'C5', dur: '4n', chord: ['A3', 'C4', 'E4'], bell: true },
                { note: 'A4', dur: '4n', bell: false },

                { note: 'G4', dur: '8n', chord: ['F3', 'A3', 'C4'], bell: true },
                { note: 'A4', dur: '8n', bell: false },
                { note: 'D5', dur: '8n', chord: ['G3', 'B3', 'D4'], bell: true },
                { note: 'B4', dur: '8n', bell: false },
                { note: 'C5', dur: '2n', chord: ['C4', 'E4', 'G4'], bell: true },
                { note: null, bell: false },
                { note: null, bell: false },
                { note: null, bell: false }
            ];

            let step = 0;
            melodyLoop = new Tone.Loop((time) => {
                const item = christmasScore[step % christmasScore.length];
                if (item.note && bellSynth) {
                    bellSynth.triggerAttackRelease(item.note, item.dur || '8n', time);
                }
                if (item.chord && padSynth) {
                    padSynth.triggerAttackRelease(item.chord, '2n', time);
                }
                if (item.bell && sleighBellSynth) {
                    sleighBellSynth.triggerAttackRelease('32n', time);
                }
                step++;
            }, '8n');

            Tone.Transport.bpm.value = 114;
            audioInitialized = true;
        } catch (err) {
            console.warn('Audio no disponible:', err);
        }
    }

    function startChristmasMusic(showNotice = false) {
        if (!audioInitialized || !melodyLoop || isMusicPlaying) return;
        const icon = document.getElementById('musicIcon');
        const label = document.getElementById('musicLabel');
        Tone.Transport.start();
        melodyLoop.start(0);
        isMusicPlaying = true;
        icon.textContent = '🔊';
        label.textContent = 'Sonando';
        if (showNotice) showToast('🎶 Villancicos navideños activados');
    }

    function playMagicNote(note = 'C6') {
        if (!audioInitialized || !sparkleSynth) return;
        try {
            sparkleSynth.triggerAttackRelease(note, '16n');
        } catch (e) {}
    }

    function playFireworkSound() {
        if (!audioInitialized || !fireworkNoise) return;
        try {
            fireworkNoise.triggerAttackRelease('16n');
        } catch (e) {}
    }

    function playStarExplosionSound() {
        if (!audioInitialized || !bellSynth) return;
        try {
            bellSynth.triggerAttackRelease(['C5', 'E5', 'G5', 'C6'], '2n');
        } catch (e) {}
    }

    async function toggleMusic() {
        await initAudio();
        if (!audioInitialized) {
            showToast('No se pudo iniciar el audio en este navegador.');
            return;
        }
        const icon = document.getElementById('musicIcon');
        const label = document.getElementById('musicLabel');
        if (!isMusicPlaying) {
            userMutedMusic = false;
            startChristmasMusic(true);
        } else {
            userMutedMusic = true;
            melodyLoop.stop();
            Tone.Transport.pause();
            isMusicPlaying = false;
            icon.textContent = '🎵';
            label.textContent = 'Música';
        }
    }

    /* ==========================================================================
        3. LIENZO DE EFECTOS 2D (NIEVE, FUEGOS ARTIFICIALES, DESINTEGRACIÓN Y FLOR AMARILLA)
        ========================================================================== */
    const fxCanvas = document.getElementById('fxCanvas');
    const fxCtx = fxCanvas.getContext('2d');

    let snowflakes = [];
    let sparks = [];
    let disintegrationParticles = [];
    let fireworkRockets = [];
    let fireworkParticles = [];
    let fireworkShowInterval = null;
    let fireworkShowTimeout = null;
    let fireworkCallbackTimeout = null;

    // Estado de la animación luminosa amarilla: florecimiento -> implosión en punto -> explosión
    const starBloom = {
        active: false,
        startTime: 0,
        exploded: false,
        onExplode: null,
        spirals: [],
        orbits: [],
        ambientDots: [],
        explosionSparks: []
    };

    const TREE_BASE_Y = 0.25;
    const TREE_HEIGHT = 5.4;
    const TREE_MAX_RADIUS = 1.95;

    function resizeCanvas() {
        fxCanvas.width = window.innerWidth;
        fxCanvas.height = window.innerHeight;
        initSnow2D();
    }

    function initSnow2D() {
        const count = window.innerWidth < 640 ? 45 : 85;
        snowflakes = [];
        for (let i = 0; i < count; i++) {
            snowflakes.push({
                x: Math.random() * fxCanvas.width,
                y: Math.random() * fxCanvas.height,
                r: 1 + Math.random() * 2.4,
                vy: 0.4 + Math.random() * 1.1,
                vx: (Math.random() - 0.5) * 0.5,
                alpha: 0.25 + Math.random() * 0.65
            });
        }
    }

    /**
     * Proyecta la posición 3D de la punta del árbol a coordenadas 2D exactas sobre fxCanvas.
     */
    function getStarScreenPos() {
        if (threeActive && threeCamera && starGroup && typeof THREE !== 'undefined') {
            const pos = new THREE.Vector3(0, TREE_BASE_Y + TREE_HEIGHT + 0.22, 0);
            if (treeRoot) {
                treeRoot.updateMatrixWorld();
                pos.applyMatrix4(treeRoot.matrixWorld);
            }
            pos.project(threeCamera);
            return {
                x: (pos.x * 0.5 + 0.5) * fxCanvas.width,
                y: (-pos.y * 0.5 + 0.5) * fxCanvas.height
            };
        }
        return { x: fxCanvas.width * 0.5, y: fxCanvas.height * 0.30 };
    }

    /**
     * Inicia la secuencia luminosa amarilla:
     * 1) Florecimiento de espirales, pétalos geométricos y órbitas
     * 2) Implosión giratoria hacia un punto amarillo condensado (tipo agujero)
     * 3) Explosión luminosa que revela la estrella 3D amarilla en la punta del árbol
     */
    function triggerStarBloom(onExplodeCallback = null) {
        starBloom.active = true;
        starBloom.startTime = performance.now();
        starBloom.exploded = false;
        starBloom.onExplode = onExplodeCallback;
        starBloom.spirals = [];
        starBloom.orbits = [];
        starBloom.ambientDots = [];
        starBloom.explosionSparks = [];

        const spiralCount = 26;
        for (let i = 0; i < spiralCount; i++) {
            const baseAngle = (i / spiralCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
            starBloom.spirals.push({
                angle: baseAngle,
                curve: (i % 2 === 0 ? 1 : -1) * (0.95 + Math.random() * 0.65),
                speed: 0.78 + Math.random() * 0.45,
                length: 0.42 + Math.random() * 0.28,
                hue: 46 + Math.random() * 12,
                delay: Math.random() * 0.14
            });
        }

        for (let i = 0; i < 5; i++) {
            starBloom.orbits.push({
                tilt: (i / 5) * Math.PI + 0.25,
                rxFactor: 0.85 + (i % 3) * 0.18,
                ryFactor: 0.36 + (i % 2) * 0.22,
                speed: (i % 2 === 0 ? 1 : -1) * (0.65 + i * 0.14),
                phase: Math.random() * Math.PI * 2
            });
        }

        for (let i = 0; i < 52; i++) {
            starBloom.ambientDots.push({
                angle: Math.random() * Math.PI * 2,
                distFactor: 0.35 + Math.random() * 1.15,
                size: 1.2 + Math.random() * 2.4,
                phase: Math.random() * Math.PI * 2,
                drift: (Math.random() - 0.5) * 0.35
            });
        }
    }

    function stopStarBloom() {
        starBloom.active = false;
        starBloom.exploded = false;
        starBloom.onExplode = null;
        starBloom.spirals = [];
        starBloom.orbits = [];
        starBloom.ambientDots = [];
        starBloom.explosionSparks = [];
    }

    /**
     * Renderiza cuadro a cuadro la animación amarilla:
     * 0.0s - 3.0s: Florecimiento neón (espirales, pétalos geométricos y órbitas)
     * 3.0s - 4.4s: Implosión en vórtice hacia un punto amarillo condensado
     * 4.4s+: Explosión radial que dispara la aparición de la estrella 3D amarilla
     */
    function drawStarBloom(ctx, now) {
        if (!starBloom.active) return;

        const elapsed = (now - starBloom.startTime) / 1000;
        const { x: cx, y: cy } = getStarScreenPos();
        const baseScale = Math.min(fxCanvas.width, fxCanvas.height) * 0.22;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        if (elapsed < 4.4) {
            // Factor de escala: crece 0..2.8s, luego se contrae en vórtice 3.0..4.4s
            let collapseFactor = 1;
            let vortexSpin = 0;
            if (elapsed > 3.0) {
                const u = Math.min(1, (elapsed - 3.0) / 1.4);
                // Curva de succión acelerada tipo agujero
                collapseFactor = Math.max(0.03, Math.pow(1 - u, 2.2));
                vortexSpin = u * u * 7.5;
            }

            const bloomGrow = Math.min(1, elapsed / 1.6);
            const radius = Math.max(4, baseScale * bloomGrow * collapseFactor);

            // 1. Filamentos en espiral amarillos
            const spiralFade = elapsed < 3.0 ? Math.min(1, elapsed / 0.5) : Math.max(0, collapseFactor * 1.15);
            if (spiralFade > 0.02) {
                for (let i = 0; i < starBloom.spirals.length; i++) {
                    const sp = starBloom.spirals[i];
                    const localT = Math.max(0, elapsed - sp.delay);
                    if (localT <= 0) continue;
                    const reach = Math.min(1, localT * sp.speed) * radius * 1.35;
                    if (reach < 3) continue;

                    ctx.beginPath();
                    const steps = 14;
                    for (let s = 0; s <= steps; s++) {
                        const frac = s / steps;
                        const dist = frac * reach;
                        const ang = sp.angle + vortexSpin + sp.curve * frac * (1.2 + (1 - collapseFactor) * 1.8);
                        const px = cx + Math.cos(ang) * dist;
                        const py = cy + Math.sin(ang) * dist;
                        if (s === 0) ctx.moveTo(px, py);
                        else ctx.lineTo(px, py);
                    }
                    ctx.strokeStyle = `hsla(${sp.hue}, 100%, 66%, ${0.65 * spiralFade})`;
                    ctx.lineWidth = Math.max(0.8, 1.8 * collapseFactor);
                    ctx.stroke();
                }
            }

            // 2. Tres capas de pétalos geométricos neón amarillos
            if (elapsed > 0.45) {
                const petalIntro = Math.min(1, (elapsed - 0.45) / 1.2);
                const pRad = radius * petalIntro;
                const pAlpha = Math.min(1, petalIntro) * (elapsed > 3.0 ? Math.max(0.05, collapseFactor) : 1);

                drawGoldenPetalLayer(
                    ctx, cx, cy, 12, pRad * 1.05, 0.34,
                    elapsed * 0.25 + vortexSpin, pAlpha * 0.72,
                    'rgba(253, 224, 71, 0.92)', 'rgba(250, 204, 21, 0.12)'
                );
                drawGoldenPetalLayer(
                    ctx, cx, cy, 10, pRad * 0.78, 0.38,
                    -elapsed * 0.35 + vortexSpin * 1.2 + 0.3, pAlpha * 0.85,
                    'rgba(254, 240, 138, 0.96)', 'rgba(245, 158, 11, 0.16)'
                );
                drawGoldenPetalLayer(
                    ctx, cx, cy, 8, pRad * 0.52, 0.42,
                    elapsed * 0.5 + vortexSpin * 1.4, pAlpha * 0.95,
                    'rgba(255, 253, 224, 1)', 'rgba(253, 224, 71, 0.22)'
                );
            }

            // 3. Órbitas elípticas luminosas y partículas viajeras
            if (elapsed > 0.9) {
                const orbitIntro = Math.min(1, (elapsed - 0.9) / 1.0);
                const orbitAlpha = orbitIntro * (elapsed > 3.0 ? collapseFactor : 0.75);
                if (orbitAlpha > 0.02) {
                    for (let i = 0; i < starBloom.orbits.length; i++) {
                        const ob = starBloom.orbits[i];
                        const rx = Math.max(2, radius * ob.rxFactor * 1.15);
                        const ry = Math.max(1.5, radius * ob.ryFactor * 1.15);

                        ctx.save();
                        ctx.translate(cx, cy);
                        ctx.rotate(ob.tilt + vortexSpin * 0.6);
                        ctx.beginPath();
                        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
                        ctx.strokeStyle = `rgba(254, 240, 138, ${0.42 * orbitAlpha})`;
                        ctx.lineWidth = 1.1;
                        ctx.stroke();

                        // Partícula brillante recorriendo la órbita
                        const ptAng = elapsed * ob.speed * 2.2 + ob.phase;
                        const px = Math.cos(ptAng) * rx;
                        const py = Math.sin(ptAng) * ry;
                        ctx.beginPath();
                        ctx.arc(px, py, Math.max(1.2, 3.2 * collapseFactor), 0, Math.PI * 2);
                        ctx.fillStyle = `rgba(255, 253, 224, ${Math.min(1, orbitAlpha * 1.4)})`;
                        ctx.fill();
                        ctx.restore();
                    }
                }
            }

            // 4. Puntos brillantes ambientales succionados hacia el centro al final
            for (let i = 0; i < starBloom.ambientDots.length; i++) {
                const d = starBloom.ambientDots[i];
                const ang = d.angle + elapsed * d.drift + vortexSpin * 1.1;
                const dist = radius * d.distFactor * 1.25;
                const px = cx + Math.cos(ang) * dist;
                const py = cy + Math.sin(ang) * dist;
                const twinkle = 0.55 + 0.45 * Math.sin(elapsed * 5 + d.phase);
                const dotR = Math.max(0.25, d.size * twinkle * (0.4 + 0.6 * collapseFactor));

                ctx.beginPath();
                ctx.arc(px, py, dotR, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(254, 249, 195, ${0.85 * twinkle})`;
                ctx.fill();
            }

            // 5. Núcleo central amarillo que se intensifica en un punto condensado antes de explotar
            let coreR = Math.max(4, 16 + Math.sin(elapsed * 8) * 3);
            if (elapsed > 3.0) {
                const u = Math.min(1, (elapsed - 3.0) / 1.4);
                // Se encoge a un punto tenso y vibrante antes de estallar
                coreR = Math.max(5, 24 * (1 - u * 0.65) + Math.sin(elapsed * 40) * 2.5);
            }
            const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 2.4);
            coreGrad.addColorStop(0, 'rgba(255, 255, 245, 1)');
            coreGrad.addColorStop(0.35, 'rgba(253, 224, 71, 0.95)');
            coreGrad.addColorStop(0.7, 'rgba(245, 158, 11, 0.45)');
            coreGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');

            ctx.beginPath();
            ctx.arc(cx, cy, coreR * 2.4, 0, Math.PI * 2);
            ctx.fillStyle = coreGrad;
            ctx.fill();

            // Anillo de energía condensada tipo agujero amarillo justo antes de explotar
            if (elapsed > 3.4) {
                const pulse = (elapsed - 3.4) / 1.0;
                ctx.beginPath();
                ctx.arc(cx, cy, Math.max(3, 18 * (1 - pulse * 0.6)), 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(255, 253, 224, ${0.95})`;
                ctx.lineWidth = 2.4;
                ctx.stroke();
            }
        } else {
            // FASE DE EXPLOSIÓN (elapsed >= 4.4s)
            if (!starBloom.exploded) {
                starBloom.exploded = true;
                playStarExplosionSound();

                // Generar ráfaga de chispas explosivas amarillas y doradas
                for (let i = 0; i < 110; i++) {
                    const ang = Math.random() * Math.PI * 2;
                    const spd = 2.4 + Math.random() * 9.5;
                    starBloom.explosionSparks.push({
                        x: cx,
                        y: cy,
                        vx: Math.cos(ang) * spd,
                        vy: Math.sin(ang) * spd,
                        life: 1,
                        decay: 0.012 + Math.random() * 0.018,
                        size: 1.5 + Math.random() * 3.2,
                        color: i % 3 === 0 ? '#fffbeb' : (i % 3 === 1 ? '#fde047' : '#f59e0b')
                    });
                }

                if (typeof starBloom.onExplode === 'function') {
                    starBloom.onExplode();
                }
            }

            const expT = elapsed - 4.4;

            // Onda expansiva luminosa 2D
            if (expT < 0.9) {
                const ringR = Math.max(4, expT * baseScale * 2.6);
                const ringAlpha = Math.max(0, 1 - expT / 0.9);
                ctx.beginPath();
                ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(254, 240, 138, ${ringAlpha * 0.9})`;
                ctx.lineWidth = Math.max(1, 5 * ringAlpha);
                ctx.stroke();
            }

            // Actualizar y dibujar chispas explosivas
            let aliveSparks = 0;
            for (let i = 0; i < starBloom.explosionSparks.length; i++) {
                const sp = starBloom.explosionSparks[i];
                if (sp.life <= 0) continue;
                aliveSparks++;
                sp.x += sp.vx;
                sp.y += sp.vy;
                sp.vx *= 0.96;
                sp.vy *= 0.96;
                sp.vy += 0.04;
                sp.life -= sp.decay;

                if (sp.life > 0) {
                    ctx.beginPath();
                    ctx.arc(sp.x, sp.y, Math.max(0.3, sp.size * sp.life), 0, Math.PI * 2);
                    ctx.fillStyle = sp.color;
                    ctx.globalAlpha = Math.max(0, sp.life);
                    ctx.fill();
                }
            }

            if (expT > 1.8 && aliveSparks === 0) {
                starBloom.active = false;
            }
        }

        ctx.restore();
    }

    /* ==========================================================================
        4. FUEGOS ARTIFICIALES CON FORMAS (CÍRCULOS, ANILLOS DOBLES, CORAZONES, CRISANTEMOS)
        ========================================================================== */
    function randFireworkColor() {
        const hues = [0, 35, 50, 145, 195, 285, 330];
        const h = hues[Math.floor(Math.random() * hues.length)] + (Math.random() - 0.5) * 18;
        return `hsl(${h}, 100%, 64%)`;
    }

    function spawnFireworkRocket(x = null, targetY = null, shape = null) {
        const shapes = ['circle', 'doubleRing', 'heart', 'chrysanthemum'];
        const startX = x !== null ? x : fxCanvas.width * (0.14 + Math.random() * 0.72);
        const destY = targetY !== null ? targetY : fxCanvas.height * (0.14 + Math.random() * 0.38);
        const chosenShape = shape || shapes[Math.floor(Math.random() * shapes.length)];

        fireworkRockets.push({
            x: startX,
            y: fxCanvas.height + 10,
            vx: (Math.random() - 0.5) * 1.4,
            vy: -(10.5 + Math.random() * 4.5),
            targetY: destY,
            color: randFireworkColor(),
            shape: chosenShape,
            trail: []
        });
    }

    function explodeFirework(rocket) {
        playFireworkSound();
        const { x, y, color, shape } = rocket;
        const secondColor = randFireworkColor();

        if (shape === 'heart') {
            const max = 64;
            for (let i = 0; i < max; i++) {
                const t = (i / max) * Math.PI * 2;
                const hx = 16 * Math.pow(Math.sin(t), 3);
                const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
                const scale = 0.22 + Math.random() * 0.04;
                fireworkParticles.push({
                    x, y,
                    vx: hx * scale,
                    vy: hy * scale,
                    size: 2 + Math.random() * 1.4,
                    color,
                    alpha: 1,
                    decay: 0.014 + Math.random() * 0.008,
                    gravity: 0.035,
                    friction: 0.97,
                    trail: []
                });
            }
        } else if (shape === 'doubleRing') {
            const outerMax = 56;
            for (let i = 0; i < outerMax; i++) {
                const rad = (i * Math.PI * 2) / outerMax;
                const vel = 4.8 + Math.random() * 0.5;
                fireworkParticles.push({
                    x, y,
                    vx: Math.cos(rad) * vel,
                    vy: Math.sin(rad) * vel,
                    size: 2.1,
                    color,
                    alpha: 1,
                    decay: 0.015,
                    gravity: 0.04,
                    friction: 0.965,
                    trail: []
                });
            }
            const innerMax = 36;
            for (let i = 0; i < innerMax; i++) {
                const rad = (i * Math.PI * 2) / innerMax;
                const vel = 2.5 + Math.random() * 0.3;
                fireworkParticles.push({
                    x, y,
                    vx: Math.cos(rad) * vel,
                    vy: Math.sin(rad) * vel,
                    size: 1.8,
                    color: secondColor,
                    alpha: 1,
                    decay: 0.016,
                    gravity: 0.035,
                    friction: 0.965,
                    trail: []
                });
            }
        } else if (shape === 'chrysanthemum') {
            const max = 85;
            for (let i = 0; i < max; i++) {
                const rad = Math.random() * Math.PI * 2;
                const vel = 1.4 + Math.random() * 5.6;
                fireworkParticles.push({
                    x, y,
                    vx: Math.cos(rad) * vel,
                    vy: Math.sin(rad) * vel,
                    size: 1.5 + Math.random() * 1.8,
                    color: i % 4 === 0 ? '#fef08a' : color,
                    alpha: 1,
                    decay: 0.012 + Math.random() * 0.012,
                    gravity: 0.055,
                    friction: 0.96,
                    trail: []
                });
            }
        } else {
            // Círculo clásico brillante
            const max = 54;
            const vel = 3.2 + Math.random() * 2.5;
            for (let i = 0; i < max; i++) {
                const rad = (i * Math.PI * 2) / max;
                fireworkParticles.push({
                    x, y,
                    vx: Math.cos(rad) * vel,
                    vy: Math.sin(rad) * vel,
                    size: 1.8 + Math.random() * 1.4,
                    color,
                    alpha: 1,
                    decay: 0.014 + Math.random() * 0.008,
                    gravity: 0.045,
                    friction: 0.965,
                    trail: []
                });
            }
        }
    }

    function startFireworkShow(durationMs = 3800, onComplete = null) {
        stopFireworkShow();
        // Salva inicial
        spawnFireworkRocket(fxCanvas.width * 0.28, fxCanvas.height * 0.25, 'doubleRing');
        spawnFireworkRocket(fxCanvas.width * 0.72, fxCanvas.height * 0.22, 'heart');
        setTimeout(() => spawnFireworkRocket(fxCanvas.width * 0.5, fxCanvas.height * 0.2, 'chrysanthemum'), 350);

        fireworkShowInterval = setInterval(() => {
            spawnFireworkRocket();
            if (Math.random() > 0.45) {
                setTimeout(() => spawnFireworkRocket(), 180);
            }
        }, 620);

        fireworkShowTimeout = setTimeout(() => {
            clearInterval(fireworkShowInterval);
            fireworkShowInterval = null;
        }, Math.max(800, durationMs - 900));

        if (typeof onComplete === 'function') {
            fireworkCallbackTimeout = setTimeout(() => {
                onComplete();
            }, durationMs);
        }
    }

    function stopFireworkShow() {
        if (fireworkShowInterval) clearInterval(fireworkShowInterval);
        if (fireworkShowTimeout) clearTimeout(fireworkShowTimeout);
        if (fireworkCallbackTimeout) clearTimeout(fireworkCallbackTimeout);
        fireworkShowInterval = null;
        fireworkShowTimeout = null;
        fireworkCallbackTimeout = null;
    }

    function spawnSparkBurst(x, y, count = 20) {
        const colors = ['#fef08a', '#fde047', '#f59e0b', '#ffffff', '#34d399', '#f87171'];
        for (let i = 0; i < count; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 1.2 + Math.random() * 4.5;
            sparks.push({
                x, y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 0.8,
                size: 1.5 + Math.random() * 2.5,
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 1,
                decay: 0.02 + Math.random() * 0.02
            });
        }
    }

    /**
     * Convierte los elementos visibles de la pantalla inicial en cientos de partículas luminosas
     * que se desvanecen flotando hacia arriba.
     */
    function disintegrateElementsToParticles(elements) {
        const colors = ['#fef08a', '#fde047', '#fbbf24', '#ffffff', '#f87171', '#93c5fd'];
        elements.forEach((el) => {
            if (!el || el.classList.contains('hidden')) return;
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return;

            const area = rect.width * rect.height;
            const count = Math.min(180, Math.max(45, Math.floor(area / 650)));

            for (let i = 0; i < count; i++) {
                disintegrationParticles.push({
                    x: rect.left + Math.random() * rect.width,
                    y: rect.top + Math.random() * rect.height,
                    vx: (Math.random() - 0.5) * 3.4,
                    vy: -(0.8 + Math.random() * 3.2),
                    size: 1.4 + Math.random() * 2.8,
                    color: colors[Math.floor(Math.random() * colors.length)],
                    life: 1,
                    decay: 0.011 + Math.random() * 0.014
                });
            }
        });
    }

    function animateFx(now) {
        fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);

        // 1. Nieve suave 2D (más visible en la escena del reloj)
        const snowOpacityScale = threeActive ? 0.35 : 1.0;
        for (let i = 0; i < snowflakes.length; i++) {
            const s = snowflakes[i];
            s.y += s.vy;
            s.x += s.vx + Math.sin(now * 0.001 + i) * 0.25;
            if (s.y > fxCanvas.height + 5) {
                s.y = -5;
                s.x = Math.random() * fxCanvas.width;
            }
            if (s.x < -5) s.x = fxCanvas.width + 5;
            if (s.x > fxCanvas.width + 5) s.x = -5;

            fxCtx.beginPath();
            fxCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            fxCtx.fillStyle = `rgba(255, 255, 255, ${s.alpha * snowOpacityScale})`;
            fxCtx.fill();
        }

        // 2. Cohetes de fuegos artificiales
        for (let i = fireworkRockets.length - 1; i >= 0; i--) {
            const r = fireworkRockets[i];
            r.trail.push({ x: r.x, y: r.y });
            if (r.trail.length > 8) r.trail.shift();

            r.x += r.vx;
            r.y += r.vy;
            r.vy *= 0.985;

            // Estela del cohete
            for (let t = 0; t < r.trail.length; t++) {
                const pt = r.trail[t];
                const a = (t + 1) / r.trail.length;
                fxCtx.beginPath();
                fxCtx.arc(pt.x, pt.y, Math.max(0.5, 2.2 * a), 0, Math.PI * 2);
                fxCtx.fillStyle = `rgba(254, 240, 138, ${a * 0.85})`;
                fxCtx.fill();
            }

            if (r.y <= r.targetY || r.vy >= -1.2) {
                explodeFirework(r);
                fireworkRockets.splice(i, 1);
            }
        }

        // 3. Partículas de explosión de fuegos artificiales
        fxCtx.save();
        fxCtx.globalCompositeOperation = 'lighter';
        for (let i = fireworkParticles.length - 1; i >= 0; i--) {
            const p = fireworkParticles[i];
            p.trail.push({ x: p.x, y: p.y });
            if (p.trail.length > 5) p.trail.shift();

            p.vx *= p.friction;
            p.vy *= p.friction;
            p.vy += p.gravity;
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= p.decay;

            if (p.alpha <= 0) {
                fireworkParticles.splice(i, 1);
                continue;
            }

            if (p.trail.length > 1) {
                fxCtx.beginPath();
                fxCtx.moveTo(p.trail[0].x, p.trail[0].y);
                for (let t = 1; t < p.trail.length; t++) {
                    fxCtx.lineTo(p.trail[t].x, p.trail[t].y);
                }
                fxCtx.strokeStyle = p.color;
                fxCtx.globalAlpha = Math.max(0, p.alpha * 0.55);
                fxCtx.lineWidth = Math.max(0.6, p.size * 0.7);
                fxCtx.stroke();
            }

            fxCtx.beginPath();
            fxCtx.arc(p.x, p.y, Math.max(0.4, p.size * p.alpha), 0, Math.PI * 2);
            fxCtx.fillStyle = p.color;
            fxCtx.globalAlpha = Math.max(0, p.alpha);
            fxCtx.fill();
        }
        fxCtx.restore();

        // 4. Partículas de desintegración de la pantalla inicial
        for (let i = disintegrationParticles.length - 1; i >= 0; i--) {
            const p = disintegrationParticles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vx *= 0.985;
            p.vy -= 0.025;
            p.life -= p.decay;

            if (p.life <= 0) {
                disintegrationParticles.splice(i, 1);
                continue;
            }
            fxCtx.beginPath();
            fxCtx.arc(p.x, p.y, Math.max(0.3, p.size * p.life), 0, Math.PI * 2);
            fxCtx.fillStyle = p.color;
            fxCtx.globalAlpha = Math.max(0, p.life);
            fxCtx.fill();
        }
        fxCtx.globalAlpha = 1;

        // 5. Chispas interactivas al tocar
        for (let i = sparks.length - 1; i >= 0; i--) {
            const sp = sparks[i];
            sp.x += sp.vx;
            sp.y += sp.vy;
            sp.vy += 0.07;
            sp.life -= sp.decay;

            if (sp.life <= 0) {
                sparks.splice(i, 1);
                continue;
            }
            fxCtx.beginPath();
            fxCtx.arc(sp.x, sp.y, Math.max(0.3, sp.size * sp.life), 0, Math.PI * 2);
            fxCtx.fillStyle = sp.color;
            fxCtx.globalAlpha = Math.max(0, sp.life);
            fxCtx.fill();
        }
        fxCtx.globalAlpha = 1;

        // 6. Animación luminosa amarilla de la estrella (florecimiento -> implosión -> explosión)
        drawStarBloom(fxCtx, now);

        requestAnimationFrame(animateFx);
    }

    /* ==========================================================================
        5. RELOJ EN VIVO Y DETECCIÓN AUTOMÁTICA DE LAS 00:00 DEL 25 DE DICIEMBRE
        ========================================================================== */
    let simulateMidnight = false;
    const christmasBanner = document.getElementById('christmasBanner');
    const clockDateEl = document.getElementById('clockDate');
    const clockTimeEl = document.getElementById('clockTime');
    const countdownTextEl = document.getElementById('countdownText');
    const previewMidnightLabel = document.getElementById('previewMidnightLabel');

    function pad2(n) {
        return String(n).padStart(2, '0');
    }

    function updateClock() {
        const now = new Date();
        const isDec25OrLater = (now.getMonth() === 11 && now.getDate() >= 25);
        const isChristmasTime = simulateMidnight || isDec25OrLater;

        if (simulateMidnight) {
            clockDateEl.textContent = '25 de diciembre · Medianoche';
            clockTimeEl.textContent = `00:00:${pad2(now.getSeconds())}`;
        } else {
            const dateFormatted = now.toLocaleDateString('es-ES', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
            clockDateEl.textContent = dateFormatted;
            clockTimeEl.textContent = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;
        }

        if (isChristmasTime) {
            christmasBanner.classList.remove('hidden');
            countdownTextEl.textContent = '🎄 ¡Ya es Navidad! Que la paz y la alegría te acompañen hoy y siempre.';
        } else {
            christmasBanner.classList.add('hidden');
            const targetYear = now.getFullYear();
            const christmasDate = new Date(targetYear, 11, 25, 0, 0, 0);
            const diffMs = Math.max(0, christmasDate - now);
            const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
            const mins = Math.floor((diffMs / (1000 * 60)) % 60);
            const secs = Math.floor((diffMs / 1000) % 60);
            countdownTextEl.textContent = `Faltan ${days}d ${pad2(hours)}h ${pad2(mins)}m ${pad2(secs)}s para las 00:00 del 25 de diciembre`;
        }
    }

    /* ==========================================================================
        6. ESCENA 3D REALISTA DEL ÁRBOL DE NAVIDAD (Three.js + GSAP)
        ÁRBOL FRONDOSO CON MILES DE RAMITAS INSTANCIADAS + GUIRNALDA 6.5 VUELTAS + NIEVE 3D
        ========================================================================== */
    let threeScene = null;
    let threeCamera = null;
    let threeRenderer = null;
    let threeActive = false;
    let threeAnimId = null;

    let worldRoot = null;
    let treeRoot = null;
    let seedGroup = null;
    let trunkMesh = null;
    let innerCoreMesh = null;
    let needleInstancedMesh = null;
    let needleData = [];
    let garlandCableMesh = null;
    let garlandCableTotalIndices = 0;
    let garlandCableRadialSegs = 6;
    let garlandMeshes = [];
    let ornamentMeshes = [];
    let starGroup = null;
    let starLight = null;
    let starShockwave = null;
    let fairyBulbMaterials = [];
    let snow3DPoints = null;
    let snow3DVelocities = [];

    // Control interactivo de órbita con ratón o dedo
    let isDragging = false;
    let prevPointerX = 0;
    let prevPointerY = 0;
    let pointerDownTime = 0;
    let targetRotY = 0;
    let currentRotY = 0;
    let autoRotateSpeed = 0.0022;
    let movieTimeline = null;

    const treeGrowthState = { progress: 0 };

    function radiusAt(p) {
        // Perfil orgánico frondoso más ancho en la base y estilizado en la punta
        return TREE_MAX_RADIUS * Math.pow(1 - p, 0.92);
    }

    /**
     * Calcula el radio exacto de la superficie exterior de los ramos de pino a cualquier altura p (0..1),
     * garantizando que el cable, las luces y las esferas queden siempre visibles por fuera del follaje.
     */
    function surfaceRadiusAt(p) {
        const sprigReach = 0.54 * (0.28 + (1 - p) * 0.72);
        return 0.80 * radiusAt(p) + sprigReach;
    }

    function garlandPoint(p) {
        const turns = 6.5;
        // Coloca el cable justo sobre la superficie exterior de las ramas
        const r = surfaceRadiusAt(p) + 0.05;
        const a = 2 * Math.PI * turns * p;
        // Ligera caída natural del cable entre vueltas
        const sag = Math.sin(p * turns * Math.PI * 6) * 0.04;
        return new THREE.Vector3(
            r * Math.sin(a),
            TREE_BASE_Y + TREE_HEIGHT * p + sag,
            r * Math.cos(a)
        );
    }

    function createGlowTexture(innerColor = '#ffffff', outerColor = 'rgba(253, 224, 71, 0.4)') {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 128;
        const g = c.getContext('2d');
        const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        grad.addColorStop(0, innerColor);
        grad.addColorStop(0.35, outerColor);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = grad;
        g.fillRect(0, 0, 128, 128);
        const tex = new THREE.CanvasTexture(c);
        tex.needsUpdate = true;
        return tex;
    }

    /**
     * Genera una textura de nieve recién caída con suaves sombras azuladas y destellos.
     */
    function createSnowGroundTexture() {
        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 512;
        const g = c.getContext('2d');

        g.fillStyle = '#e8f1fa';
        g.fillRect(0, 0, 512, 512);

        // Sombras suaves de montículos de nieve
        for (let i = 0; i < 90; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            const rad = 22 + Math.random() * 68;
            const grad = g.createRadialGradient(x, y, 2, x, y, rad);
            grad.addColorStop(0, i % 2 === 0 ? 'rgba(255, 255, 255, 0.55)' : 'rgba(186, 214, 240, 0.32)');
            grad.addColorStop(1, 'rgba(232, 241, 250, 0)');
            g.fillStyle = grad;
            g.beginPath();
            g.arc(x, y, rad, 0, Math.PI * 2);
            g.fill();
        }

        // Destellos cristalinos diminutos sobre la nieve
        for (let i = 0; i < 500; i++) {
            g.fillStyle = i % 3 === 0 ? 'rgba(255, 255, 255, 0.9)' : 'rgba(203, 226, 248, 0.55)';
            g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
        }

        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(5, 5);
        return tex;
    }

    /**
     * Genera la textura detallada de un pequeño ramo verde de pino con agujas finas y naturales.
     */
    function createPineSprigTexture() {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 256;
        const g = c.getContext('2d');
        g.clearRect(0, 0, 256, 256);

        // Función auxiliar para dibujar un sub-ramo de agujas de pino
        function drawBranchlet(startX, startY, endX, endY, needleCount, spread) {
            const dx = endX - startX;
            const dy = endY - startY;
            const baseAngle = Math.atan2(dy, dx);

            // Tallo leñoso oscuro central
            g.strokeStyle = '#3b2b1d';
            g.lineWidth = 4;
            g.lineCap = 'round';
            g.beginPath();
            g.moveTo(startX, startY);
            g.lineTo(endX, endY);
            g.stroke();

            // Agujas verdes brotando a ambos lados del tallo
            const tones = ['#14532d', '#166534', '#15803d', '#1e7b41', '#229954', '#0f4c29'];
            for (let i = 0; i < needleCount; i++) {
                const t = i / Math.max(1, needleCount - 1);
                const px = startX + dx * t;
                const py = startY + dy * t;
                const len = (22 + Math.sin(t * Math.PI) * 26) * (0.75 + Math.random() * 0.45);

                for (let side of [-1, 1]) {
                    const ang = baseAngle + side * (spread * (0.55 + (1 - t) * 0.45) + (Math.random() - 0.5) * 0.18);
                    const nx = px + Math.cos(ang) * len;
                    const ny = py + Math.sin(ang) * len;

                    g.strokeStyle = tones[Math.floor(Math.random() * tones.length)];
                    g.lineWidth = 2.6 + Math.random() * 1.4;
                    g.beginPath();
                    g.moveTo(px, py);
                    g.lineTo(nx, ny);
                    g.stroke();
                }
            }
        }

        // Ramo principal central + 4 ramitas laterales formando un ramillete frondoso
        drawBranchlet(128, 244, 128, 24, 34, 0.72);
        drawBranchlet(128, 200, 52, 108, 18, 0.65);
        drawBranchlet(128, 200, 204, 108, 18, 0.65);
        drawBranchlet(128, 140, 62, 54, 15, 0.62);
        drawBranchlet(128, 140, 194, 54, 15, 0.62);

        // Toque sutil de escarcha blanca solo en las puntas superiores
        g.fillStyle = 'rgba(240, 253, 250, 0.55)';
        for (let i = 0; i < 24; i++) {
            const x = 68 + Math.random() * 120;
            const y = 24 + Math.random() * 64;
            g.beginPath();
            g.arc(x, y, 2 + Math.random() * 2.4, 0, Math.PI * 2);
            g.fill();
        }

        const tex = new THREE.CanvasTexture(c);
        tex.needsUpdate = true;
        return tex;
    }

    /**
     * Crea una geometría 3D en cruz/abanico de 2 planos para que cada pequeño ramo
     * de pino tenga volumen real desde cualquier ángulo.
     */
    function createPineSprigGeometry() {
        const w = 0.24;
        const len = 0.54;

        // Dos planos cruzados ligeramente inclinados saliendo desde z = 0 hacia z = len
        const positions = new Float32Array([
            // Plano 1 (horizontal ligeramente curvado)
            -w, -0.02, 0,   w, -0.02, 0,   w,  0.04, len,
            -w, -0.02, 0,   w,  0.04, len, -w,  0.04, len,
            // Plano 2 (inclinado en cruz para volumen frondoso)
            -w * 0.72, -w * 0.68, 0,   w * 0.72,  w * 0.68, 0,   w * 0.72,  w * 0.68, len,
            -w * 0.72, -w * 0.68, 0,   w * 0.72,  w * 0.68, len, -w * 0.72, -w * 0.68, len
        ]);

        const uvs = new Float32Array([
            0, 0,  1, 0,  1, 1,
            0, 0,  1, 1,  0, 1,
            0, 0,  1, 0,  1, 1,
            0, 0,  1, 1,  0, 1
        ]);

        const geom = new THREE.BufferGeometry();
        geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        geom.computeVertexNormals();
        return geom;
    }

    /**
     * Construye la Villa Navideña de los Duendes en 3D: casitas decoradas con luces navideñas,
     * coronas en las puertas, bastones de caramelo, duendes navideños, muñecos de nieve, pinos y farolas.
     */
    function buildChristmasVillage(parent) {
        const villageGroup = new THREE.Group();
        const windowGlowTex = createGlowTexture('#fff7d6', 'rgba(251, 191, 36, 0.55)');

        const snowMat = new THREE.MeshStandardMaterial({
            color: 0xf1f5f9,
            roughness: 0.85,
            metalness: 0.04
        });
        const warmWindowMat = new THREE.MeshStandardMaterial({
            color: 0xfef08a,
            emissive: 0xf59e0b,
            emissiveIntensity: 1.9,
            roughness: 0.2
        });
        const frameMat = new THREE.MeshStandardMaterial({ color: 0x3f2414, roughness: 0.9 });
        const chimneyMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.9 });
        const wreathMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.75 });
        const redFestiveMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
        const whiteStripeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
        const goldTrimMat = new THREE.MeshStandardMaterial({
            color: 0xfde047,
            emissive: 0xf59e0b,
            emissiveIntensity: 1.2,
            metalness: 0.7,
            roughness: 0.2
        });

        // Materiales emisivos para las luces de colores en los aleros de las casitas de los duendes
        const eaveLightMats = [
            new THREE.MeshStandardMaterial({ color: 0xff3b3b, emissive: 0xff2a2a, emissiveIntensity: 2.5 }),
            new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xfacc15, emissiveIntensity: 2.5 }),
            new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x22c55e, emissiveIntensity: 2.5 }),
            new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 2.5 })
        ];
        const eaveBulbGeom = new THREE.SphereGeometry(0.045, 8, 8);

        // Función auxiliar para crear un bastón de caramelo (candy cane) navideño
        function createCandyCane() {
            const cane = new THREE.Group();
            const segs = 5;
            for (let s = 0; s < segs; s++) {
                const piece = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.025, 0.025, 0.08, 8),
                    s % 2 === 0 ? redFestiveMat : whiteStripeMat
                );
                piece.position.y = 0.04 + s * 0.08;
                cane.add(piece);
            }
            const hook = new THREE.Mesh(
                new THREE.TorusGeometry(0.055, 0.024, 8, 12, Math.PI),
                redFestiveMat
            );
            hook.position.set(0.055, 0.42, 0);
            cane.add(hook);
            return cane;
        }

        // Función auxiliar para crear un duende navideño de la villa
        function createElf(tunicColor, hatColor) {
            const elf = new THREE.Group();
            const skinMat = new THREE.MeshStandardMaterial({ color: 0xfde2c8, roughness: 0.7 });
            const tunicMat = new THREE.MeshStandardMaterial({ color: tunicColor, roughness: 0.65 });
            const hatMat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.65 });
            const bootMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });

            // Cuerpo / túnica cónica de duende
            const body = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 10), tunicMat);
            body.position.y = 0.24;
            elf.add(body);

            // Cinturón dorado
            const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.04, 10), bootMat);
            belt.position.y = 0.22;
            elf.add(belt);
            const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.03), goldTrimMat);
            buckle.position.set(0, 0.22, 0.11);
            elf.add(buckle);

            // Cabeza
            const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 12), skinMat);
            head.position.y = 0.48;
            elf.add(head);

            // Gorro puntiagudo de duende con borde y pompón blanco
            const hatRim = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.025, 8, 14), whiteStripeMat);
            hatRim.rotation.x = Math.PI / 2;
            hatRim.position.y = 0.54;
            elf.add(hatRim);

            const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.28, 10), hatMat);
            hatCone.position.set(0.02, 0.68, -0.01);
            hatCone.rotation.z = -0.18;
            elf.add(hatCone);

            const pom = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), whiteStripeMat);
            pom.position.set(0.05, 0.81, -0.02);
            elf.add(pom);

            return elf;
        }

        // 1. Casitas de la Villa Navideña de los Duendes alrededor del paisaje
        const houseConfigs = [
            { angle: -2.65, dist: 7.4, w: 1.40, h: 1.08, d: 1.18, wall: 0x9a3412, roof: 0x991b1b },
            { angle: -2.18, dist: 8.4, w: 1.55, h: 1.25, d: 1.25, wall: 0x7c2d12, roof: 0x15803d },
            { angle: -1.68, dist: 7.8, w: 1.32, h: 1.00, d: 1.12, wall: 0xb45309, roof: 0xb91c1c },
            { angle: -1.22, dist: 8.9, w: 1.65, h: 1.32, d: 1.30, wall: 0x881337, roof: 0x166534 },
            { angle: -0.78, dist: 7.5, w: 1.35, h: 1.02, d: 1.15, wall: 0x78350f, roof: 0x991b1b },
            { angle:  0.85, dist: 8.6, w: 1.45, h: 1.15, d: 1.20, wall: 0x92400e, roof: 0x15803d },
            { angle:  1.75, dist: 8.8, w: 1.50, h: 1.20, d: 1.25, wall: 0x7f1d1d, roof: 0x166534 },
            { angle:  2.55, dist: 8.0, w: 1.38, h: 1.08, d: 1.16, wall: 0x6b3e26, roof: 0xb91c1c }
        ];

        houseConfigs.forEach((cfg, idx) => {
            const house = new THREE.Group();
            const wallMat = new THREE.MeshStandardMaterial({ color: cfg.wall, roughness: 0.85 });
            const roofMat = new THREE.MeshStandardMaterial({ color: cfg.roof, roughness: 0.78 });

            // Cuerpo principal de la casita de madera
            const body = new THREE.Mesh(new THREE.BoxGeometry(cfg.w, cfg.h, cfg.d), wallMat);
            body.position.y = cfg.h / 2;
            house.add(body);

            // Vigas decorativas en las esquinas
            for (let sx of [-1, 1]) {
                for (let sz of [-1, 1]) {
                    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, cfg.h, 0.08), frameMat);
                    pillar.position.set(sx * (cfg.w / 2), cfg.h / 2, sz * (cfg.d / 2));
                    house.add(pillar);
                }
            }

            // Techo empinado estilo casita de duendes con nieve mullida encima
            const roofH = cfg.h * 0.86;
            const roofGeom = new THREE.ConeGeometry(Math.max(cfg.w, cfg.d) * 0.86, roofH, 4);
            roofGeom.rotateY(Math.PI / 4);
            const roof = new THREE.Mesh(roofGeom, roofMat);
            roof.position.y = cfg.h + roofH / 2 - 0.04;
            house.add(roof);

            const snowRoofGeom = new THREE.ConeGeometry(Math.max(cfg.w, cfg.d) * 0.88, roofH * 0.94, 4);
            snowRoofGeom.rotateY(Math.PI / 4);
            const snowRoof = new THREE.Mesh(snowRoofGeom, snowMat);
            snowRoof.position.y = cfg.h + roofH / 2 + 0.04;
            house.add(snowRoof);

            // Estrellita dorada en la punta del techo de duende
            const roofTipStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), goldTrimMat);
            roofTipStar.position.y = cfg.h + roofH + 0.05;
            house.add(roofTipStar);

            // Tira de luces navideñas de colores bordeando el alero frontal y laterales
            const bulbsPerSide = 6;
            for (let b = 0; b <= bulbsPerSide; b++) {
                const frac = b / bulbsPerSide - 0.5;
                const bulbFront = new THREE.Mesh(eaveBulbGeom, eaveLightMats[(b + idx) % eaveLightMats.length]);
                bulbFront.position.set(frac * cfg.w * 1.08, cfg.h - 0.03, cfg.d * 0.56);
                house.add(bulbFront);

                const bulbSideL = new THREE.Mesh(eaveBulbGeom, eaveLightMats[(b + idx + 1) % eaveLightMats.length]);
                bulbSideL.position.set(-cfg.w * 0.56, cfg.h - 0.03, frac * cfg.d * 1.04);
                house.add(bulbSideL);

                const bulbSideR = new THREE.Mesh(eaveBulbGeom, eaveLightMats[(b + idx + 2) % eaveLightMats.length]);
                bulbSideR.position.set(cfg.w * 0.56, cfg.h - 0.03, frac * cfg.d * 1.04);
                house.add(bulbSideR);
            }

            // Chimenea con nieve y pequeño copo de humo cálido
            const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 0.24), chimneyMat);
            chimney.position.set(cfg.w * 0.24, cfg.h + roofH * 0.45, -cfg.d * 0.14);
            house.add(chimney);
            const chimneySnow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.28), snowMat);
            chimneySnow.position.set(cfg.w * 0.24, cfg.h + roofH * 0.45 + 0.31, -cfg.d * 0.14);
            house.add(chimneySnow);

            // Puerta navideña con corona verde y lazo rojo
            const door = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.48, 0.05), frameMat);
            door.position.set(0, 0.24, cfg.d / 2 + 0.01);
            house.add(door);

            const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.028, 8, 14), wreathMat);
            wreath.position.set(0, 0.34, cfg.d / 2 + 0.045);
            house.add(wreath);
            const wreathBow = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.03), redFestiveMat);
            wreathBow.position.set(0, 0.26, cfg.d / 2 + 0.06);
            house.add(wreathBow);

            // Dos bastones de caramelo flanqueando la entrada de la casita
            const leftCane = createCandyCane();
            leftCane.position.set(-0.26, 0, cfg.d / 2 + 0.18);
            house.add(leftCane);
            const rightCane = createCandyCane();
            rightCane.position.set(0.26, 0, cfg.d / 2 + 0.18);
            rightCane.rotation.y = Math.PI;
            house.add(rightCane);

            // Ventanas cálidas iluminadas con cruces de madera y repisa con nieve
            const winPositions = [
                { x: -cfg.w * 0.30, y: cfg.h * 0.56, z: cfg.d / 2 + 0.02, ry: 0 },
                { x:  cfg.w * 0.30, y: cfg.h * 0.56, z: cfg.d / 2 + 0.02, ry: 0 },
                { x:  cfg.w / 2 + 0.02, y: cfg.h * 0.56, z: 0, ry: Math.PI / 2 },
                { x: -cfg.w / 2 - 0.02, y: cfg.h * 0.56, z: 0, ry: Math.PI / 2 }
            ];
            winPositions.forEach((wp) => {
                const winGroup = new THREE.Group();
                const win = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.27, 0.03), warmWindowMat);
                winGroup.add(win);
                // Marco en cruz
                const barV = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.27, 0.045), frameMat);
                const barH = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.025, 0.045), frameMat);
                winGroup.add(barV, barH);
                // Repisa nevada
                const sill = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.04, 0.08), snowMat);
                sill.position.y = -0.15;
                winGroup.add(sill);

                winGroup.position.set(wp.x, wp.y, wp.z);
                winGroup.rotation.y = wp.ry;
                house.add(winGroup);
            });

            // Halo cálido emanando de la casita navideña
            const houseGlow = new THREE.Sprite(
                new THREE.SpriteMaterial({
                    map: windowGlowTex,
                    transparent: true,
                    opacity: 0.55,
                    blending: THREE.AdditiveBlending
                })
            );
            houseGlow.position.set(0, cfg.h * 0.58, cfg.d * 0.72);
            houseGlow.scale.set(1.85, 1.55, 1);
            house.add(houseGlow);

            // Un duendecito saludando frente a algunas casitas
            if (idx % 2 === 0) {
                const elf = createElf(idx % 4 === 0 ? 0x16a34a : 0xdc2626, idx % 4 === 0 ? 0xdc2626 : 0x16a34a);
                elf.position.set(cfg.w * 0.48, 0, cfg.d / 2 + 0.55);
                house.add(elf);
            }

            const x = Math.cos(cfg.angle) * cfg.dist;
            const z = Math.sin(cfg.angle) * cfg.dist;
            house.position.set(x, 0.02, z);
            // Orientar la fachada mirando hacia el árbol central
            house.lookAt(0, 0.02, 0);
            villageGroup.add(house);
        });

        // 2. Muñecos de nieve 3D con bufanda, sombrero, nariz de zanahoria y brazos de rama
        function createSnowman(scarfColor) {
            const sm = new THREE.Group();
            const coalMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
            const carrotMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 });
            const scarfMat = new THREE.MeshStandardMaterial({ color: scarfColor, roughness: 0.7 });
            const twigMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });

            // Tres bolas de nieve apiladas
            const base = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 16), snowMat);
            base.position.y = 0.28;
            sm.add(base);

            const torso = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), snowMat);
            torso.position.y = 0.72;
            sm.add(torso);

            const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 16), snowMat);
            head.position.y = 1.05;
            sm.add(head);

            // Bufanda navideña
            const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 8, 18), scarfMat);
            scarf.rotation.x = Math.PI / 2;
            scarf.position.y = 0.90;
            sm.add(scarf);

            const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.03), scarfMat);
            scarfTail.position.set(0.12, 0.79, 0.14);
            scarfTail.rotation.z = -0.25;
            sm.add(scarfTail);

            // Nariz de zanahoria
            const nose = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.17, 8), carrotMat);
            nose.rotation.x = Math.PI / 2;
            nose.position.set(0, 1.05, 0.21);
            sm.add(nose);

            // Ojos y botones de carbón
            const eyeGeom = new THREE.SphereGeometry(0.022, 8, 8);
            const leftEye = new THREE.Mesh(eyeGeom, coalMat);
            leftEye.position.set(-0.055, 1.10, 0.15);
            sm.add(leftEye);
            const rightEye = new THREE.Mesh(eyeGeom, coalMat);
            rightEye.position.set(0.055, 1.10, 0.15);
            sm.add(rightEye);

            for (let b = 0; b < 3; b++) {
                const btn = new THREE.Mesh(eyeGeom, coalMat);
                btn.position.set(0, 0.62 + b * 0.09, 0.23);
                sm.add(btn);
            }

            // Sombrero de copa
            const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.03, 14), coalMat);
            brim.position.y = 1.20;
            sm.add(brim);
            const topHat = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.24, 14), coalMat);
            topHat.position.y = 1.33;
            sm.add(topHat);
            const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.142, 0.04, 14), scarfMat);
            ribbon.position.y = 1.24;
            sm.add(ribbon);

            // Brazos de ramitas
            const armGeom = new THREE.CylinderGeometry(0.015, 0.018, 0.42, 6);
            const leftArm = new THREE.Mesh(armGeom, twigMat);
            leftArm.position.set(-0.30, 0.78, 0);
            leftArm.rotation.z = 0.95;
            sm.add(leftArm);
            const rightArm = new THREE.Mesh(armGeom, twigMat);
            rightArm.position.set(0.30, 0.78, 0);
            rightArm.rotation.z = -0.95;
            sm.add(rightArm);

            return sm;
        }

        const snowmanPlacements = [
            { x: -3.2, z: -2.4, scale: 1.05, scarf: 0xdc2626, lookX: 0, lookZ: 4 },
            { x:  3.3, z: -2.1, scale: 0.95, scarf: 0x16a34a, lookX: 0, lookZ: 4 },
            { x: -5.2, z:  1.4, scale: 1.0,  scarf: 0x2563eb, lookX: 0, lookZ: 2 },
            { x:  5.1, z:  1.8, scale: 0.9,  scarf: 0xdc2626, lookX: 0, lookZ: 2 }
        ];

        snowmanPlacements.forEach((sp) => {
            const sm = createSnowman(sp.scarf);
            sm.position.set(sp.x, 0.04, sp.z);
            sm.scale.setScalar(sp.scale);
            sm.lookAt(sp.lookX, 0.04, sp.lookZ);
            villageGroup.add(sm);
        });

        // 3. Pinos nevados de fondo y farolas cálidas en la villa
        const bgPineMat = new THREE.MeshStandardMaterial({ color: 0x0f4c29, roughness: 0.88 });
        const bgTrunkMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.9 });
        const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.4 });

        for (let i = 0; i < 18; i++) {
            const ang = (i / 18) * Math.PI * 2 + 0.15;
            const dist = 6.2 + (i % 3) * 2.2 + Math.random() * 1.4;
            const pine = new THREE.Group();
            const s = 0.7 + Math.random() * 0.75;

            const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.45, 7), bgTrunkMat);
            tr.position.y = 0.22;
            pine.add(tr);

            for (let lv = 0; lv < 3; lv++) {
                const cone = new THREE.Mesh(
                    new THREE.ConeGeometry(0.68 - lv * 0.16, 0.95 - lv * 0.12, 7),
                    bgPineMat
                );
                cone.position.y = 0.78 + lv * 0.52;
                pine.add(cone);

                // Copa ligeramente nevada
                const cap = new THREE.Mesh(
                    new THREE.ConeGeometry((0.68 - lv * 0.16) * 0.56, (0.95 - lv * 0.12) * 0.48, 7),
                    snowMat
                );
                cap.position.y = 0.78 + lv * 0.52 + (0.95 - lv * 0.12) * 0.28;
                pine.add(cap);
            }

            pine.position.set(Math.cos(ang) * dist, 0.02, Math.sin(ang) * dist);
            pine.scale.setScalar(s);
            villageGroup.add(pine);
        }

        // Farolas navideñas iluminando los caminos de nieve
        const lampAngles = [-2.4, -1.5, -0.5, 1.3, 2.2];
        lampAngles.forEach((ang) => {
            const dist = 5.6;
            const lamp = new THREE.Group();
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 1.45, 8), poleMat);
            pole.position.y = 0.72;
            lamp.add(pole);

            const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), warmWindowMat);
            bulb.position.y = 1.48;
            lamp.add(bulb);

            const halo = new THREE.Sprite(
                new THREE.SpriteMaterial({
                    map: windowGlowTex,
                    transparent: true,
                    opacity: 0.75,
                    blending: THREE.AdditiveBlending
                })
            );
            halo.position.y = 1.48;
            halo.scale.set(0.9, 0.9, 1);
            lamp.add(halo);

            lamp.position.set(Math.cos(ang) * dist, 0.03, Math.sin(ang) * dist);
            villageGroup.add(lamp);
        });

        parent.add(villageGroup);
    }

    function createBarkTexture() {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 256;
        const g = c.getContext('2d');
        g.fillStyle = '#3b2314';
        g.fillRect(0, 0, 128, 256);
        for (let i = 0; i < 160; i++) {
            g.fillStyle = i % 2 === 0 ? 'rgba(24, 13, 7, 0.45)' : 'rgba(92, 58, 33, 0.35)';
            g.fillRect(Math.random() * 128, Math.random() * 256, 2 + Math.random() * 5, 18 + Math.random() * 45);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    function createStarGeometry() {
        const shape = new THREE.Shape();
        const points = 5;
        const outerR = 0.42;
        const innerR = 0.18;
        for (let i = 0; i < points * 2; i++) {
            const r = i % 2 === 0 ? outerR : innerR;
            const angle = (i * Math.PI) / points + Math.PI / 2;
            const x = Math.cos(angle) * r;
            const y = Math.sin(angle) * r;
            if (i === 0) shape.moveTo(x, y);
            else shape.lineTo(x, y);
        }
        shape.closePath();

        const extrudeSettings = {
            depth: 0.12,
            bevelEnabled: true,
            bevelSegments: 3,
            steps: 1,
            bevelSize: 0.045,
            bevelThickness: 0.045
        };
        const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
        geom.center();
        return geom;
    }

    function getResponsiveCameraConfig() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const aspect = w / Math.max(1, h);
        if (aspect < 0.72) {
            // Celular vertical: árbol más abajo para dejar espacio amplio sobre la estrella al texto "¡Feliz Navidad!"
            return { z: 13.8, y: 4.55, lookY: 4.35 };
        } else if (aspect < 1.05) {
            // Tablet / pantalla cuadrada
            return { z: 12.2, y: 4.35, lookY: 4.2 };
        }
        // Escritorio panorámico: cielo superior despejado sobre la estrella
        return { z: 11.4, y: 4.2, lookY: 4.15 };
    }

    function initThreeScene() {
        if (threeRenderer) return;
        const container = document.getElementById('threeStage');
        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;

        threeScene = new THREE.Scene();
        threeScene.fog = new THREE.FogExp2(0x0a1529, 0.023);

        threeCamera = new THREE.PerspectiveCamera(44, width / height, 0.1, 80);
        const camCfg = getResponsiveCameraConfig();
        threeCamera.position.set(0, camCfg.y, camCfg.z);
        threeCamera.lookAt(0, camCfg.lookY, 0);

        threeRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
        threeRenderer.setSize(width, height);
        threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        threeRenderer.toneMapping = THREE.ACESFilmicToneMapping;
        threeRenderer.toneMappingExposure = 1.22;
        container.appendChild(threeRenderer.domElement);

        // Iluminación realista de noche invernal nevada
        const hemiLight = new THREE.HemisphereLight(0xc7e2ff, 0x1e3a5f, 0.88);
        threeScene.add(hemiLight);

        const keyLight = new THREE.DirectionalLight(0xfff4de, 1.05);
        keyLight.position.set(6, 11, 8);
        threeScene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.65);
        rimLight.position.set(-7, 6, -6);
        threeScene.add(rimLight);

        // Contenedor principal del mundo (suelo nevado, villa navideña, muñecos de nieve y árbol)
        worldRoot = new THREE.Group();
        threeScene.add(worldRoot);

        // Suelo cubierto de nieve fresca con suaves relieves y montículos
        const groundGeom = new THREE.PlaneGeometry(34, 34, 64, 64);
        groundGeom.rotateX(-Math.PI / 2);
        const gPos = groundGeom.attributes.position;
        for (let i = 0; i < gPos.count; i++) {
            const gx = gPos.getX(i);
            const gz = gPos.getZ(i);
            const dist = Math.hypot(gx, gz);
            // Zona plana suave bajo el árbol y montículos de nieve hacia la villa y el horizonte
            const drift = dist < 2.2
                ? Math.cos((dist / 2.2) * (Math.PI / 2)) * 0.10
                : (Math.sin(gx * 0.42) * Math.cos(gz * 0.42) * 0.22 + Math.sin(dist * 0.55) * 0.14);
            gPos.setY(i, drift);
        }
        groundGeom.computeVertexNormals();

        const groundMat = new THREE.MeshStandardMaterial({
            map: createSnowGroundTexture(),
            color: 0xeff6ff,
            roughness: 0.88,
            metalness: 0.04
        });
        const ground = new THREE.Mesh(groundGeom, groundMat);
        ground.position.y = -0.02;
        worldRoot.add(ground);

        // Villa navideña de fondo, casitas iluminadas, farolas y muñecos de nieve
        buildChristmasVillage(worldRoot);

        treeRoot = new THREE.Group();
        worldRoot.add(treeRoot);

        // 1. Semilla brillante inicial en la base
        seedGroup = new THREE.Group();
        const seedCore = new THREE.Mesh(
            new THREE.SphereGeometry(0.14, 20, 20),
            new THREE.MeshStandardMaterial({
                color: 0xfef08a,
                emissive: 0xf59e0b,
                emissiveIntensity: 2.2,
                roughness: 0.2
            })
        );
        seedGroup.add(seedCore);

        const seedHalo = new THREE.Sprite(
            new THREE.SpriteMaterial({
                map: createGlowTexture('#ffffff', 'rgba(253, 224, 71, 0.8)'),
                transparent: true,
                opacity: 0.9,
                blending: THREE.AdditiveBlending
            })
        );
        seedHalo.scale.set(0.95, 0.95, 1);
        seedGroup.add(seedHalo);
        seedGroup.position.set(0, 0.22, 0);
        treeRoot.add(seedGroup);

        // 2. Tronco con corteza realista y núcleo interior oscuro para dar densidad frondosa
        const trunkGeom = new THREE.CylinderGeometry(0.14, 0.24, 1.15, 14);
        trunkGeom.translate(0, 0.575, 0);
        const trunkMat = new THREE.MeshStandardMaterial({
            map: createBarkTexture(),
            roughness: 0.92,
            metalness: 0.05
        });
        trunkMesh = new THREE.Mesh(trunkGeom, trunkMat);
        trunkMesh.scale.set(1, 0.001, 1);
        treeRoot.add(trunkMesh);

        const innerCoreGeom = new THREE.ConeGeometry(TREE_MAX_RADIUS * 0.68, TREE_HEIGHT * 0.92, 24);
        innerCoreGeom.translate(0, TREE_BASE_Y + (TREE_HEIGHT * 0.92) / 2, 0);
        const innerCoreMat = new THREE.MeshStandardMaterial({
            color: 0x072b17,
            roughness: 0.95,
            metalness: 0.02
        });
        innerCoreMesh = new THREE.Mesh(innerCoreGeom, innerCoreMat);
        innerCoreMesh.scale.set(0.001, 0.001, 0.001);
        treeRoot.add(innerCoreMesh);

        // 3. Miles de pequeños ramos verdes de pino instanciados (follaje frondoso y natural)
        const isMobile = window.innerWidth < 640;
        const needleCount = isMobile ? 2200 : 3400;
        const needleGeom = createPineSprigGeometry();
        const needleMat = new THREE.MeshStandardMaterial({
            map: createPineSprigTexture(),
            alphaTest: 0.30,
            side: THREE.DoubleSide,
            roughness: 0.82,
            metalness: 0.04
        });

        needleInstancedMesh = new THREE.InstancedMesh(needleGeom, needleMat, needleCount);
        needleInstancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

        const dummy = new THREE.Object3D();
        const colorObj = new THREE.Color();
        // Tonos verdes pino más ricos y naturales para que las luces y adornos resalten mucho más
        const greens = [0x4ade80, 0x34d399, 0x22c55e, 0x52b788, 0x74c69d, 0x6ee7b7];

        needleData = [];
        for (let i = 0; i < needleCount; i++) {
            // Distribución ponderada hacia la base más ancha para densidad frondosa uniforme
            const p = 1 - Math.sqrt(Math.random());
            const maxR = radiusAt(p);
            // Anclaje controlado dentro del volumen para que las puntas terminen exactamente en surfaceRadiusAt(p)
            const r = maxR * (0.16 + 0.64 * Math.sqrt(Math.random()));
            const angle = Math.random() * Math.PI * 2;
            const y = TREE_BASE_Y + p * TREE_HEIGHT + (Math.random() - 0.5) * 0.14;

            const pos = new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
            dummy.position.copy(pos);

            // Orientar el ramo hacia afuera con ligera caída natural de pino
            const targetOut = new THREE.Vector3(
                Math.cos(angle) * (r + 1.0),
                y - 0.22 + (Math.random() - 0.5) * 0.24,
                Math.sin(angle) * (r + 1.0)
            );
            dummy.lookAt(targetOut);
            dummy.rotateZ((Math.random() - 0.5) * 0.85);

            const sprigTaper = 0.28 + (1 - p) * 0.72;
            const scaleBase = sprigTaper * (0.84 + Math.random() * 0.26);
            const quat = dummy.quaternion.clone();

            // Tinte natural suave sobre la textura verde del ramo
            colorObj.setHex(greens[Math.floor(Math.random() * greens.length)]);
            colorObj.offsetHSL(0, (Math.random() - 0.5) * 0.05, -0.06 + (Math.random() - 0.5) * 0.08);
            needleInstancedMesh.setColorAt(i, colorObj);

            needleData.push({ p, pos, quat, scaleBase });

            // Inicialmente ocultos (escala 0)
            dummy.scale.set(0.0001, 0.0001, 0.0001);
            dummy.updateMatrix();
            needleInstancedMesh.setMatrixAt(i, dummy.matrix);
        }
        needleInstancedMesh.instanceMatrix.needsUpdate = true;
        if (needleInstancedMesh.instanceColor) needleInstancedMesh.instanceColor.needsUpdate = true;
        treeRoot.add(needleInstancedMesh);

        // 4. Tira de luces navideñas con su cable 3D enrollado sobre la superficie del árbol y focos brillantes
        const cableSamplePoints = [];
        const cableSamples = 220;
        for (let i = 0; i <= cableSamples; i++) {
            cableSamplePoints.push(garlandPoint(i / cableSamples));
        }
        const cableCurve = new THREE.CatmullRomCurve3(cableSamplePoints);
        const cableTubularSegs = 260;
        garlandCableRadialSegs = 6;
        const cableGeom = new THREE.TubeGeometry(cableCurve, cableTubularSegs, 0.022, garlandCableRadialSegs, false);
        garlandCableTotalIndices = cableGeom.index ? cableGeom.index.count : 0;
        cableGeom.setDrawRange(0, 0);

        const cableMat = new THREE.MeshStandardMaterial({
            color: 0x09160e,
            roughness: 0.72,
            metalness: 0.28
        });
        garlandCableMesh = new THREE.Mesh(cableGeom, cableMat);
        treeRoot.add(garlandCableMesh);

        // Focos LED navideños resaltantes sobre la superficie exterior del cable
        const garlandCount = 148;
        const bulbGeom = new THREE.SphereGeometry(0.068, 12, 12);
        const socketGeom = new THREE.CylinderGeometry(0.025, 0.028, 0.05, 8);
        const socketMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });

        const bulbPalette = [
            { hex: 0xfff066, glow: 'rgba(254, 240, 138, 0.96)' }, // Dorado cálido brillante
            { hex: 0xff3b3b, glow: 'rgba(255, 75, 75, 0.94)' },   // Rojo navideño intenso
            { hex: 0x38bdf8, glow: 'rgba(56, 189, 248, 0.92)' },  // Azul hielo brillante
            { hex: 0x4ade80, glow: 'rgba(74, 222, 128, 0.92)' },  // Verde esmeralda
            { hex: 0xfbbf24, glow: 'rgba(251, 191, 36, 0.96)' },  // Ámbar cálido
            { hex: 0xf472b6, glow: 'rgba(244, 114, 182, 0.90)' }  // Fucsia festivo
        ];
        const bulbGlowTextures = bulbPalette.map((item) => createGlowTexture('#ffffff', item.glow));

        garlandMeshes = [];
        fairyBulbMaterials = [];
        for (let i = 0; i < garlandCount; i++) {
            const p = i / (garlandCount - 1);
            const pt = cableCurve.getPoint(p);
            // Empuja ligeramente cada foco hacia afuera del cable para que brille completamente libre
            const outDir = new THREE.Vector3(pt.x, 0, pt.z);
            if (outDir.lengthSq() > 0.0001) {
                outDir.normalize().multiplyScalar(0.045);
            }
            const palIdx = i % bulbPalette.length;
            const spec = bulbPalette[palIdx];

            const bulbGroup = new THREE.Group();
            bulbGroup.position.copy(pt).add(outDir);

            // Casquillo negro que une el foco al cable
            const socket = new THREE.Mesh(socketGeom, socketMat);
            socket.position.y = 0.024;
            bulbGroup.add(socket);

            // Foco brillante
            const mat = new THREE.MeshStandardMaterial({
                color: spec.hex,
                emissive: spec.hex,
                emissiveIntensity: 3.1,
                roughness: 0.1
            });
            const bulbMesh = new THREE.Mesh(bulbGeom, mat);
            bulbMesh.position.y = -0.032;
            bulbGroup.add(bulbMesh);

            // Halo resplandeciente para que cada luz destaque sobre los ramos verdes
            const glow = new THREE.Sprite(
                new THREE.SpriteMaterial({
                    map: bulbGlowTextures[palIdx],
                    transparent: true,
                    opacity: 0.95,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false
                })
            );
            glow.position.y = -0.032;
            glow.scale.set(0.56, 0.56, 1);
            bulbGroup.add(glow);

            bulbGroup.scale.set(0.0001, 0.0001, 0.0001);
            treeRoot.add(bulbGroup);
            garlandMeshes.push({ p, mesh: bulbGroup });
            fairyBulbMaterials.push({ mat, glow, phase: Math.random() * Math.PI * 2 });
        }

        // 5. Esferas navideñas brillantes (rojas, doradas, plateadas y azul zafiro) sobre la superficie exterior
        const ornamentCount = 86;
        const ornamentGeom = new THREE.SphereGeometry(0.13, 22, 22);
        const capGeom = new THREE.CylinderGeometry(0.032, 0.036, 0.046, 10);
        const capMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.92, roughness: 0.18 });

        const ornamentPalette = [
            { color: 0xef4444, emissive: 0x5c0b0b, metalness: 0.62, roughness: 0.16 }, // Rojo rubí brillante
            { color: 0xfbbf24, emissive: 0x4a2903, metalness: 0.85, roughness: 0.15 }, // Dorado reluciente
            { color: 0xf1f5f9, emissive: 0x293548, metalness: 0.88, roughness: 0.12 }, // Plateado espejo
            { color: 0xdc2626, emissive: 0x450a0a, metalness: 0.70, roughness: 0.18 }, // Carmesí
            { color: 0x3b82f6, emissive: 0x102854, metalness: 0.75, roughness: 0.16 }  // Azul festivo
        ];

        ornamentMeshes = [];
        for (let i = 0; i < ornamentCount; i++) {
            const p = 0.04 + (i / ornamentCount) * 0.88;
            const angle = i * 2.39996 + (Math.random() - 0.5) * 0.22; // Ángulo áureo para reparto armonioso
            // Ubicación exacta en la superficie exterior de las ramas
            const r = surfaceRadiusAt(p) + 0.04;
            const y = TREE_BASE_Y + p * TREE_HEIGHT;

            const spec = ornamentPalette[i % ornamentPalette.length];
            const mat = new THREE.MeshStandardMaterial({
                color: spec.color,
                emissive: spec.emissive,
                metalness: spec.metalness,
                roughness: spec.roughness
            });

            const group = new THREE.Group();
            const sphere = new THREE.Mesh(ornamentGeom, mat);
            group.add(sphere);

            const cap = new THREE.Mesh(capGeom, capMat);
            cap.position.y = 0.13;
            group.add(cap);

            group.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
            const targetScale = 0.80 + (1 - p) * 0.36;
            group.scale.set(0.0001, 0.0001, 0.0001);

            treeRoot.add(group);
            ornamentMeshes.push({ p, group, targetScale });
        }

        // 6. Estrella 3D amarilla radiante en la punta
        starGroup = new THREE.Group();
        const starMat = new THREE.MeshStandardMaterial({
            color: 0xfde047,
            emissive: 0xfacc15,
            emissiveIntensity: 1.85,
            metalness: 0.55,
            roughness: 0.18
        });
        const starMesh = new THREE.Mesh(createStarGeometry(), starMat);
        starGroup.add(starMesh);

        const starHalo = new THREE.Sprite(
            new THREE.SpriteMaterial({
                map: createGlowTexture('#ffffff', 'rgba(253, 224, 71, 0.75)'),
                transparent: true,
                opacity: 0.92,
                blending: THREE.AdditiveBlending
            })
        );
        starHalo.scale.set(1.9, 1.9, 1);
        starGroup.add(starHalo);

        starLight = new THREE.PointLight(0xfde047, 0, 9);
        starGroup.add(starLight);

        starGroup.position.set(0, TREE_BASE_Y + TREE_HEIGHT + 0.22, 0);
        starGroup.scale.set(0.0001, 0.0001, 0.0001);
        treeRoot.add(starGroup);

        // Onda expansiva 3D dorada alrededor de la estrella
        const ringGeom = new THREE.RingGeometry(0.18, 0.28, 40);
        const ringMat = new THREE.MeshBasicMaterial({
            color: 0xfef08a,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending
        });
        starShockwave = new THREE.Mesh(ringGeom, ringMat);
        starShockwave.position.set(0, TREE_BASE_Y + TREE_HEIGHT + 0.22, 0);
        treeRoot.add(starShockwave);

        // 7. Nieve 3D cayendo suavemente alrededor del árbol
        const snowTex = createGlowTexture('#ffffff', 'rgba(224, 242, 254, 0.55)');
        const snow3DCount = isMobile ? 260 : 440;
        const snow3DPositions = new Float32Array(snow3DCount * 3);
        snow3DVelocities = [];
        for (let i = 0; i < snow3DCount; i++) {
            snow3DPositions[i * 3] = (Math.random() - 0.5) * 14;
            snow3DPositions[i * 3 + 1] = Math.random() * 9.5;
            snow3DPositions[i * 3 + 2] = (Math.random() - 0.5) * 14;
            snow3DVelocities.push({
                vy: 0.012 + Math.random() * 0.02,
                swayAmp: 0.004 + Math.random() * 0.008,
                swayFreq: 0.6 + Math.random() * 1.1,
                phase: Math.random() * Math.PI * 2
            });
        }
        const snow3DGeom = new THREE.BufferGeometry();
        snow3DGeom.setAttribute('position', new THREE.BufferAttribute(snow3DPositions, 3));
        const snow3DMat = new THREE.PointsMaterial({
            color: 0xffffff,
            map: snowTex,
            size: 0.16,
            transparent: true,
            opacity: 0.85,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });
        snow3DPoints = new THREE.Points(snow3DGeom, snow3DMat);
        threeScene.add(snow3DPoints);

        // Eventos táctiles y de ratón para girar el árbol 3D y lanzar chispas al tocar
        const dom = threeRenderer.domElement;
        dom.addEventListener('pointerdown', (e) => {
            isDragging = true;
            prevPointerX = e.clientX;
            prevPointerY = e.clientY;
            pointerDownTime = performance.now();
        });
        window.addEventListener('pointermove', (e) => {
            if (!isDragging || !threeActive) return;
            const dx = e.clientX - prevPointerX;
            targetRotY += dx * 0.0085;
            prevPointerX = e.clientX;
            prevPointerY = e.clientY;
        });
        window.addEventListener('pointerup', (e) => {
            if (!isDragging) return;
            isDragging = false;
            if (threeActive && performance.now() - pointerDownTime < 220) {
                spawnSparkBurst(e.clientX, e.clientY, 18);
                const notes = ['C6', 'D6', 'E6', 'G6', 'A6'];
                playMagicNote(notes[Math.floor(Math.random() * notes.length)]);
            }
        });
        window.addEventListener('pointercancel', () => {
            isDragging = false;
        });
    }

    const _growthDummy = new THREE.Object3D();

    /**
     * Aplica la ola continua de crecimiento desde la base (0) hasta la punta (1)
     * para las ramitas instanciadas, el núcleo, la guirnalda y las esferas.
     */
    function applyTreeGrowth(progress) {
        const pClamped = Math.max(0, Math.min(1, progress));

        // Núcleo interior creciendo de abajo hacia arriba
        const coreScale = Math.max(0.001, pClamped);
        innerCoreMesh.scale.set(coreScale, coreScale, coreScale);

        // Ramitas instanciadas brotando en ola suave
        const band = 0.16;
        for (let i = 0; i < needleData.length; i++) {
            const nd = needleData[i];
            const local = Math.max(0, Math.min(1, (pClamped - nd.p * (1 - band)) / band));
            const s = local > 0 ? Math.pow(local, 0.65) * nd.scaleBase : 0.0001;

            _growthDummy.position.copy(nd.pos);
            _growthDummy.quaternion.copy(nd.quat);
            _growthDummy.scale.set(s, s, s);
            _growthDummy.updateMatrix();
            needleInstancedMesh.setMatrixAt(i, _growthDummy.matrix);
        }
        needleInstancedMesh.instanceMatrix.needsUpdate = true;

        // Cable 3D enrollándose de abajo hacia arriba
        if (garlandCableMesh && garlandCableTotalIndices > 0) {
            const step = garlandCableRadialSegs * 6;
            const drawCount = Math.floor((garlandCableTotalIndices * pClamped) / step) * step;
            garlandCableMesh.geometry.setDrawRange(0, drawCount);
        }

        // Focos luminosos a lo largo del cable
        for (let i = 0; i < garlandMeshes.length; i++) {
            const g = garlandMeshes[i];
            const local = Math.max(0, Math.min(1, (pClamped - g.p * 0.9) / 0.1));
            const s = local > 0 ? local : 0.0001;
            g.mesh.scale.set(s, s, s);
        }

        // Esferas navideñas con efecto rebote suave
        for (let i = 0; i < ornamentMeshes.length; i++) {
            const o = ornamentMeshes[i];
            const local = Math.max(0, Math.min(1, (pClamped - o.p * 0.88) / 0.12));
            const overshoot = local > 0 ? (local < 0.8 ? (local / 0.8) * 1.12 : 1.12 - ((local - 0.8) / 0.2) * 0.12) : 0.0001;
            const s = Math.max(0.0001, overshoot * o.targetScale);
            o.group.scale.set(s, s, s);
        }
    }

    function animateThree() {
        if (!threeActive) return;
        threeAnimId = requestAnimationFrame(animateThree);
        const t = performance.now() * 0.001;

        if (!isDragging) {
            targetRotY += autoRotateSpeed;
        }
        currentRotY += (targetRotY - currentRotY) * 0.08;
        if (worldRoot) {
            worldRoot.rotation.y = currentRotY;
            worldRoot.updateMatrixWorld(true);
        }

        // Giro suave de la estrella 3D
        if (starGroup && starGroup.scale.x > 0.05) {
            starGroup.rotation.y = t * 1.15;
        }

        // Parpadeo cálido y llamativo de la tira de luces navideñas
        for (let i = 0; i < fairyBulbMaterials.length; i++) {
            const item = fairyBulbMaterials[i];
            const pulse = 0.5 + 0.5 * Math.sin(t * 4.0 + item.phase);
            item.mat.emissiveIntensity = 2.2 + pulse * 2.0;
            if (item.glow) {
                item.glow.material.opacity = 0.72 + pulse * 0.28;
                const gs = 0.46 + pulse * 0.20;
                item.glow.scale.set(gs, gs, 1);
            }
        }

        // Animación de nieve 3D cayendo con balanceo natural alrededor del árbol
        if (snow3DPoints && snow3DVelocities.length > 0) {
            const posAttr = snow3DPoints.geometry.attributes.position;
            const arr = posAttr.array;
            for (let i = 0; i < snow3DVelocities.length; i++) {
                const v = snow3DVelocities[i];
                const idx = i * 3;
                arr[idx] += Math.sin(t * v.swayFreq + v.phase) * v.swayAmp;
                arr[idx + 1] -= v.vy;
                arr[idx + 2] += Math.cos(t * v.swayFreq * 0.8 + v.phase) * v.swayAmp;

                if (arr[idx + 1] < 0.05) {
                    arr[idx + 1] = 9.5;
                    arr[idx] = (Math.random() - 0.5) * 14;
                    arr[idx + 2] = (Math.random() - 0.5) * 14;
                }
            }
            posAttr.needsUpdate = true;
        }

        threeRenderer.render(threeScene, threeCamera);
    }

    function resizeThree() {
        if (!threeRenderer || !threeCamera) return;
        const container = document.getElementById('threeStage');
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        threeCamera.aspect = w / Math.max(1, h);
        threeCamera.updateProjectionMatrix();
        threeRenderer.setSize(w, h);

        const camCfg = getResponsiveCameraConfig();
        if (!movieTimeline || !movieTimeline.isActive()) {
            threeCamera.position.set(0, camCfg.y, camCfg.z);
            threeCamera.lookAt(0, camCfg.lookY, 0);
        }
    }

    /**
     * Ejecuta la película completa del árbol 3D con GSAP:
     * Semilla -> Tronco -> Crecimiento frondoso continuo -> Flor luminosa amarilla ->
     * Implosión en punto -> Explosión y aparición de la estrella 3D -> Controles finales.
     */
    function playTreeMovie() {
        initThreeScene();
        stopStarBloom();
        if (movieTimeline) movieTimeline.kill();

        const movieSceneEl = document.getElementById('movieScene');
        const finalHeader = document.getElementById('movieFinalHeader');
        const movieControls = document.getElementById('movieControls');
        const flashOverlay = document.getElementById('starFlashOverlay');

        movieSceneEl.classList.remove('hidden');
        movieSceneEl.classList.add('flex');

        threeActive = true;
        resizeThree();
        cancelAnimationFrame(threeAnimId);
        animateThree();

        // Resetear estados iniciales
        treeGrowthState.progress = 0;
        applyTreeGrowth(0);
        trunkMesh.scale.set(1, 0.001, 1);
        starGroup.scale.set(0.0001, 0.0001, 0.0001);
        starLight.intensity = 0;
        starShockwave.scale.set(0.2, 0.2, 0.2);
        starShockwave.material.opacity = 0;

        seedGroup.visible = true;
        seedGroup.position.set(0, 2.2, 0);
        seedGroup.scale.set(0.01, 0.01, 0.01);

        gsap.set(finalHeader, { opacity: 0, y: -18 });
        gsap.set(movieControls, { opacity: 0, y: 20, pointerEvents: 'none' });
        gsap.set(flashOverlay, { opacity: 0 });

        const camCfg = getResponsiveCameraConfig();
        threeCamera.position.set(0, 1.5, camCfg.z * 0.76);
        const lookTarget = { y: 0.7 };
        threeCamera.lookAt(0, lookTarget.y, 0);

        movieTimeline = gsap.timeline();

        // Fase 1: Caída y brillo de la semilla en el centro inferior
        movieTimeline.to(seedGroup.scale, { x: 1, y: 1, z: 1, duration: 0.45, ease: 'back.out(1.8)' }, 0.1);
        movieTimeline.to(seedGroup.position, { y: 0.22, duration: 0.85, ease: 'bounce.out' }, 0.15);
        movieTimeline.call(() => playMagicNote('G5'), null, 0.55);

        // Fase 2: Brote del tronco y cámara elevándose suavemente
        movieTimeline.to(seedGroup.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.35 }, 1.15);
        movieTimeline.call(() => { seedGroup.visible = false; }, null, 1.5);
        movieTimeline.to(trunkMesh.scale, { y: 1.05, duration: 0.85, ease: 'power2.out' }, 1.15);

        movieTimeline.to(threeCamera.position, {
            y: camCfg.y,
            z: camCfg.z,
            duration: 6.2,
            ease: 'power1.inOut'
        }, 1.3);
        movieTimeline.to(lookTarget, {
            y: camCfg.lookY,
            duration: 6.2,
            ease: 'power1.inOut',
            onUpdate: () => threeCamera.lookAt(0, lookTarget.y, 0)
        }, 1.3);

        // Fase 3: Ola continua y frondosa subiendo desde la base hasta la punta
        const growthStart = 1.9;
        const growthDuration = 5.4;
        movieTimeline.to(treeGrowthState, {
            progress: 1,
            duration: growthDuration,
            ease: 'power1.inOut',
            onUpdate: () => applyTreeGrowth(treeGrowthState.progress)
        }, growthStart);

        // Fase 4: Al llegar a la punta, florece la animación amarilla -> se contrae a un punto -> explota revelando la estrella 3D
        const bloomStart = growthStart + growthDuration + 0.15;
        movieTimeline.call(() => {
            playMagicNote('E6');
            triggerStarBloom(() => {
                // Callback exacto en el instante de la explosión (tras la implosión en punto amarillo)
                gsap.fromTo(flashOverlay, { opacity: 0.92 }, { opacity: 0, duration: 1.05, ease: 'power2.out' });

                // Aparición explosiva de la estrella 3D amarilla en la punta
                gsap.to(starGroup.scale, { x: 1, y: 1, z: 1, duration: 0.85, ease: 'elastic.out(1, 0.55)' });
                gsap.to(starLight, { intensity: 3.4, duration: 0.6, ease: 'power2.out' });

                // Onda expansiva 3D dorada
                starShockwave.scale.set(0.3, 0.3, 0.3);
                gsap.fromTo(starShockwave.material, { opacity: 0.95 }, { opacity: 0, duration: 1.1, ease: 'power2.out' });
                gsap.to(starShockwave.scale, { x: 6.5, y: 6.5, z: 6.5, duration: 1.1, ease: 'power2.out' });

                // Mostrar texto "¡Feliz Navidad!" arriba del árbol y controles inferiores
                gsap.to(finalHeader, { opacity: 1, y: 0, duration: 1.1, delay: 0.35, ease: 'power3.out' });
                gsap.to(movieControls, { opacity: 1, y: 0, duration: 0.9, delay: 0.7, ease: 'power2.out', pointerEvents: 'auto' });
            });
        }, null, bloomStart);
    }

    /* ==========================================================================
        7. TRANSICIONES E INTERACCIONES DE USUARIO
        ========================================================================== */
    const introSceneEl = document.getElementById('introScene');
    const movieSceneEl = document.getElementById('movieScene');
    const startMovieBtn = document.getElementById('startMovieBtn');
    const replayMovieBtn = document.getElementById('replayMovieBtn');
    const backToClockBtn = document.getElementById('backToClockBtn');
    const musicBtn = document.getElementById('musicBtn');
    const previewMidnightBtn = document.getElementById('previewMidnightBtn');

    musicBtn.addEventListener('click', toggleMusic);

    previewMidnightBtn.addEventListener('click', () => {
        simulateMidnight = !simulateMidnight;
        previewMidnightLabel.textContent = simulateMidnight ? 'Hora Real' : 'Simular 00:00';
        updateClock();
        if (simulateMidnight) {
            showToast('🎄 Simulando las 00:00 del 25 de diciembre');
            spawnFireworkRocket(fxCanvas.width * 0.5, fxCanvas.height * 0.22, 'heart');
        } else {
            showToast('🕒 Mostrando hora real de tu dispositivo');
        }
    });

    // Al hacer clic en "Haga clic aquí": desintegración -> fuegos artificiales -> película 3D del árbol
    startMovieBtn.addEventListener('click', async () => {
        startMovieBtn.disabled = true;
        await initAudio();
        if (!userMutedMusic) {
            startChristmasMusic(false);
        }
        playMagicNote('C6');

        const targets = Array.from(introSceneEl.querySelectorAll('.disintegrate-target'));
        disintegrateElementsToParticles(targets);

        gsap.to(targets, {
            opacity: 0,
            scale: 0.92,
            filter: 'blur(8px)',
            duration: 0.75,
            stagger: 0.08,
            ease: 'power2.in',
            onComplete: () => {
                introSceneEl.classList.add('hidden');
                // Espectáculo de fuegos artificiales por ~3.6 segundos antes de que brote la semilla
                startFireworkShow(3600, () => {
                    playTreeMovie();
                    startMovieBtn.disabled = false;
                });
            }
        });
    });

    replayMovieBtn.addEventListener('click', () => {
        stopStarBloom();
        if (movieTimeline) movieTimeline.kill();
        threeActive = false;
        cancelAnimationFrame(threeAnimId);
        movieSceneEl.classList.add('hidden');
        movieSceneEl.classList.remove('flex');

        startFireworkShow(3200, () => {
            playTreeMovie();
        });
    });

    backToClockBtn.addEventListener('click', () => {
        stopFireworkShow();
        stopStarBloom();
        if (movieTimeline) movieTimeline.kill();
        threeActive = false;
        cancelAnimationFrame(threeAnimId);

        movieSceneEl.classList.add('hidden');
        movieSceneEl.classList.remove('flex');
        introSceneEl.classList.remove('hidden');

        const targets = Array.from(introSceneEl.querySelectorAll('.disintegrate-target'));
        gsap.set(targets, { opacity: 1, scale: 1, filter: 'blur(0px)' });
        startMovieBtn.disabled = false;
        updateClock();
    });

    /* ==========================================================================
        8. MODAL INTERACTIVO (DEDICATORIA, REGALO SORPRESA Y FAROLILLOS)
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
    const giftResultText = document.getElementById('giftResultText');
    const wishForm = document.getElementById('wishForm');
    const wishInput = document.getElementById('wishInput');
    const lanternLayer = document.getElementById('lanternLayer');

    const giftMessages = [
        '🌟 Que esta Navidad llene tu hogar de paz, abrazos sinceros y alegría infinita.',
        '🎄 Que cada sueño que guardas en tu corazón florezca con luz propia en el nuevo año.',
        '✨ El mejor regalo es compartir momentos inolvidables con quienes más quieres. ¡Felices fiestas!',
        '🎁 Que nunca falten motivos para sonreír, salud para disfrutar y amor para compartir.',
        '🕊️ Que la estrella de Navidad guíe siempre tus pasos hacia la felicidad.'
    ];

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
            : 'https://tu-sitio-navidad.netlify.app/';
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
        const msg = giftMessages[Math.floor(Math.random() * giftMessages.length)];
        giftResultText.textContent = msg;
        giftResultText.classList.remove('hidden');
        playMagicNote('C6');
        spawnSparkBurst(window.innerWidth * 0.5, window.innerHeight * 0.5, 28);
    });

    wishForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = wishInput.value.trim();
        if (!text) {
            showToast('Escribe primero un deseo para tu farolillo.');
            return;
        }
        launchLantern(text);
        wishInput.value = '';
        closeModal();
        showToast('🏮 Tu deseo vuela hacia el cielo navideño');
        playMagicNote('A5');
    });

    function launchLantern(text) {
        const el = document.createElement('div');
        el.className = 'wish-lantern flex flex-col items-center';
        el.style.left = `${15 + Math.random() * 70}%`;
        el.style.setProperty('--drift', `${(Math.random() - 0.5) * 90}px`);
        el.innerHTML = `
            <div class="w-10 h-12 rounded-t-2xl rounded-b-lg bg-gradient-to-b from-amber-200 via-amber-400 to-orange-500 shadow-[0_0_24px_rgba(251,191,36,0.9)] flex items-center justify-center text-lg">
                🕯️
            </div>
            <span class="mt-1 px-2.5 py-0.5 rounded-full bg-slate-950/75 border border-amber-300/35 text-[11px] text-amber-100 max-w-[170px] truncate">
                ${text.replace(/</g, '&lt;').replace(/>/g, '&gt;')}
            </span>
        `;
        lanternLayer.appendChild(el);
        setTimeout(() => el.remove(), 8600);
    }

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