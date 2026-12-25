/* ==========================================================================
    1. UTILIDADES, RENDIMIENTO, ACCESIBILIDAD Y NOTIFICACIONES FLOTANTES
    ========================================================================== */
const toastEl = document.getElementById('toast');
let toastTimer = null;

function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.remove('opacity-0', '-translate-y-2');
    toastEl.classList.add('opacity-100', 'translate-y-0');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toastEl.classList.remove('opacity-100', 'translate-y-0');
        toastEl.classList.add('opacity-0', '-translate-y-2');
    }, 3000);
}

// --- Preferencias de movimiento y calidad gráfica adaptable ---
const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

function prefersReducedMotion() {
    return reduceMotionQuery.matches;
}

const perfState = {
    quality: 'high', // 'high' | 'medium' | 'low'
    frames: [],
    lastDowngrade: 0
};

if (prefersReducedMotion()) {
    perfState.quality = 'low';
} else if ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
           (navigator.deviceMemory && navigator.deviceMemory <= 4)) {
    perfState.quality = 'medium';
}

function fxCount(base) {
    const factor = perfState.quality === 'low' ? 0.4 : perfState.quality === 'medium' ? 0.7 : 1;
    return Math.max(1, Math.round(base * factor));
}

/**
 * Mide el rendimiento del bucle 3D y baja la calidad si los FPS caen de forma sostenida.
 */
function trackFramePerf(dtMs) {
    if (perfState.quality === 'low' || document.hidden) return;
    perfState.frames.push(dtMs);
    if (perfState.frames.length < 90) return;
    const avg = perfState.frames.reduce((a, b) => a + b, 0) / perfState.frames.length;
    perfState.frames = [];
    if (avg > 34 && performance.now() - perfState.lastDowngrade > 4000) {
        perfState.lastDowngrade = performance.now();
        perfState.quality = perfState.quality === 'high' ? 'medium' : 'low';
        if (typeof applyGraphicsQuality === 'function') {
            applyGraphicsQuality(perfState.quality);
        }
    }
}

// --- Utilidades generales ---
function debounce(fn, delay = 200) {
    let timer = null;
    return function debounced(...args) {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
    };
}

function storageGet(key, fallback = null) {
    try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : value;
    } catch (e) {
        return fallback;
    }
}

function storageSet(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (e) {}
}

async function copyText(text) {
    if (!text) return false;
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return true;
        }
    } catch (e) {}
    try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
    } catch (e) {
        return false;
    }
}

// --- Trampa de foco para modales accesibles ---
const activeFocusTraps = [];

function getFocusableElements(container) {
    if (!container) return [];
    return Array.from(container.querySelectorAll(
        'button:not([disabled]):not(.hidden), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter((el) => el.offsetParent !== null || el === document.activeElement);
}

function activateFocusTrap(container, onEscape) {
    const previous = document.activeElement;
    const trap = { container, previous, onEscape, handler: null };

    trap.handler = (e) => {
        if (activeFocusTraps[activeFocusTraps.length - 1] !== trap) return;
        if (e.key === 'Escape') {
            e.preventDefault();
            if (typeof onEscape === 'function') onEscape();
            return;
        }
        if (e.key !== 'Tab') return;
        const items = getFocusableElements(container);
        if (items.length === 0) {
            e.preventDefault();
            return;
        }
        const first = items[0];
        const last = items[items.length - 1];
        if (!container.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    };

    document.addEventListener('keydown', trap.handler);
    activeFocusTraps.push(trap);
    setTimeout(() => {
        if (activeFocusTraps.includes(trap)) {
            const items = getFocusableElements(container);
            (items[0] || container).focus();
        }
    }, 40);
    return trap;
}

function releaseFocusTrap(trap) {
    if (!trap) return;
    document.removeEventListener('keydown', trap.handler);
    const idx = activeFocusTraps.indexOf(trap);
    if (idx !== -1) activeFocusTraps.splice(idx, 1);
    if (trap.previous && typeof trap.previous.focus === 'function' && document.contains(trap.previous)) {
        try { trap.previous.focus(); } catch (e) {}
    }
}
