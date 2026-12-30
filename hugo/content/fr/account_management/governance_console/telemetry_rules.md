---
description: Utilisez des règles de télémétrie pour régir les tags, l'indexation et
  d'autres caractéristiques de vos métriques, logs, spans, événements et données RUM.
further_reading:
- link: /api/latest/tag-rules/
  tag: Documentation
  text: API de règles de visibilité et d'application des tags
- link: /account_management/governance_console/
  tag: Documentation
  text: Governance Console
- link: /account_management/governance_console/controls
  tag: Documentation
  text: Governance Console Controls
- link: /metrics/guide/tag-indexing-rules/
  tag: Documentation
  text: Tag Indexing Rules
title: Règles de télémétrie
---
{{< site-region region="gov" >}}
<div class="alert alert-warning">Les règles de télémétrie ne sont pas prises en charge pour le <a href="/getting_started/site">site Datadog</a> sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Présentation {#overview}

Utilisez les règles de télémétrie dans la Governance Console pour régir les tags, l'indexation et le volume des métriques, logs, spans, événements et données RUM. Les règles de télémétrie aident à standardiser l'ajout de tags, à gérer le volume ingéré et indexé, et à réduire les coûts liés à la télémétrie inutilisée ou redondante.

## Prérequis {#prerequisites}

Vous avez besoin de l'autorisation `telemetry_rules_read` pour afficher les règles de télémétrie. Pour créer, modifier ou supprimer des règles, vous avez besoin de l'autorisation `telemetry_rules_create`. Pour activer le filtrage sur une règle, ou pour modifier ou supprimer une règle avec le filtrage activé, vous avez également besoin de l'autorisation `telemetry_rules_activate`.

## Types de règles de télémétrie {#telemetry-rule-types}

| Type de règle | Type(s) de télémétrie | Appliqué au niveau de | Description |
|---|---|---|---|
| [Tag Visibility](#tag-visibility-rules) | Métriques, logs, spans, événements, RUM | Ingest | Détermine si les tags et les valeurs de télémétrie sont conformes. |
| [Tag Enforcement](#tag-enforcement-rules) | Métriques, logs, spans, événements | Ingest | Une option des règles de visibilité des tags qui rejette la télémétrie non conforme lors de l'ingestion. |
| [Indexation des tags][1] | Métriques | Ingest | Détermine les tags de métriques personnalisées qui doivent être indexés pour une métrique donnée. |

## Règles de visibilité des tags {#tag-visibility-rules}

Les tags tels que `team`, `service` et `env` relient la télémétrie aux personnes et aux systèmes qui en sont responsables. Datadog utilise ces tags pour attribuer l'utilisation et les coûts, acheminer les notifications et définir le périmètre des requêtes et des accès. La télémétrie sans tags cohérents est difficile à attribuer à un responsable ou à refacturer à une équipe.

Les règles de visibilité des tags mesurent la part de votre télémétrie qui respecte vos règles d'ajout de tags et indiquent quels services ne les respectent pas. Les règles de visibilité ne modifient ni ne suppriment la télémétrie ; vous pouvez donc les utiliser pour repérer et corriger les tags manquants avant d'imposer une norme.

### Créer une règle de visibilité de tag {#create-a-tag-visibility-rule}

1. Accédez à [Governance Console > Telemetry][2] et cliquez sur **+ Create New Rule**.
2. Sélectionnez le type de signal (**Métriques**, **APM**, **Logs**, **Événements** ou **RUM**) et le type de règle **Tag Visibility and Enforcement**.
3. Sélectionnez le périmètre. Choisissez **All [Spans/Metrics/Logs/Events/RUM]** pour appliquer la règle à toute la télémétrie du type sélectionné. Choisissez **Selected [Spans/Metrics/Logs/Events/RUM]** pour limiter le périmètre de la règle à un sous-ensemble, puis saisissez une requête de tag, par exemple `service:web-store` ou `env:prod AND team:payments`. La même syntaxe de requête utilisée dans les monitors et dashboards Datadog s'applique ici.
4. Définissez la clé de tag. Saisissez la clé de tag à exiger, par exemple, `env` ou `team`. Sélectionnez **Tag key must be present** pour signaler la télémétrie dépourvue de cette clé comme non conforme.

   <div class="alert alert-info">Si <strong>La clé de tag doit être présente</strong> n'est pas sélectionné, une règle évalue uniquement la télémétrie qui possède déjà la clé de tag spécifiée. La télémétrie sans cette clé n'est pas évaluée et est considérée comme conforme.</div>
5. Spécifiez les valeurs de tag. Sélectionnez **Valeurs de tag autorisées** pour définir une liste d'autorisation, ou **Valeurs de tag interdites** pour définir une liste d'exclusion. Saisissez les valeurs sous forme de liste séparée par des virgules. Vous pouvez utiliser des caractères génériques, par exemple, `us*` correspond à `us-east-1` et `us-west-2`. Pour exiger la clé de tag avec n'importe quelle valeur, sélectionnez **Tag key must be present**, sélectionnez **Allowed tag values** et saisissez `*`.
6. Nommez votre règle. Saisissez un nom qui décrit ce que la règle exige, par exemple, *Require team tag on all resources*.

   <div class="alert alert-info">Vous ne pouvez pas activer <strong>Filter data at ingest</strong> tant que vous n'avez pas créé la règle.</div>
7. Cliquez sur **Create Rule**.

{{< img src="account_management/governance_console/telemetry_rules/creating_telemetry_rule.mp4" alt="Création d'une règle de Tag Visibility dans Governance Console" video="true" style="width:100%;" >}}

### Examiner la conformité de la règle de Tag Visibility {#review-tag-visibility-rule-compliance}

Après avoir créé une règle de Tag Visibility, Datadog commence à suivre la conformité sur toute la télémétrie correspondante. Ouvrez une règle pour voir :

- **Compliance score** : le pourcentage de logs, spans, événements, événements RUM ou points de métrique dans le périmètre qui satisfont la règle sur la période sélectionnée. Un score de 100 % signifie que toute la télémétrie correspondante est conforme. Un graphique montre l'évolution du score. Ce graphique n'est pas disponible pour les métriques, et l'historique des métriques est limité aux 8 dernières heures.
- **Non-compliant telemetry** : un tableau de la télémétrie qui enfreint la règle, avec des détails tels que le service et la ressource. Cliquez sur une ligne pour plus de détails. Lorsque cela est possible, Datadog affiche également les principaux services et valeurs de tag non conformes.

### Corriger la télémétrie non conforme {#fix-non-compliant-telemetry}

Après avoir identifié la télémétrie non conforme, vous pouvez ajouter les tags manquants dans Datadog ou demander aux équipes responsables de corriger l'attribution des tags à la source.

- **Ajouter des tags par enrichissement des tags** : Utilisez les [règles d'enrichissement de tags][3] pour ajouter des tags tels que `team` sans modification de code ni redéploiement. L'enrichissement peut extraire des valeurs à partir des métadonnées de service dans Catalog, d'un autre tag ou d'une valeur fixe. Les tags ajoutés par enrichissement comptent pour la conformité.
- **Notifier les responsables** : Pour notifier les équipes qui envoient des métriques, des logs ou des spans non conformes, ouvrez la règle et cliquez sur **Add Notifications**. Ensuite, activez **Notify Service Owners**. Datadog notifie le premier propriétaire qu'il trouve, dans cet ordre :
  1. L'équipe dans le tag `team`.
  2. Le responsable du service dans Catalog.
  3. Le créateur de la clé d'API qui a envoyé la télémétrie.

  Pour configurer les destinations de notification, cliquez sur **Manage notification settings**, ce qui ouvre le contrôle **Tag Rule Violations** dans [Governance Console Controls][4]. Pour plus d'informations, consultez [Using controls][5].

## Règles d'application des tags {#tag-enforcement-rules}

L'application des tags est une fonctionnalité optionnelle des règles de visibilité des tags. Lorsque l'application est activée, Datadog rejette la télémétrie non conforme à la règle lors de l'ingestion. Seule la télémétrie contenant les tags requis est disponible dans Datadog, ce qui garantit son attribution à un responsable dès le départ. Datadog facture la télémétrie filtrée comme ingérée mais ne l'indexe pas, ce qui réduit les coûts d'indexation.

Le filtrage s'exécute après l'enrichissement des tags et les pipelines de traitement, et avant Live Tail, la génération de métriques, l'indexation et l'archivage.

### Activer le filtrage {#enable-filtering}

<div class="alert alert-warning">Un filtrage mal configuré peut entraîner une perte de données permanente. Vous ne pouvez pas récupérer la télémétrie filtrée. Après avoir créé une règle de visibilité des tags, vous devez attendre 5 minutes avant de pouvoir activer le filtrage.</div>

Pour activer le filtrage :

1. Ouvrez la règle de visibilité des tags.
2. Examinez la description de la règle, le score de conformité et la télémétrie non conforme.
3. Sous **Rule action**, activez **Filter data at ingest**.
4. Saisissez le texte de confirmation et soumettez-le.

La règle commence immédiatement à filtrer la télémétrie non conforme lors de l'ingestion. Pour voir le volume de télémétrie filtrée au fil du temps, ouvrez la règle et consultez le graphique.

{{< img src="account_management/governance_console/telemetry_rules/enforcing_telemetry_rule.mp4" alt="Application d'une règle de Tag Visibility et affichage de la télémétrie filtrée." video="true" style="width:100%;" >}}

### Montrer aux équipes ce qui a été filtré {#show-teams-what-was-filtered}

Datadog conserve des échantillons et des métriques pour la télémétrie filtrée, afin que les équipes puissent voir ce qui a été filtré, quelle règle l'a filtré et qui l'a envoyée.

**Échantillons** : Datadog enregistre des échantillons de télémétrie filtrée dans [Audit Trail][6]. Pour les voir, ouvrez la règle et faites défiler le tableau **Non-compliant telemetry**, ou cliquez sur **View in Audit Trail**.

**Métriques** : Datadog expose les métriques suivantes, que vous pouvez utiliser dans des dashboards et des moniteurs pour tenir les équipes informées. Toutes les métriques sont taguées avec `policy_id`, l'ID de la règle qui a filtré la télémétrie.

{{< tabs >}}
{{% tab "Logs, spans et événements" %}}

Remplacez `<TYPE>` par `logs`, `spans` ou `feed` (événements).

- `datadog.tag_policy.<TYPE>.blocked.count` : Nombre de logs, spans ou événements filtrés.
- `datadog.tag_policy.<TYPE>.blocked.owners` : Propriétaires des logs, spans ou événements filtrés. Envoie un point par propriétaire lorsque le propriétaire est détecté pour la première fois, tagué avec `owner_type` (`team`, `service`, `api_key` ou `unattributed`) et `owner`.

{{% /tab %}}
{{% tab "Métriques" %}}

- `datadog.tag_policy.metrics.blocked.volume.by_metric.points` : Nombre de points de métrique filtrés, tagués avec `metric_name` et le `team` ou le `service` propriétaire.
- `datadog.tag_policy.metrics.blocked.volume.by_metric.distributions` : Nombre de points de métrique de distribution filtrés, avec les mêmes tags.

Pour obtenir le total filtré par une règle, faites la somme sur `metric_name`. Faire la somme sur `team` peut compter les mêmes points plusieurs fois, car une série peut appartenir à plus d'une équipe.

{{% /tab %}}
{{< /tabs >}}

## Limitations {#limitations}

- Vous pouvez créer jusqu'à 100 règles de visibilité de tag pour chaque type de télémétrie.
- Une règle de visibilité de tag peut spécifier jusqu'à 30 valeurs de tag.

Si votre stratégie de taggage nécessite davantage de règles ou de valeurs de tag, contactez votre équipe de compte Datadog pour demander une limite plus élevée.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/metrics/guide/tag-indexing-rules/
[2]: https://app.datadoghq.com/governance/telemetry
[3]: /fr/tracing/services/tag_enrichment/
[4]: https://app.datadoghq.com/governance/controls
[5]: /fr/account_management/governance_console/controls/#using-controls
[6]: /fr/account_management/audit_trail/