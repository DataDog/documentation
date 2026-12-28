<!--
Shared serverless-init image reference (registries + tag conventions).
No content_filters required.
-->

Datadog publie de nouvelles versions de l'`serverless-init`image de conteneur  sur l'Azure Container Registry (ACR). Utilisez ACR pour les charges de travail Azure. Docker Hub est disponible en tant que solution de secours :

| Registre | Image |
| ---- | ---- |
| Azure Container Registry (recommandé) | `datadoghq.azurecr.io/serverless-init` |
| Docker Hub (solution de secours) | `datadog/serverless-init` |

Les images reçoivent des tags selon le versionnement sémantique, chaque nouvelle version recevant trois tags correspondants :

- `1`, `1-alpine` : utilisez-les pour suivre les dernières versions mineures, sans modifications incompatibles
- `1.x.x`, `1.x.x-alpine` : utilisez-les pour fixer une version précise de la bibliothèque
- `latest`, `latest-alpine` : utilisez-les pour suivre la dernière version publiée, qui peut inclure des modifications incompatibles
