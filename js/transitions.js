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
        scale: prefersReducedMotion() ? 1 : 0.92,
        duration: prefersReducedMotion() ? 0.2 : 0.85,
        ease: 'power2.in',
        onComplete: () => {
            introScene.classList.add('hidden');
            // Espectáculo de fuegos artificiales antes de que crezca el árbol
            startFireworkShow(3300, () => {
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

