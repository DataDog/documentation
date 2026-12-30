---
code_lang: rust
code_lang_weight: 90
description: Requisitos de compatibilidad para el rastreador de Datadog para Rust
further_reading:
- link: tracing/trace_collection/custom_instrumentation/rust
  tag: Documentación
  text: Instrumente su aplicación
- link: https://github.com/DataDog/dd-trace-rs
  tag: Sitio externo
  text: repositorio dd-trace-rs
title: Requisitos de compatibilidad de Rust
type: multi-code-lang
---
El SDK de Datadog para Rust es de código abierto. Para obtener más información, consulte el [`dd-trace-rs` repositorio][1] o el [`datadog-opentelemetry` crate][4].

## Compatibilidad con el lenguaje y la biblioteca {#language-and-library-support}

El SDK de Rust depende de versiones específicas del compilador de Rust y del crate de OpenTelemetry.

| Componente | Requisito |
|---|---|
| Versión de Rust | 1.91.1 (MSRV) |
| [Crate de OpenTelemetry][3] | Versión 0.33 |

## Integrations {#integrations}

El SDK de Datadog para Rust no proporciona instrumentación automática.

Debe instrumentar manualmente su aplicación usando la API de OpenTelemetry. Esto incluye:
- Creación de spans para funciones u operaciones.
- Adición de atributos (tags) y eventos a los spans.
- Propagación manual del contexto de traza para trazas distribuidas.

Para ver ejemplos, consulte la documentación de [Instrumentación personalizada en Rust][2].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-trace-rs
[2]: /es/tracing/trace_collection/custom_instrumentation/rust
[3]: https://crates.io/crates/opentelemetry
[4]: https://crates.io/crates/datadog-opentelemetry