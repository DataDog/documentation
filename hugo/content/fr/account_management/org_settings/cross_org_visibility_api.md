---
description: Configurez des connexions de partage de données entre organisations à
  l'aide de l'API pour obtenir des analyses sur plusieurs organisations de votre compte.
title: API de connexions entre organisations
---
{{< callout url="#" btn_hidden="true">}}
  La visibilité entre organisations est en version bêta.
{{< /callout >}}

La [visibilité entre organisations][1] permet aux clients de partager des données entre différentes organisations au sein du même compte et d'afficher des analyses provenant de plusieurs organisations à un seul endroit.

Ce document décrit comment configurer des connexions entre organisations via l'API. Pour configurer des connexions via l'interface utilisateur, consultez la [visibilité entre organisations][1].

## Endpoint d'API {#api-endpoint}

Configurez les connexions via l'endpoint de l'API publique `/api/v2/org_connections`. La clé d'application que vous utilisez pour vous authentifier auprès de l'endpoint doit disposer des autorisations [`org_connections_write`][2] et [`org_connections_read`][2].

## Lister les connexions {#list-connections}

Listez toutes les connexions auxquelles cette organisation participe, soit en tant qu'organisation source, soit en tant qu'organisation de destination. Le listage des connexions nécessite l'autorisation _Org Connections Read_.

<span style="padding:3px" class="font-semibold text-api-get bg-bg-api-get">GET</span>
https://{datadog_site}/api/v2/org_connections

### Exemple {#example}
{{< code-block lang="json" collapsible="true" >}}
curl -X GET "https://{datadog_site}/api/v2/org_connections" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>"
{{< /code-block >}}

## Créer une connexion {#create-a-connection}

Crée une connexion depuis cette organisation vers l'organisation de destination. Vous devez effectuer cette opération dans l'organisation qui sera la source. La création de connexions nécessite l'autorisation _Org Connections Write_.

<span style="padding:3px" class="font-semibold text-api-post bg-bg-api-post">POST</span> https://{datadog_site}/api/v2/org_connections

**Remarque :** La charge utile de cet appel nécessite l'UUID de l'organisation de destination. Utilisez l'[endpoint][3] List your managed organizations pour obtenir l'UUID de l'organisation de destination.

### Exemple {#example-1}
{{< code-block lang="json" collapsible="true" >}}
curl -X POST "https://{datadog_site}/api/v2/org_connections" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>" \
   -d '{
        "data": {
          "type": "org_connection",
          "relationships": {
              "sink_org": {
                  "data": {
                      "type": "orgs",
                      "id": "{{the destination organization UUID}}"
                  }
              }
          }
      }
  }'
{{< /code-block >}}

### Scénarios d'échec {#failure-scenarios}

- La connexion existe déjà
- La connexion fait référence à un ID d'organisation de destination en dehors du compte

## Mettre à jour une connexion {#update-a-connection}

Met à jour le type de connexion d'une connexion existante. Vous devez effectuer cette opération depuis l'organisation source. La mise à jour des connexions nécessite l'autorisation _Org Connections Write_.

<span style="padding:3px" class="font-semibold text-api-delete bg-bg-api-delete">PATCH</span> https://{datadog_site}/api/v2/org_connections/{connection_id}

**Remarque :** La charge utile de cet appel nécessite l'UUID de la connexion. Obtenez l'UUID de la connexion à partir de la requête [List connections](#list-connections).

### Exemple {#example-2}
{{< code-block lang="json" collapsible="true" >}}
curl -X PATCH "https://{datadog_site}/api/v2/org_connections/{connection_id}" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>" \
   -d '{
        "data": {
          "type": "org_connection",
          "id": "{{the connection UUID}}",
          "attributes": {
              "connection_types": [
                  "logs",
                  "metrics"
              ]
          }
      }
  }'
{{< /code-block >}}

### Scénarios d'échec {#failure-scenarios-1}

- L'organisation ne participe pas en tant que source à la connexion
- La connexion n'existe pas

## Supprimer une connexion {#delete-a-connection}

Supprime une connexion. Effectuez cette opération depuis l'organisation source ou l'organisation de destination. Indiquez l'identifiant de la connexion à supprimer, que vous pouvez obtenir à partir de la requête [List connections](#list-connections). La suppression de connexions nécessite l'autorisation _Org Connections Write_.

<span style="padding:3px" class="font-semibold text-api-delete bg-bg-api-delete">DELETE</span> https://{datadog_site}/api/v2/org_connections/{connection_id}

### Exemple {#example-3}
{{< code-block lang="json" collapsible="true" >}}
curl -X DELETE "https://{datadog_site}/api/v2/org_connections/{connection_id}" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>"
{{< /code-block >}}



### Scénarios d'échec {#failure-scenarios-2}

- L'organisation ne participe pas en tant que source ou destination à la connexion
- La connexion n'existe pas

[1]: /fr/account_management/org_settings/cross_org_visibility
[2]: /fr/account_management/rbac/permissions/#access-management
[3]: /fr/api/latest/organizations/#list-your-managed-organizations