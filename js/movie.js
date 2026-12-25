/* ==========================================================================
    6. SECUENCIA CINEMATOGRÁFICA DEL ÁRBOL (GSAP)
    ========================================================================== */
let movieTimeline = null;

function playTreeMovie() {
    if (typeof THREE === 'undefined') {
        showToast('⚠️ No se pudo cargar el motor 3D. Revisa tu conexión y recarga.');
        return;
    }
    initThreeScene();
    if (!threeInitialized) return;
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

