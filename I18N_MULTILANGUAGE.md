# 🌍 Soporte Multi-Idioma (i18n) - v1.4.0

## 📋 Descripción

La extensión ahora soporta **15 idiomas diferentes** con detección automática del idioma del navegador y un selector manual en la página de opciones.

## ✨ Idiomas Soportados

1. 🇬🇧 **Inglés (English)** - `en` - Idioma por defecto
2. 🇪🇸 **Español (Spanish)** - `es`
3. 🇨🇳 **Chino Mandarín (Chinese Mandarin)** - `zh_CN`
4. 🇸🇦 **Árabe (Arabic)** - `ar`
5. 🇵🇹 **Portugués (Portuguese)** - `pt`
6. 🇮🇩 **Indonesio (Indonesian)** - `id`
7. 🇫🇷 **Francés (French)** - `fr`
8. 🇯🇵 **Japonés (Japanese)** - `ja`
9. 🇷🇺 **Ruso (Russian)** - `ru`
10. 🇩🇪 **Alemán (German)** - `de`
11. 🇮🇳 **Hindi (Hindi)** - `hi`
12. 🇰🇷 **Coreano (Korean)** - `ko`
13. 🇮🇹 **Italiano (Italian)** - `it`
14. 🇹🇷 **Turco (Turkish)** - `tr`
15. 🇳🇱 **Neerlandés (Dutch)** - `nl`

## 🎯 Características

### 1. Detección Automática
- La extensión detecta automáticamente el idioma del navegador
- Si el idioma del navegador no está soportado, usa inglés por defecto
- Los usuarios pueden mantener la detección automática o seleccionar un idioma específico

### 2. Selector Manual
- Selector de idioma en la página de opciones (⚙️ Configuración → 🌍 Idioma)
- Opción "Auto-detect" para usar el idioma del navegador
- Lista desplegable con los 15 idiomas disponibles
- Los cambios se aplican inmediatamente (recarga automática)

### 3. Persistencia
- La preferencia de idioma se guarda en `chrome.storage.sync`
- Se sincroniza entre dispositivos si el usuario tiene sync habilitado
- La configuración sobrevive al reinicio del navegador

### 4. Cobertura Completa
Todos los textos de la extensión están traducidos:
- ✅ Popup de búsqueda
- ✅ Página de opciones
- ✅ Mensajes de error
- ✅ Mensajes de éxito
- ✅ Etiquetas y descripciones
- ✅ Botones y controles
- ✅ Confirmaciones

## 🏗️ Arquitectura Técnica

### Estructura de Archivos

```
_locales/
├── en/
│   └── messages.json      # Inglés (base)
├── es/
│   └── messages.json      # Español
├── zh_CN/
│   └── messages.json      # Chino Mandarín
├── ar/
│   └── messages.json      # Árabe
├── pt/
│   └── messages.json      # Portugués
├── id/
│   └── messages.json      # Indonesio
├── fr/
│   └── messages.json      # Francés
├── ja/
│   └── messages.json      # Japonés
├── ru/
│   └── messages.json      # Ruso
├── de/
│   └── messages.json      # Alemán
├── hi/
│   └── messages.json      # Hindi
├── ko/
│   └── messages.json      # Coreano
├── it/
│   └── messages.json      # Italiano
├── tr/
│   └── messages.json      # Turco
└── nl/
    └── messages.json      # Neerlandés
```

### Formato de messages.json

Cada archivo `messages.json` contiene todas las traducciones en formato:

```json
{
  "keyName": {
    "message": "Texto traducido",
    "description": "Descripción del uso"
  }
}
```

**Ejemplo (en/messages.json)**:
```json
{
  "extName": {
    "message": "Fast Bookmark Search",
    "description": "Extension name"
  },
  "searchPlaceholder": {
    "message": "Search bookmarks...",
    "description": "Placeholder for search input"
  }
}
```

**Ejemplo (es/messages.json)**:
```json
{
  "extName": {
    "message": "Búsqueda Rápida de Marcadores",
    "description": "Nombre de la extensión"
  },
  "searchPlaceholder": {
    "message": "Buscar marcadores...",
    "description": "Placeholder para el campo de búsqueda"
  }
}
```

### Implementación en Código

#### 1. manifest.json
```json
{
  "name": "__MSG_extName__",
  "description": "__MSG_extDescription__",
  "default_locale": "en"
}
```

#### 2. HTML (con atributos data-i18n)
```html
<h1 data-i18n="optionsTitle">Settings</h1>
<input data-i18n-placeholder="searchPlaceholder">
<select id="languageSelect">
  <option value="auto" data-i18n="languageAuto">Auto-detect</option>
  <option value="en" data-i18n="langEnglish">English</option>
  <!-- ... más opciones -->
</select>
```

#### 3. JavaScript (función helper)
```javascript
// Función para obtener mensaje traducido
function i18n(key, substitutions) {
  return chrome.i18n.getMessage(key, substitutions) || key;
}

// Aplicar traducciones al DOM
function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = i18n(key);
  });
  
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.placeholder = i18n(key);
  });
}

// Usar en código
const message = i18n('settingsSaved');
resultCount.textContent = `${count} ${i18n('results')}`;
```

#### 4. Detección de Idioma
```javascript
function detectBrowserLanguage() {
  const browserLang = navigator.language || navigator.userLanguage;
  if (browserLang.startsWith('zh')) {
    return 'zh_CN';
  }
  return browserLang.split('-')[0];
}
```

## 🚀 Cómo Usar

### Para Usuarios

1. **Detección Automática** (por defecto):
   - La extensión usa automáticamente el idioma de tu navegador
   - No necesitas hacer nada

2. **Cambiar Idioma Manualmente**:
   - Haz clic derecho en el icono de la extensión → "Opciones"
   - En la sección "🌍 Idioma", selecciona tu idioma preferido
   - La página se recargará con el nuevo idioma
   - Para volver a detección automática, selecciona "Auto-detect"

### Para Desarrolladores

#### Agregar una Nueva Traducción

1. **Crear carpeta para el nuevo idioma**:
   ```bash
   mkdir -p _locales/xx  # xx = código del idioma
   ```

2. **Copiar el archivo base**:
   ```bash
   cp _locales/en/messages.json _locales/xx/messages.json
   ```

3. **Traducir todos los mensajes**:
   - Mantener las claves (keys) exactamente igual
   - Solo cambiar el valor de "message"
   - Actualizar "description" si lo deseas

4. **Agregar a la lista de idiomas soportados** en `options.js`:
   ```javascript
   const SUPPORTED_LANGUAGES = [
     'en', 'es', /* ... */, 'xx'  // agregar nuevo código
   ];
   ```

5. **Agregar opción al selector** en `options.html`:
   ```html
   <option value="xx" data-i18n="langNewLanguage">New Language</option>
   ```

6. **Agregar traducción del nombre del idioma** en todos los `messages.json`:
   ```json
   {
     "langNewLanguage": {
       "message": "Nuevo Idioma",
       "description": "Nombre del nuevo idioma"
     }
   }
   ```

#### Claves de Traducción Disponibles

**Popup (popup.js/popup.html)**:
- `searchPlaceholder` - Placeholder del input
- `searchInBookmarks` - Mensaje inicial
- `noResultsFound` - Sin resultados
- `results` / `result` - Contador de resultados
- `recent` - Etiqueta de historial reciente
- `totalBookmarks` - Total de bookmarks
- `errorLoadingBookmarks` - Error al cargar

**Opciones (options.js/options.html)**:
- `optionsTitle` - Título de la página
- `optionsSubtitle` - Subtítulo
- `historySection` - Sección de historial
- `historyDescription` - Descripción del historial
- `historyNote` / `historyNoteText` - Nota informativa
- `languageSection` - Sección de idioma
- `languageDescription` - Descripción del idioma
- `languageAuto` - Opción de auto-detección
- `actionsSection` - Sección de acciones
- `clearHistory` - Botón limpiar
- `clearing` - Estado de limpieza
- `clearHistoryConfirm` - Confirmación
- `historyCleared` - Éxito al limpiar
- `errorClearingHistory` - Error al limpiar
- `statsSection` - Sección de estadísticas
- `historyItems` - Items en historial
- `totalBookmarksLabel` - Total de bookmarks
- `settingsSaved` - Configuración guardada
- `settingsSavedAuto` - Guardado automático
- `errorLoadingSettings` - Error al cargar
- `errorSavingSettings` - Error al guardar
- `version` - Versión
- `langXXX` - Nombres de idiomas (15 keys)

## 📊 Storage

### chrome.storage.sync
```javascript
{
  "preferredLanguage": "auto" | "en" | "es" | ...
}
```

- **Por defecto**: `"auto"`
- **Valores posibles**: `"auto"` o cualquier código de idioma soportado
- **Sincronización**: Sí (entre dispositivos del usuario)

## 🧪 Testing

### Probar Detección Automática
1. Cambia el idioma de Chrome: `chrome://settings/languages`
2. Reinicia Chrome
3. Abre la extensión
4. ✅ Debe mostrar textos en tu idioma (si está soportado) o en inglés

### Probar Selector Manual
1. Abre opciones de la extensión
2. Cambia el idioma en el selector
3. ✅ La página debe recargarse con el nuevo idioma
4. ✅ El popup debe mostrar el mismo idioma
5. ✅ El idioma debe persistir al cerrar/abrir Chrome

### Probar Todos los Idiomas
```bash
# Script para verificar que todos los archivos existen
for lang in en es zh_CN ar pt id fr ja ru de hi ko it tr nl; do
  if [ -f "_locales/$lang/messages.json" ]; then
    echo "✅ $lang existe"
  else
    echo "❌ $lang falta"
  fi
done
```

### Validar Formato JSON
```bash
# Verificar sintaxis JSON de todos los archivos
for file in _locales/*/messages.json; do
  if jq empty "$file" 2>/dev/null; then
    echo "✅ $file válido"
  else
    echo "❌ $file tiene errores"
  fi
done
```

## 🐛 Solución de Problemas

### Problema: El idioma no cambia
**Solución**: 
- Verificar que el código de idioma esté en `SUPPORTED_LANGUAGES`
- Verificar que exista `_locales/xx/messages.json`
- Recargar la extensión desde `chrome://extensions/`

### Problema: Textos aparecen como claves (ej: "searchPlaceholder")
**Solución**:
- Verificar que la clave exista en el `messages.json` del idioma actual
- Verificar sintaxis JSON (sin comas finales, comillas correctas)
- Revisar consola para errores de parsing

### Problema: Selector de idioma no aparece
**Solución**:
- Verificar que `options.html` tenga el `<select id="languageSelect">`
- Verificar que `options.js` tenga el event listener
- Limpiar caché de la extensión

### Problema: Idioma no persiste al reiniciar
**Solución**:
- Verificar permisos de `storage` en `manifest.json`
- Revisar consola para errores de `chrome.storage`
- Verificar que se esté usando `chrome.storage.sync.set()`

## 📈 Estadísticas

- **Total de idiomas**: 15
- **Total de claves de traducción**: ~50 por idioma
- **Total de traducciones**: ~750 (50 × 15)
- **Archivos de traducción**: 15 `messages.json`
- **Tamaño promedio por archivo**: ~4-5 KB
- **Tamaño total de traducciones**: ~70 KB

## 🔮 Mejoras Futuras

- [ ] Agregar más idiomas según demanda
- [ ] Implementar traducción de fechas/números según locale
- [ ] Agregar dirección RTL (Right-to-Left) para árabe
- [ ] Traducción automática de bookmarks (opcional)
- [ ] Exportar/importar traducciones
- [ ] Sistema de contribución comunitaria para traducciones

## 🙏 Contribuir

Para contribuir con traducciones:

1. Fork el proyecto
2. Agrega tu idioma en `_locales/XX/messages.json`
3. Traduce todos los mensajes manteniendo las claves
4. Agrega tu idioma a `SUPPORTED_LANGUAGES`
5. Agrega la opción en el selector de `options.html`
6. Prueba la extensión en tu idioma
7. Crea un Pull Request

---

**¡Gracias por usar Fast Bookmark Search en tu idioma! 🌍**

