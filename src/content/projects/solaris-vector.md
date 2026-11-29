---
title: "Solaris Vector"
description: "Motor de búsqueda semántica híbrida (BM25 + embeddings) desplegado en el Edge con latencia global inferior a 25 ms."
image: "../../assets/images/projects/solaris-ai.png"
imageAlt: "Visualización de nodos vectoriales y conexiones semánticas en Solaris Vector"
tags: ["TypeScript", "Cloudflare", "PostgreSQL", "GraphQL", "React"]
demoUrl: "https://solaris-vector.example.dev"
repoUrl: "https://github.com/alejandrovega/solaris-vector"
bentoSize: "compact"
order: 6
year: "2024"
role: "Full Stack Architect"
accentColor: "#6366f1"
metrics:
  - label: "Latencia global"
    value: "22 ms"
  - label: "Documentos"
    value: "2.8M"
  - label: "Precisión Top-5"
    value: "94.6%"
featured: true
---

## El reto

Ofrecer búsqueda instantánea sobre documentación técnica multilingüe combinando coincidencia exacta de símbolos de código con comprensión semántica del lenguaje natural.

## Arquitectura y solución

Combiné índices léxicos ligeros en **Cloudflare Workers** con embeddings cuantizados almacenados en **PostgreSQL (pgvector)** y fusión de ranking recíproco (RRF), servidos mediante **GraphQL** con tipado estricto de extremo a extremo.

### Decisiones clave
- **Quantización binaria**: reducción de memoria en 8x manteniendo la relevancia en consultas técnicas.
- **Resaltado contextual inteligente**: fragmentos relevantes generados en streaming sin penalizar el TTFB.
- **SDK ligero**: paquete cliente de apenas 2.1 KB con soporte para debounce adaptativo y cancelación por `AbortController`.
