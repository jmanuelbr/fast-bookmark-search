# Añadir el permiso `tabs` para saltar a una pestaña existente

Para llevar al usuario a una pestaña ya abierta (Feature A, "salto a pestaña existente") en vez de abrir una nueva, la extensión debe consultar y leer las URLs de las pestañas abiertas con `chrome.tabs.query({ url })`, lo que exige el permiso `"tabs"`.

Decidimos añadir `"tabs"` al manifest pese a que introduce el aviso "Leer tu historial de navegación" al instalar/actualizar y obliga a revisar `PRIVACY_POLICY.md`. Se aceptó el coste porque es la única vía real para la feature; abrir con `chrome.tabs.create` seguía sin necesitar permisos, pero *detectar* la pestaña existente no.

## Consequences

- Una actualización que añade permisos puede desactivar la extensión hasta que el usuario re-acepte.
- Hay que mantener `PRIVACY_POLICY.md` alineada con el nuevo acceso.
