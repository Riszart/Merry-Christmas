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
let explosionVoices = [];
let explosionVoiceIndex = 0;
const EXPLOSION_VOICE_COUNT = 4;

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

async function startChristmasMusic() {
    const ok = await initAudio();
    if (!ok || isMusicPlaying) return false;
    isMusicPlaying = true;
    storageSet('navidad_music', 'on');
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
    return true;
}

function stopChristmasMusic() {
    isMusicPlaying = false;
    storageSet('navidad_music', 'off');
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
        const started = await startChristmasMusic();
        showToast(started ? '🎶 Música navideña activada' : 'No se pudo iniciar el audio');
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

