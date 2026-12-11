---
description: Recherchez des logs stockés sur votre propre plateforme de données depuis
  Log Explorer, sans les ingérer dans Datadog.
further_reading:
- link: /logs/log_configuration/external_sources/
  tag: Documentation
  text: Connecter une source externe
- link: /logs/explorer/archive_search/
  tag: Documentation
  text: Rechercher des logs dans vos archives avec Archive Search
title: Federated Logs
---
{{< callout url="https://www.datadoghq.com/product-preview/federated-search/" btn_hidden="false" header="Rejoignez la Preview !" >}}
Federated Logs est en version préliminaire. Utilisez ce formulaire pour soumettre votre demande dès aujourd'hui.
{{< /callout >}}

## Présentation {#overview}

Federated Logs vous permet de rechercher des logs stockés sur votre propre plateforme de données, comme Databricks, depuis [Log Explorer][1], sans les ingérer dans Datadog. Datadog traduit votre requête de Log Explorer dans le langage de requête de la source et l'exécute sur votre tableau. Les données restent sur votre plateforme de données.

Utilisez Federated Logs pour examiner les logs que vous conservez sur votre plateforme de données, tels que les logs conservés pour la conformité ou l'analyse.

Avec une source externe, vous pouvez :

- Rechercher et filtrer des logs avec la [syntaxe de recherche de Log Explorer][2].
- Afficher les résultats dans la vue liste et dans un histogramme chronologique regroupé par statut.
- Ouvrir un log dans le panneau latéral et partager un lien vers celui-ci.
- Ajouter ou supprimer des colonnes et exporter les résultats au format CSV.

## Prérequis {#prerequisites}

- Accès à la version préliminaire de Federated Logs. Pour demander l'accès, remplissez le [formulaire de version préliminaire][3].
- Au moins une source externe. Consultez [Sources externes][4].
- L'autorisation Logs Federated Query Read (`logs_federated_query_read`), qui vous permet de rechercher des sources externes dans Log Explorer. Pour plus d'informations, consultez [Access Control basé sur les rôles][5].

## Rechercher des logs fédérés {#search-federated-logs}

1. Accédez à [Log Explorer][1].
2. Cliquez sur le menu déroulant de la source de données à côté de la barre de recherche, qui est défini sur {{< ui >}}Indexes{{< /ui >}} par défaut.
3. Sous {{< ui >}}External Sources{{< /ui >}}, sélectionnez votre type de source, puis sélectionnez une source externe.
4. Sélectionnez une plage temporelle et saisissez une requête, telle que `service:web status:error`.

## Syntaxe de recherche {#search-syntax}

Federated Logs utilise la [syntaxe de recherche de Log Explorer][2]. Chaque terme de votre requête effectue une recherche dans une colonne de votre tableau :

`service:web`
: Effectue une recherche dans la colonne mappée au champ Datadog dans le [mappage de schéma][6]. S'applique à `host`, `service`, `source`, `status`, `message` et `_id`.

`@http_status_code:500`
: Recherche dans la colonne de niveau supérieur portant ce nom. La colonne n'a pas besoin d'être mappée.

`env:prod`
: Recherche la valeur `env:prod` dans votre colonne de tags, qui est la colonne que vous avez sélectionnée pour le champ Tags dans le mappage de schéma. Si vous n'avez pas mappé le champ Tags, Datadog effectue une recherche dans une colonne nommée `tags`. Si le tableau ne contient pas de colonne `tags`, la requête renvoie une erreur.

Pour effectuer une recherche dans une colonne de votre tableau, faites précéder son nom de `@`. Un terme `key:value` sans `@` effectue une recherche dans votre colonne de tags.

## Limitations {#limitations}

- La recherche en texte intégral, les requêtes CIDR et les filtres sur les champs JSON ou STRUCT imbriqués ne sont pas pris en charge.
- Les caractères génériques et les plages sur les tags ne sont pas pris en charge.
- Les colonnes qui ne sont pas mappées à un champ Datadog ne sont pas affichées en tant qu'attributs dans le panneau latéral.
- Les vues analytiques, telles que le regroupement et les séries temporelles, ne sont pas disponibles.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/logs
[2]: /fr/logs/explorer/search_syntax/
[3]: https://www.datadoghq.com/product-preview/federated-search/
[4]: /fr/logs/log_configuration/external_sources/
[5]: /fr/account_management/rbac/
[6]: /fr/logs/log_configuration/external_sources/#schema-mapping