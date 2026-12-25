/* ==========================================================================
    9. INICIALIZACIÓN AL CARGAR LA VENTANA
    ========================================================================== */

// Stub defensivo si GSAP no se pudo cargar desde CDN (evita errores en cascada)
const gsapWasMissing = (typeof gsap === 'undefined');
if (gsapWasMissing) {
    const chain = {
        to() { return chain; },
        fromTo() { return chain; },
        set() { return chain; },
        call() { return chain; },
        kill() {}
    };
    window.gsap = {
        to() { return chain; },
        fromTo() { return chain; },
        set() { return chain; },
        timeline() { return chain; },
        globalTimeline: { timeScale() { return this; } }
    };
}

function checkExternalLibraries() {
    const missing = [];
    if (typeof THREE === 'undefined') missing.push('Three.js (3D)');
    if (gsapWasMissing) missing.push('GSAP (animaciones)');
    if (typeof Tone === 'undefined') missing.push('Tone.js (audio)');
    const warning = document.getElementById('libWarning');
    if (missing.length > 0 && warning) {
        warning.classList.remove('hidden');
        warning.textContent = `⚠️ No se pudieron cargar algunos recursos: ${missing.join(', ')}. Comprueba tu conexión y recarga.`;
        return false;
    }
    return true;
}

function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
    navigator.serviceWorker.register('./sw.js').catch(() => {});
}

const handleResize = debounce(() => {
    resizeCanvas();
    resizeThree();
    // Reconstruir la decoración del regalo si cambió el número de bombillas (móvil/escritorio)
    if (typeof buildGiftScreenDecorations === 'function') {
        buildGiftScreenDecorations();
    }
}, 150);

window.addEventListener('resize', handleResize);
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) lastFxTime = performance.now();
});

window.addEventListener('load', function () {
    // Reducir el tiempo de las animaciones GSAP si el usuario prefiere menos movimiento
    if (prefersReducedMotion() && typeof gsap !== 'undefined' && gsap.globalTimeline) {
        gsap.globalTimeline.timeScale(3);
    }

    resizeCanvas();
    checkExternalLibraries();

    // Leer parámetros ?nombre=...&mensaje=... de la URL; si no hay, recuperar de localStorage
    try {
        const params = new URLSearchParams(window.location.search);
        const nombreParam = params.get('nombre');
        const mensajeParam = params.get('mensaje');

        const storedName = storageGet('navidad_nombre', '') || '';
        const storedMessage = storageGet('navidad_mensaje', '') || '';

        const finalName = (nombreParam !== null ? nombreParam : storedName).trim().slice(0, 28);
        const finalMessage = (mensajeParam !== null ? mensajeParam : storedMessage).trim().slice(0, 140);

        if (finalName) applyRecipientName(finalName, false);
        if (finalMessage) applyCustomMessage(finalMessage, false);
        updateShareUrlBox();
    } catch (e) {}

    updateClock();
    setInterval(updateClock, 1000);
    requestAnimationFrame(animateFx);

    // La secuencia de fuegos artificiales y la película del árbol solo comienzan
    // cuando el usuario pulsa el botón «Haga clic aquí» (no al cargar la página).

    // Restaurar preferencia de música: los navegadores exigen un gesto del usuario para reproducir audio
    if (storageGet('navidad_music', '') === 'on') {
        const resumeMusicOnGesture = async (e) => {
            // No adelantar la música al pulsar el botón de inicio: primero van los fuegos artificiales
            if (e && e.target && e.target.closest && e.target.closest('#startMovieBtn')) return;
            window.removeEventListener('pointerdown', resumeMusicOnGesture);
            window.removeEventListener('keydown', resumeMusicOnGesture);
            window.removeEventListener('touchstart', resumeMusicOnGesture);
            // No iniciar música si el botón de inicio está deshabilitado (botón de música oculto)
            if (startMovieBtn && startMovieBtn.disabled) return;
            await startChristmasMusic();
        };
        window.addEventListener('pointerdown', resumeMusicOnGesture, { passive: true });
        window.addEventListener('keydown', resumeMusicOnGesture);
        window.addEventListener('touchstart', resumeMusicOnGesture, { passive: true });
    }

    registerServiceWorker();
});
