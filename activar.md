# Cómo activar secciones ocultas del portafolio

Las secciones **"Proyectos destacados"** y **"Sobre mí / Código con criterio"** están ocultas pero **no eliminadas**. Para volver a mostrarlas, solo edita un archivo.

---

## Archivo a editar

```
src/config/sections.ts
```

---

## Contenido actual (secciones ocultas)

```ts
export const SECTION_VISIBILITY = {
  projects: false,  // ← Proyectos destacados: OCULTO
  about: false,     // ← Sobre mí: OCULTO
};
```

---

## Cómo activar cada sección

### ✅ Activar "Proyectos destacados"

Cambia `projects: false` → `projects: true`:

```ts
export const SECTION_VISIBILITY = {
  projects: true,  // ← ahora visible
  about: false,
};
```

Esto también:
- Muestra el enlace **"Proyectos"** en la barra de navegación.
- Cambia el botón del Hero a **"Ver proyectos"** apuntando a `/#proyectos`.

---

### ✅ Activar "Sobre mí / Código con criterio"

Cambia `about: false` → `about: true`:

```ts
export const SECTION_VISIBILITY = {
  projects: false,
  about: true,  // ← ahora visible
};
```

Esto también muestra el enlace **"Sobre mí"** en la barra de navegación.

---

### ✅ Activar ambas a la vez

```ts
export const SECTION_VISIBILITY = {
  projects: true,
  about: true,
};
```

---

## Después de editar

Ejecuta en la terminal dentro de la carpeta del proyecto:

```powershell
npm run dev
```

O si quieres construir para producción:

```powershell
npm run build
```

> **Nota:** Ningún archivo fue eliminado. Todo el contenido original de las secciones está intacto en sus componentes correspondientes.
