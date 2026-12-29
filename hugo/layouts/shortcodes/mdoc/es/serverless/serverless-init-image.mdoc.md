<!--
Shared serverless-init image reference (registries + tag conventions).
No content_filters required.
-->

Datadog publica nuevas versiones de la `serverless-init`imagen de contenedor  en Azure Container Registry (ACR). Utilice ACR para cargas de trabajo de Azure. Docker Hub está disponible como alternativa:

| Registro | Imagen |
| ---- | ---- |
| Azure Container Registry (recomendado) | `datadoghq.azurecr.io/serverless-init` |
| Docker Hub (alternativa) | `datadog/serverless-init` |

Las imágenes se etiquetan según el versionado semántico, y cada nueva versión recibe tres etiquetas relevantes:

- `1`, `1-alpine`: úselas para seguir las últimas versiones menores, sin cambios incompatibles
- `1.x.x`, `1.x.x-alpine`: úselas para fijar una versión exacta de la biblioteca
- `latest`, `latest-alpine`: úselas para seguir la última versión publicada, que puede incluir cambios incompatibles
