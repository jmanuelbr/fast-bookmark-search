# ⚡ Inicio Rápido - Fast Bookmark Search

## 🚀 Instalación en 3 Pasos

### Paso 1: Abre Chrome Extensions
```
chrome://extensions/
```

### Paso 2: Activa el Modo Desarrollador
> Interruptor en la esquina superior derecha

### Paso 3: Carga la Extensión
> "Cargar extensión sin empaquetar" → Selecciona esta carpeta

---

## ✅ Verificación Rápida

La extensión está lista si ves:
- ✅ Icono azul con bookmark y lupa
- ✅ Nombre: "Fast Bookmark Search"
- ✅ Sin errores en la tarjeta de la extensión

---

## 🎯 Primer Uso

1. **Haz clic** en el icono de la extensión
2. **Escribe** algo que hayas guardado en bookmarks
3. **Observa** los resultados instantáneos
4. **Presiona Enter** o **haz clic** para abrir

---

## 🎮 Controles

| Acción | Método |
|--------|--------|
| Buscar | Empezar a escribir |
| Navegar | ↑ / ↓ |
| Abrir | Enter o Click |
| Cerrar | Esc |

---

## 💡 Ejemplos de Búsqueda

```
"git"           → github, gitlab, git documentation
"doc py"        → python documentation
"youtube"       → tus videos favoritos
"face"          → facebook, interface, etc.
```

---

## 🔧 ¿Problemas?

### No se carga la extensión
→ Verifica que todos los archivos estén presentes:
```bash
ls -la icons/*.png
# Debe mostrar: icon16.png, icon32.png, icon48.png, icon128.png
```

### No aparecen resultados
→ Inspecciona el popup para ver errores:
```
Clic derecho en el icono → "Inspeccionar popup"
```

### Iconos faltantes
→ Regenera los iconos (si es necesario):
```bash
cd icons
for size in 16 32 48 128; do
  sips -s format png -z $size $size icon.svg --out icon${size}.png
done
```

---

## 📚 Más Información

- **Guía completa**: [README.md](README.md)
- **Instalación detallada**: [INSTALL_ES.md](INSTALL_ES.md)
- **Documentación técnica**: [TECHNICAL.md](TECHNICAL.md)

---

## 🎉 ¡Listo!

Tu extensión está funcionando. Disfruta de la búsqueda ultra-rápida de bookmarks.

**Tip**: Fija la extensión a tu barra de herramientas para acceso rápido (icono 🧩 → 📌)

