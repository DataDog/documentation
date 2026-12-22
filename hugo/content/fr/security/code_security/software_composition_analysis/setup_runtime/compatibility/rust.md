---
code_lang: rust
code_lang_weight: 60
title: Exigences de compatibilité Rust
type: multi-code-lang
---
## Fonctionnalités Code Security {#code-security-capabilities}

Les fonctionnalités de Code Security suivantes sont prises en charge dans le SDK Rust (crate `datadog-opentelemetry`), pour la version spécifiée :

| Fonctionnalité Code Security                    | Version minimale du SDK Rust    |
| ------------------------------------------- | ----------------------------|
| Runtime Software Composition Analysis (SCA) | 0.7.0                       |
| Runtime Code Analysis (IAST)                | non pris en charge               |

## Compatibilité avec les langages et frameworks {#language-and-framework-compatibility}

### Versions Rust prises en charge {#supported-rust-versions}

Le SDK Datadog Rust est open source. Consultez le [dépôt GitHub][1] pour plus d'informations.

La version minimale de Rust prise en charge (MSRV) est 1.91.1. Pour la liste complète des versions prises en charge d'OpenTelemetry et des crates associés, consultez [Exigences de compatibilité Rust][2].

## Détection des dépendances {#how-dependencies-are-detected}

Le SDK Rust enregistre les dépendances de votre application au moment de la compilation. Lorsque le crate `datadog-opentelemetry` est compilé, son script de compilation exécute `cargo metadata` et `cargo tree` sur votre espace de travail, et intègre le graphe des dépendances dans votre binaire. Au moment de l'exécution, le SDK signale les dépendances du binaire en cours d'exécution.

- Les dépendances sont collectées uniquement pour les compilations en mode release (`cargo build --release`, ou un profil qui hérite de `release`). Les builds de débogage ne signalent aucune dépendance.
- Pour collecter également les dépendances pour les builds de débogage, définissez `DD_TELEMETRY_DEPENDENCY_COLLECTION_ENABLED=true` lors de la compilation.
- Le script de compilation localise votre espace de travail à partir du répertoire de sortie de compilation. Si le répertoire cible se trouve en dehors de l'espace de travail, par exemple lorsque vous définissez `CARGO_TARGET_DIR` ou que vous compilez dans un conteneur qui les monte séparément, pointez le script de compilation vers votre espace de travail dans `.cargo/config.toml` :

  ```toml
  [env]
  CARGO_WORKSPACE_DIR = { value = "", relative = true }
  ```

La collecte des dépendances ne fait jamais échouer votre build. Si la collecte est ignorée, par exemple dans un build de débogage, ou si la télémétrie est désactivée, le SDK enregistre une erreur au démarrage. Les autres échecs de collecte sont enregistrés au niveau débogage, et Runtime SCA ne signale aucune bibliothèque pour le service.

**Remarque** : Runtime SCA nécessite la télémétrie. Ne définissez pas `DD_INSTRUMENTATION_TELEMETRY_ENABLED` ou `DD_TELEMETRY_DEPENDENCY_COLLECTION_ENABLED` sur `false`.

## Intégrations {#integrations}

- **Runtime Software Composition Analysis (SCA)** est pris en charge sur tous les frameworks.

[1]: https://github.com/DataDog/dd-trace-rs
[2]: /fr/tracing/trace_collection/compatibility/rust