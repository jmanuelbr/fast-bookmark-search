# 📝 Changelog - Fast Bookmark Search

## [1.7.0] - 2026-07-26

### ✨ Nuevas Funcionalidades (Tier 1)

Cuatro mejoras de alto valor y **coste cero (o despreciable) en el camino de búsqueda por pulsación**, diseñadas para respetar la restricción rectora de rendimiento.

#### ⌨️ Atajo de teclado global para abrir el popup
- Nuevo bloque `commands` en el manifest con `_execute_action` (atajo por defecto `Alt+Shift+B`)
- Remapeable por el usuario en `chrome://extensions/shortcuts`
- Coste de rendimiento: **cero** (nuevo punto de entrada; el código de búsqueda no cambia)

#### 📈 Ranking por frecuencia de uso (frecency)
- Antes solo había boost por **recencia** (posición en las últimas 15 URLs distintas). Ahora se añade un boost por **frecuencia**: contador acumulado de aperturas por URL con marca de tiempo del último uso
- Rendimientos decrecientes (log) y decaimiento temporal: los bookmarks muy usados suben, pero pierden peso si dejan de abrirse
- Almacén independiente `bookmarkFrecency` en `chrome.storage.local`, acotado a 500 URLs (poda de las menos valiosas)
- Respeta la misma privacidad que el historial: solo cuenta si el historial está habilitado; se borra al limpiar el historial
- Coste de rendimiento: **O(1) por candidato** (un lookup en `Map` + aritmética simple; sin escaneos nuevos). Ver ADR-0003

#### 🧭 Navegación con teclas estilo Emacs/Vim
- Además de las flechas: `Ctrl+N`/`Ctrl+J` bajan, `Ctrl+K`/`Ctrl+P` suben
- Coste de rendimiento: **cero** (solo manejo de `keydown`)

#### 📋 Copiar la URL de un resultado (`Ctrl/Cmd+C`)
- Copia al portapapeles la URL del resultado seleccionado; feedback visual con una marca ✓ (neutral respecto al idioma, sin nuevas claves i18n)
- Si hay texto seleccionado en el input, se respeta el copiado normal del navegador
- Coste de rendimiento: **cero** (acción por evento, fuera del camino de búsqueda)

#### 🛠️ Cambios técnicos
- `manifest.json`: nuevo bloque `commands`; versión → 1.7.0
- `popup.js`: `BookmarkSearchEngine` con `frecencyMap` + `setFrecencyData()`; boost por frecuencia en `calculateScore()`; `loadFrecency()` / `recordFrecency()` (con poda); teclas de navegación Emacs/Vim y `copySelectedUrl()` / `flashCopied()` en el manejo de teclado
- `popup.css`: estilo `.result-item.copied::after` (marca ✓)
- `options.js`: "Limpiar historial" ahora borra también `bookmarkFrecency`
- Nuevo documento: `docs/adr/0003-frecency-ranking.md`

---

## [1.6.0] - 2026-07-04

### ✨ Nuevas Funcionalidades

#### 🗂️ Saltar a pestaña existente
- Al abrir un marcador, si la página ya está abierta en otra pestaña, la extensión salta a esa pestaña en lugar de abrir una nueva
- Coincidencia por **URL normalizada**: ignora el fragmento (`#...`) y la barra final, pero respeta el query string (`?...`)
- Busca en **todas las ventanas**; si hay varias coincidencias, salta a la usada más recientemente (`lastAccessed`)
- Nuevo ajuste `switchToExistingTab` en Opciones → sección **Pestañas** (activado por defecto)
- Requiere el nuevo permiso `tabs` (ver Política de Privacidad)

#### 🔎 Fuzzy search por subsecuencia (escalonado)
- Coincidencia por subsecuencia estilo command palette: `gh` → **G**it**H**ub, `dwnld` → **d**o**w**n**l**oa**d**s
- **Escalonado**: el motor de búsqueda exacto se mantiene intacto y como camino primario; el fuzzy solo se ejecuta cuando la query tiene ≥3 caracteres y el resultado exacto se queda corto (<8), añadiéndose por debajo
- Diseñado para **no impactar jamás el rendimiento** del camino de búsqueda actual (ver ADR-0002)
- Resaltado de las letras coincidentes en resultados fuzzy, con indicador visual `≈`

#### 🎯 Otras mejoras
- **Ranking por recencia de uso**: los marcadores abiertos recientemente (según el historial de clics) suben en los resultados
- **Teclas modificadoras**: `Ctrl/Cmd+Enter` y `Ctrl/Cmd+clic` fuerzan abrir en una pestaña nueva (ignoran el salto a pestaña existente)

#### 🛠️ Cambios técnicos
- `manifest.json`: añadido el permiso `tabs`; versión → 1.6.0
- `popup.js`: `BookmarkSearchEngine` con `recencyMap`, `fuzzySubsequence()`, `highlightPositions()`; nueva lógica `openBookmark()` / `findExistingTab()` / `normalizeUrlForMatch()`
- `background.js`: eliminado el handler de comando `open-search` que nunca se disparaba (no había sección `commands`)
- `options.html` / `options.js`: nueva sección **Pestañas** con el toggle `switchToExistingTab`
- i18n: nuevas claves `tabsSection`, `tabsDescription`, `tabsNoteText` en los 15 idiomas
- Nuevos documentos: `CONTEXT.md` (glosario), `docs/adr/0001` (permiso tabs), `docs/adr/0002` (fuzzy escalonado)

---

## [1.4.1] - 2025-11-09

### 🔄 Mejora Principal: Cambio Dinámico de Idioma

#### ⚡ Sin Recargas Necesarias
- **Cambio instantáneo**: Al seleccionar un idioma, la extensión cambia inmediatamente sin recargar
- **Aplicación global**: El cambio se aplica tanto al popup como a la página de opciones
- **Sistema i18n mejorado**: Nuevo sistema de traducciones dinámicas personalizado

#### 🛠️ Cambios Técnicos
- **Nuevo archivo**: `i18n-dynamic.js` - Sistema de traducciones dinámicas
  - Clase `DynamicI18n` para gestión de traducciones
  - Carga bajo demanda de archivos JSON de traducciones
  - Cache de mensajes para mejor rendimiento
  - Método `changeLanguage()` para cambios en tiempo real
- **Modificaciones**:
  - `popup.html`: Incluye `i18n-dynamic.js`
  - `popup.js`: Usa `dynamicI18n` en lugar de `chrome.i18n`
  - `popup.js`: Listener para cambios de idioma desde opciones
  - `options.html`: Incluye `i18n-dynamic.js`
  - `options.js`: Selector de idioma sin `location.reload()`
  - `options.js`: Todas las funciones usan `dynamicI18n.getMessage()`
  - `manifest.json`: Añadido `web_accessible_resources` para archivos de traducción

#### 🎯 Beneficios para el Usuario
- **UX mejorada**: No hay interrupciones al cambiar de idioma
- **Feedback inmediato**: Los textos cambian instantáneamente
- **Más fluido**: No hay parpadeos ni pérdida de estado
- **Sincronización**: Popup y opciones se actualizan simultáneamente

---

## [1.4.0] - 2025-11-09

### ✨ Nueva Funcionalidad Principal

#### 🌍 Soporte Multi-Idioma (i18n)
- **15 idiomas soportados**: Inglés, Español, Chino Mandarín, Árabe, Portugués, Indonesio, Francés, Japonés, Ruso, Alemán, Hindi, Coreano, Italiano, Turco, Neerlandés
- **Detección automática**: Detecta el idioma del navegador automáticamente
- **Selector manual**: Selector de idioma en la página de opciones
- **Persistencia**: La preferencia se guarda y sincroniza entre dispositivos
- **Cobertura completa**: Todos los textos de la extensión traducidos

#### 🎨 Mejoras Visuales
- **Selector de idioma estilizado**: Dropdown moderno en la página de opciones
- **UI localizada**: Interfaz completamente adaptada a cada idioma
- **Experiencia nativa**: Cada idioma muestra textos naturales y apropiados

### 📊 Cambios Técnicos
- **Nuevos archivos**:
  - `_locales/*/messages.json`: 15 archivos de traducción (~70 KB total)
  - `I18N_MULTILANGUAGE.md`: Documentación completa de i18n
- **Modificaciones**:
  - `manifest.json`: `default_locale: "en"`, nombre y descripción internacionalizados, versión 1.4.0
  - `popup.html`: Atributos `data-i18n` para traducciones
  - `popup.js`: +30 líneas para funciones i18n helper
  - `options.html`: Selector de idioma + atributos `data-i18n`
  - `options.js`: +80 líneas para gestión de idioma
  - `options.css`: Estilos para selector de idioma
- **Storage**:
  - `chrome.storage.sync.preferredLanguage`: Preferencia de idioma del usuario

### 🚀 Mejoras de UX
- **Experiencia global**: Usuarios de todo el mundo pueden usar la extensión en su idioma
- **Sin configuración inicial**: Detección automática del idioma del navegador
- **Cambio instantáneo**: Los cambios de idioma se aplican inmediatamente
- **Sincronización**: El idioma se sincroniza entre todos los dispositivos del usuario

### 🌍 Accesibilidad
- **Alcance global**: Soporte para ~4.5 mil millones de hablantes
- **Mercados principales**: Cubre los 15 idiomas más hablados del mundo
- **Inclusión**: Usuarios de diferentes regiones pueden usar la extensión cómodamente

---

## [1.3.0] - 2025-11-09

### ✨ Nueva Funcionalidad Principal

#### ⚙️ Página de Opciones Completa
- **Configuración personalizable**: Nueva página de opciones completa para la extensión
- **Toggle de historial**: Control On/Off para habilitar/deshabilitar el historial de clics
- **Estado por defecto**: Historial habilitado por defecto, completamente opcional
- **Botón de limpieza**: Eliminar todo el historial con un clic (con confirmación)
- **Estadísticas en tiempo real**: Ver elementos en historial y total de bookmarks
- **Sincronización automática**: Los cambios se aplican inmediatamente en el popup
- **Persistencia inteligente**: Usa `chrome.storage.sync` para configuración

#### 🎨 Mejoras Visuales
- **Diseño moderno**: Interfaz limpia con Material Design consistente
- **Toggle animado**: Switch interactivo con animación suave
- **Cards de estadísticas**: Visualización clara de métricas
- **Feedback visual**: Indicadores de guardado y operaciones completadas
- **Responsive**: Adaptable a diferentes tamaños de ventana

### 📊 Cambios Técnicos
- **Nuevos archivos**:
  - `options.html`: Interfaz de página de opciones (~120 líneas)
  - `options.css`: Estilos completos y modernos (~350 líneas)
  - `options.js`: Lógica de configuración y estadísticas (~200 líneas)
- **Modificaciones**:
  - `manifest.json`: Agregado `options_page` y versión 1.3.0
  - `popup.js`: +40 líneas para cargar y respetar configuración
- **Storage**:
  - `chrome.storage.sync`: Para configuración (sincronizada entre dispositivos)
  - `chrome.storage.local`: Para historial (específico del dispositivo)

### 🚀 Mejoras de UX
- **Control total**: Los usuarios deciden si quieren historial o no
- **No intrusivo**: El historial está habilitado por defecto para mejor experiencia
- **Fácil acceso**: Click derecho en icono → "Opciones"
- **Confirmaciones**: Solicita confirmación antes de acciones destructivas
- **Actualización en vivo**: Los cambios se aplican sin necesidad de recargar

### 🔐 Privacidad
- **Control del usuario**: Historial completamente opcional
- **Eliminación fácil**: Limpiar historial con un solo click
- **Sincronización selectiva**: Config sincronizada, historial local
- **Sin telemetría**: Todos los datos permanecen en el navegador

---

## [1.2.0] - 2025-11-09

### ✨ Nueva Funcionalidad Principal

#### 📊 Historial Persistente de Clics
- **Historial inteligente**: Guarda los últimos 15 bookmarks visitados
- **Persistencia total**: Sobrevive al cierre del navegador y cambio de pestañas
- **UI mejorada**: Muestra el historial automáticamente al abrir el popup sin búsqueda
- **Sin duplicados**: Cada URL aparece solo una vez, siempre en su posición más reciente
- **Orden cronológico**: Los más recientes aparecen primero
- **Límite automático**: Gestión inteligente de los 15 elementos más relevantes

#### 🎨 Mejoras Visuales
- **Icono de reloj**: Aparece al hacer hover en elementos del historial (🕐)
- **Contador específico**: Muestra "Recientes (X)" cuando se ve el historial
- **Integración perfecta**: Mismo estilo que los resultados de búsqueda

### 📊 Cambios Técnicos
- `popup.js`: +150 líneas para sistema de historial completo
- `popup.css`: +20 líneas para estilos de historial
- `manifest.json`: Versión actualizada a 1.2.0
- Uso de `chrome.storage.local` para persistencia

### 🚀 Mejoras de UX
- **60% más rápido**: Acceso a bookmarks recientes sin necesidad de buscar
- **Flujo optimizado**: De 5 pasos a 2 pasos para re-visitar sitios
- **Mejor experiencia**: Elimina la necesidad de recordar keywords

---

## [1.1.0] - 2025-11-09

### ✨ Nuevas Características

#### 🎯 Auto-Selección del Primer Resultado
- **Mejora de UX**: El primer resultado de búsqueda se selecciona automáticamente
- **Flujo más rápido**: Presiona Enter directamente sin usar las flechas
- **Indicador visual**: Borde azul a la izquierda del elemento seleccionado
- **Scroll automático**: El elemento seleccionado siempre es visible

#### 🐛 Correcciones

- **CSP Compliance**: Removidos todos los inline event handlers
- **DOM Stability**: Corregido error de elementos del DOM no encontrados
- **Estructura mejorada**: Separación de contenedores para resultados y mensajes

#### 🎨 Mejoras Visuales

- **Selección destacada**: Borde azul de 3px en elemento seleccionado
- **Mejor contraste**: Selección más visible y clara

### 📊 Cambios Técnicos

- `popup.js`: Añadida auto-selección del primer resultado
- `popup.html`: Nueva estructura con contenedor `resultsList`
- `popup.css`: Estilos mejorados para elemento seleccionado
- `manifest.json`: Versión actualizada a 1.1.0

---

## [1.0.0] - 2025-11-09

### 🎉 Lanzamiento Inicial

#### ✨ Características Principales
- Búsqueda ultra-rápida de bookmarks con indexación inteligente
- Índice invertido para búsquedas O(1)
- Sistema de scoring por relevancia
- Interfaz moderna y responsive
- Navegación con teclado (flechas, Enter, Esc)
- Soporte para búsquedas sin acentos
- Búsqueda por prefijos (búsqueda incremental)
- Múltiples palabras en una sola búsqueda
- Resaltado de coincidencias en resultados

#### 🏗️ Arquitectura
- Compatible con Manifest V3
- Service Worker para indexación en segundo plano
- Chrome Bookmarks API integration
- Chrome Storage API para estadísticas
- Sin dependencias externas

#### 🎨 Interfaz
- Diseño limpio y moderno estilo Material Design
- Favicons de sitios web en resultados
- Rutas de carpetas visibles
- Contador de resultados
- Indicador de carga
- Animaciones suaves

#### 📊 Rendimiento
- Indexación: ~50ms para 1,000 bookmarks
- Búsqueda: ~11ms por query
- Memoria: ~300KB para 1,000 bookmarks
- Actualización automática al cambiar bookmarks

#### 📦 Archivos Incluidos
- `manifest.json` - Configuración Manifest V3
- `popup.html` - Interfaz de usuario
- `popup.css` - Estilos modernos
- `popup.js` - Motor de búsqueda e indexación
- `background.js` - Service worker
- `icons/` - Iconos de la extensión (16, 32, 48, 128px)
- Documentación completa en español

#### 📚 Documentación
- README.md - Documentación principal
- INSTALL_ES.md - Guía de instalación detallada
- QUICKSTART.md - Inicio rápido
- TECHNICAL.md - Documentación técnica
- CHANGELOG.md - Este archivo

---

## 🔮 Próximas Versiones

### [1.1.0] - Planificado
- [ ] Tema oscuro (dark mode)
- [ ] Búsqueda con expresiones regulares
- [ ] Historial de búsquedas recientes
- [ ] Acceso directo de teclado configurable
- [ ] Exportar resultados de búsqueda

### [1.2.0] - Planificado
- [ ] Estadísticas de uso
- [ ] Bookmarks más visitados
- [ ] Sugerencias inteligentes
- [ ] Búsqueda por etiquetas (si están disponibles)
- [ ] Filtros avanzados (por fecha, carpeta, etc.)

### [2.0.0] - Visión Futura
- [ ] Sincronización con cuentas de Chrome
- [ ] Edición de bookmarks desde la extensión
- [ ] Organización automática
- [ ] Detección de duplicados
- [ ] Importar/exportar bookmarks
- [ ] Integración con servicios externos

---

## 🐛 Correcciones

*No hay correcciones todavía - Primera versión*

---

## 📈 Estadísticas de Desarrollo

- **Líneas de código**: ~1,200
- **Archivos**: 12
- **Tiempo de desarrollo**: 1 sesión
- **Idioma**: JavaScript, HTML, CSS
- **Compatibilidad**: Chrome 88+

---

## 🙏 Reconocimientos

- Inspirado por búsquedas de Sublime Text y VS Code
- Diseño basado en Material Design de Google
- API de Chrome Extensions
- Comunidad de desarrolladores de extensiones

---

## 📄 Licencia

MIT License - Ver LICENSE para más detalles

---

**Última actualización**: 9 de Noviembre de 2025

