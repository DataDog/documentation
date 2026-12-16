---
description: Gérez les clés d'API, les clés d'application et les jetons à courte durée
  de vie pour un accès programmatique à Datadog à grande échelle.
further_reading:
- link: /account_management/api-app-keys/
  tag: Documentation
  text: Clés d'API et clés d'application
- link: /account_management/api-app-keys/#scopes
  tag: Documentation
  text: Périmètres des clés d'application
- link: /account_management/org_settings/service_accounts/
  tag: Documentation
  text: Comptes de service
- link: /account_management/audit_trail/
  tag: Documentation
  text: Audit Trail
- link: /account_management/personal-access-tokens/
  tag: Documentation
  text: Jetons d'accès personnels (PAT)
- link: /account_management/service-access-tokens/
  tag: Documentation
  text: Jetons d'accès de service (SAT)
- link: /account_management/workload_identity_federation/
  tag: Documentation
  text: Fédération d'identités de charges de travail
title: Gestion des identifiants
---
## Présentation {#overview}

Vous pouvez interagir avec Datadog par programmation via des pipelines CI/CD, Terraform, des intégrations personnalisées et des scripts d'automatisation. La gestion des clés et des jetons qui permettent cet accès est un élément essentiel de votre posture de sécurité. Une clé divulguée ou disposant de trop d'autorisations peut exposer des données dans toute votre organisation.

Cette section couvre les cinq types d'identifiants programmatiques dans Datadog, les meilleures pratiques pour les gérer à grande échelle et les stratégies de gestion du cycle de vie.

## Types d'identifiants programmatiques {#types-of-programmatic-credentials}

| Identifiant | Objectif | Périmètre | Durée de vie |
| :---- | :---- | :---- | :---- |
| **Clé d'API** | Soumission de données à Datadog (métriques, logs, traces, événements). Utilisée par les Agents, les intégrations et les pipelines de soumission de données. | À l'échelle de l'organisation. Toute donnée soumise avec une clé d'API est associée à l'organisation. | Longue durée de vie. Aucune expiration intégrée. |
| **Jeton d'accès personnel (PAT)** | Jeton à courte durée de vie pour l'accès API d'un utilisateur individuel. Lié à l'identité et aux autorisations de l'utilisateur. | Limité aux autorisations de l'utilisateur créateur. | À courte durée de vie. Expiration configurable. |
| **Jeton d'accès de service (SAT)** | Jeton pour l'accès à l'API de service à service, à courte durée de vie (facultatif). Lié à l'identité et aux autorisations d'un compte de service. | Limité aux autorisations du compte de service. | À courte durée de vie (facultative). Expiration configurable. |
| **Clé d'application** | Accès à l'API de Datadog pour lire des données, gérer des ressources et effectuer des actions administratives. | Limité aux autorisations de l'utilisateur ou du compte de service qui l'a créé. Peut être davantage restreinte avec des [périmètres][1]. | À longue durée de vie. Aucune expiration intégrée. |
| **Jeton client RUM** | Utilisé pour faire correspondre les données du navigateur de l'utilisateur final à une application RUM spécifique. | Limité à une application RUM spécifique. | À longue durée de vie. Aucune expiration intégrée. |

### Quand utiliser chaque type d'identifiant {#when-to-use-which}

- **Les clés d'API** sont destinées uniquement à l'ingestion de données. Chaque Agent et chaque pipeline de soumission de données a besoin d'une clé. Elles n'accordent pas l'accès à la lecture des données ou à la gestion des ressources.
- **Les PAT et les SAT** sont la méthode d'authentification privilégiée. Utilisez les PAT pour les flux de travail interactifs des développeurs et les SAT pour les pipelines automatisés. Leur courte durée de vie réduit les risques en cas de fuite.
- **Les clés d'application** sont des secrets hérités utilisés pour accéder à l'API, notamment pour consulter des dashboards, gérer des moniteurs ou configurer des intégrations. Elles héritent des autorisations de l'utilisateur ou du compte de service qui les a créées, et leur périmètre peut être davantage restreint pour limiter leurs actions.
- **Les jetons client RUM** sont propres à la mise en œuvre de RUM côté client.

## Bonnes pratiques pour la gestion des identifiants à grande échelle {#best-practices-for-managing-credentials-at-scale}

{{% collapse-content title="Attribuer une clé par équipe, service ou environnement" %}}
Évitez de partager une même clé d'API ou clé d'application entre plusieurs équipes ou services. Lorsqu'une clé est partagée, vous ne pouvez plus déterminer qui l'utilise lors d'un audit, et sa révocation perturbe tous ses utilisateurs.

- Créez une clé d'API dédiée pour chaque équipe ou service majeur qui soumet des données.
- Créez des comptes de service dédiés avec des SAT pour chaque pipeline d'automatisation (par exemple, Terraform, CI/CD, scripts personnalisés).
- Nommez les clés de manière descriptive pour indiquer leur propriétaire et leur objectif (par exemple, `payments-team-terraform` ou `ci-pipeline-staging`).
{{% /collapse-content %}}

{{% collapse-content title="Limiter le périmètre des secrets au strict nécessaire" %}}
Les clés peuvent être [dotées d'un périmètre][1] qui limite les points de terminaison de l'API auxquels elles peuvent accéder. Une clé qui a seulement besoin de gérer des moniteurs ne devrait pas disposer des autorisations nécessaires pour gérer des utilisateurs ou lire des logs.

- Lors de la création d'une clé, définissez explicitement son périmètre pour limiter son accès.
- Les secrets ne peuvent pas dépasser les autorisations de leur utilisateur ou compte de service créateur, mais ils peuvent (et devraient) être davantage restreints.
{{% /collapse-content %}}

{{% collapse-content title="Utiliser des jetons à courte durée de vie" %}}
Dans la mesure du possible, utilisez des PAT ou des SAT au lieu de clés d'application à longue durée de vie. Les jetons à courte durée de vie expirent automatiquement, ce qui limite l'exposition en cas de fuite d'un jeton et crée des Audit Trails plus clairs, associés à des utilisateurs ou à des comptes de service spécifiques.

Pour les pipelines automatisés, les SAT avec un compte de service constituent le modèle recommandé. Le compte de service définit la limite des autorisations, et le SAT fournit un accès limité dans le temps au sein de cette limite. Les SAT peuvent être configurés avec une longue durée de vie si nécessaire, mais il est fortement recommandé de définir des délais d'expiration courts.
{{% /collapse-content %}}

{{% collapse-content title="Utiliser des comptes de service" %}}
Les [comptes de service][2] sont des comptes non humains conçus pour l'automatisation. Ils possèdent leurs propres rôles et autorisations, indépendants de tout utilisateur individuel. Utilisez des comptes de service lorsque :

- Un pipeline d'automatisation (Terraform, CI/CD) nécessite un accès API qui ne doit pas être lié au compte d'un utilisateur humain
- Vous avez besoin d'une identité stable pour un service qui survit au départ d'un employé
- Vous souhaitez définir précisément le périmètre des autorisations d'un pipeline sans affecter l'accès d'un utilisateur humain
{{% /collapse-content %}}

{{% collapse-content title="Utiliser un proxy authentifié pour les jetons RUM" %}}
L'utilisation d'un [proxy authentifié][3] pour les jetons client RUM les masque aux utilisateurs finaux, tout en acheminant les données vers l'application RUM correcte.
{{% /collapse-content %}}

## Stratégies de gestion du cycle de vie des clés {#strategies-for-key-lifecycle-management}

### Auditer les clés inutilisées {#audit-unused-keys}

Avec le temps, les clés s'accumulent. Les équipes changent de membres, les pipelines sont mis hors service et les clés créées pour des tâches ponctuelles sont oubliées. Auditez régulièrement vos clés pour identifier :

- **Les clés sans utilisation récente.** Si une clé n'a pas été utilisée depuis 90 jours, vérifiez si elle est toujours nécessaire.
- **Les clés dont les propriétaires sont inconnus.** Si personne ne peut identifier l'objectif d'une clé, elle est candidate à la révocation.

La [Governance Console][4], le [Safety Center][5] et l'[Audit Trail][6] peuvent aider à identifier les tendances d'utilisation des clés.

### Définir une fréquence de rotation {#establish-a-rotation-cadence}

Même les clés à longue durée de vie doivent être renouvelées périodiquement. Une cadence pratique :

- **Clés d'API :** Renouvelez-les trimestriellement ou immédiatement en cas de suspicion de compromission.
- **Clés d'application :** Renouvelez-les trimestriellement pour les pipelines de production. Renouvelez-les immédiatement en cas de suspicion de compromission ou si l'utilisateur créateur quitte l'organisation.
- **PAT et SAT :** Aucune rotation nécessaire. Les PAT expirent automatiquement. Si vous configurez des SAT pour qu'ils aient une longue durée de vie, une rotation trimestrielle reste recommandée.

### Gérer les clés sous forme de code {#manage-keys-as-code}

Les organisations qui gèrent la configuration Datadog via [Terraform][7] ou d'autres outils d'infrastructure en tant que code peuvent également gérer les clés d'API et les clés d'application comme du code. Cela permet :

- Des enregistrements des clés existantes et de leurs créateurs soumis au contrôle de version
- La création automatisée de clés dans le cadre du provisionnement de l'infrastructure
- Un audit et une gestion du cycle de vie facilités grâce à vos processus de revue IaC existants

Lorsque vous gérez des clés via Terraform, stockez les valeurs réelles des clés dans un gestionnaire de secrets (tel que HashiCorp Vault, AWS Secrets Manager ou Azure Key Vault) plutôt que dans votre état Terraform ou votre code source.

Datadog prend également en charge l'authentification sans clé via [Workload Identity Federation][8].

## Recommandations {#recommendations}

- **Créez une clé par équipe ou par service.** Les clés partagées constituent un risque pour l'audit et la révocation.
- **Limitez le périmètre des clés d'application** aux autorisations minimales requises.
- **Utilisez des PAT et des SAT** plutôt que des clés d'application à longue durée de vie pour l'accès aux API.
- **Utilisez des comptes de service** pour les pipelines d'automatisation. Ne liez pas l'accès aux pipelines à des comptes humains individuels.
- **Auditez les clés trimestriellement.** Supprimez les clés inutilisées, remplacez les clés d'anciens employés et renouvelez régulièrement les clés de production.
- **Stockez les valeurs des clés dans un gestionnaire de secrets**, et non dans le code source, les fichiers d'environnement ou l'état Terraform.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/api-app-keys/#scopes
[2]: /fr/account_management/org_settings/service_accounts/
[3]: /fr/data_security/real_user_monitoring/#authenticated-proxy
[4]: /fr/account_management/governance_console/
[5]: /fr/account_management/safety_center/
[6]: /fr/account_management/audit_trail/
[7]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs
[8]: /fr/account_management/workload_identity_federation/