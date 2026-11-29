---
title: "Aether Synth"
description: "Sintetizador modular colaborativo en el navegador con procesamiento DSP vía AudioWorklet y shaders reactivos."
image: "../../assets/images/projects/aether-audio.png"
imageAlt: "Vista previa de Aether Synth con analizador espectral luminoso y controles modulares"
tags: ["WebGL", "TypeScript", "Rust", "WASM", "Tailwind CSS"]
demoUrl: "https://aether-synth.example.dev"
repoUrl: "https://github.com/alejandrovega/aether-synth"
bentoSize: "standard"
order: 2
year: "2025"
role: "Creative Technologist"
accentColor: "#22d3ee"
metrics:
  - label: "Latencia de audio"
    value: "4.2 ms"
  - label: "Motor DSP"
    value: "Rust + WASM"
  - label: "Framerate visual"
    value: "120 FPS"
featured: true
---

## El reto

Ejecutar síntesis FM polifónica y efectos de reverberación en el navegador sin bloquear el hilo principal ni producir artefactos de audio cuando el usuario manipula decenas de parámetros simultáneamente.

## Arquitectura y solución

Compilé el núcleo DSP en **Rust** hacia **WebAssembly** ejecutándose dentro de un `AudioWorklet` aislado, sincronizado mediante `SharedArrayBuffer` con un visualizador espectral en shaders **OGL**.

### Decisiones clave
- **Cero asignaciones en tiempo real**: memoria pre-reservada en WASM para garantizar latencia determinista.
- **Sincronización colaborativa**: patches compartibles por URL y edición multiusuario mediante CRDTs.
- **Controles táctiles y por teclado**: soporte completo para MIDI Web API y navegación accesible por teclado.
