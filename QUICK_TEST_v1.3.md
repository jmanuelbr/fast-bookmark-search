# 🧪 Prueba Rápida - Versión 1.3.0

## ⚙️ Página de Opciones y Control de Historial

Esta versión añade una página de opciones completa para personalizar el comportamiento de la extensión.

## ✅ Pruebas Básicas

### 1. Acceso a Opciones
**Objetivo**: Verificar que la página de opciones es accesible

**Pasos**:
1. Haz **click derecho** en el icono de la extensión
2. Selecciona **"Opciones"**
3. Debería abrirse una nueva pestaña con la página de opciones

**Resultado esperado**:
- ✅ Nueva pestaña abierta
- ✅ Título: "⚙️ Configuración - Fast Bookmark Search"
- ✅ Toggle visible y funcional
- ✅ Estadísticas mostrando números

---

### 2. Toggle de Historial ON → OFF
**Objetivo**: Verificar que al deshabilitar el historial, este no se muestra ni se guarda

**Pasos**:
1. Abre la página de opciones
2. **Desactiva** el toggle de "Historial de Clics" (debería ponerse gris)
3. Cierra la página de opciones
4. Abre el popup de la extensión
5. Haz una búsqueda y haz clic en un resultado
6. Cierra y vuelve a abrir el popup sin escribir nada

**Resultado esperado**:
- ✅ El toggle se pone gris al desactivar
- ✅ Mensaje: "Configuración guardada"
- ✅ El popup muestra "Escribe para buscar..." (no historial)
- ✅ El clic en el resultado NO se guarda en el historial
- ✅ Al reabrir, no se muestra historial

**En la consola del popup**:
```
⚙️ Configuración cargada: Historial deshabilitado
⚙️ Historial deshabilitado, no se guarda
```

---

### 3. Toggle de Historial OFF → ON
**Objetivo**: Verificar que al habilitar el historial, vuelve a funcionar

**Pasos**:
1. Con el historial deshabilitado (toggle OFF)
2. Abre la página de opciones
3. **Activa** el toggle de "Historial de Clics" (debería ponerse azul)
4. Cierra la página de opciones
5. Abre el popup
6. Haz una búsqueda y haz clic en un resultado
7. Cierra y vuelve a abrir el popup

**Resultado esperado**:
- ✅ El toggle se pone azul al activar
- ✅ Mensaje: "Configuración guardada"
- ✅ El clic en el resultado SE guarda en el historial
- ✅ Al reabrir el popup (sin buscar), se muestra el historial
- ✅ El bookmark clickeado aparece en el historial

**En la consola del popup**:
```
⚙️ Configuración cargada: Historial habilitado
📊 Mostrando historial: 1 elementos
➕ Agregado al historial: [Título del bookmark]
```

---

### 4. Limpiar Historial
**Objetivo**: Verificar que el botón de limpiar historial funciona correctamente

**Pasos**:
1. Asegúrate de tener algunos elementos en el historial (haz algunos clics)
2. Abre la página de opciones
3. Verifica que "Elementos en historial" muestra un número > 0
4. Haz clic en **"🗑️ Limpiar Historial"**
5. Aparecerá un diálogo de confirmación, haz clic en **"Aceptar"**
6. Observa las estadísticas

**Resultado esperado**:
- ✅ Diálogo de confirmación aparece antes de limpiar
- ✅ Botón cambia a "⏳ Limpiando..."
- ✅ Mensaje verde: "Historial limpiado correctamente"
- ✅ Contador de "Elementos en historial" cambia a 0
- ✅ Botón vuelve a "🗑️ Limpiar Historial"

---

### 5. Estadísticas en Tiempo Real
**Objetivo**: Verificar que las estadísticas se actualizan correctamente

**Pasos**:
1. Abre la página de opciones
2. Observa "Elementos en historial" y "Total de bookmarks"
3. **Sin cerrar la página de opciones**, abre el popup en otra ventana
4. Haz clic en algún bookmark
5. Espera 5 segundos (polling de stats)
6. Vuelve a la página de opciones

**Resultado esperado**:
- ✅ "Elementos en historial" se incrementa en 1
- ✅ "Total de bookmarks" muestra el número correcto
- ✅ Las estadísticas se actualizan automáticamente
- ✅ No es necesario recargar la página de opciones

---

### 6. Sincronización en Vivo
**Objetivo**: Verificar que los cambios en opciones se aplican sin recargar el popup

**Pasos**:
1. Abre el popup de la extensión (déjalo abierto)
2. En otra ventana, abre la página de opciones
3. **Desactiva** el toggle de historial
4. Vuelve al popup (sin cerrarlo)
5. Haz clic en un bookmark

**Resultado esperado**:
- ✅ El clic NO se guarda en el historial
- ✅ En la consola del popup aparece: "⚙️ Configuración actualizada: Historial deshabilitado"
- ✅ No es necesario recargar el popup

---

### 7. Persistencia entre Sesiones
**Objetivo**: Verificar que la configuración persiste al reiniciar Chrome

**Pasos**:
1. Abre la página de opciones
2. **Desactiva** el toggle de historial
3. Cierra completamente Chrome (Command+Q en Mac, Alt+F4 en Windows)
4. Vuelve a abrir Chrome
5. Abre la extensión

**Resultado esperado**:
- ✅ El popup NO muestra historial (aunque tenga elementos)
- ✅ Al abrir la página de opciones, el toggle está desactivado (gris)
- ✅ La configuración se mantuvo después del reinicio

---

## 🎨 Pruebas de UI/UX

### 8. Diseño y Responsive
**Objetivo**: Verificar que la página de opciones se ve bien

**Pasos**:
1. Abre la página de opciones
2. Redimensiona la ventana del navegador
3. Observa el diseño en diferentes tamaños

**Resultado esperado**:
- ✅ Diseño limpio y moderno
- ✅ Toggle funciona suavemente
- ✅ Colores consistentes con el popup
- ✅ Diseño responsive (se adapta al tamaño)
- ✅ No hay elementos cortados o superpuestos

---

### 9. Feedback Visual
**Objetivo**: Verificar que los usuarios reciben feedback claro

**Pasos**:
1. Cambia el toggle de historial
2. Haz clic en "Limpiar Historial" y cancela
3. Haz clic en "Limpiar Historial" y acepta
4. Observa todos los mensajes y cambios visuales

**Resultado esperado**:
- ✅ Mensaje "Configuración guardada" aparece al cambiar toggle
- ✅ Diálogo de confirmación al limpiar historial
- ✅ Mensaje verde de éxito al limpiar
- ✅ Contador se actualiza visualmente
- ✅ Indicador de estado en el footer

---

## 🔐 Pruebas de Privacidad

### 10. No Telemetría
**Objetivo**: Verificar que no se envían datos a servidores externos

**Pasos**:
1. Abre DevTools (F12)
2. Ve a la pestaña "Network"
3. Activa "Preserve log"
4. Usa la extensión normalmente:
   - Cambia configuración
   - Limpia historial
   - Haz búsquedas
5. Observa las peticiones de red

**Resultado esperado**:
- ✅ No hay peticiones HTTP/HTTPS excepto:
  - Favicons de Google (normales)
  - Recursos locales (chrome-extension://)
- ✅ No hay telemetría ni analytics
- ✅ Todos los datos permanecen local

---

## 📊 Verificación de Storage

### 11. Inspección de Chrome Storage
**Objetivo**: Verificar que los datos se guardan correctamente

**Pasos**:
1. Abre DevTools en la página de opciones (F12)
2. Ve a "Application" → "Storage" → "Chrome Storage"
3. Mira "Sync" y "Local"
4. Cambia la configuración y observa los cambios

**Resultado esperado en Sync**:
```json
{
  "extensionSettings": {
    "historyEnabled": true  // o false
  }
}
```

**Resultado esperado en Local**:
```json
{
  "bookmarkClickHistory": [
    {
      "id": "...",
      "title": "...",
      "url": "...",
      "path": "...",
      "timestamp": 1699564800000
    }
    // ... hasta 15 elementos
  ]
}
```

---

## ✅ Checklist Final

Antes de considerar la v1.3.0 como completa, verifica:

- [ ] Página de opciones accesible desde click derecho en icono
- [ ] Toggle de historial funciona (ON/OFF)
- [ ] Historial se deshabilita correctamente cuando toggle está OFF
- [ ] Historial se habilita correctamente cuando toggle está ON
- [ ] Botón de limpiar historial funciona con confirmación
- [ ] Estadísticas muestran números correctos
- [ ] Cambios en opciones se aplican en tiempo real al popup
- [ ] Configuración persiste al reiniciar Chrome
- [ ] Diseño responsive y moderno
- [ ] Feedback visual claro para todas las acciones
- [ ] No hay telemetría ni peticiones externas
- [ ] Storage guarda datos correctamente
- [ ] No hay errores en la consola

---

## 🐛 Posibles Errores a Buscar

### Error 1: Toggle no cambia el comportamiento
**Síntoma**: El toggle cambia pero el historial sigue funcionando
**Verificar**: 
- Consola del popup buscar "⚙️ Configuración cargada"
- `chrome.storage.sync` contiene la configuración correcta

### Error 2: Estadísticas no se actualizan
**Síntoma**: Los números no cambian después de hacer cambios
**Verificar**:
- Esperar 5 segundos (polling interval)
- Consola de opciones buscar "📊 Estadísticas actualizadas"

### Error 3: Configuración no persiste
**Síntoma**: Al reabrir Chrome, la config vuelve al default
**Verificar**:
- `chrome.storage.sync` tiene los permisos correctos
- No hay errores de storage en la consola

---

## 📝 Notas de Testing

- **Tiempo estimado**: 15-20 minutos para todas las pruebas
- **Navegador**: Chrome 88+ (Manifest V3 compatible)
- **DevTools**: Útil para ver logs y storage
- **Importante**: Probar tanto con historial ON como OFF

---

## 🎯 Criterios de Éxito

La versión 1.3.0 está **lista para producción** si:
1. ✅ Todas las pruebas básicas pasan
2. ✅ No hay errores en consola
3. ✅ El toggle responde correctamente
4. ✅ El historial se puede deshabilitar completamente
5. ✅ La configuración persiste entre sesiones
6. ✅ La UI es clara y sin bugs visuales

---

**¡Happy Testing! 🚀**

