---
code_lang: rust
code_lang_weight: 60
title: Requisitos de compatibilidad de Rust
type: multi-code-lang
---
## Capacidades de Code Security {#code-security-capabilities}

Las siguientes capacidades de Code Security son compatibles con el SDK de Rust (crate `datadog-opentelemetry`) para la versión especificada:

| Capacidad de Code Security                    | Versión mínima del SDK de Rust    |
| ------------------------------------------- | ----------------------------|
| Software Composition Analysis (SCA) en tiempo de ejecución | 0.7.0                       |
| Runtime Code Analysis (IAST)                | no se admite               |

## Compatibilidad con lenguajes y frameworks {#language-and-framework-compatibility}

### Versiones de Rust compatibles {#supported-rust-versions}

El SDK de Rust de Datadog es de código abierto. Consulte el [repositorio de GitHub][1] para obtener más información.

La versión mínima de Rust compatible (MSRV) es 1.91.1. Para obtener la lista completa de versiones compatibles de OpenTelemetry y crates relacionados, consulte [Requisitos de compatibilidad de Rust][2].

## Cómo se detectan las dependencias {#how-dependencies-are-detected}

El SDK de Rust registra las dependencias de su aplicación en tiempo de compilación. Cuando se compila el crate `datadog-opentelemetry`, su script de compilación ejecuta `cargo metadata` y `cargo tree` en su espacio de trabajo e incrusta el grafo de dependencias en su binario. En tiempo de ejecución, el SDK informa las dependencias del binario que se está ejecutando.

- Las dependencias se recopilan solo para compilaciones de lanzamiento (`cargo build --release` o un perfil que herede de `release`). Las compilaciones de depuración no informan dependencias.
- Para recopilar dependencias también para compilaciones de depuración, establezca `DD_TELEMETRY_DEPENDENCY_COLLECTION_ENABLED=true` durante la compilación.
- El script de compilación localiza su espacio de trabajo desde el directorio de salida de la compilación. Si el directorio de destino está fuera del espacio de trabajo, por ejemplo cuando configura `CARGO_TARGET_DIR` o compila en un contenedor que los monta por separado, indique al script de compilación la ubicación de su espacio de trabajo en `.cargo/config.toml`:

  ```toml
  [env]
  CARGO_WORKSPACE_DIR = { value = "", relative = true }
  ```

La recopilación de dependencias nunca hace que falle su compilación. Si se omite la recopilación, por ejemplo en una compilación de depuración, o si la telemetría está deshabilitada, el SDK registra un error al inicio. Otras fallas de recopilación se registran en el nivel de depuración y Runtime SCA no reporta bibliotecas para el servicio.

**Nota**: Runtime SCA requiere telemetría. No establezca `DD_INSTRUMENTATION_TELEMETRY_ENABLED` ni `DD_TELEMETRY_DEPENDENCY_COLLECTION_ENABLED` en `false`.

## Integrations {#integrations}

- **Software Composition Analysis (SCA) en tiempo de ejecución** es compatible con todos los frameworks.

[1]: https://github.com/DataDog/dd-trace-rs
[2]: /es/tracing/trace_collection/compatibility/rust