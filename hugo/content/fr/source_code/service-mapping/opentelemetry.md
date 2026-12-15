---
code_lang: opentelemetry
code_lang_weight: 65
description: Définissez les informations Git en tant qu'attributs de ressource OpenTelemetry
  pour lier les services instrumentés avec les SDK OpenTelemetry au code source.
further_reading:
- link: /opentelemetry/
  tag: Documentation
  text: En savoir plus sur OpenTelemetry dans Datadog
- link: https://opentelemetry.io/docs/languages/sdk-configuration/declarative-configuration/
  tag: Site externe
  text: Configuration déclarative OpenTelemetry
title: Intégrer les informations Git avec les SDK OpenTelemetry
type: multi-code-lang
---
## Présentation {#overview}

Si vous instrumentez vos services avec un SDK OpenTelemetry, ou une distribution basée sur celui-ci, définissez les informations Git en tant qu'attributs de ressource OpenTelemetry :

| Attribut de ressource         | Valeur                                                               |
|----------------------------|---------------------------------------------------------------------|
| `vcs.repository.url.full`  | L'URL de votre dépôt, par exemple `git-provider.example/me/my-repo`. |
| `vcs.ref.head.revision`    | Le SHA du commit utilisé pour construire votre application.                      |

Si vous utilisez un SDK Datadog, y compris avec l'API OpenTelemetry, suivez plutôt les [instructions pour votre langage][1].

## Prérequis {#prerequisites}

- Vos services sont instrumentés avec un SDK OpenTelemetry. Voir [Instrumenter vos applications][5].
- Vos données OpenTelemetry atteignent Datadog. Voir [Envoyer des données OpenTelemetry à Datadog][2].

## Définissez les attributs de ressource {#set-the-resource-attributes}

Récupérez le SHA du commit en exécutant `git rev-parse HEAD` au moment de la compilation, puis intégrez-le dans votre image. Choisissez l'option qui correspond à la façon dont vous configurez votre SDK :

| Votre configuration | Option |
|---|---|
| Vous configurez votre SDK avec un fichier de configuration OpenTelemetry | [Ajouter les informations Git à votre fichier de configuration](#add-the-git-information-to-your-configuration-file-recommended) (recommandé) |
| Vous configurez votre SDK avec des variables d'environnement | [Utiliser des variables d'environnement](#use-environment-variables) |

### Ajouter les informations Git à votre fichier de configuration (recommandé) {#add-the-git-information-to-your-configuration-file-recommended}

Utilisez cette option si vous configurez votre SDK avec un fichier de [configuration déclarative][6] OpenTelemetry.

1. Ajoutez les entrées suivantes à la section `resource.attributes` de votre fichier de configuration :

   ```yaml
   resource:
     attributes:
       - name: vcs.repository.url.full
         value: ${VCS_REPOSITORY_URL_FULL}
       - name: vcs.ref.head.revision
         value: ${VCS_REF_HEAD_REVISION}
   ```

1. Ajoutez les lignes suivantes au Dockerfile de votre application :

   ```dockerfile
   ARG VCS_REPOSITORY_URL_FULL
   ARG VCS_REF_HEAD_REVISION
   ENV VCS_REPOSITORY_URL_FULL=${VCS_REPOSITORY_URL_FULL} \
       VCS_REF_HEAD_REVISION=${VCS_REF_HEAD_REVISION}
   ```

1. Ajoutez les arguments suivants à votre commande de build Docker :

   ```shell
   docker build . \
     -t my-application \
     --build-arg VCS_REPOSITORY_URL_FULL=<git-provider.example/me/my-repo> \
     --build-arg VCS_REF_HEAD_REVISION=$(git rev-parse HEAD)
   ```

### Utilisez des variables d'environnement {#use-environment-variables}

Utilisez l'une des options suivantes si vous configurez votre SDK avec des variables d'environnement. Pour utiliser un fichier de configuration à la place, consultez [Migrer vers un fichier de configuration](#migrate-to-a-configuration-file).

Les deux options nécessitent que votre SDK lise la variable d'environnement `OTEL_RESOURCE_ATTRIBUTES`. L'auto-instrumentation et les configurations par défaut des SDK la lisent. Si vous configurez manuellement la ressource SDK, incluez le détecteur de ressources d'environnement.

{{% collapse-content title="Ajouter des attributs de ressource au démarrage" level="h4" %}}
Utilisez cette option pour intégrer les informations Git à votre image lors de sa construction.

Si `OTEL_RESOURCE_ATTRIBUTES` est défini au moment de l'exécution, par exemple dans votre spécification de pod ou par l'[OpenTelemetry Operator][3], il remplace toute valeur `OTEL_RESOURCE_ATTRIBUTES` définie dans votre image. Le script de démarrage suivant fusionne les informations Git définies au moment de la construction avec la valeur `OTEL_RESOURCE_ATTRIBUTES` fournie au moment de l'exécution.

Cette option nécessite un shell dans votre image. Les images sans shell, telles que les images distroless ou `scratch`, ne peuvent pas exécuter le script. Si vous utilisez l'OpenTelemetry Operator avec ces images, utilisez plutôt des annotations.

1. Enregistrez le script suivant sous `otel-env.sh` à côté de votre Dockerfile :

   ```sh
   #!/bin/sh
   # Add Git information to OTEL_RESOURCE_ATTRIBUTES, then start the application.
   # Attributes already set in OTEL_RESOURCE_ATTRIBUTES are kept.
   set -e
   add() {
     [ -n "$2" ] || return 0
     case ",${OTEL_RESOURCE_ATTRIBUTES}," in *",$1="*) return 0 ;; esac
     # Percent-encode "%", "," and "=" as the OpenTelemetry specification requires.
     v=$(printf '%s' "$2" | sed -e 's/%/%25/g' -e 's/,/%2C/g' -e 's/=/%3D/g')
     OTEL_RESOURCE_ATTRIBUTES="${OTEL_RESOURCE_ATTRIBUTES:+$OTEL_RESOURCE_ATTRIBUTES,}$1=$v"
   }
   add vcs.repository.url.full "$VCS_REPOSITORY_URL_FULL"
   add vcs.ref.head.revision "$VCS_REF_HEAD_REVISION"
   export OTEL_RESOURCE_ATTRIBUTES
   exec "$@"
   ```

1. Ajoutez les lignes suivantes au Dockerfile de votre application. Ajoutez `/otel-env.sh` au début de votre point d'entrée existant :

   ```dockerfile
   ARG VCS_REPOSITORY_URL_FULL
   ARG VCS_REF_HEAD_REVISION
   ENV VCS_REPOSITORY_URL_FULL=${VCS_REPOSITORY_URL_FULL} \
       VCS_REF_HEAD_REVISION=${VCS_REF_HEAD_REVISION}
   COPY --chmod=755 otel-env.sh /otel-env.sh
   ENTRYPOINT ["/otel-env.sh", "<your application entrypoint>"]
   ```

1. Ajoutez les arguments suivants à votre commande de build Docker :

   ```shell
   docker build . \
     -t my-application \
     --build-arg VCS_REPOSITORY_URL_FULL=<git-provider.example/me/my-repo> \
     --build-arg VCS_REF_HEAD_REVISION=$(git rev-parse HEAD)
   ```

**Remarque** : Si votre spécification de pod Kubernetes définit `command`, elle remplace le `ENTRYPOINT` de l'image. Dans ce cas, ajoutez `/otel-env.sh` comme premier élément de `command`.
{{% /collapse-content %}}

{{% collapse-content title="Définir les attributs de ressource avec les annotations de pod Kubernetes OpenTelemetry" level="h4" %}}
Utilisez cette option si vous instrumentez des charges de travail Kubernetes avec l'[OpenTelemetry Operator][3], ou si vous utilisez le [K8s Attributes processor][9] du collecteur OpenTelemetry avec `otel_annotations: true`, et que votre outil de déploiement peut fournir le SHA du commit au moment du déploiement.

Ajoutez les [annotations][4] suivantes à votre modèle de pod :

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-application
spec:
  template:
    metadata:
      annotations:
        resource.opentelemetry.io/vcs.repository.url.full: "<git-provider.example/me/my-repo>"
        resource.opentelemetry.io/vcs.ref.head.revision: "<commitSha>"
```

Remplacez `<git-provider.example/me/my-repo>` par l'URL de votre dépôt et faites en sorte que votre outil de déploiement remplace `<commitSha>` par le SHA du commit de la version déployée. L'opérateur copie les valeurs d'annotation dans `OTEL_RESOURCE_ATTRIBUTES` sans les encoder, donc encodez en pourcentage les caractères `%`, `,` ou `=` présents dans l'URL de votre dépôt en `%25`, `%2C` ou `%3D`.

**Remarque** : L'opérateur ignore ces annotations pour les attributs qui sont déjà définis dans la variable d'environnement `OTEL_RESOURCE_ATTRIBUTES` du conteneur.
{{% /collapse-content %}}

### Migrer vers un fichier de configuration {#migrate-to-a-configuration-file}

Si votre SDK prend en charge la configuration déclarative, vous pouvez migrer des variables d'environnement vers un fichier de configuration :

1. Vérifiez que votre SDK prend en charge la configuration déclarative dans la [matrice de conformité OpenTelemetry][7]. La prise en charge est expérimentale dans certains SDK.
1. Suivez les [instructions de migration][8] d'OpenTelemetry. Le fichier de configuration de migration établit la correspondance entre les variables d'environnement que vous utilisez déjà et le format du fichier de configuration.
1. Ajoutez les informations Git à votre [fichier de configuration](#add-the-git-information-to-your-configuration-file-recommended).

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/source_code/service-mapping/#embed-git-information-in-your-build-artifacts
[2]: /fr/opentelemetry/setup/
[3]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[4]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/#configure-resource-attributes-with-annotations
[5]: /fr/opentelemetry/instrument/
[6]: https://opentelemetry.io/docs/languages/sdk-configuration/declarative-configuration/
[7]: https://github.com/open-telemetry/opentelemetry-specification/blob/main/spec-compliance-matrix.md#declarative-configuration
[8]: https://opentelemetry.io/docs/languages/sdk-configuration/declarative-configuration/#migration-configuration
[9]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/k8sattributesprocessor