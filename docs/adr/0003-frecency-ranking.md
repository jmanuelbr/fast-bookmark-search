# Ranking por frecuencia (frecency) como boost O(1), no como reordenación global

La restricción rectora del proyecto es que ningún cambio degrade la velocidad de búsqueda por pulsación. Queríamos que "el bookmark que el usuario abre una y otra vez" ganara posiciones, algo que el boost por recencia existente no captura: la recencia solo mira la posición dentro de las últimas 15 URLs distintas del historial, sin contador de usos.

La vía "obvia" sería mantener un ranking global de popularidad y reordenar todos los bookmarks, pero eso invita a escaneos o estructuras que crecen sin límite y que podrían acabar tocando el camino de búsqueda.

Decidimos en su lugar un **boost aditivo O(1)**: un almacén aparte `bookmarkFrecency` (`url → { count, lastTs }`) en `chrome.storage.local`, acotado a 500 URLs. En `calculateScore` se hace un único lookup en un `Map` y una aritmética simple (frecuencia con rendimientos decrecientes `log2` + decaimiento temporal por `lastTs`). No hay escaneos nuevos por pulsación: el coste por candidato sigue siendo constante, igual que el boost por recencia que ya existía.

El registro de aperturas (`recordFrecency`) y la poda del almacén ocurren **al abrir un bookmark**, nunca durante la búsqueda. La frecuencia respeta la misma política de privacidad que el historial: solo se cuenta si el historial está habilitado y se borra al limpiar el historial.

## Consequences

- Hay dos señales de uso separadas (recencia por posición y frecuencia por contador) que se suman en el score en vez de un único modelo unificado; un futuro lector podría intentar fundirlas sin conocer el motivo (mantener el coste O(1) y no romper el comportamiento probado de la recencia).
- El almacén de frecuencia está acotado a 500 URLs: las entradas menos valiosas (menor conteo y, a igualdad, más antiguas) se podan al superar el límite, de modo que el almacenamiento y el coste de alimentar el `Map` permanecen acotados.
- Al compartir toggle con el historial, deshabilitar el historial también congela la frecuencia; es intencionado (misma naturaleza de dato de uso).
