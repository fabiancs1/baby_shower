# Trivia + Ruleta del Baby Shower 🚢

Juego en vivo: los invitados responden trivia desde su celular y todo se
proyecta en tiempo real en la TV.

## Nuevo look: retro 8-bit 🕹️
Todo el sitio ahora tiene estética de "ventanas de escritorio" pixel art: barras de título tipo `NOMBRE.EXE`, bordes gruesos, sombras duras, y una fuente pixel para los encabezados.

## Creador de mini-avatar
Al registrarse, cada invitado arma su propio avatar pixel antes de escribir su nombre:
- Elige **Niño / Niña** (cambia el color de la ropita)
- Elige uno de **3 peinados**: corto, largo o rizado
- Ve una vista previa en vivo mientras decide

El avatar se dibuja con código (no son imágenes subidas), así que no agrega peso a la página, y aparece automáticamente en la lista de invitados de la TV, en el ranking y en las predicciones.

**Invitados (`index.html`)**
1. Se registran con su nombre
2. Llenan una **encuesta rápida de predicciones** (cuánto pesará el bebé, qué nombre le hubiera quedado mejor, etc. — editable en `shared-data.js`)
3. Llegan a un **menú** donde ven los juegos disponibles y esperan a que el anfitrión active uno
4. Cuando el anfitrión activa un juego, su pantalla cambia sola (sin refrescar)
5. Pueden cambiar su nombre o salir en cualquier momento desde el ícono de perfil (arriba a la izquierda)

**Anfitrión (`host.html`, proyectado en la TV)**
1. Ve la lista de invitados conectados en tiempo real, con opción de quitar a alguien
2. Elige qué juego activar desde un **menú de tarjetas** (Trivia / Ruleta) — se puede volver al menú en cualquier momento
3. Puede revisar el **panel de predicciones** para ver lo que cada invitado respondió, agrupado por pregunta
4. Controla la trivia pregunta por pregunta, con temporizador automático de 20s
5. Gira una **ruleta real** con física de desaceleración, sonido de clics y confeti al parar

## Archivos
- `index.html` + `player.js` → página que abren los invitados (celular)
- `host.html` + `host.js` → panel que proyectas en la TV (lo controlas tú)
- `shared-data.js` → **aquí editas** preguntas de trivia, retos, encuesta de predicciones y el título del evento
- `firebase-config.js` → aquí pegas tus claves de Firebase (paso 1)
- `styles.css` → estilos y animaciones, no hace falta tocarlo
- `effects.js` → confeti, sonidos y avatares (no hace falta tocarlo, pero debe subirse igual)

## Novedades de esta versión
- **Arreglado:** ya no hace falta refrescar para ver la encuesta de predicciones — ahora es un requisito real: el invitado no puede pasar al menú hasta enviarla, sin importar lo que esté pasando en el juego en ese momento.
- **Nueva categoría de trivia: ⚽ Fútbol** (Messi, Ronaldo y datos generales), en el mismo estilo 8-bit. El anfitrión ahora elige entre dos trivias (Bebé / Fútbol) desde la TV, además de la ruleta.
- Confeti al responder correcto y al terminar la trivia (en el celular y en la TV)
- Sonidos sutiles de acierto/error/fanfarria (se generan solos, no necesitan archivos de audio)
- Transiciones suaves entre pantallas
- Fondo animado con barquito, anclas y burbujas
- Ruleta de retos ahora es una rueda giratoria real con segmentos de colores que se detiene exactamente en el reto elegido
- Cada invitado tiene un avatar náutico automático (según su nombre)
- **Lista de invitados conectados** en la TV, con botón para quitar a alguien si se equivocó de nombre o se unió por error
- **"Terminar trivia ahora"**: botón para el anfitrión si quiere cortar la trivia antes de la última pregunta
- **Dos formas de reiniciar** al final: "jugar otra ronda" (mismos invitados, puntajes en 0) o "reiniciar todo" (borra invitados también)
- Los invitados pueden **cambiar su nombre** o **salir del juego** ellos mismos desde su celular (botones en la pantalla de espera y en la de fin del juego)
- **Botón de silenciar** 🔊/🔇 en la esquina superior (TV y celular), se recuerda entre sesiones
- **Código QR automático** en la TV para que los invitados escaneen y entren sin escribir el link, más un botón de "copiar link"
- **Temporizador de 20 segundos por pregunta** con barra visual sincronizada entre la TV y los celulares — si nadie revela antes, se muestra la respuesta sola
- Cada invitado ve su **posición en el ranking** ("Vas en el puesto #3 de 12") después de cada pregunta, no solo al final

## Organización de archivos
Se recomienda dejar todo en la raíz del repositorio (como ya lo tienes funcionando) — es lo más simple para GitHub Pages y evita romper los links relativos entre archivos. Si en algún momento quieres organizarlo en carpetas (`/css`, `/js`), se puede, pero hay que actualizar las rutas en los `<script>` y `<link>` de `index.html` y `host.html`; dado que ya tienes el link funcionando, no lo recomiendo por ahora.

## Paso 1 — Crear el proyecto de Firebase (gratis, 5 min)

1. Ve a https://console.firebase.google.com y entra con tu cuenta de Google.
2. Clic en **"Crear un proyecto"**, ponle un nombre (ej. `babyshower-juego`) y continúa (puedes desactivar Google Analytics, no lo necesitas).
3. En el menú lateral, ve a **Compilación → Realtime Database** → **Crear base de datos**.
   - Elige la región más cercana.
   - Selecciona **"Iniciar en modo de prueba"** (así los celulares pueden escribir sin loguearse — es temporal, solo para el evento).
4. Ve a **⚙️ Configuración del proyecto** (ícono de engranaje arriba a la izquierda) → pestaña **General**.
5. Baja hasta **"Tus apps"** → clic en el ícono `</>` (Web) → ponle un nombre → **Registrar app**.
6. Firebase te muestra un bloque `firebaseConfig = { ... }`. Copia esos valores.

## Paso 2 — Pegar tus claves

Abre `firebase-config.js` y reemplaza cada `"PEGA_AQUI..."` con lo que copiaste de Firebase. Guarda el archivo.

## Paso 3 — Personalizar preguntas y retos

Abre `shared-data.js` y edita:
- `EVENT_TITLE`: el título que se ve en la TV y en el celular
- `TRIVIA_CATEGORIES`: aquí están las dos trivias (`bebe` y `futbol`). Cada una tiene `name`, `icon` y `questions` (4 opciones y `correct` = índice 0-3 de la respuesta correcta). Puedes editar las preguntas existentes, agregar más, o incluso crear una tercera categoría copiando el formato y agregándola también en `GAMES`.
- `RETOS`: la lista de retos de la ruleta, agrega/quita los que quieras.
- `QUESTION_SECONDS`: cuántos segundos dura cada pregunta antes de revelarse sola (por defecto 20).
- `SURVEY_QUESTIONS`: las preguntas de la encuesta de predicciones que ven los invitados al registrarse.

## Paso 4 — Subir a GitHub Pages

1. Crea un repositorio nuevo en GitHub (puede ser público).
2. Sube estos archivos a la raíz del repositorio (arrastrarlos en la web de GitHub funciona).
3. Ve a **Settings → Pages** del repositorio → en "Source" elige la rama `main` y carpeta `/root` → **Save**.
4. En 1-2 minutos tu sitio queda en:
   `https://tu-usuario.github.io/tu-repositorio/`

## Paso 5 — El día del evento

- **Tú (anfitrión)**: abre en tu celular o laptop
  `https://tu-usuario.github.io/tu-repositorio/host.html`
  y proyéctalo en la TV (por cable HDMI, Chromecast o AirPlay).
- **Invitados**: entran a
  `https://tu-usuario.github.io/tu-repositorio/index.html`
  (comparte el link o genera un QR gratis en https://www.qr-code-generator.com pegando ese link).
- Cuando todos se hayan unido, en el panel de la TV presiona **"Empezar trivia"**.
- Por cada pregunta: espera a que respondan → **"Mostrar respuesta"** → **"Siguiente pregunta"**.
- Al terminar, se muestra la tabla de posiciones automáticamente.
- La pestaña **"Ruleta de retos"** la puedes usar en cualquier momento, independiente de la trivia.

## Notas
- El modo de prueba de Firebase expira en 30 días — para un evento único no hay problema, pero si quieres reutilizar el proyecto después, ajusta las reglas de la base de datos.
- Si quieres reiniciar puntajes para practicar antes del evento, usa el botón **"Reiniciar juego"** en la pantalla final.
- Todo es gratis dentro del plan Spark de Firebase, más que suficiente para una fiesta.
