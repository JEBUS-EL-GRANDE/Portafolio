---
title: "Galería de Arte Matemático"
description: "Galería interactiva de arte matemático con p5.js, donde puedes explorar y visualizar figuras generativas en tiempo real."
image: "../../assets/images/projects/01GaleriaArteMatematico.png"
imageAlt: "Vista previa de la galería de arte matemático interactivo con figuras generativas en p5.js"
tags: ["p5.js", "JavaScript", "Astro", "Firebase"]
demoUrl: "https://jebus-el-grande.github.io/CriaturasMatematicasP5js/"
repoUrl: "https://github.com/JEBUS-EL-GRANDE/CriaturasMatematicasP5js"
bentoSize: "large"
order: 1
year: "2025"
role: "Creador & Frontend"
accentColor: "#38bdf8"
metrics:
  - label: "Figuras"
    value: "Generativas"
  - label: "Render"
    value: "Tiempo real"
  - label: "Motor"
    value: "p5.js"
featured: true
---

## El reto

Crear un espacio público donde el arte matemático se pueda explorar de forma visual e interactiva, con una experiencia fluida directamente en el navegador.

## Arquitectura y solución

Desarrollé una galería con **Astro** y sketches en **p5.js** ejecutados en un entorno aislado, permitiendo previsualizar cada figura, filtrar por categoría y navegar la colección en tiempo real.

### Decisiones clave
- **Render interactivo**: cada figura se ejecuta en un sandbox para mantener la galería segura y estable.
- **Exploración rápida**: búsqueda y filtros por categoría para encontrar figuras al instante.
- **Base escalable**: integración preparada para sincronizar y publicar nuevas figuras desde Firestore.
