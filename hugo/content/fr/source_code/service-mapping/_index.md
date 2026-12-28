---
description: Taguez votre télémétrie APM avec des informations Git pour lier les services
  au code source.
further_reading:
- link: /tracing/
  tag: Documentation
  text: En savoir plus sur l'APM
- link: /tracing/trace_collection/dd_libraries/
  tag: Documentation
  text: En savoir plus sur les SDK Datadog
- link: /opentelemetry/
  tag: Documentation
  text: En savoir plus sur OpenTelemetry dans Datadog
title: Mappage des services pour Source Code Integration
type: multi-code-lang
---
## Présentation {#overview}

Vous pouvez associer vos [spans][3] APM à des données Git pour lier une version d'application en cours d'exécution à un dépôt et un commit particuliers. Cela débloque les [fonctionnalités de code source][4] dans les produits basés sur l'APM.

[Intégrez des informations Git](#embed-git-information-in-your-build-artifacts) dans vos artefacts de build déployés pour permettre aux [Datadog SDKs][1] de les lire et d'attacher automatiquement les tags `git.commit.sha` et `git.repository_url` à chaque span. Si vous instrumentez plutôt vos services avec des SDK OpenTelemetry, consultez [Intégrer des informations Git avec les SDK OpenTelemetry][5].

<div class="alert alert-info">Si <a href="/tracing/">APM</a> est déjà configuré, accédez à <a href="https://app.datadoghq.com/source-code/setup/apm">{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Link Source Code{{< /ui >}}</a> pour configurer Source Code Integration pour vos services backend.</div>

## Intégrer des informations Git dans vos artefacts de build {#embed-git-information-in-your-build-artifacts}

Vous pouvez intégrer une URL de dépôt et un hash de commit dans votre artefact de build. Les [Datadog SDKs][1] utilisent ces informations pour ajouter automatiquement des tags à la télémétrie de votre service APM. Pour les [OpenTelemetry SDKs][5], définissez les informations Git en tant qu'attributs de ressource.

Sélectionnez l'une des options de SDK suivantes qui prennent en charge l'intégration des informations Git :

{{< card-grid >}}
  {{< image-card href="/source_code/service-mapping/dotnet/" src="integrations_logos/dotnet-core.png" alt=".NET" tooltip=".NET" >}}
  {{< image-card href="/source_code/service-mapping/go/" src="integrations_logos/go-metro.png" alt="Go" tooltip="Go" >}}
  {{< image-card href="/source_code/service-mapping/java/" src="integrations_logos/java.png" alt="Java" tooltip="Java" >}}
  {{< image-card href="/source_code/service-mapping/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" tooltip="Node.js" >}}
  {{< image-card href="/source_code/service-mapping/php/" src="integrations_logos/php.png" alt="PHP" tooltip="PHP" >}}
  {{< image-card href="/source_code/service-mapping/python/" src="integrations_logos/python.png" alt="Python" tooltip="Python" >}}
  {{< image-card href="/source_code/service-mapping/ruby/" src="integrations_logos/ruby.png" alt="Ruby" tooltip="Ruby" >}}
  {{< image-card href="/source_code/service-mapping/opentelemetry/" src="integrations_logos/otel.png" alt="OpenTelemetry" tooltip="SDK OpenTelemetry" >}}
  {{< image-card href="/source_code/service-mapping/other/" title="Autres langues" tooltip="Autres langues" >}}
{{< /card-grid >}}

### Intégrer des informations Git avec les SDK OpenTelemetry {#embed-git-information-with-opentelemetry-sdks}

Si vous instrumentez vos services avec un SDK OpenTelemetry au lieu d'un SDK Datadog, les étapes sont les mêmes pour chaque langage. Définissez les informations Git comme attributs de ressource OpenTelemetry `vcs.repository.url.full` et `vcs.ref.head.revision`. Pour obtenir des instructions, consultez [Intégrer des informations Git avec les SDK OpenTelemetry][5].

## Effectuer le build dans un conteneur Docker {#build-inside-a-docker-container}

Si votre processus de compilation est exécuté en CI dans un conteneur Docker, utilisez un [contexte nommé][2] pour rendre votre dossier `.git` disponible au moment de la compilation :

1. Ajoutez votre dossier `.git` en tant que contexte de compilation nommé :

   ```shell
   docker build [...] --build-context dotgit=<path to your local .git folder>
   ```

2. Dans votre `Dockerfile`, montez le dossier `.git` avant d'exécuter votre compilation :

   ```dockerfile
   RUN --mount=from=dotgit,target=<path to where you expect .git to be in your build container> <your build command>
   ```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/trace_collection/dd_libraries/
[2]: https://docs.docker.com/build/concepts/context/#named-contexts
[3]: /fr/glossary/#span
[4]: /fr/source_code/snippets-and-links/
[5]: /fr/source_code/service-mapping/opentelemetry/