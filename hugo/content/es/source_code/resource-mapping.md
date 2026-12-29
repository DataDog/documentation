---
description: Aprenda a conectar los recursos del clúster de Kubernetes con el código
  fuente que se utilizó para desplegarlos mediante anotaciones.
title: Asignación de recursos de Kubernetes para Source Code Integration
---
La asignación de recursos y código fuente de Datadog le permite conectar los recursos del clúster con el código fuente
que se utilizó para desplegarlos mediante anotaciones de Kubernetes.

## Configuración {#configuration}

`origin.datadoghq.com/location` contiene contenido diferente según cómo se hayan desplegado los recursos.

Agregue la anotación correspondiente a continuación en `metadata.annotations`.

{{< tabs >}}
{{% tab "YAML de Kubernetes sin procesar" %}}
Si desplegó recursos mediante `kubectl`, use el siguiente formato de anotación:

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
{{% tab "Helm chart" %}}
Si desplegó recursos mediante `helm`, el formato de anotación que debe usar depende de cómo se invocó `helm install`.
Estas son las formas posibles de hacerlo:

{{% collapse-content title="Referencia del chart" level="h3" expanded=false id="chart-reference" %}}

Use esta opción cuando el chart esté almacenado sin empaquetar en el repositorio git.

Use el comando de instalación `helm install <release> <chart/path>`.

Use el siguiente formato de anotación:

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
{{% collapse-content title="Ruta a un chart empaquetado" level="h3" expanded=false id="path-to-chart" %}}

Use esta opción cuando el chart esté almacenado en el repositorio git como un archivo empaquetado.

Use el comando de instalación `helm install <release> <chart/path/arch-x.y.z.tgz>`.

Use el siguiente formato de anotación:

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
{{% collapse-content title="Ruta al directorio de un chart sin empaquetar" level="h3" expanded=false id="path-to-unpacked-chart" %}}

Use esta opción cuando el chart esté almacenado en algún lugar del repositorio git actual y se desempaquete durante la instalación.

Use el comando de instalación `helm install <release> <unpacked/path/dir>`.

Use el siguiente formato de anotación:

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
{{% collapse-content title="URL absoluta" level="h3" expanded=false id="absolute-url" %}}

Use el comando de instalación `helm install mynginx https://example.com/charts/nginx-1.2.3.tgz`.

Use el siguiente formato de anotación:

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
{{% collapse-content title="Referencia del chart y URL del repositorio" level="h3" expanded=false id="chart-reference-and-repo" %}}

Use el comando de instalación `helm install --repo https://example.com/charts/ mynginx nginx`.

Use el siguiente formato de anotación:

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
{{% collapse-content title="Registros OCI" level="h3" expanded=false id="oci-registries" %}}

Use el comando de instalación `helm install mynginx --version 1.2.3 oci://example.com/charts/nginx`.

Use el siguiente formato de anotación:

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

Para el caso de uso de Helm, Datadog proporciona un complemento de Helm de código abierto que puede instalar
y usar para agregar anotaciones automáticamente. Consulte el repositorio del complemento en [GitHub](https://github.com/DataDog/helm-plugin).

{{% /tab %}}
{{< /tabs >}}