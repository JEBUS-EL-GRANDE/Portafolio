# Portafolio — 

Portafolio profesional construido con **Astro 6 + TypeScript + Tailwind CSS v4**, animaciones GSAP/ScrollTrigger, smooth scroll con Lenis, shader WebGL (OGL) con fallback CSS y View Transitions de Astro.

## Arranque

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/
npm run preview
npm run check    # chequeo de tipos de Astro
```

> `vite` está fijado a `7.3.8` para que el plugin de Tailwind v4 no entre en conflicto con la versión de Vite que usa Astro 6.

## Estructura

```txt
src/
  components/        # Hero, Navbar, TechMarquee, TechGrid, ProjectCard, About,
                     # ContactForm, Footer, LiquidBackground, Cursor, TechIcon
  content/
    projects/*.md    # casos de estudio (editables sin tocar código)
    tech.json        # tecnologías (editable sin tocar código)
  layouts/BaseLayout.astro
  pages/
    index.astro
    proyectos/[slug].astro
    404.astro
  scripts/interactions.ts   # Lenis, reveals, tilt, magnetic, distorsión, formulario
  styles/global.css         # tokens oklch, glassmorphism, animaciones, accesibilidad
```

## Agregar un proyecto

1. Copia `src/content/projects/aether-synth.md` con un nuevo nombre, p. ej. `mi-proyecto.md`.
2. Ajusta el frontmatter:

   ```yaml
   ---
   title: "Mi proyecto"
   description: "Una frase clara sobre qué resuelve."
   image: "../../assets/images/projects/mi-proyecto.png"
   imageAlt: "Descripción de la imagen para lectores de pantalla"
   tags: ["Astro", "TypeScript", "PostgreSQL"]
   demoUrl: "https://tu-demo.example.dev"
   repoUrl: "https://github.com/tu-usuario/mi-proyecto"
   bentoSize: "standard"   # large | wide | tall | standard | compact
   order: 7                # orden en la sección Proyectos
   year: "2026"
   role: "Full Stack Engineer"
   accentColor: "#8b5cf6"
   metrics:
     - label: "Latencia"
       value: "28 ms"
   featured: true
   ---
   ```

3. Coloca la imagen en `src/assets/images/projects/` (1600×1000 funciona bien).
4. Escribe el caso de estudio en Markdown debajo del frontmatter (`## El reto`, etc.).
5. La ruta `/proyectos/mi-proyecto/` se genera automáticamente.

## Agregar una tecnología

Edita `src/content/tech.json` y añade un objeto al array:

```json
{
  "id": "svelte",
  "name": "Svelte",
  "category": "Frontend",
  "level": "Intermedio · 2 años",
  "years": 2,
  "color": "#FF3E00",
  "icon": "svelte"
}
```

- `category` debe ser una de: `Frontend`, `Backend`, `Bases de datos`, `DevOps`, `Herramientas`.
- El icono se resuelve en `src/components/TechIcon.astro`. Si `icon` no existe ahí, se usa un icono genérico; añade un bloque `name === 'svelte'` para dibujar el tuyo.
- Aparecerá automáticamente en el marquee y en la grid por categoría.

## Personalización

- **Identidad / SEO:** `astro.config.mjs` (`site`) y los textos en `BaseLayout.astro`, `Hero.astro`, `About.astro` y `ContactForm.astro`.
- **Colores:** tokens oklch en `src/styles/global.css` (`@theme` y `:root`). Modo claro en `[data-theme="light"]`.
- **Formulario:** validación y envío en `src/scripts/interactions.ts`. Por defecto abre `mailto:`; sustituye ese bloque por un `fetch()` a tu endpoint real.
- **Movimiento:** `prefers-reduced-motion` desactiva shader, Lenis, cursor, tilt, marquee y reveals. El shader también usa fallback CSS si no hay WebGL.

## Notas de rendimiento

- Islas Preact solo en `Navbar` (`client:idle`), `Cursor` (`client:idle`) y `LiquidBackground` (`client:visible`); el resto es HTML estático.
- Imágenes optimizadas con `<Picture>` (AVIF + WebP) e `<Image>` (WebP), con `sizes` y lazy loading.
- Shader limitado a 30 FPS, DPR máximo 1.25 y pausado cuando la pestaña está oculta.
















dededdedwze================================








## Carpeta `.astro/` (archivos autogenerados por Astro)

> Nota: Astro genera y actualiza esta carpeta automáticamente al ejecutar `astro sync`, `dev` o `build`. No debe editarse manualmente.


src/components/ (componentes de UI)