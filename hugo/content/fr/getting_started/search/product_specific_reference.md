---
description: Découvrez les fonctionnalités de recherche dans les différents produits
  Datadog
further_reading:
- link: /getting_started/search/
  tag: Documentation
  text: Débuter avec la recherche
title: Recherche spécifique au produit
---
## Présentation {#overview}

Chaque produit Datadog offre des fonctionnalités de recherche uniques optimisées pour son cas d'utilisation. Cette page fournit un index complet des ressources de syntaxe de recherche spécifiques aux produits pour vous aider à trouver la documentation adaptée à vos besoins.

## Familles de syntaxe de recherche {#search-syntax-families}

Il existe deux familles principales de syntaxes de recherche dans les produits Datadog :

**Syntaxe basée sur les métriques** : utilisée par Metrics et Cloud Cost Management pour les requêtes de données de séries temporelles avec filtrage et agrégation basés sur les tags.

**Syntaxe basée sur les événements** : utilisée par Log Management et adoptée par la plupart des autres produits Datadog, notamment les traces, RUM, CI/CD, Observability Pipelines et plus encore. Cette syntaxe offre une recherche à facettes flexible avec des opérateurs booléens et une correspondance de modèles.

## Métriques {#metrics}

Les métriques utilisent une syntaxe spécialisée basée sur les métriques pour filtrer et agréger les données de séries temporelles.

Pour plus d'informations, consultez [Advanced Filtering][1].

### Fonctionnalités clés {#key-capabilities}
* Filtrage basé sur les tags avec logique booléenne (`AND`, `OR`, `NOT`) ou opérateurs symboliques (`&&`, `||`, `!`)
* Correspondance avec des Wildcards dans les noms de métriques et les valeurs de tags
* Agrégation par dimensions de tags multiples
* Filtrage par variables de modèle pour les dashboards dynamiques
* Filtrage par espace de noms de métriques pour des requêtes organisées
* **Correspondance sensible à la casse** pour les noms de métriques

{{% collapse-content title="Exemples de syntaxe" level="h3" expanded=false %}}

```text
# Filter metrics by tag
system.cpu.idle{host:prod-*}

# Boolean operators for tag filtering
avg:system.cpu.user{env:staging AND (availability-zone:us-east-1a OR availability-zone:us-east-1c)} by {availability-zone}

# Combine multiple tag filters
system.disk.used{env:production,datacenter:us-east-1}

# Wildcard filtered query
avg:system.disk.in_use{!device:/dev/loop*} by {device}

# Wildcard matching on tags
aws.ec2.cpuutilization{instance-type:t3.*}

# Exclude specific tags
system.mem.used{env:production AND NOT service:test}
```
{{% /collapse-content %}}


## Logs {#logs}

Log Management utilise une syntaxe de recherche basée sur les événements, qui sert de base aux fonctionnalités de recherche de nombreux autres produits.

Pour une référence complète sur les opérateurs de recherche de logs, les Wildcards, les facettes et les requêtes avancées, consultez [Log Search Syntax][2].

### Fonctionnalités clés {#key-capabilities-1}
* Recherche plein texte dans les messages de logs avec Wildcards et correspondance de phrases
* Recherche structurée à facettes sur les attributs (tags, champs personnalisés, attributs standard)
* Détection et extraction de modèles à l'aide de modèles de parsing
* Opérateurs booléens avancés (AND, OR, NOT) et regroupement
* Requêtes par plages de valeurs numériques et d'horodatages

{{% collapse-content title="Exemples de syntaxe" level="h3" expanded=false %}}

```text
# Search for error messages containing "timeout"
status:error "timeout"

# Query HTTP errors with status codes 500-599
@http.status_code:[500 TO 599]

# Combine multiple conditions
service:web-api env:(production OR dev) AND @duration:>1000

# Wildcard search for specific services
service:payment-* AND status:error

# Exclude specific values
env:production NOT service:background-worker
```
{{% /collapse-content %}}

## Traces {#traces}

L'APM et le traçage distribué utilisent une syntaxe de recherche basée sur les événements pour interroger les spans et les traces.

Pour en savoir plus sur l'interrogation des spans et des traces avec des filtres de service, de ressource et de tag, consultez [Trace Query Syntax][3].

### Fonctionnalités clés {#key-capabilities-2}
* Interrogation des spans par nom de service, d'opération et de ressource
* Filtrage par tags au niveau des traces et des spans
* Recherche dans des traces distribuées couvrant plusieurs services
* Requêtes basées sur la durée pour l'analyse des performances
* Suivi des erreurs avec codes de statut et messages d'erreur

{{% collapse-content title="Exemples de syntaxe" level="h3" expanded=false %}}

```text
# Find errors in a specific service
service:payment-api status:error

# Query by resource and HTTP method
resource_name:"/api/v1/checkout" @http.method:POST

# Search for slow traces
service:web-api* @duration:>1s

# Trace queries across service dependencies
@span.parent.service:frontend service:backend

# Filter by custom span tags
service:database @db.statement:"SELECT *" @db.row_count:>1000
```
{{% /collapse-content %}}

## Ressources supplémentaires propres à d'autres produits {#additional-product-specific-resources}

{{< whatsnext desc="Documentation sur la syntaxe de recherche propre à d'autres produits Datadog :" >}}
  {{< nextlink href="/continuous_integration/explorer/search_syntax" >}}CI Visibility Explorer : interrogez les pipelines, les tests et les événements CI/CD{{< /nextlink >}}
  {{< nextlink href="/continuous_delivery/explorer/search_syntax" >}}CD Visibility Explorer : recherchez et filtrez les événements de déploiement et les exécutions{{< /nextlink >}}
  {{< nextlink href="/monitors/manage/search" >}}Monitor Search : trouvez et filtrez les moniteurs par statut, type, tags et conditions d'alerte{{< /nextlink >}}
  {{< nextlink href="/observability_pipelines/processors/filter" >}}Observability Pipelines Filter Processor : syntaxe de requête pour filtrer les données de pipeline{{< /nextlink >}}
  {{< nextlink href="/product_analytics/analytics_explorer/search_syntax" >}}Product Analytics Explorer Search : recherchez les interactions utilisateur et les événements Product Analytics{{< /nextlink >}}
  {{< nextlink href="/quality_gates/explorer/search_syntax" >}}Syntaxe de Quality Gates Explorer : interrogez les règles Quality Gates et les résultats d'évaluation{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/" >}}Recherche dans RUM Explorer : recherchez des sessions utilisateur, des vues, des actions et des erreurs{{< /nextlink >}}
  {{< nextlink href="/security/sensitive_data_scanner/scanning_rules/custom_rules" >}}Règles personnalisées du Sensitive Data Scanner : expressions régulières et syntaxe de correspondance pour l'analyse des données sensibles{{< /nextlink >}}
  {{< nextlink href="/events/explorer/searching" >}}Recherche d'événements Service Management : interrogez et filtrez les événements Service Management{{< /nextlink >}}
  {{< nextlink href="/ddsql_reference" >}}Référence SQL pour les logs : syntaxe SQL pour une analyse avancée des logs{{< /nextlink >}}
  {{< nextlink href="/tests/explorer/search_syntax" >}}Syntaxe de recherche de Test Optimization Explorer : recherchez et analysez les données d'exécution des tests{{< /nextlink >}}
  {{< nextlink href="/observability_pipelines/search_syntax/logs" >}}Syntaxe de recherche d'Observability Pipelines : filtrez les logs pour vos processeurs{{< /nextlink >}}
{{< /whatsnext >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/metrics/advanced-filtering
[2]: /fr/logs/explorer/search_syntax
[3]: /fr/tracing/trace_explorer/query_syntax