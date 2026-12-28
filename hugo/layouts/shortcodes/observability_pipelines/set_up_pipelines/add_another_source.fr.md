Pour ajouter une autre source à votre pipeline :

1. Cliquez sur **Add another source** en bas de la zone Sources.
1. Sélectionnez une source dans le menu déroulant et configurez-la.

**Remarques** :

- Vous pouvez ajouter jusqu'à 10 sources à un pipeline.
- Si vous ajoutez plusieurs sources du même type à un pipeline, vous devez utiliser [Secrets Management][101]. Par exemple, si vous ajoutez deux sources HTTP Client pour deux clients HTTP différents, vous devez utiliser des identifiants de secret pour l'URL de l'endpoint du client HTTP. Vous ne pouvez pas utiliser la  par défaut`SOURCE_HTTP_CLIENT_ENDPOINT_URL` pour stocker deux URI de client HTTP différentes.

[101]: /fr/observability_pipelines/configuration/secrets_management/
