---
code_lang: rust
code_lang_weight: 90
description: Exigences de compatibilité pour le traceur Datadog Rust
further_reading:
- link: tracing/trace_collection/custom_instrumentation/rust
  tag: Documentation
  text: Instrumenter votre application
- link: https://github.com/DataDog/dd-trace-rs
  tag: Site externe
  text: dépôt dd-trace-rs
title: Exigences de compatibilité Rust
type: multi-code-lang
---
Le SDK Datadog Rust est open source. Pour plus d'informations, consultez le [`dd-trace-rs`dépôt ][1] ou le [`datadog-opentelemetry`crate ][4].

## Prise en charge des langages et des bibliothèques {#language-and-library-support}

Le SDK Rust repose sur des versions spécifiques du compilateur Rust et du crate OpenTelemetry.

| Composant | Exigence |
|---|---|
| Version de Rust | 1.91.1 (MSRV) |
| [Crate OpenTelemetry][3] | Version 0.33 |

## Intégrations {#integrations}

Le SDK Datadog Rust ne fournit pas d'instrumentation automatique.

Vous devez instrumenter manuellement votre application en utilisant l'API OpenTelemetry. Ceci inclut :
- Création de spans pour des fonctions ou des opérations.
- Ajout d'attributs (tags) et d'événements aux spans.
- Propagation manuelle du contexte de trace pour les traces distribuées.

Pour des exemples, consultez la documentation sur [l'instrumentation personnalisée Rust][2].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-trace-rs
[2]: /fr/tracing/trace_collection/custom_instrumentation/rust
[3]: https://crates.io/crates/opentelemetry
[4]: https://crates.io/crates/datadog-opentelemetry