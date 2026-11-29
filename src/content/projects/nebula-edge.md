---
title: "Nebula Edge"
description: "Plataforma de observabilidad distribuida y telemetría en tiempo real para clústeres multi-región con ingesta sub-segundo."
image: "../../assets/images/projects/nebula-cloud.png"
imageAlt: "Interfaz oscura de Nebula Edge mostrando gráficas de latencia en tiempo real y topología de nodos"
tags: ["TypeScript", "Go", "ClickHouse", "WebGL", "Docker"]
demoUrl: "https://nebula-edge.example.dev"
repoUrl: "https://github.com/alejandrovega/nebula-edge"
bentoSize: "large"
order: 1
year: "2026"
role: "Lead Architect & Frontend"
accentColor: "#8b5cf6"
metrics:
  - label: "Eventos / seg"
    value: "1.4M+"
  - label: "Latencia P99"
    value: "38 ms"
  - label: "Reducción de costos"
    value: "-42%"
featured: true
---

## El reto

Los equipos de infraestructura necesitaban inspeccionar trazas distribuidas y métricas de miles de microservicios sin esperar varios minutos por agregaciones pesadas ni sufrir caídas de FPS al visualizar millones de puntos.

## Arquitectura y solución

Diseñé un pipeline de ingesta en **Go** respaldado por buffers en **Redis** y almacenamiento columnar, junto con un cliente web en **TypeScript** que renderiza series temporales y grafos de dependencias usando buffers WebGL y Workers dedicados para mantener 60 FPS constantes.

### Decisiones clave
- **Streaming binario con WebSockets**: compresión delta de métricas en el borde antes de llegar al navegador.
- **Consultas predictivas**: precarga inteligente de ventanas temporales adyacentes mientras el usuario hace zoom.
- **Modo accesible de alto contraste**: paletas en espacio `oklch` validadas para daltonismo y lectura prolongada.

## Resultados

Adoptado por más de 40 equipos de ingeniería internos, reduciendo el tiempo medio de diagnóstico de incidentes (MTTR) en un **58%** durante despliegues críticos.
