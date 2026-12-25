# 🎄 Merry-Christmas — Experiencia Navideña Cinematográfica

> *¡Feliz Navidad! — Experiencia Cinematográfica*  
> Desarrollado por **Riszart Daryl**

Tarjeta navideña interactiva de una sola página que combina un reloj en vivo, una película 3D generada en tiempo real con **Three.js**, animaciones cinematográficas con **GSAP**, música navideña de fondo en **MP3** (`navidad.mp3`), efectos de explosión sintetizados con **Tone.js**, y un regalo sorpresa con mensajes, fuegos artificiales y descarga de tarjeta.

Es **HTML, CSS y JavaScript puro** (sin frameworks, sin build obligatorio ni backend). Basta con servir la carpeta como sitio estático o abrir `index.html` en un navegador moderno.

---

## ✨ Funcionalidades

### 1. Pantalla inicial — Reloj en vivo
- Reloj en tiempo real con fecha en español (`es-ES`) y **cuenta regresiva** hacia las `00:00` del 25 de diciembre (si ya pasó el 25, cuenta para el año siguiente).
- Detección del **25 de diciembre / medianoche**: aparece el banner animado *«¡Feliz Navidad!»* con brillo y degradado animado.
- Botón **«🕛 Simular 00:00»** visible antes del 25 de diciembre; desde las `00:00` del 25 y hasta acabar el año queda deshabilitado/oculto (ya es temporada navideña real).
- Botón principal **«✨ Haga clic aquí»** para iniciar la experiencia: se habilita automáticamente desde las **00:00 del 25 de diciembre hasta las 00:00 del 1 de enero**; fuera de esa ventana permanece deshabilitado salvo que se abra un enlace personalizado con un nombre real en `?nombre=...` (ej. `?nombre=Riszart`; un `?nombre=` vacío no lo habilita) o se active «Simular 00:00» en pruebas.

### 2. Película 3D cinematográfica
Al cargar la página **no hay fuegos artificiales ni animación de la película**: toda la secuencia comienza únicamente cuando el usuario pulsa **«✨ Haga clic aquí»**.

Secuencia al pulsar **«✨ Haga clic aquí»**:

1. Los elementos de la pantalla inicial se **desintegran en partículas** (canvas 2D).
2. Suena durante **~15 segundos** una salva intensa de **fuegos artificiales notorios** con **sonido de explosiones tipo bomba** (estallido blanco con barrido de frecuencia, retumbo grave de pólvora y cola de escombros/eco, con voces superpuestas en Tone.js).
3. Al terminar los fuegos artificiales (y silenciarse sus explosiones), **recién empieza la música navideña** y arranca la película 3D a pantalla completa con cámara responsiva:

1. **Semilla brillante**: cae y rebota en el centro del escenario nevado.
2. **Crecimiento continuo del árbol**: copa de ramas verdes, tronco con textura de corteza, guirnalda, luces LED y esferas navideñas, con paneo cinematográfico de cámara.
3. **Flor luminosa amarilla**: florece en la punta del árbol en canvas 2D con pétalos, órbitas y destellos.
4. **Implosión y explosión**: la flor implosiona en un punto y estalla con flash a pantalla completa, revelando la **estrella 3D amarilla** y su luz dinámica.
5. **Título final y controles**:
   - 🔁 **Repetir Animación**
   - 🎁 **Regalo y Saludo** (abre el modal interactivo)
   - 🕛 **Ver Reloj** (regresa a la pantalla inicial)

**Escenario 3D construido por código** (sin modelos externos): suelo nevado y nieve 3D, villa de duendes con casas iluminadas, muñecos de nieve, duendes, pinos, farolas, árbol realista y estrella final.

**Interacción**: arrastra para girar la escena; haz **clic en el árbol/escenario** para lanzar chispas, un pulso de luces y una nota musical.

### 3. Modal interactivo — Dedicar y compartir
- **Nombre del destinatario** (máx. 28 caracteres): se aplica a los títulos de la pantalla inicial y de la película 3D.
- **Mensaje personalizado opcional** (máx. 140 caracteres): aparece como primer mensaje del regalo.
- Genera un **enlace compartible** con `?nombre=...&mensaje=...`.
- Botón **📋 Copiar** (con `navigator.clipboard` y fallback) y botón **📤 Compartir** (`navigator.share`) en navegadores compatibles.
- El nombre y el mensaje se **recuerdan en `localStorage`** para próximas visitas.

### 4. Regalo sorpresa navideño
- **Tiras de luces parpadeantes** arriba y abajo (12 bombillas en móvil, 22 en escritorio).
- **Esferas navideñas colgantes** en los bordes.
- Tarjeta con borde dorado, título personalizado y **5 mensajes navideños** rotativos (+ el mensaje personalizado si existe) con **🎆 Otro Mensaje**.
- **🖼️ Descargar Tarjeta**: genera y descarga un PNG navideño con el saludo y el mensaje actuales (Canvas nativo, sin librerías).
- **Fuegos artificiales continuos** con formas de corazón, doble anillo, crisantemo y círculo.
- Cierre con **✕ Cerrar Regalo**, clic en el fondo o tecla `Escape`.

### 5. Música y sonido (MP3 + Tone.js)
- **Música navideña de fondo**: archivo `navidad.mp3` (Jingle Bells interpretado por la United States Air Force Band of Mid-America, dominio público vía Wikimedia Commons) en bucle, con fundido de entrada y volumen suave (`0.55`). Mucho más estable en celulares que el sintetizador anterior.
- Para evitar bloqueos de autoplay en móviles, el MP3 se **desbloquea en silencio dentro del clic** del botón «Haga clic aquí» y suena a volumen audible recién cuando terminan los fuegos artificiales.
- Botón **🎵 Música** para activar/desactivar; **solo aparece cuando el botón «Haga clic aquí» está habilitado** (enlace con `?nombre=...` o simulación). Se recuerda la preferencia y se reanuda tras el primer gesto del usuario si estaba activada y el inicio está habilitado.
- **Tone.js se conserva intacto solo para los fuegos artificiales** (voces con MembraneSynth + NoiseSynth blanco y marrón, filtro con barrido y capas de eco), notas mágicas y estallido de la estrella. Los fuegos artificiales de la introducción suenan sin música y, al terminar, esta comienza con la película del árbol.

### 6. Efectos 2D globales (canvas `#fxCanvas`)
- Nieve, fuegos artificiales con física, partículas de desintegración, flor luminosa amarilla y chispas interactivas.

### 7. Accesibilidad, rendimiento y robustez
- **Metadatos Open Graph / Twitter** + `og-image.png` para una vista previa atractiva al compartir el enlace, favicon e icono.
- **`prefers-reduced-motion`**: CSS con animaciones desactivadas y JS con menos partículas, sin giro automático y película acelerada.
- **Pausa de bucles** de canvas y render 3D cuando la pestaña está oculta o la escena no se ve.
- **Calidad gráfica adaptativa**: límite de `devicePixelRatio` (1.5), detección de dispositivos modestos y bajada automática de calidad si caen los FPS.
- **Modales accesibles**: `role="dialog"`, `aria-modal`, trampa de foco con `Tab`, cierre con `Escape` y restauración del foco.
- **CDN con SRI** (`integrity` + `crossorigin`) y **fallback automático** a jsDelivr si falla cdnjs; aviso visible si falta alguna librería.
- **Tailwind compilado localmente** (`tailwind.css`), sin depender del CDN de Tailwind.
- **PWA básica**: `manifest.json` + service worker `sw.js` con caché offline de la app y recursos ya visitados.
- Notificaciones flotantes (**toast**) en lugar de `alert`/`confirm`.

---

## 🧰 Tecnologías

| Tecnología | Uso |
|---|---|
| **HTML5 / CSS3** | Estructura y estilos (`index.html`, `style.css`) |
| **Tailwind CSS 3.4.16** | Utilidades de diseño, compiladas en `tailwind.css` |
| **Three.js r128** (CDN + SRI) | Escena 3D WebGL |
| **GSAP 3.12.5** (CDN + SRI) | Timeline de la película y animaciones de UI |
| **Tone.js 14.8.49** (CDN + SRI) | Efectos de explosión, notas mágicas y estallido |
| **MP3 nativo (`navidad.mp3`)** | Música navideña de fondo en bucle |
| **Canvas 2D** | Nieve, fuegos artificiales, partículas, flor y tarjeta PNG |
| **Google Fonts** | `Cinzel`, `Great Vibes`, `Inter`, `Mountains of Christmas` |

---

## 📁 Estructura del proyecto

```
navidad/
├── index.html            # Escenas, modales, regalo y metadatos
├── tailwind.css          # Tailwind compilado (generado)
├── style.css             # Estilos base, animaciones, reduced-motion
├── manifest.json         # Manifiesto PWA
├── sw.js                 # Service worker (caché offline)
├── icon.svg              # Favicon / icono PWA
├── og-image.png          # Imagen para Open Graph / Twitter
├── navidad.mp3           # Música navideña de fondo (~3.2 MB, bucle)
├── js/
│   ├── utils.js          # Toast, rendimiento, copiar, almacenamiento, focus trap
│   ├── audio.js          # MP3 de fondo y SFX de explosiones con Tone.js
│   ├── fx.js             # Canvas 2D: nieve, fuegos, partículas, flor
│   ├── clock.js          # Reloj, cuenta regresiva y simulación 00:00
│   ├── scene3d.js        # Escena Three.js (villa, árbol, estrella, calidad)
│   ├── movie.js          # Timeline GSAP de la película del árbol
│   ├── transitions.js    # Transiciones pantalla inicial ↔ película
│   ├── gift.js           # Modal, enlace personalizado, regalo y descarga PNG
│   └── main.js           # Inicialización, parámetros URL, PWA y música
├── tests/
│   └── smoke.mjs         # Smoke test estático sin dependencias
└── README.md
```

Los módulos son scripts clásicos cargados en orden de dependencia; comparten el ámbito global y funcionan tanto por HTTP como en local sin bundler.

---

## 🚀 Cómo usar

### Ejecución local
Se recomienda servir por HTTP (necesario para el enlace compartible, service worker y `navigator.share`):

```bash
python3 -m http.server 8080
```

Abre `http://localhost:8080`.

### Parámetros de URL
- `?nombre=María` — saluda automáticamente a esa persona.
- `?mensaje=...` — muestra un mensaje personalizado en el regalo.
Ejemplo: `http://localhost:8080/?nombre=María&mensaje=Que%20tengas%20una%20Navidad%20mágica`

### Compartir un saludo personalizado
1. Completa la película y pulsa **🎁 Regalo y Saludo**.
2. Escribe el nombre y, si quieres, un mensaje; pulsa **Aplicar**.
3. Copia o comparte el enlace generado. Al abrirlo se aplicarán automáticamente nombre y mensaje.

### Recompilar Tailwind (si cambias clases en HTML/JS)
`tailwind.css` ya está generado. Si añades nuevas utilidades Tailwind:

```bash
cat > /tmp/tw.config.js <<'EOF'
module.exports = {
  content: ['./index.html', './js/**/*.js'],
  theme: { extend: {} },
  plugins: []
};
EOF
printf '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n' > /tmp/tw.input.css
npx --yes tailwindcss@3.4.16 -c /tmp/tw.config.js -i /tmp/tw.input.css -o tailwind.css --minify
```

### Ejecutar el smoke test
Comprueba archivos, sintaxis JS, IDs referenciados, SRI/fallbacks, manifest, APP_SHELL del service worker y ausencia de `alert`/`confirm`:

```bash
node tests/smoke.mjs
```

---

## 📝 Notas
- La música solo suena tras una interacción del usuario (política de autoplay); el MP3 se desbloquea en silencio al pulsar «Haga clic aquí» y se escucha tras los fuegos artificiales.
- La primera carga necesita conexión a internet para CDN (GSAP, Three.js, Tone.js) y Google Fonts; después el service worker permite uso offline de los recursos ya cacheados.
- Requiere soporte de **WebGL** para la escena 3D (si no está disponible, se muestra un aviso).
- Despliegue de referencia: `https://feliz-navidad-riszart-daryl.netlify.app/`. Si despliegas en otro dominio, actualiza las URLs absolutas de `og:image`, `og:url`, `twitter:image` y la URL base de respaldo en `buildPersonalizedUrl`.
