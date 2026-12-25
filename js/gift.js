/* ==========================================================================
    8. MODAL INTERACTIVO (DEDICATORIA + URL COMPARTIBLE Y TARJETA DE REGALO FESTIVA)
    ========================================================================== */
const interactiveModal = document.getElementById('interactiveModal');
const openInteractiveModalBtn = document.getElementById('openInteractiveModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const nameInput = document.getElementById('nameInput');
const messageInput = document.getElementById('messageInput');
const saveNameBtn = document.getElementById('saveNameBtn');
const shareUrlBox = document.getElementById('shareUrlBox');
const shareUrlInput = document.getElementById('shareUrlInput');
const copyShareUrlBtn = document.getElementById('copyShareUrlBtn');
const shareUrlBtn = document.getElementById('shareUrlBtn');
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
const downloadGiftBtn = document.getElementById('downloadGiftBtn');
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
let lastDecorBulbCount = 0;
let modalFocusTrap = null;
let giftFocusTrap = null;
let recipientName = '';
let customGiftMessage = '';

function storageRemove(key) {
    try { localStorage.removeItem(key); } catch (e) {}
}

function openModal() {
    interactiveModal.classList.remove('hidden');
    interactiveModal.classList.add('flex');
    modalFocusTrap = activateFocusTrap(interactiveModal, closeModal);
}

/**
 * Construye la URL personalizada con ?nombre=...&mensaje=... para compartirla por WhatsApp o redes.
 */
function buildPersonalizedUrl(name, message = customGiftMessage) {
    const clean = (name || '').trim();
    const cleanMessage = (message || '').trim();
    const hasHttpOrigin = window.location.protocol === 'http:' || window.location.protocol === 'https:';
    const baseUrl = hasHttpOrigin
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://feliz-navidad-riszart-daryl.netlify.app/';

    const params = [];
    if (clean) params.push(`nombre=${encodeURIComponent(clean)}`);
    if (cleanMessage) params.push(`mensaje=${encodeURIComponent(cleanMessage)}`);
    return params.length ? `${baseUrl}?${params.join('&')}` : baseUrl;
}

function updateShareUrlBox() {
    if (!shareUrlInput || !shareUrlBox) return;
    const val = (nameInput.value || '').trim();
    const msg = (messageInput ? messageInput.value : '').trim();
    if (val || msg) {
        shareUrlInput.value = buildPersonalizedUrl(val, msg);
        shareUrlBox.classList.remove('hidden');
        if (shareUrlBtn) shareUrlBtn.classList.toggle('hidden', typeof navigator.share !== 'function');
    } else {
        shareUrlBox.classList.add('hidden');
    }
}

/**
 * Aplica el nombre en ambos saludos (pantalla inicial y árbol 3D) y actualiza la caja del enlace compartible.
 */
function applyRecipientName(rawName, showNotification = false) {
    const val = (rawName || '').trim().slice(0, 28);
    recipientName = val;
    if (nameInput) nameInput.value = val;
    if (val) {
        const greeting = `¡Feliz Navidad, ${val}!`;
        if (movieTitleText) movieTitleText.textContent = greeting;
        if (introTitleText) introTitleText.textContent = greeting;
        storageSet('navidad_nombre', val);
        if (showNotification) {
            showToast(`✨ Saludo dedicado a ${val} y enlace generado`);
            playMagicNote('G5');
        }
    } else {
        if (movieTitleText) movieTitleText.textContent = '¡Feliz Navidad!';
        if (introTitleText) introTitleText.textContent = '¡Feliz Navidad!';
        storageRemove('navidad_nombre');
        if (showNotification) showToast('Saludo restablecido');
    }
    updateShareUrlBox();
    if (typeof giftCelebrationOverlay !== 'undefined' && giftCelebrationOverlay &&
        !giftCelebrationOverlay.classList.contains('hidden')) {
        updateGiftTitleOnly();
    }
}

function applyCustomMessage(rawMessage, showNotification = false) {
    const val = (rawMessage || '').trim().slice(0, 140);
    customGiftMessage = val;
    if (messageInput) messageInput.value = val;
    if (val) {
        storageSet('navidad_mensaje', val);
    } else {
        storageRemove('navidad_mensaje');
    }
    updateShareUrlBox();
    if (showNotification) {
        showToast(val ? '✨ Mensaje personalizado guardado' : 'Mensaje personalizado quitado');
    }
    if (showNotification && val) playMagicNote('E6');
}

function closeModal() {
    interactiveModal.classList.add('hidden');
    interactiveModal.classList.remove('flex');
    releaseFocusTrap(modalFocusTrap);
    modalFocusTrap = null;
}

function updateGiftTitleOnly() {
    if (!giftCardTitle) return;
    const recipient = recipientName || (nameInput.value || '').trim();
    giftCardTitle.textContent = recipient ? `¡Feliz Navidad, ${recipient}!` : '¡Feliz Navidad!';
}

/**
 * Construye las tiras de luces navideñas (arriba y abajo) y las esferas colgantes en toda la pantalla.
 * Se reconstruye si cambia el número de bombillas (móvil/escritorio) al redimensionar.
 */
function buildGiftScreenDecorations(force = false) {
    const bulbCount = window.innerWidth < 640 ? 12 : 22;
    if (!force && giftDecorBuilt && lastDecorBulbCount === bulbCount) return;
    giftDecorBuilt = true;
    lastDecorBulbCount = bulbCount;

    const lightColors = [
        { bg: '#ff3b3b', glow: 'rgba(255, 59, 59, 0.95)' },
        { bg: '#fde047', glow: 'rgba(253, 224, 71, 0.95)' },
        { bg: '#4ade80', glow: 'rgba(74, 222, 128, 0.95)' },
        { bg: '#38bdf8', glow: 'rgba(56, 189, 248, 0.95)' },
        { bg: '#fb923c', glow: 'rgba(251, 146, 60, 0.95)' },
        { bg: '#f472b6', glow: 'rgba(244, 114, 182, 0.95)' }
    ];

    const buildStrand = (container, isBottom) => {
        if (!container) return;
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

    if (!giftOrnamentsLayer) return;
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
    if (perfState.quality === 'low') return;
    setTimeout(() => {
        spawnFireworkRocket(fxCanvas.width * (0.30 + Math.random() * 0.40), fxCanvas.height * (0.12 + Math.random() * 0.28), shapes[Math.floor(Math.random() * shapes.length)]);
    }, 220);
}

function showNextGiftMessage() {
    const list = customGiftMessage ? [customGiftMessage, ...giftMessages] : giftMessages;
    currentGiftMsgIndex = (currentGiftMsgIndex + 1) % list.length;
    updateGiftTitleOnly();
    giftCardMessage.textContent = list[currentGiftMsgIndex];
}

// --- Descargar la tarjeta festiva como imagen PNG (Canvas nativo) ---
function wrapCanvasText(gctx, text, x, y, maxWidth, lineHeight, maxLines = 8) {
    const words = text.split(/\s+/);
    let line = '';
    let lines = 0;
    for (let i = 0; i < words.length; i++) {
        const test = line ? `${line} ${words[i]}` : words[i];
        if (gctx.measureText(test).width > maxWidth && line) {
            gctx.fillText(line, x, y);
            line = words[i];
            y += lineHeight;
            lines++;
            if (lines >= maxLines) break;
        } else {
            line = test;
        }
    }
    if (line && lines < maxLines) {
        gctx.fillText(line, x, y);
        y += lineHeight;
    }
    return y;
}

function downloadGiftCardImage() {
    const W = 1080;
    const H = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext('2d');
    if (!g) {
        showToast('No se pudo generar la imagen en este navegador.');
        return;
    }

    // Fondo degradado navideño
    const bg = g.createRadialGradient(W / 2, H * 0.18, 60, W / 2, H * 0.5, H * 0.9);
    bg.addColorStop(0, '#7f1d1d');
    bg.addColorStop(0.55, '#1e0e22');
    bg.addColorStop(1, '#0a1124');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // Copos de nieve decorativos
    for (let i = 0; i < 140; i++) {
        const x = Math.random() * W;
        const y = Math.random() * H;
        const r = 1.5 + Math.random() * 4;
        g.fillStyle = `rgba(255,255,255,${0.15 + Math.random() * 0.45})`;
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
    }

    // Marco dorado doble
    g.strokeStyle = 'rgba(253, 224, 71, 0.85)';
    g.lineWidth = 8;
    g.strokeRect(36, 36, W - 72, H - 72);
    g.strokeStyle = 'rgba(253, 224, 71, 0.35)';
    g.lineWidth = 2;
    g.strokeRect(56, 56, W - 112, H - 112);

    // Adorno superior
    g.textAlign = 'center';
    g.font = '700 84px "Cinzel", serif';
    g.fillStyle = '#fde047';
    g.fillText('🎄', W / 2, 220);

    g.font = '600 30px "Cinzel", serif';
    g.fillStyle = '#fef08a';
    g.fillText('✨ UN REGALO ESPECIAL PARA TI ✨', W / 2, 290);

    // Título
    g.font = '700 96px "Mountains of Christmas", "Cinzel", serif';
    const titleGrad = g.createLinearGradient(120, 0, W - 120, 0);
    titleGrad.addColorStop(0, '#fef08a');
    titleGrad.addColorStop(0.5, '#f87171');
    titleGrad.addColorStop(1, '#fde047');
    g.fillStyle = titleGrad;
    const title = giftCardTitle.textContent || '¡Feliz Navidad!';
    const titleLines = title.length > 18 ? title.split(', ') : [title];
    let ty = 420;
    titleLines.forEach((t) => {
        g.fillText(t, W / 2, ty);
        ty += 96;
    });

    // Caja del mensaje
    const boxX = 110;
    const boxY = 560;
    const boxW = W - 220;
    const boxH = 390;
    g.fillStyle = 'rgba(2, 6, 23, 0.55)';
    g.strokeStyle = 'rgba(253, 224, 71, 0.4)';
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(boxX, boxY, boxW, boxH, 36);
    g.fill();
    g.stroke();

    g.font = '400 36px "Inter", sans-serif';
    g.fillStyle = '#fefce8';
    const message = giftCardMessage.textContent || '';
    const msgLines = Math.max(1, Math.ceil(message.length / 38));
    const startY = boxY + (boxH - (msgLines - 1) * 54) / 2 - 6;
    wrapCanvasText(g, message, W / 2, startY, boxW - 100, 54, 6);

    // Firma
    g.font = '400 54px "Great Vibes", "Inter", cursive';
    g.fillStyle = '#fcd34d';
    g.fillText('Con los mejores deseos navideños', W / 2, 1085);

    g.font = '600 26px "Inter", sans-serif';
    g.fillStyle = 'rgba(253, 224, 71, 0.85)';
    g.fillText('Desarrollado por Riszart Daryl', W / 2, 1235);

    const finish = (blob) => {
        if (!blob) {
            showToast('No se pudo generar la imagen.');
            return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const safeName = (recipientName || 'Navidad').replace(/[^\wáéíóúñÁÉÍÓÚÑ -]/gi, '').trim().replace(/\s+/g, '-') || 'Navidad';
        a.download = `Feliz-Navidad-${safeName}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        showToast('🖼️ Tarjeta descargada. ¡Compártela!');
        playMagicNote('E6');
    };

    try {
        canvas.toBlob(finish, 'image/png');
    } catch (e) {
        showToast('No se pudo descargar la tarjeta.');
    }
}

function openGiftCelebration() {
    buildGiftScreenDecorations();
    currentGiftMsgIndex = -1;
    showNextGiftMessage();

    // Elevar temporalmente fxCanvas sobre el fondo del regalo para que los fuegos artificiales brillen en toda la pantalla
    fxCanvas.style.zIndex = '58';

    giftCelebrationOverlay.classList.remove('hidden');
    giftCelebrationOverlay.classList.add('flex');
    giftFocusTrap = activateFocusTrap(giftCelebrationOverlay, closeGiftCelebration);

    gsap.fromTo(giftMessageCard,
        { opacity: 0, scale: prefersReducedMotion() ? 1 : 0.78, y: prefersReducedMotion() ? 0 : 24 },
        { opacity: 1, scale: 1, y: 0, duration: prefersReducedMotion() ? 0.15 : 0.65, ease: 'back.out(1.6)' }
    );

    playStarExplosionSound();
    spawnSparkBurst(window.innerWidth * 0.5, window.innerHeight * 0.5, 42);
    launchGiftFireworkVolley();

    if (giftFireworkInterval) clearInterval(giftFireworkInterval);
    const intervalMs = perfState.quality === 'low' ? 1800 : 850;
    giftFireworkInterval = setInterval(() => {
        launchGiftFireworkVolley();
    }, intervalMs);
}

function closeGiftCelebration() {
    if (giftFireworkInterval) {
        clearInterval(giftFireworkInterval);
        giftFireworkInterval = null;
    }
    giftCelebrationOverlay.classList.add('hidden');
    giftCelebrationOverlay.classList.remove('flex');
    fxCanvas.style.zIndex = '25';
    releaseFocusTrap(giftFocusTrap);
    giftFocusTrap = null;
}

openInteractiveModalBtn.addEventListener('click', openModal);
closeModalBtn.addEventListener('click', closeModal);
interactiveModal.addEventListener('click', (e) => {
    if (e.target === interactiveModal) closeModal();
});

saveNameBtn.addEventListener('click', () => {
    applyRecipientName(nameInput.value, true);
    applyCustomMessage(messageInput ? messageInput.value : '', false);
});

nameInput.addEventListener('input', updateShareUrlBox);
if (messageInput) messageInput.addEventListener('input', updateShareUrlBox);

copyShareUrlBtn.addEventListener('click', async () => {
    if (!shareUrlInput.value) return;
    const ok = await copyText(shareUrlInput.value);
    if (ok) {
        showToast('📋 Enlace personalizado copiado. ¡Pégalo y envíalo!');
        playMagicNote('E6');
    } else {
        try {
            shareUrlInput.focus();
            shareUrlInput.select();
            shareUrlInput.setSelectionRange(0, 99999);
        } catch (e) {}
        showToast('Selecciona el enlace y cópialo manualmente.');
    }
});

if (shareUrlBtn) {
    shareUrlBtn.addEventListener('click', async () => {
        if (!shareUrlInput.value) return;
        const recipient = recipientName || (nameInput.value || '').trim();
        const title = recipient ? `¡Feliz Navidad, ${recipient}!` : '¡Feliz Navidad!';
        const text = customGiftMessage || '🎄 Te comparto esta sorpresa navideña en 3D.';
        try {
            if (typeof navigator.share === 'function') {
                await navigator.share({ title, text, url: shareUrlInput.value });
                playMagicNote('E6');
            }
        } catch (err) {
            // Usuario canceló o falló: no mostrar error intrusivo
        }
    });
}

openGiftBtn.addEventListener('click', () => {
    openGiftCelebration();
});

nextGiftMsgBtn.addEventListener('click', () => {
    showNextGiftMessage();
    playMagicNote('E6');
    launchGiftFireworkVolley();
    spawnSparkBurst(window.innerWidth * 0.5, window.innerHeight * 0.5, 26);
});

if (downloadGiftBtn) {
    downloadGiftBtn.addEventListener('click', downloadGiftCardImage);
}

closeGiftCardBtn.addEventListener('click', closeGiftCelebration);
giftCelebrationOverlay.addEventListener('click', (e) => {
    if (e.target === giftCelebrationOverlay) closeGiftCelebration();
});
