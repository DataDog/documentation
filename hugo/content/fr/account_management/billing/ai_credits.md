---
aliases:
- /fr/bits_ai/ai_credits/
description: Comprenez le fonctionnement des crédits IA, les produits qui les consomment,
  les modèles de tarification et la manière de gérer l'utilisation pour votre organisation.
further_reading:
- link: /account_management/billing/ai_credit_limits/
  tag: Documentation
  text: Limites de crédits IA
- link: /bits_ai/bits_chat/
  tag: Documentation
  text: Bits Chat
- link: /bits_ai/bits_code/
  tag: Documentation
  text: Bits Code
- link: /bits_ai/bits_investigation/
  tag: Documentation
  text: Bits Investigation
- link: /actions/agents/
  tag: Documentation
  text: Bits Agent Builder
- link: /bits_ai/bits_remediation/
  tag: Documentation
  text: Bits Remediation
- link: /synthetics/bits_testing/
  tag: Documentation
  text: Bits Testing
title: Crédits IA
---
## Présentation {#overview}

Les crédits IA sont la méthode utilisée par Datadog pour mesurer et facturer l'utilisation de ses produits IA. Un crédit IA représente une unité de travail intelligent effectuée par un produit IA Datadog.

Utilisez cette page pour comprendre quels produits consomment des crédits IA, comment fonctionne la tarification, comment suivre l'utilisation et comment contrôler l'accès pour votre organisation.

## Produits IA facturés en crédits IA {#ai-products-billed-in-ai-credits}

Les produits suivants consomment des crédits IA :

| Produit | Fonctionnalités |
|---|---|
| [Bits Chat][1] | Recherchez et analysez la télémétrie, créez des dashboards et des notebooks, et inspectez les moniteurs en langage naturel. |
| [Bits Investigation][3] | Examinez automatiquement les alertes, corrélez la télémétrie, identifiez les causes racines, résumez l'impact et appliquez des mesures correctives. |
| [Bits Code][2] | Transformez le contexte Datadog en correctifs plus rapides grâce à la génération, la révision et le débogage de code assistés par IA. |
| [Bits Agent Builder][4] | Créez des agents IA personnalisés qui automatisent des workflows à haute valeur ajoutée, comme la réponse aux incidents et le reporting personnalisé. |
| [Bits Database Optimization][11] | Examinez et implémentez les optimisations de requêtes de base de données identifiées par Bits AI. |
| [Bits Remediation][12] | Corrigez les problèmes directement depuis Datadog avec des actions de remédiation automatisées, régies par des garde-fous. |
| [Bits Testing][13] | Explorez votre application pour cartographier les parcours utilisateur critiques et générer des tests Synthetic qui comblent les lacunes de couverture. |

## Tarification {#pricing}

Consultez la [page de tarification Datadog][5] pour connaître les tarifs actuels. Les crédits IA sont disponibles selon trois niveaux de tarification, et vous pouvez utiliser n'importe quelle combinaison.

| Niveau de tarification | Fonctionnement |
|---|---|
| Annual Commit | Engagement de 12 mois, facturé mensuellement. Les crédits sont achetés par lots de 500 par mois. |
| Monthly Commit | Mois par mois, sans engagement annuel. Les crédits sont achetés par lots de 500 par mois. |
| On-Demand | Sans engagement. Facturé mensuellement en fonction de l'utilisation réelle. |

### Cycle de facturation {#billing-cycle}

Les crédits IA sont réinitialisés le premier jour de chaque mois civil, à 00 h 00 UTC. Les crédits d'engagement inutilisés ne sont pas reportés au mois suivant.

### Dépassements {#overages}

Si votre utilisation dépasse votre engagement mensuel, des crédits supplémentaires sont facturés automatiquement au tarif On-Demand.

## Contrôles d'administration {#admin-controls}

Le suivi de l'utilisation et l'accès aux produits sont gérés dans [**Plan & Usage > AI Credits**][6]. À partir de là, les administrateurs peuvent :

- **Voir l'utilisation** : Consulter la consommation de crédits du mois en cours, ventilée par produit IA.
- **Activer ou désactiver les produits IA alimentés par des crédits IA** : Un commutateur unique au niveau de l'organisation contrôle tous les produits IA alimentés par des crédits IA. Lorsque cette option est désactivée, les utilisateurs peuvent toujours voir les interfaces des produits et consulter les résultats précédents, mais les nouvelles demandes sont bloquées.

{{< img src="account_management/billing/view-ai-credit-usage.png" alt="La page AI Credits montrant l'option AI Products activée, une section Cost Overview et une section Usage Overview avec un graphique à barres ventilé par crédits IA Bits Agent Builder, Bits Chat, Bits Code et Bits Investigations." >}}

Pour plafonner la consommation de crédits IA au niveau de l'organisation, du rôle, par utilisateur ou par compte de service, consultez [Limites de crédits IA][8].

Dans Bits Chat, une réponse en mode {{< ui >}}Turbo{{< /ui >}} peut consommer jusqu'à deux fois plus de crédits IA qu'une réponse en mode {{< ui >}}Standard{{< /ui >}}. L'utilisation de Turbo est comptabilisée dans les mêmes limites de crédits IA que les autres utilisations de Bits Chat. Consultez la section [Mode Turbo][14] de la page Bits Chat.

### Désactiver des produits spécifiques {#disable-specific-products}

Tous les produits utilisant des crédits IA sont activés par défaut avec le rôle Datadog Standard Role. Pour désactiver des produits spécifiques, supprimez les autorisations suivantes par utilisateur ou par rôle :

| Produit | Autorisation |
|---|---|
| [Bits Chat][1] | Bits Chat Access |
| [Bits Investigation][3] | Bits Investigations Write |
| [Bits Code][2] | Bits Code Write |
| [Bits Agent Builder][4] | Bits Agent Builder Write, Bits Agent Builder Run |
| [Bits Testing][13] | Synthetics Write\* |

\***Remarque** : La suppression de l'autorisation Synthetics Write empêche également l'utilisateur de créer, modifier ou supprimer des tests Synthetic.

Pour gérer les autorisations, accédez à [**Organization Settings > Roles**][7], sélectionnez un rôle et activez ou désactivez l'autorisation correspondante.

## Enrichissement de la facturation {#billing-enrichment}

L'enrichissement de la facturation ajoute des tags à l'utilisation des crédits IA d'un utilisateur à partir d'un [tableau de référence][9], en utilisant l'adresse e-mail de l'utilisateur comme clé de jointure. Par exemple, ajoutez des tags tels que `vp_name` ou `director_name` pour ventiler l'utilisation des crédits IA selon votre structure organisationnelle.

Pour configurer l'enrichissement de la facturation :

1. Créez un [tableau de référence][9] contenant une colonne d'adresses e-mail d'utilisateurs, ainsi que toute autre colonne que vous souhaitez exposer en tant que tags.
2. Dans [**Bits AI > AI Credits Management > Billing Enrichment**][10], activez **Enable billing enrichment**.
3. Sélectionnez **Reference table**, la colonne **Email matching column** utilisée par Datadog pour la jointure et les colonnes **Enrichment columns** à exposer en tant que tags. Laissez les colonnes d'enrichissement vides pour inclure toutes les colonnes.

Datadog ajoute les tags du tableau de référence à l'utilisation qu'il traite après que vous avez activé l'enrichissement de la facturation. L'utilisation enregistrée avant cette activation n'est pas enrichie.

## Surveiller l'utilisation {#monitor-usage}

| Produit | Métrique | Description |
|---|---|---|
| [Bits Chat][1] | `datadog.estimated_usage.bits_chat.ai_credits` | Crédits IA consommés par Bits Chat. |
| [Bits Investigation][3] | `datadog.estimated_usage.bits_investigation.ai_credits` | Crédits IA consommés par Bits Investigation. |
| [Bits Code][2] | `datadog.estimated_usage.bits_code.ai_credits` | Crédits IA consommés par Bits Code. |
| [Bits Agent Builder][4] | `datadog.estimated_usage.bits_agent_builder.ai_credits` | Crédits IA consommés par Bits Agent Builder. |
| [Bits Testing][13] | `datadog.estimated_usage.bits_testing.ai_credits` | Crédits IA consommés par Bits Testing. |

Chaque métrique couvre un produit, tandis que la page [**AI Credits Management**][10] affiche le total pour tous les produits. Ces métriques sont des estimations. Pour l'utilisation facturée, utilisez [**Plan & Usage > AI Credits**][6].

**Remarque :** La page AI Credits Management affiche l'utilisation uniquement pour l'organisation à laquelle vous êtes connecté. Dans une organisation parente, les métriques `datadog.estimated_usage.*.ai_credits` incluent également l'utilisation des organisations enfants, marquées avec `child_org_name`. Pour voir l'utilisation des métriques uniquement pour l'organisation actuelle, filtrez les métriques sur `child_org_name:self`.

## Disponibilité {#availability}

Les AI Credits sont disponibles pour tous les clients Datadog, à l'exception de :

- **Clients FedRAMP**, pour lesquels les produits AI Credit ne sont pas pris en charge.
- Clients ayant explicitement refusé les fonctionnalités d'IA auprès de l'équipe chargée de leur compte.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/bits_ai/bits_chat/
[2]: /fr/bits_ai/bits_code/
[3]: /fr/bits_ai/bits_investigation/
[4]: /fr/actions/agents/
[5]: https://www.datadoghq.com/pricing/?site=us&product=ai-credits#products
[6]: https://app.datadoghq.com/billing/ai-credits
[7]: https://app.datadoghq.com/account/login?next=%2Forganization-settings%2Froles
[8]: /fr/account_management/billing/ai_credit_limits/
[9]: /fr/reference_tables/
[10]: https://app.datadoghq.com/bits-ai/ai-credits-management
[11]: /fr/database_monitoring/bits_database_optimization/
[12]: /fr/bits_ai/bits_remediation/
[13]: /fr/synthetics/bits_testing/
[14]: /fr/bits_ai/bits_chat/#turbo-mode