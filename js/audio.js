/* ==========================================================================
    2. MÚSICA DE FONDO EN MP3 Y EFECTOS SONOROS DE FUEGOS ARTIFICIALES (Tone.js)
    ========================================================================== */
const musicBtn = document.getElementById('musicBtn');
const musicIcon = document.getElementById('musicIcon');
const musicLabel = document.getElementById('musicLabel');

const MUSIC_VOLUME = 1;
let audioReady = false;
let isMusicPlaying = false;

let bgMusic = null;
let bgMusicFadeTimer = null;

// Tone.js se usa solo para los sonidos de explosiones y notas mágicas
let fxSynth = null;
let explosionVoices = [];
let explosionVoiceIndex = 0;
const EXPLOSION_VOICE_COUNT = 4;

function ensureBackgroundMusic() {
    if (bgMusic) return bgMusic;
    const el = document.getElementById('bgMusic');
    if (!el) return null;
    bgMusic = el;
    bgMusic.loop = true;
    bgMusic.preload = 'auto';
    return bgMusic;
}

function fadeBackgroundVolume(target, duration = 700) {
    const audio = ensureBackgroundMusic();
    if (!audio) return;
    if (bgMusicFadeTimer) clearInterval(bgMusicFadeTimer);
    const start = audio.volume;
    const startTime = performance.now();
    bgMusicFadeTimer = setInterval(() => {
        const t = Math.min(1, (performance.now() - startTime) / duration);
        audio.volume = Math.max(0, Math.min(1, start + (target - start) * t));
        if (t >= 1) {
            clearInterval(bgMusicFadeTimer);
            bgMusicFadeTimer = null;
        }
    }, 40);
}

/**
 * Desbloquea el audio de fondo dentro del gesto del usuario (necesario en móviles),
 * reproduciéndolo en silencio hasta que termine la secuencia de fuegos artificiales.
 */
function unlockBackgroundMusic() {
    const audio = ensureBackgroundMusic();
    if (!audio) return;
    try {
        audio.currentTime = 0;
        audio.volume = 0;
        const p = audio.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) {}
}

async function initAudio() {
    if (audioReady) return true;
    try {
        if (typeof Tone === 'undefined') return false;
        await Tone.start();

        const reverb = new Tone.Reverb({ decay: 2.4, wet: 0.35 }).toDestination();
        fxSynth = new Tone.PolySynth(Tone.Synth, {
            oscillator: { type: 'sine' },
            envelope: { attack: 0.01, decay: 0.2, sustain: 0.1, release: 0.6 }
        }).connect(reverb);
        fxSynth.volume.value = -12;

        // Voces de explosión tipo bomba: retumbo grave + estallido brillante + ruido de escombros
        explosionVoices = [];
        for (let i = 0; i < EXPLOSION_VOICE_COUNT; i++) {
            const boom = new Tone.MembraneSynth({
                pitchDecay: 0.12,
                octaves: 6,
                oscillator: { type: 'sine' },
                envelope: { attack: 0.001, decay: 0.9, sustain: 0, release: 1.0 }
            }).toDestination();
            boom.volume.value = -2;

            const crackFilter = new Tone.Filter({ type: 'lowpass', frequency: 7000, Q: 0.6 }).toDestination();
            const crack = new Tone.NoiseSynth({
                noise: { type: 'white' },
                envelope: { attack: 0.001, decay: 0.22, sustain: 0, release: 0.18 }
            }).connect(crackFilter);
            crack.volume.value = -4;

            const rumbleFilter = new Tone.Filter({ type: 'lowpass', frequency: 420, Q: 0.5 }).toDestination();
            const rumble = new Tone.NoiseSynth({
                noise: { type: 'brown' },
                envelope: { attack: 0.004, decay: 0.65, sustain: 0, release: 0.5 }
            }).connect(rumbleFilter);
            rumble.volume.value = -3;

            explosionVoices.push({ boom, crack, crackFilter, rumble });
        }

        audioReady = true;
        return true;
    } catch (err) {
        return false;
    }
}

/**
 * Inicia la música navideña de fondo (archivo navidad.mp3 en bucle con fundido suave).
 */
async function startChristmasMusic() {
    const audio = ensureBackgroundMusic();
    if (!audio) return false;
    if (isMusicPlaying) return true;

    isMusicPlaying = true;
    storageSet('navidad_music', 'on');
    musicIcon.textContent = '🔊';
    musicLabel.textContent = 'Sonando';

    try {
        if (audio.paused) {
            audio.currentTime = 0;
            audio.volume = 0;
            await audio.play();
        } else {
            // Ya venía reproduciéndose en silencio tras unlockBackgroundMusic()
            try { audio.currentTime = 0; } catch (e) {}
            audio.volume = 0;
            if (audio.paused) await audio.play();
        }
        fadeBackgroundVolume(MUSIC_VOLUME, 700);
        return true;
    } catch (err) {
        isMusicPlaying = false;
        musicIcon.textContent = '🎵';
        musicLabel.textContent = 'Música';
        return false;
    }
}

function stopChristmasMusic() {
    isMusicPlaying = false;
    storageSet('navidad_music', 'off');
    if (bgMusicFadeTimer) {
        clearInterval(bgMusicFadeTimer);
        bgMusicFadeTimer = null;
    }
    const audio = ensureBackgroundMusic();
    if (audio) {
        try {
            audio.pause();
            audio.currentTime = 0;
            audio.volume = 0;
        } catch (e) {}
    }
    musicIcon.textContent = '🎵';
    musicLabel.textContent = 'Música';
}

async function toggleMusic() {
    if (isMusicPlaying) {
        stopChristmasMusic();
        showToast('🔇 Música pausada');
    } else {
        const started = await startChristmasMusic();
        showToast(started ? '🎶 Música navideña activada' : 'No se pudo iniciar la música');
    }
}

function playMagicNote(note = 'E5') {
    if (!audioReady || !fxSynth) return;
    try {
        fxSynth.triggerAttackRelease(note, '8n');
    } catch (e) {}
}

function playFireworkPop() {
    if (!audioReady || explosionVoices.length === 0) return;
    try {
        const voice = explosionVoices[explosionVoiceIndex % explosionVoices.length];
        explosionVoiceIndex++;
        const t = Tone.now();
        const boomNotes = ['C1', 'D1', 'E1', 'G1', 'A1'];
        const note = boomNotes[Math.floor(Math.random() * boomNotes.length)];

        // Estallido seco inicial que barre de agudo a grave (como pólvora detonando)
        voice.crackFilter.frequency.cancelScheduledValues(t);
        voice.crackFilter.frequency.setValueAtTime(7500, t);
        voice.crackFilter.frequency.exponentialRampToValueAtTime(280, t + 0.38);
        voice.crack.triggerAttackRelease('8n', t, 1);

        // Retumbo grave de la bomba
        voice.boom.triggerAttackRelease(note, '2n', t, 1);

        // Cola de escombros/eco
        voice.rumble.triggerAttackRelease('4n', t, 0.95);
        voice.rumble.triggerAttackRelease('8n', t + 0.09, 0.45);
    } catch (e) {}
}

function playStarExplosionSound() {
    if (!audioReady || !fxSynth) return;
    try {
        fxSynth.triggerAttackRelease(['C5', 'E5', 'G5', 'C6', 'E6'], '2n');
    } catch (e) {}
}

musicBtn.addEventListener('click', toggleMusic);
