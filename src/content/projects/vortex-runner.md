---
title: "Vortex Runner"
description: "Orquestador de pipelines CI/CD sobre microVMs efímeras con caché distribuida de artefactos y arranque en 180 ms."
image: "../../assets/images/projects/vortex-ci.png"
imageAlt: "Grafo de ejecución DAG de Vortex Runner con nodos iluminados en naranja y violeta"
tags: ["Rust", "Go", "Docker", "GitHub Actions", "Cloudflare"]
demoUrl: "https://vortex-runner.example.dev"
repoUrl: "https://github.com/alejandrovega/vortex-runner"
bentoSize: "tall"
order: 5
year: "2024"
role: "Systems & DevOps Engineer"
accentColor: "#f97316"
metrics:
  - label: "Cold start"
    value: "180 ms"
  - label: "Ahorro en builds"
    value: "3.4x más rápido"
  - label: "Aislamiento"
    value: "MicroVM"
featured: true
---

## El reto

Los runners compartidos tradicionales sufrían arranques lentos, contaminación entre builds y cuellos de botella al restaurar dependencias pesadas en monorepos.

## Arquitectura y solución

Construí un daemon en **Rust** y **Go** que aprovisiona microVMs efímeras con snapshots copy-on-write y una caché de contenido direccionable distribuida por región.

### Decisiones clave
- **Aislamiento de hardware por job**: cada ejecución corre en su propio kernel minimalista descartado al terminar.
- **Logs en streaming estructurado**: filtrado instantáneo por paso, código de salida y consumo de memoria.
- **Integración drop-in**: compatible con workflows existentes de GitHub Actions cambiando una sola línea.
