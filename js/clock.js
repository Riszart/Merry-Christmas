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
const previewAllowedByUrl = new URLSearchParams(window.location.search).get('preview') === '1';

function isPreviewButtonAvailable(isRealChristmas) {
    // Se muestra siempre que no sea Navidad, o si se fuerza con ?preview=1
    return !isRealChristmas || previewAllowedByUrl;
}

function updateClock() {
    const now = new Date();
    const isRealChristmas = (now.getMonth() === 11 && now.getDate() === 25);
    const isChristmasNow = simulateMidnight || isRealChristmas;

    // El botón de inicio solo se habilita desde las 00:00 del 25 de diciembre
    // (o al simular esa medianoche con el botón de vista previa).
    const christmasReached = simulateMidnight || (now.getMonth() === 11 && now.getDate() >= 25);
    if (startMovieBtn) {
        startMovieBtn.disabled = !christmasReached;
        startMovieBtn.title = christmasReached
            ? '¡Iniciar la experiencia navideña!'
            : 'Disponible a partir del 25 de diciembre a las 00:00';
    }

    // Mostrar u ocultar el botón de simulación según la fecha real
    if (previewMidnightBtn) {
        const showPreview = isPreviewButtonAvailable(isRealChristmas);
        // previewMidnightBtn.style.display = showPreview ? '' : 'none';
        if (!showPreview && simulateMidnight) {
            simulateMidnight = false;
            previewMidnightLabel.textContent = 'Simular 00:00';
        }
    }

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
            if (typeof gsap !== 'undefined') {
                gsap.fromTo(christmasBanner,
                    { opacity: 0, y: -18, scale: 0.9 },
                    { opacity: 1, y: 0, scale: 1, duration: prefersReducedMotion() ? 0.25 : 0.7, ease: 'back.out(1.6)' }
                );
            }
        }
        countdownText.textContent = '🎄 ¡Ya llegó la Navidad! Que disfrutes este día mágico.';
    } else {
        christmasBanner.classList.add('hidden');
        // Si ya pasó el 25 de diciembre, contar hacia el próximo año
        let targetYear = now.getFullYear();
        let christmasDate = new Date(targetYear, 11, 25, 0, 0, 0);
        if (now.getTime() >= christmasDate.getTime()) {
            targetYear += 1;
            christmasDate = new Date(targetYear, 11, 25, 0, 0, 0);
        }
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
