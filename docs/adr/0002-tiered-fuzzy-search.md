# Fuzzy search escalonado en vez de un motor de escaneo único

La restricción rectora del proyecto es que ningún cambio degrade la velocidad de búsqueda. El fuzzy (coincidencia por subsecuencia) no puede aprovechar el índice invertido de prefijos existente, así que la vía "limpia" sería un único motor que escanea los N bookmarks en cada pulsación.

Decidimos en su lugar un enfoque **escalonado**: el índice exacto actual queda intacto y como camino primario, y el fuzzy solo se lanza cuando la query tiene ≥3 caracteres y el match exacto devolvió menos de ~8 resultados, añadiendo sus resultados por debajo. Así el caso común pasa por el mismo código probado y es imposible que la nueva funcionalidad ralentice lo que hoy es instantáneo.

## Consequences

- Existen dos caminos de búsqueda (exacto y fuzzy) en vez de uno unificado; un futuro lector podría intentar "simplificarlos" sin conocer el motivo.
- Los resultados fuzzy aparecen como un "salto" bajo los exactos, no integrados en un ranking único.
