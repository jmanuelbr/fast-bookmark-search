# Fast Bookmark Search

Extensión de Chrome que busca en los marcadores del usuario de forma casi instantánea desde un popup. Su restricción rectora es que ningún cambio puede degradar la velocidad de búsqueda.

## Language

### Búsqueda

**Match exacto**:
Resultado obtenido por el índice invertido de prefijos, donde la query aparece como subcadena (`includes`) del título, URL o ruta. Es el camino rápido histórico.
_Avoid_: búsqueda normal, búsqueda literal

**Match fuzzy**:
Resultado obtenido por coincidencia de **subsecuencia**: las letras de la query aparecen en orden pero no necesariamente contiguas (`gh` → GitHub). No incluye tolerancia a erratas.
_Avoid_: búsqueda aproximada, Levenshtein, tolerancia a erratas

**Escalonado**:
Estrategia por la que el fuzzy actúa solo como red de seguridad: se ejecuta únicamente cuando la query tiene ≥3 caracteres y el match exacto devolvió menos de ~8 resultados, y sus resultados se añaden por debajo de los exactos.
_Avoid_: fallback, tiered

**Boost por recencia**:
Ajuste de puntuación que sube los bookmarks presentes en el historial de clics, con más peso cuanto más reciente. No es frecuencia: el modelo actual solo guarda las 15 URLs distintas más recientes, sin contador de usos.
_Avoid_: ranking por frecuencia, popularidad

### Pestañas

**Misma página**:
Criterio para decidir que una pestaña abierta corresponde al bookmark seleccionado: URL comparada de forma **normalizada** (ignorando el fragmento `#…` y la barra final, respetando el query string `?…`), a través de **todas las ventanas**.
_Avoid_: URL igual, misma URL

**Salto a pestaña existente**:
Comportamiento (Feature A) por el que, si existe una pestaña con la "misma página", se activa esa pestaña (la de `lastAccessed` mayor si hay varias) en lugar de abrir una nueva. Es un ajuste activado por defecto (`switchToExistingTab`).
_Avoid_: reutilizar pestaña, focus tab

**Abrir forzado**:
Acción del usuario que ignora el salto a pestaña existente y abre siempre una pestaña nueva, mediante `Ctrl/Cmd+Enter` o `Ctrl/Cmd+clic`.
_Avoid_: abrir en nueva pestaña
