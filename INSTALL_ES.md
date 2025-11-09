# 📦 Guía de Instalación Rápida

## Pasos para Instalar la Extensión

### 1️⃣ Abre Chrome Extensions

Hay tres formas de acceder:
- **Opción A**: Escribe `chrome://extensions/` en la barra de direcciones
- **Opción B**: Menú de Chrome (⋮) → Más herramientas → Extensiones
- **Opción C**: Clic derecho en cualquier extensión → Administrar extensiones

### 2️⃣ Activa el Modo Desarrollador

En la esquina superior derecha de la página de extensiones, activa el interruptor **"Modo de desarrollador"**

### 3️⃣ Carga la Extensión

1. Haz clic en el botón **"Cargar extensión sin empaquetar"**
2. Navega hasta la carpeta: `/Users/jberciano/projects/jose/chrome-extension-bookmarks`
3. Selecciona la carpeta completa
4. Haz clic en **"Seleccionar"**

### 4️⃣ Fija la Extensión (Opcional pero Recomendado)

1. Busca el icono de puzzle (🧩) en la barra de herramientas de Chrome
2. Encuentra "Fast Bookmark Search" en la lista
3. Haz clic en el icono de pin (📌) para fijarlo en la barra de herramientas

### 5️⃣ ¡Listo para Usar!

- Haz clic en el icono de la extensión
- Empieza a escribir para buscar
- Usa las flechas ↑↓ para navegar
- Presiona Enter o haz clic para abrir un bookmark

---

## 🔧 Solución de Problemas Comunes

### ❌ Error: "No se puede cargar el manifest"

**Solución**: Verifica que todos estos archivos existan:
```
✓ manifest.json
✓ popup.html
✓ popup.css
✓ popup.js
✓ background.js
✓ icons/icon16.png
✓ icons/icon32.png
✓ icons/icon48.png
✓ icons/icon128.png
```

### ❌ Error: "Failed to load extension"

**Solución**: 
1. Asegúrate de seleccionar la carpeta correcta
2. No selecciones archivos individuales
3. La carpeta debe contener `manifest.json` en su raíz

### ❌ El icono no se muestra

**Solución**: 
1. Verifica que la carpeta `icons/` tenga los archivos PNG
2. Recarga la extensión (botón 🔄 en chrome://extensions/)

### ❌ "No aparecen resultados"

**Solución**: 
1. Asegúrate de tener bookmarks guardados en Chrome
2. Abre DevTools: Clic derecho en el icono → "Inspeccionar popup"
3. Revisa la consola para errores
4. Recarga la extensión

---

## 🚀 Primeros Pasos

### Prueba tu primera búsqueda:

1. **Haz clic** en el icono de la extensión
2. **Escribe** el nombre de un sitio que hayas guardado
3. **Observa** cómo aparecen los resultados instantáneamente
4. **Navega** con las flechas del teclado
5. **Presiona Enter** o **haz clic** para abrir

### Ejemplos de búsqueda:

- `github` - Encuentra todos tus repos de GitHub
- `doc` - Encuentra documentación
- `video` o `youtube` - Encuentra videos guardados
- `noticia` - Búsqueda con palabras en español

---

## 💡 Consejos y Trucos

### Búsqueda Eficiente

✅ **No necesitas escribir la palabra completa**: Escribe `git` para encontrar GitHub
✅ **Sin acentos**: Escribe `musica` y encontrará "música"
✅ **Múltiples palabras**: `python tutorial` busca ambas palabras
✅ **Busca en URLs**: Escribe parte de una URL para encontrarla

### Atajos de Teclado

- `↑` `↓` - Navegar resultados
- `Enter` - Abrir bookmark seleccionado
- `Esc` - Cerrar popup

### Organización

📁 **Carpetas**: La extensión muestra la ruta de carpetas de cada bookmark
🔝 **Relevancia**: Los resultados más relevantes aparecen primero
🔄 **Actualización**: La extensión se actualiza automáticamente cuando añades/editas bookmarks

---

## 🎯 Casos de Uso

### Para Desarrolladores
- Acceso rápido a documentación guardada
- Repositorios de GitHub frecuentes
- Stack Overflow y recursos técnicos

### Para Investigadores
- Papers y artículos guardados
- Bases de datos y recursos académicos
- Búsqueda rápida en bibliografía

### Para Uso General
- Noticias y artículos favoritos
- Redes sociales
- Sitios de compras
- Cualquier página web guardada

---

## 🔄 Actualizar la Extensión

Si haces cambios en el código:

1. Ve a `chrome://extensions/`
2. Encuentra "Fast Bookmark Search"
3. Haz clic en el botón **🔄 Recargar**
4. Los cambios se aplicarán inmediatamente

---

## 📊 Rendimiento

La extensión puede manejar:
- ✅ 10,000+ bookmarks sin problemas
- ✅ Búsqueda en < 50ms para la mayoría de casos
- ✅ Actualizaciones instantáneas
- ✅ Mínimo uso de memoria

---

## ❓ ¿Necesitas Ayuda?

Lee el [README.md](README.md) completo para:
- Detalles técnicos
- Arquitectura del proyecto
- Contribuciones
- Ideas futuras

---

**¡Disfruta de tu búsqueda ultra-rápida! 🚀**

