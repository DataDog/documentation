---
description: Connectez des tableaux de votre propre plateforme de données pour y effectuer
  des recherches avec Federated Logs.
further_reading:
- link: /logs/explorer/federated_logs/
  tag: Documentation
  text: Rechercher des sources externes avec Federated Logs
- link: /observability_pipelines/destinations/databricks/
  tag: Documentation
  text: Envoyer des logs vers Databricks avec Observability Pipelines
title: Sources externes
---
{{< callout url="https://www.datadoghq.com/product-preview/federated-search/" btn_hidden="false" header="Rejoignez la Preview !" >}}
Federated Logs est en version Preview. Utilisez ce formulaire pour soumettre votre demande dès aujourd'hui.
{{< /callout >}}

## Présentation {#overview}

Une source externe est un tableau qui contient des logs dans votre propre plateforme de données, telle que Databricks. Une fois connectée, vous pouvez la rechercher depuis Log Explorer avec [Federated Logs][1], sans ingérer les logs dans Datadog.

## Prérequis {#prerequisites}

- Accès à la Preview de Federated Logs. Pour demander l'accès, remplissez le [formulaire de Preview][2].
- L'autorisation Logs Federated Query Write (`logs_federated_query_write`), qui vous permet de connecter, modifier et supprimer des sources. Pour plus d'informations, consultez [Access Control basé sur les rôles][3].

## Configurer votre source {#set-up-your-source}

{{< tabs >}}
{{% tab "Databricks" %}}

### Prérequis Databricks {#databricks-prerequisites}

- Un compte [d'intégration Databricks][1] configuré dans Datadog. Notez l'ID d'application (client) du principal de service utilisé par l'intégration.
- Un tableau Databricks, enregistré dans Unity Catalog, qui contient vos logs. Vous pouvez charger des logs dans le tableau avec n'importe quel outil, tel que la [destination Databricks pour Observability Pipelines][2].

### Accorder l'accès au principal de service {#grant-access-to-the-service-principal}

Datadog exécute des requêtes avec l'API Databricks SQL Statement Execution, en utilisant le principal de service de votre intégration Databricks. Utilisez l'ID d'application (client) du principal de service, et non son nom d'affichage, pour `<application_id>`.

1. Dans les paramètres de votre espace de travail Databricks, ouvrez le principal de service, accédez à l'onglet {{< ui >}}Configurations{{< /ui >}} et sélectionnez {{< ui >}}Databricks SQL access{{< /ui >}}. Les nouveaux principaux de service n'héritent pas de ce droit du groupe `users`. Pour plus d'informations, consultez [Gérer les droits][3] dans la documentation Databricks.
2. Donnez au principal de service l'autorisation `CAN USE` sur l'entrepôt SQL configuré dans votre intégration Databricks. Datadog exécute des requêtes sur cet entrepôt. `CAN MANAGE` n'est pas requis.
3. Accordez un accès en lecture au tableau. Dans Databricks, ouvrez le {{< ui >}}SQL Editor{{< /ui >}} et exécutez les commandes suivantes :

   ```sql
   GRANT USE CATALOG ON CATALOG <catalog_name> TO `<application_id>`;
   GRANT USE SCHEMA ON SCHEMA <catalog_name>.<schema_name> TO `<application_id>`;
   GRANT SELECT ON TABLE <catalog_name>.<schema_name>.<table_name> TO `<application_id>`;
   ```

La page {{< ui >}}External Sources{{< /ui >}} répertorie uniquement les catalogues, schémas et tableaux auxquels le principal de service a accès. Les requêtes consomment des ressources de calcul sur votre entrepôt SQL.

### Types de colonnes pris en charge {#supported-column-types}

| Champ Datadog | Types de colonnes pris en charge |
|---|---|
| Horodatage | `timestamp`, ou `string` au format ISO 8601 |
| Identifiant unique (`_id`) | `string` |
| Statut | `string` |
| Message, Host, Service, Source | `string` |
| Tags | `array<string>`, avec chaque élément au format `key:value` |

Les horodatages numériques, tels que les valeurs epoch, ne sont pas pris en charge.

### Champs source {#source-fields}

Lorsque vous [connectez la source](#connect-a-source), sélectionnez {{< ui >}}Databricks{{< /ui >}} comme type de source et votre compte d'intégration. Sélectionnez ensuite le catalogue, le schéma et le tableau qui contient vos logs.

[1]: /fr/integrations/databricks/
[2]: /fr/observability_pipelines/destinations/databricks/
[3]: https://docs.databricks.com/aws/en/security/auth/entitlements
{{% /tab %}}
{{< /tabs >}}

## Mappage de schéma {#schema-mapping}

Lorsque vous connectez une source, vous associez chaque champ Datadog à une colonne de votre tableau. Datadog lit chaque ligne du tableau comme un log.

| Champ Datadog | Requis |
|---|---|
| Horodatage | Oui |
| Identifiant unique (`_id`) | Oui |
| Statut | Oui |
| Message, Host, Service, Source | Non |
| Tags | Non |

Seules les colonnes avec un type compatible sont listées pour chaque champ. Pour les types de colonnes pris en charge, consultez l'onglet correspondant à votre source dans la section [Configurer votre source](#set-up-your-source).

## Connecter une source {#connect-a-source}

1. Accédez à [{{< ui >}}Logs{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > {{< ui >}}External Sources{{< /ui >}}][4] et cliquez sur {{< ui >}}Connect Source{{< /ui >}}.
2. Dans l'onglet {{< ui >}}Source{{< /ui >}}, sélectionnez le type de source et le tableau qui contient vos logs. Les champs dépendent de la source. Cliquez sur {{< ui >}}Next{{< /ui >}}.
3. Dans l'onglet {{< ui >}}Schema Mapping{{< /ui >}}, sélectionnez la colonne à partir de laquelle lire chaque champ Datadog. Consultez la section [Mappage de schéma](#schema-mapping).
4. Cliquez sur {{< ui >}}Save{{< /ui >}}.

Vous pouvez connecter plusieurs tableaux, chacun avec son propre mappage de schéma. Une fois qu'une source est enregistrée, vous ne pouvez modifier que son mappage de schéma. Pour modifier le compte d'intégration ou le tableau, supprimez la source et connectez-la à nouveau.

Pour effectuer une recherche dans une source externe, consultez [Federated Logs][1].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/logs/explorer/federated_logs/
[2]: https://www.datadoghq.com/product-preview/federated-search/
[3]: /fr/account_management/rbac/
[4]: https://app.datadoghq.com/logs/external-sources