---
aliases:
- /fr/getting_started/service_catalog
- /fr/getting_started/software_catalog/
description: Unifiez les métadonnées logicielles, la télémétrie et les workflows avec
  Catalog, Scorecards, Self-Service Actions et Engineering Reports.
further_reading:
- link: https://app.datadoghq.com/idp/get-started
  tag: App
  text: Explorer l'IDP dans Datadog
- link: /internal_developer_portal
  tag: Documentation
  text: Documentation de l'IDP
- link: https://learn.datadoghq.com/courses/managing-software-catalog
  tag: Centre d'apprentissage
  text: Gérer les services avec le catalogue
- link: https://www.datadoghq.com/blog/service-owner-knowledge-with-datadog-service-catalog/
  tag: Blog
  text: Simplifiez la gouvernance des microservices avec Datadog Service Catalog
title: Démarrer avec l'Internal Developer Portal
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">Les Scorecards ne sont pas prises en charge pour le <a href="/getting_started/site">site Datadog</a> sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{< img src="tracing/internal_developer_portal/scrolling_the_catalog.mp4" alt="Une vidéo qui fait défiler la page du catalogue de l'Internal Developer Portal et clique sur un service pour afficher un graphe de dépendances avec les services parents et enfants représentés." video=true >}}

## Présentation {#overview}

L'Internal Developer Portal (IDP) de Datadog vous aide à unifier les métadonnées logicielles, la télémétrie en temps réel et les workflows des développeurs au sein d'une plateforme unique. Ce guide vous accompagne dans la configuration de chaque composant principal de l'IDP :

- [Catalog][1] : Inventaire en temps réel des entités et des environnements, enrichi par des métadonnées sur les responsables et le fonctionnement.
- [Scorecards][2] : Mesurez l'adoption des meilleures pratiques d'ingénierie à l'aide d'évaluations basées sur des règles.
- [Self-Service Actions][3] : Permettez aux développeurs d'exécuter des tâches standardisées en un seul clic.
- [Engineering Reports][4] : Visualisez les métriques de qualité, de fiabilité et de conformité sur l'ensemble de votre stack.
- [Overview Pages][5] : Offrez aux développeurs et aux équipes une vue personnalisée de leurs entités, problèmes et tâches à accomplir.

Que vous partiez de zéro ou que vous effectuiez une intégration avec des systèmes existants comme Backstage ou ServiceNow, utilisez ce guide pour bien démarrer avec l'IDP.


## Prérequis {#prerequisites}

Si vous ne l'avez pas encore fait, créez un [compte Datadog][6]. 

## Étape 1 : Remplir Catalog {#step-1-populate-catalog}

L'IDP commence par [Catalog][1], un inventaire en temps réel des composants clés de votre architecture logicielle. Dans Datadog, on les appelle des entités ; elles peuvent représenter des services individuels, des API ou des Systems regroupés.

Vous pouvez ajouter des entités à partir de :

- [APM, USM et RUM][7] : Découvertes automatiquement sur la base de la télémétrie des applications
- [Définitions manuelles][8] : Créées via [Datadog][9] ou importées via des outils comme Terraform, les API Datadog ou l'intégration GitHub
- [Systèmes tiers][10] : Via des intégrations avec ServiceNow et Backstage

Commencez par une définition de base pour enregistrer l'entité, puis enrichissez-la avec des métadonnées pour ajouter des informations sur la propriété et le contexte opérationnel, notamment :
- Informations sur la propriété et contacts de l'équipe
- Documentation, dashboards, runbooks
- Pipelines de déploiement et liens de configuration
- Données de préparation à la production via le marquage de service unifié

L'exemple suivant définit une entité `system` représentant une application composée de plusieurs services. Il inclut des métadonnées telles que le nom d'affichage, la propriété, les contacts, la documentation associée, les intégrations et les composants de service associés.

{{< code-block lang="yaml" filename="entity.datadog.yaml" disable_copy="true" collapsible="true" >}}
apiVersion: v3
  kind: system
  metadata:
    name: myapp
    displayName: My App
    tags:
      - tag:value
    links:
      - name: shopping-cart runbook
        type: runbook
        url: https://runbook/shopping-cart
      - name: shopping-cart architecture
        provider: gdoc
        url: https://google.drive/shopping-cart-architecture
        type: doc
      - name: shopping-cart Wiki
        provider: wiki
        url: https://wiki/shopping-cart
        type: doc
      - name: shopping-cart source code
        provider: github
        url: http://github/shopping-cart
        type: repo
    contacts:
      - name: Support Slack
        type: slack
        contact: https://www.slack.com/archives/shopping-cart
    owner: myteam
    additionalOwners:
      - name: opsTeam
        type: operator
  integrations:
    pagerduty:
      serviceURL: https://www.pagerduty.com/service-directory/Pshopping-cart
  spec:
    components:
      - service:myservice
      - service:otherservice
{{< /code-block >}}

Lisez le [guide de configuration de Catalog][11] pour apprendre à ajouter ou importer des entités, et consultez la [référence du modèle d'entité][12] pour les détails du schéma.

## Étape 2 : Évaluer la qualité de l'entité avec les Scorecards {#step-2-evaluate-entity-quality-with-scorecards}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">Les Scorecards ne sont pas prises en charge pour le <a href="/getting_started/site">site Datadog</a> sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Utilisez les Scorecards pour évaluer si les entités répondent aux normes de votre organisation. Les Scorecards peuvent mesurer :
- Couverture de surveillance
- Préparation à la production
- Posture de sécurité
- Adoption des outils internes
- Responsabilité et documentation

Les Scorecards Datadog incluent 10 règles prêtes à l'emploi couvrant les pratiques d'observabilité, le marquage de propriété et les points de contrôle de préparation à la production. Vous pouvez regrouper les règles en niveaux pour les classer par criticité : niveau 1 (attentes de base), niveau 2 (pratiques recommandées) et niveau 3 (objectifs avancés/ambitieux).

En plus d'utiliser les règles par défaut, vous pouvez définir des règles personnalisées pour refléter vos normes internes :

1. Accédez à la [page Scorecards][13] et cliquez sur {{< ui >}}Create Rule{{< /ui >}}.
1. Précisez le nom de la règle, la Scorecard à laquelle elle appartient, une description et l'équipe responsable.
1. Envoyez un résultat de `pass`, `fail` ou `skip` pour chaque entité de l'une des manières suivantes :
   - Manuellement via l'interface utilisateur Datadog
   - Par programmation via l'API Scorecards
   - Automatiquement, en utilisant [Workflow Automation][14] pour publier des résultats selon un planning
1. Affichez un aperçu des résultats sur la [page Scorecards][13].

Pour en savoir plus sur la configuration des Scorecards et les règles personnalisées, consultez la [documentation Scorecards][2].

## Étape 3 : Utiliser Self-Service Actions {#step-3-use-self-service-actions}

Self-Service Actions vous permettent d'exécuter des tâches répétables via une interface utilisateur ou une API. Par exemple, utilisez Self-Service Actions pour :
- [Créer un bucket S3 avec Terraform][16]
- [Générer un nouveau projet dans GitHub][17]
- [Gérer les déploiements Kubernetes][18]

Les actions peuvent être prises en charge par des systèmes d'automatisation tels que Terraform, GitHub Actions ou des scripts internes. Self-Service Actions proposent plus de 1 000 intégrations prédéfinies avec des outils de gestion de code source (par exemple, GitHub et GitLab), de gestion des tickets et des incidents (par exemple, Jira, ServiceNow et PagerDuty), de messagerie (par exemple, Slack et Microsoft Teams) et des fournisseurs cloud (par exemple, AWS, GCP et Azure), entre autres. Vous pouvez vous connecter à n'importe quel point de terminaison supplémentaire, y compris des ressources privées, en tirant parti des requêtes HTTP et des exécuteurs d'actions privés.

Commencez par explorer la [Blueprint Library][19] de Self-Service Actions dans Datadog pour découvrir des exemples d'applications que vous pouvez personnaliser pour votre cas d'utilisation. 

Pour commencer à automatiser les workflows des développeurs, explorez la [documentation sur Self-Service Actions][3].

## Étape 4 : Surveiller la santé de l'ingénierie avec des rapports {#step-4-monitor-engineering-health-with-reports}

Engineering Reports offrent une vue d'ensemble de :
- Performance des Scorecards pour toutes les équipes
- Tendances de fiabilité à l'échelle de l'organisation basées sur les SLO et les résultats en matière de gestion des incidents
- Vélocité et stabilité du développement logiciel

Explorez [Engineering Reports][20] dans l'application Datadog. Ces rapports sont générés et mis à jour automatiquement en temps réel. 

Lisez la [documentation sur Engineering Reports][4] pour plus de détails sur les rapports disponibles et les options de configuration.

## Étape 5 : Utiliser les pages de vue d'ensemble pour obtenir des informations personnalisées {#step-5-use-overview-pages-for-personalized-insights}

Les pages de vue d'ensemble font ressortir des métriques de haut niveau et des tâches à accomplir adaptées aux contributeurs individuels et aux équipes.

Commencez par la [page de vue d'ensemble des développeurs][21], qui affiche :
- Vos tickets Jira et PR GitHub ouverts
- Les Monitors, Incidents, SLO et Scorecards de votre équipe
- Problèmes actifs, erreurs et alertes Watchdog

Pour des conseils de configuration et de personnalisation, lisez la [documentation sur Overview Pages][22].


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/internal_developer_portal/catalog/
[2]: /fr/internal_developer_portal/scorecards/
[3]: /fr/internal_developer_portal/self_service_actions
[4]: /fr/internal_developer_portal/eng_reports
[5]: /fr/internal_developer_portal/overview_pages
[6]: https://www.datadoghq.com/
[7]: /fr/internal_developer_portal/catalog/set_up/discover_entities/
[8]: /fr/internal_developer_portal/catalog/set_up/create_entities/
[9]: https://app.datadoghq.com/software
[10]: /fr/internal_developer_portal/catalog/set_up/import_entities/
[11]: /fr/internal_developer_portal/catalog/set_up/
[12]: /fr/internal_developer_portal/catalog/entity_model/native_entities/
[13]: https://app.datadoghq.com/software/scorecards
[14]: https://app.datadoghq.com/workflow/blueprints?selected_category=SCORECARDS
[16]: https://app.datadoghq.com/app-builder/apps/edit?startModalOpen=false&template=create-new-s3-bucket&viewMode=templatePreview
[17]: https://app.datadoghq.com/app-builder/apps/edit?startModalOpen=false&template=scaffold-github&viewMode=templatePreview
[18]: https://app.datadoghq.com/app-builder/apps/edit?startModalOpen=false&template=manage-kubernetes-deployments&viewMode=templatePreview
[19]: https://app.datadoghq.com/software/self-service-actions
[20]: https://app.datadoghq.com/idp/reports
[21]: https://app.datadoghq.com/idp/overview/developer
[22]: /fr/internal_developer_portal/overview_pages/