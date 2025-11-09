# 🧪 Guía de Testing - Fast Bookmark Search

## Verificación del Problema Corregido

### Problema Original
- Al escribir el primer carácter: funciona ✓
- Al escribir el segundo carácter: no muestra nada ✗
- Al seguir escribiendo: no busca ✗

### Cambios Realizados

1. **Protección contra cargas múltiples simultáneas**
   - Añadido flag `isLoading` e `isIndexReady`
   - Evita que se recargue el índice mientras se busca

2. **Debounce en listeners de cambios**
   - Los cambios de bookmarks ahora esperan 500ms antes de reindexar
   - Evita interrupciones durante la escritura

3. **Verificación de índice listo**
   - El input solo busca si `isIndexReady === true`
   - Protege contra búsquedas en índice vacío

4. **Logging mejorado**
   - Console.logs para debugging
   - Muestra estado del índice en cada búsqueda

## Cómo Probar

### Paso 1: Recargar la Extensión

1. Abre `chrome://extensions/`
2. Busca "Fast Bookmark Search"
3. Haz clic en el botón 🔄 **Recargar**

### Paso 2: Abrir DevTools

1. Clic derecho en el icono de la extensión
2. Selecciona **"Inspeccionar popup"**
3. Abre la pestaña **Console**

### Paso 3: Prueba de Búsqueda

1. **Haz clic en el icono de la extensión**
2. **Espera a ver en la consola**:
   ```
   Cargados X bookmarks
   Índice construido: X bookmarks, Y términos indexados
   ```

3. **Escribe lentamente** un término de búsqueda (ej: "github")
   
4. **Verifica en la consola** que aparezca para cada letra:
   ```
   🔍 Búsqueda: g | Índice listo: true | Cargando: false
   ✅ Encontrados X resultados para "g"
   
   🔍 Búsqueda: gi | Índice listo: true | Cargando: false
   ✅ Encontrados X resultados para "gi"
   
   🔍 Búsqueda: git | Índice listo: true | Cargando: false
   ✅ Encontrados X resultados para "git"
   ```

### Paso 4: Verificar Comportamiento

✅ **Debe pasar**:
- Cada letra muestra resultados inmediatamente
- No hay mensajes de "Índice no está listo"
- No hay recargas durante la escritura
- Los resultados se actualizan en tiempo real

❌ **Si falla**:
- Aparece "⚠️ Índice no está listo aún"
- No aparecen logs de búsqueda
- Resultados no se actualizan

## Escenarios de Prueba

### 1. Búsqueda Simple
```
Escribe: "github"
Esperado: Resultados aparecen por cada letra (g, gi, git, gith, githu, github)
```

### 2. Búsqueda con Múltiples Palabras
```
Escribe: "python doc"
Esperado: Resultados se actualizan con cada letra
```

### 3. Búsqueda sin Acentos
```
Escribe: "musica" (sin tilde)
Esperado: Encuentra "música" (con tilde)
```

### 4. Búsqueda en URL
```
Escribe: "youtube.com"
Esperado: Encuentra bookmarks de YouTube
```

### 5. Borrar Texto
```
Escribe: "github" → Borra hasta "git"
Esperado: Resultados se actualizan al borrar
```

## Debugging Avanzado

### Ver Estado del Índice

En la consola de DevTools:
```javascript
// Ver si el índice está listo
console.log('Índice listo:', isIndexReady);
console.log('Cargando:', isLoading);

// Ver tamaño del índice
console.log('Términos indexados:', searchEngine.index.size);
console.log('Bookmarks:', searchEngine.bookmarks.length);
```

### Buscar Manualmente

```javascript
// Búsqueda manual desde la consola
const results = searchEngine.search('github');
console.log('Resultados:', results.length);
console.table(results.slice(0, 5));
```

### Verificar Normalización

```javascript
// Ver cómo se normaliza el texto
console.log(searchEngine.normalizeText('Música Café'));
// Debe mostrar: "musica cafe"
```

## Problemas Comunes y Soluciones

### Problema: "Índice no está listo"
**Causa**: Los bookmarks no se han cargado completamente
**Solución**: 
- Espera 1-2 segundos después de abrir el popup
- Verifica que no haya errores en la consola
- Recarga la extensión

### Problema: Resultados no aparecen para ninguna búsqueda
**Causa**: No tienes bookmarks o hay un error en la carga
**Solución**:
- Verifica que tengas bookmarks en Chrome
- Revisa la consola para errores
- Comprueba que aparezca "Cargados X bookmarks"

### Problema: Búsqueda lenta
**Causa**: Muchos bookmarks (>10,000)
**Solución**:
- La indexación puede tardar unos segundos
- Espera a que termine antes de buscar
- Búsquedas subsecuentes serán rápidas

### Problema: Se recarga durante la escritura
**Causa**: Modificaste bookmarks en otra pestaña
**Solución**:
- Normal si editaste bookmarks
- El debounce de 500ms debería minimizar interrupciones

## Métricas de Rendimiento

Verifica en la consola:

```
Cargados 1000 bookmarks  (~50ms)
Índice construido: 1000 bookmarks, 5000 términos indexados  (~40ms)
```

Por cada búsqueda:
```
✅ Encontrados X resultados para "query"  (~10-50ms)
```

## Checklist Final

- [ ] Extensión recargada en chrome://extensions/
- [ ] DevTools abierto en popup
- [ ] Console sin errores
- [ ] Mensaje "Cargados X bookmarks" visible
- [ ] Mensaje "Índice construido" visible
- [ ] Búsqueda responde a cada letra
- [ ] Resultados se actualizan en tiempo real
- [ ] No aparecen warnings de "Índice no listo"
- [ ] Navegación con flechas funciona
- [ ] Enter abre el bookmark seleccionado

---

**Si todos los checks pasan, el problema está corregido! ✅**

**Si algún check falla, revisa los logs de la consola y reporta el error específico.**

