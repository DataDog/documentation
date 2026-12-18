---
title: Rust Compatibility Requirements
code_lang: rust
type: multi-code-lang
code_lang_weight: 60
---

## Code Security capabilities

The following code security capabilities are supported in the Rust SDK (`datadog-opentelemetry` crate), for the specified version:

| Code Security capability                    | Minimum Rust SDK version    |
| ------------------------------------------- | ----------------------------|
| Runtime Software Composition Analysis (SCA) | 0.7.0                       |
| Runtime Code Analysis (IAST)                | not supported               |

## Language and framework compatibility

### Supported Rust versions

The Datadog Rust SDK is open source. View the [GitHub repository][1] for more information.

The minimum supported Rust version (MSRV) is 1.91.1. For the full list of supported versions of OpenTelemetry and related crates, see [Rust Compatibility Requirements][2].

## How dependencies are detected

The Rust SDK records your application's dependencies at build time. When the `datadog-opentelemetry` crate is compiled, its build script runs `cargo metadata` and `cargo tree` against your workspace, and embeds the dependency graph in your binary. At runtime, the SDK reports the dependencies of the binary that is running.

- Dependencies are collected for release builds only (`cargo build --release`, or a profile that inherits from `release`). Debug builds report no dependencies.
- To collect dependencies for debug builds too, set `DD_TELEMETRY_DEPENDENCY_COLLECTION_ENABLED=true` while building.
- The build script locates your workspace from the build output directory. If the target directory is outside the workspace, for example when you set `CARGO_TARGET_DIR` or build in a container that mounts them separately, point the build script at your workspace in `.cargo/config.toml`:

  ```toml
  [env]
  CARGO_WORKSPACE_DIR = { value = "", relative = true }
  ```

Dependency collection never fails your build. If collection is skipped, for example in a debug build, or if telemetry is disabled, the SDK logs an error at startup. Other collection failures are logged at the debug level, and Runtime SCA reports no libraries for the service.

**Note**: Runtime SCA requires telemetry. Do not set `DD_INSTRUMENTATION_TELEMETRY_ENABLED` or `DD_TELEMETRY_DEPENDENCY_COLLECTION_ENABLED` to `false`.

## Integrations

- **Runtime Software Composition Analysis (SCA)** is supported on all frameworks.

[1]: https://github.com/DataDog/dd-trace-rs
[2]: /tracing/trace_collection/compatibility/rust
