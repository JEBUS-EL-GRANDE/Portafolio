---
title: "Lumina Tokens"
description: "Sistema de diseño multi-marca y compilador de tokens perceptuales en espacio oklch con contraste AA automático."
image: "../../assets/images/projects/lumina-design.png"
imageAlt: "Paleta de tokens perceptuales oklch y preview de componentes en Lumina Tokens"
tags: ["Astro", "Tailwind CSS", "TypeScript", "Figma", "Vite"]
demoUrl: "https://lumina-tokens.example.dev"
repoUrl: "https://github.com/alejandrovega/lumina-tokens"
bentoSize: "wide"
order: 4
year: "2025"
role: "Design Systems Lead"
accentColor: "#ec4899"
metrics:
  - label: "Peso CSS final"
    value: "6.4 KB"
  - label: "Componentes"
    value: "54"
  - label: "Contraste WCAG"
    value: "100% AA/AAA"
featured: true
---

## El reto

Mantener coherencia visual entre 6 productos web y aplicaciones nativas sin obligar a los diseñadores a ajustar manualmente cada escala cromática para modo oscuro y modo claro.

## Arquitectura y solución

Creé un compilador de design tokens en **TypeScript** que sincroniza variables directamente desde **Figma** y genera escalas perceptualmente uniformes en **oklch** para **Tailwind CSS v4**, validando automáticamente el ratio APCA/WCAG en CI.

### Decisiones clave
- **Armonía perceptual real**: curvas de luminosidad constante en `oklch` que evitan tonos apagados en gradientes.
- **Documentación viva en Astro**: cero JavaScript por defecto en páginas de referencia y ejemplos interactivos en islas aisladas.
- **Regresión visual automatizada**: capturas en cada Pull Request antes de publicar paquetes.
