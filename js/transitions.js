/* ==========================================================================
    7. TRANSICIONES ENTRE PANTALLA INICIAL, FUEGOS ARTIFICIALES Y PELÍCULA 3D
    ========================================================================== */
startMovieBtn.addEventListener('click', async () => {
    if (startMovieBtn.disabled) return;
    startMovieBtn.disabled = true;

    // Si venía sonando música (p. ej. al volver del reloj), pausarla durante los fuegos artificiales
    if (typeof isMusicPlaying !== 'undefined' && isMusicPlaying) {
        stopChristmasMusic();
    }

    // Desbloquear el MP3 de fondo en silencio dentro del gesto del usuario (clave en móviles)
    unlockBackgroundMusic();

    // Preparar el audio (sin iniciar música) para los estruendos de los fuegos artificiales
    await initAudio();

    const targets = Array.from(document.querySelectorAll('.disintegrate-target'));
    disintegrateElementsToParticles(targets);

    gsap.to(targets, {
        opacity: 0,
        scale: prefersReducedMotion() ? 1 : 0.92,
        duration: prefersReducedMotion() ? 0.2 : 0.85,
        ease: 'power2.in',
        onComplete: () => {
            introScene.classList.add('hidden');
            // Fase 1: espectáculo de fuegos artificiales (~15 s) con sonido de explosiones
            startFireworkShow(10000, async () => {                          // tiempo de fuegos artificiales
                // Fase 2: terminaron los fuegos -> recién empieza la música y la película del árbol
                await startChristmasMusic();
                movieScene.classList.remove('hidden');
                movieScene.classList.add('flex');
                playTreeMovie();
                updateClock();
            });
        }
    });
});

replayMovieBtn.addEventListener('click', () => {
    stopYellowStarBloom();
    if (typeof isMusicPlaying !== 'undefined' && isMusicPlaying) {
        stopChristmasMusic();
    }
    // Desbloquear el MP3 de fondo en silencio durante los fuegos artificiales
    unlockBackgroundMusic();
    // Fuegos artificiales y después música + árbol
    startFireworkShow(2200, async () => {
        await startChristmasMusic();
        playTreeMovie();
    });
});

backToClockBtn.addEventListener('click', () => {
    stopFireworkShow();
    stopYellowStarBloom();
    if (typeof isMusicPlaying !== 'undefined' && isMusicPlaying) {
        stopChristmasMusic();
    }
    if (movieTimeline) movieTimeline.kill();

    movieScene.classList.add('hidden');
    movieScene.classList.remove('flex');
    introScene.classList.remove('hidden');

    const targets = Array.from(document.querySelectorAll('.disintegrate-target'));
    gsap.set(targets, { opacity: 1, scale: 1 });
    updateClock();
});

