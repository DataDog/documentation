---
description: Apprenez à connecter les ressources de cluster Kubernetes au code source
  utilisé pour les déployer à l'aide d'annotations.
title: Mappage des ressources Kubernetes pour Source Code Integration
---
Le mappage du code source et des ressources de Datadog vous permet de connecter les ressources de cluster au code source
qui a été utilisé pour les déployer, à l'aide d'annotations Kubernetes.

## Configuration {#configuration}

`origin.datadoghq.com/location` contient un contenu différent selon la manière dont les ressources ont été déployées.

Ajoutez l'annotation appropriée ci-dessous sous `metadata.annotations`.

{{< tabs >}}
{{% tab "YAML Kubernetes brut" %}}
Si vous avez déployé des ressources à l'aide de `kubectl`, utilisez le format d'annotation suivant :

```yaml
origin.datadoghq.com/location: '{
	"repo": {
		"url": "<repo URL>",
		"targetRevision": "<SHA for commit being deployed>",
		"path": "<file path of the resource>"
	}
}'
```

{{% /tab %}}
{{% tab "Chart Helm" %}}
Si vous avez déployé des ressources à l'aide de `helm`, le format d'annotation que vous devez utiliser dépend de la manière dont `helm install` a été invoqué.
Voici les différentes manières de procéder :

{{% collapse-content title="Référence de chart" level="h3" expanded=false id="chart-reference" %}}

Utilisez cette option lorsque le chart est stocké dans le dépôt git sous forme non empaquetée.

Utilisez la commande d'installation `helm install <release> <chart/path>`.

Utilisez le format d'annotation suivant :

```yaml
origin.datadoghq.com/location: '{
  "helm": {
    "repoURL": "<repo where the chart and values.yaml files are stored>",
    "targetRevision": "<commit SHA of repoURL>",
    "valuesPath": ["location of values.yaml files relative to <repoURL>"],
    "chartPath": "<chart/path> relative to <repoURL>"
  }
}'
```

{{% /collapse-content %}}
{{% collapse-content title="Chemin vers un chart empaqueté" level="h3" expanded=false id="path-to-chart" %}}

Utilisez cette option lorsque le chart est stocké dans le dépôt git sous forme d'archive.

Utilisez la commande d'installation `helm install <release> <chart/path/arch-x.y.z.tgz>`.

Utilisez le format d'annotation suivant :

```yaml
origin.datadoghq.com/location: '{
  "helm": {
    "repoURL": "<repo where the chart and values.yaml files are stored>",
    "targetRevision": "<commit SHA of repoURL>",
    "valuesPath": ["location of values.yaml files relative to <repoURL>"],
    "chartPath": "<chart/path/arch-x.y.z.tgz relative to repoURL>"
  }
}'
```

{{% /collapse-content %}}
{{% collapse-content title="Chemin vers un répertoire de chart non empaqueté" level="h3" expanded=false id="path-to-unpacked-chart" %}}

Utilisez cette option lorsque le chart est stocké quelque part dans le dépôt git actuel et décompressé lors de l'installation.

Utilisez la commande d'installation `helm install <release> <unpacked/path/dir>`.

Utilisez le format d'annotation suivant :

```yaml
origin.datadoghq.com/location: '{
  "helm": {
    "chartURL": "<URL of the chart>",
    "repoURL": "<repo where the values.yaml files are stored>",
    "targetRevision": "<commit SHA of repoURL>",
    "valuesPath": ["location of values.yaml files relative to <repoURL>"],
    "chartPath": "<unpacked/path/dir relative to repoURL>"
  }
}'
```

{{% /collapse-content %}}
{{% collapse-content title="URL absolue" level="h3" expanded=false id="absolute-url" %}}

Utilisez la commande d'installation `helm install mynginx https://example.com/charts/nginx-1.2.3.tgz`.

Utilisez le format d'annotation suivant :

```yaml
origin.datadoghq.com/location: '{
  "helm": {
    "chartURL": "<URL in the format https://example.com/charts/nginx-1.2.3.tgz>",
    "repoURL": "<repo where the values.yaml files are stored>",
    "targetRevision": "<commit SHA of repoURL>",
    "valuesPath": ["location of values.yaml files relative to <repoURL>"]
  }
}'
```

{{% /collapse-content %}}
{{% collapse-content title="Référence du chart et URL du dépôt" level="h3" expanded=false id="chart-reference-and-repo" %}}

Utilisez la commande d'installation `helm install --repo https://example.com/charts/ mynginx nginx`.

Utilisez le format d'annotation suivant :

```yaml
origin.datadoghq.com/location: '{
  "helm": {
    "chartURL": "<URL in the format https://example.com/charts/nginx>",
    "repoURL": "<repo where the values.yaml files are stored>",
    "targetRevision": "<commit SHA of repoURL>",
    "valuesPath": ["location of values.yaml files relative to <repoURL>"]
  }
}'
```

{{% /collapse-content %}}
{{% collapse-content title="Registres OCI" level="h3" expanded=false id="oci-registries" %}}

Utilisez la commande d'installation `helm install mynginx --version 1.2.3 oci://example.com/charts/nginx`.

Utilisez le format d'annotation suivant :

```yaml
origin.datadoghq.com/location: '{
  "helm": {
    "chartURL": "<URL in the format oci://example.com/charts/nginx>",
    "repoURL": "<repo where the values.yaml files are stored>",
    "targetRevision": "<commit SHA of repoURL>",
    "valuesPath": ["location of `values.yaml` files relative to <repoURL>"]
  }
}'
```

{{% /collapse-content %}}

Pour le cas d'utilisation Helm, Datadog fournit un plugin Helm open-source que vous pouvez installer
et utiliser pour ajouter des annotations automatiquement. Consultez le dépôt du plugin sur [GitHub](https://github.com/DataDog/helm-plugin).

{{% /tab %}}
{{< /tabs >}}