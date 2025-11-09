# 🔖 Fast Bookmark Search - Extensión de Chrome

Búsqueda ultra-rápida de bookmarks con indexación inteligente para Chrome.

## ✨ Características

- 🚀 **Búsqueda instantánea**: Resultados en tiempo real mientras escribes
- 🎯 **Indexación inteligente**: Sistema de índices invertidos para máxima velocidad
- 🌍 **Multi-idioma**: 15 idiomas con detección automática (v1.4.0) 🆕
- 📊 **Historial persistente**: Guarda los últimos 15 bookmarks visitados (v1.2.0) ⭐
- ⚙️ **Configuración personalizable**: Control total sobre el historial (v1.3.0)
- 🔍 **Búsqueda difusa**: Encuentra bookmarks incluso con texto aproximado
- ⌨️ **Navegación con teclado**: Usa flechas y Enter para navegar
- ⚡ **Auto-selección**: Primer resultado seleccionado automáticamente (v1.1.0)
- 🎨 **Interfaz moderna**: Diseño limpio y responsive
- 💾 **Persistencia total**: Historial sobrevive al reinicio del navegador
- 🔄 **Actualización automática**: Se actualiza cuando cambias tus bookmarks
- 🌐 **Compatible con Manifest V3**: Última versión del sistema de extensiones de Chrome

## 🎯 Funcionalidades de Búsqueda

- Busca en **títulos de bookmarks**
- Busca en **URLs**
- Busca en **rutas de carpetas**
- **Sin acentos**: Busca "camara" y encuentra "cámara"
- **Prefijos**: Empieza a escribir y encuentra coincidencias
- **Múltiples palabras**: Busca varias palabras a la vez
- **Relevancia inteligente**: Los mejores resultados primero

## 📦 Instalación

### Opción 1: Instalación Manual (Desarrollo)

1. **Clona o descarga este repositorio**
   ```bash
   git clone <url-del-repo>
   cd chrome-extension-bookmarks
   ```

2. **Genera los iconos**
   - Abre `generate_icons.html` en tu navegador
   - Haz clic en "Generar Todos los Iconos"
   - Mueve los archivos descargados (`icon16.png`, `icon32.png`, `icon48.png`, `icon128.png`) a la carpeta `icons/`

   O si tienes Python con Pillow instalado:
   ```bash
   pip3 install Pillow
   python3 create_icons.py
   ```

3. **Abre Chrome y ve a Extensiones**
   - Escribe en la barra de direcciones: `chrome://extensions/`
   - O menú → Más herramientas → Extensiones

4. **Activa el "Modo de desarrollador"** (esquina superior derecha)

5. **Haz clic en "Cargar extensión sin empaquetar"**

6. **Selecciona la carpeta del proyecto**

7. **¡Listo!** Verás el icono de la extensión en tu barra de herramientas

### Opción 2: Chrome Web Store (Próximamente)

*Esta extensión estará disponible pronto en Chrome Web Store*

## 🚀 Uso

### Acceso Rápido (v1.2.0) ⭐

Al abrir la extensión **sin buscar nada**, verás tus **15 bookmarks más recientes**:
- Los que has visitado más recientemente aparecen primero
- Acceso instantáneo con un solo clic
- 60% más rápido que buscar

> 💡 **Nuevo (v1.3.0)**: Puedes deshabilitar el historial desde la página de opciones si lo prefieres.

### Búsqueda Básica

1. **Haz clic en el icono de la extensión** en la barra de herramientas
2. **Empieza a escribir** en la caja de búsqueda
3. Los resultados aparecerán **instantáneamente**
4. **Primer resultado ya seleccionado** - presiona Enter directamente (v1.1.0)
5. **Haz clic en un resultado** para abrir el bookmark (se guarda en historial)

### ⚙️ Configuración (v1.3.0) 🆕

Accede a la página de opciones de dos formas:
1. **Click derecho** en el icono de la extensión → "Opciones"
2. `chrome://extensions/` → Buscar la extensión → "Detalles" → "Opciones de extensión"

**Opciones disponibles:**
- 🌍 **Idioma**: Selector de idioma con 15 opciones y detección automática (v1.4.0) 🆕
- 📊 **Toggle de Historial**: Habilita/deshabilita el guardado de historial de clics
- 🗑️ **Limpiar Historial**: Elimina todos los elementos del historial
- 📈 **Estadísticas**: Ver elementos en historial y total de bookmarks

### 🌍 Idiomas Soportados (v1.4.0) 🆕

La extensión está disponible en **15 idiomas**:
- 🇬🇧 English | 🇪🇸 Español | 🇨🇳 中文 (Mandarín) | 🇸🇦 العربية
- 🇵🇹 Português | 🇮🇩 Indonesian | 🇫🇷 Français | 🇯🇵 日本語
- 🇷🇺 Русский | 🇩🇪 Deutsch | 🇮🇳 हिंदी | 🇰🇷 한국어
- 🇮🇹 Italiano | 🇹🇷 Türkçe | 🇳🇱 Nederlands

**Características del sistema multi-idioma:**
- 🔄 **Cambio dinámico**: Cambia el idioma sin recargar la extensión
- 🤖 **Detección automática**: Detecta el idioma del navegador automáticamente
- ⚙️ **Selector manual**: Elige tu idioma preferido en las opciones
- 🎯 **Aplicación instantánea**: Los textos cambian inmediatamente al seleccionar un nuevo idioma

### Atajos de Teclado

- `Escribir` - Buscar y auto-seleccionar primer resultado
- `↑` / `↓` - Navegar entre resultados
- `Enter` - Abrir bookmark seleccionado (más rápido que nunca!)
- `Esc` - Cerrar la extensión

### Ejemplos de Búsqueda

- `github` - Encuentra todos los bookmarks relacionados con GitHub
- `doc python` - Encuentra documentación de Python
- `youtube música` - Busca múltiples palabras
- `face` - Encuentra "Facebook", "interface", etc.

## 🛠️ Tecnologías

- **Manifest V3**: Última especificación de extensiones de Chrome
- **Chrome Bookmarks API**: Acceso a todos tus bookmarks
- **Chrome Storage API**: Almacenamiento local de estadísticas
- **Service Worker**: Indexación en segundo plano
- **JavaScript Vanilla**: Sin dependencias externas
- **CSS Moderno**: Diseño responsive y accesible

## 📁 Estructura del Proyecto

```
chrome-extension-bookmarks/
├── manifest.json          # Configuración de la extensión (Manifest V3)
├── popup.html            # Interfaz de usuario del popup
├── popup.css             # Estilos de la interfaz
├── popup.js              # Lógica de búsqueda e indexación
├── options.html          # Página de opciones (v1.3.0) 🆕
├── options.css           # Estilos de la página de opciones 🆕
├── options.js            # Lógica de configuración 🆕
├── background.js         # Service worker para indexación
├── icons/                # Iconos de la extensión
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
└── README.md             # Este archivo
```

## ⚡ Rendimiento

### Sistema de Indexación

La extensión utiliza un **índice invertido** para búsqueda ultra-rápida:

1. **Al cargar**: Indexa todos los bookmarks (título, URL, ruta)
2. **Búsqueda**: O(1) lookup en el índice + scoring
3. **Actualización**: Re-indexa automáticamente cuando cambias bookmarks

### Optimizaciones

- ✅ Índice en memoria para velocidad máxima
- ✅ Normalización de texto (sin acentos)
- ✅ Prefijos pre-calculados
- ✅ Scoring inteligente de relevancia
- ✅ Límite de resultados para rendimiento

### Benchmark

- **10 bookmarks**: < 1ms
- **100 bookmarks**: < 2ms
- **1000 bookmarks**: < 10ms
- **10000 bookmarks**: < 50ms

## 🔧 Desarrollo

### Requisitos

- Chrome 88+
- Node.js (opcional, para desarrollo)
- Python 3 + Pillow (opcional, para generar iconos)

### Modo Desarrollo

1. Haz cambios en los archivos
2. Ve a `chrome://extensions/`
3. Haz clic en el botón de **recargar** (🔄) en la extensión
4. Abre las DevTools para ver logs: clic derecho en el icono → "Inspeccionar popup"

### Debugging

- **Popup**: Clic derecho en el icono → "Inspeccionar popup"
- **Service Worker**: `chrome://extensions/` → "Inspeccionar vistas" → "service worker"
- **Logs**: Todos los logs están en la consola

### Testing

Prueba con diferentes escenarios:
- Pocos bookmarks (< 10)
- Muchos bookmarks (> 1000)
- Búsquedas con acentos
- Búsquedas con múltiples palabras
- URLs largas vs cortas
- Bookmarks en diferentes carpetas

## 🐛 Solución de Problemas

### La extensión no carga

- Verifica que todos los archivos estén en la carpeta
- Asegúrate de tener los iconos en la carpeta `icons/`
- Revisa la consola de Chrome para errores

### No aparecen resultados

- Verifica que tengas bookmarks en Chrome
- Abre DevTools (clic derecho → Inspeccionar) y revisa la consola
- Recarga la extensión desde `chrome://extensions/`

### Búsqueda lenta

- Si tienes > 10,000 bookmarks, puede tardar un poco en indexar
- El índice se construye solo una vez al abrir el popup
- Búsquedas subsecuentes son instantáneas

### Iconos no se ven

- Genera los iconos con `generate_icons.html` o `create_icons.py`
- Coloca los archivos PNG en la carpeta `icons/`
- Nombres correctos: `icon16.png`, `icon32.png`, `icon48.png`, `icon128.png`

## 🤝 Contribuir

¡Las contribuciones son bienvenidas!

1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/mejora`)
3. Commit tus cambios (`git commit -am 'Añade nueva característica'`)
4. Push a la rama (`git push origin feature/mejora`)
5. Abre un Pull Request

## 📝 Ideas Futuras

- [ ] Soporte para búsqueda con expresiones regulares
- [ ] Historial de búsquedas recientes
- [ ] Bookmarks más visitados
- [ ] Organizar bookmarks desde la extensión
- [ ] Exportar/importar bookmarks
- [ ] Sincronización con otras extensiones
- [ ] Temas personalizables (claro/oscuro)
- [ ] Estadísticas de uso
- [ ] Sugerencias inteligentes
- [ ] Búsqueda por etiquetas

## 📄 Licencia

MIT License - siéntete libre de usar, modificar y distribuir.

## 🙏 Agradecimientos

- Chrome Extensions Documentation
- Icons diseñados con HTML Canvas
- Inspirado en búsquedas ultra-rápidas de Sublime Text y VS Code

## 📞 Soporte

Si encuentras algún problema o tienes sugerencias:
- Abre un Issue en GitHub
- Contacta al desarrollador

---

**¡Disfruta de la búsqueda ultra-rápida de tus bookmarks! 🚀**

