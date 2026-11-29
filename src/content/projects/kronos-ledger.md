---
title: "Kronos Ledger"
description: "Motor de conciliación financiera multi-divisa con idempotencia estricta, auditoría inmutable y panel operativo."
image: "../../assets/images/projects/kronos-pay.png"
imageAlt: "Dashboard financiero de Kronos Ledger con curvas de liquidez en tonos esmeralda y cian"
tags: ["TypeScript", "Node.js", "PostgreSQL", "Redis", "Kubernetes"]
demoUrl: "https://kronos-ledger.example.dev"
repoUrl: "https://github.com/alejandrovega/kronos-ledger"
bentoSize: "standard"
order: 3
year: "2025"
role: "Senior Full Stack Engineer"
accentColor: "#10b981"
metrics:
  - label: "Disponibilidad"
    value: "99.99%"
  - label: "Transacciones / día"
    value: "850K"
  - label: "Conciliación"
    value: "Tiempo real"
featured: true
---

## El reto

Unificar liquidaciones en 18 monedas distintas con garantías de doble entrada contable, evitando bloqueos de base de datos bajo picos de tráfico en cierres diarios.

## Arquitectura y solución

Implementé un libro mayor inmutable sobre **PostgreSQL** particionado por rango temporal, combinado con bloqueos distribuidos ligeros en **Redis** y colas idempotentes en **Node.js**.

### Decisiones clave
- **Contabilidad de doble entrada verificable**: invariantes aplicadas tanto a nivel de dominio como en constraints SQL.
- **Panel de auditoría instantánea**: búsqueda por trace ID y exportación certificada en segundos.
- **Despliegues sin caída**: migraciones expand-and-contract automatizadas en Kubernetes.
