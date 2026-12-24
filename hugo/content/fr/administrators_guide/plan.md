---
description: Planifiez votre installation Datadog pour en assurer la réussite.
further_reading:
- link: /getting_started/tagging/unified_service_tagging/
  tag: Documentation
  text: Mise en route avec Unified Service Tagging
- link: /getting_started/tracing/
  tag: Documentation
  text: Débuter avec le tracing APM
title: Planifier votre installation Datadog
---
## Présentation {#overview}

Lorsque vous planifiez une nouvelle installation logicielle, il est crucial de comprendre ses capacités, ses objectifs, ses délais, ses équipes et ses modèles de conception. Dans la phase de planification, apprenez les bases de Datadog, définissez vos objectifs les plus importants, comprenez les bonnes pratiques et identifiez comment optimiser votre installation Datadog. 

## Conception {#design}

### Exercice de définition du périmètre {#scoping-exercise}

Fixer un objectif clair est essentiel pour installer Datadog. Cependant, dans la pratique, il est impossible de tout prévoir dès le départ. Les ingénieurs produit procèdent par itérations pour leurs déploiements et les opérateurs système contrôlent leurs changements, afin de maîtriser les risques. La mise en œuvre d'une installation Datadog à grande échelle bénéficiera de pratiques de gestion de projet standard. Dans le cadre de ce processus, il existe certains éléments Datadog que vous devriez inclure. 

**Recommandations :**   
Commencez tôt à recueillir et à compiler un inventaire de votre organisation. Créez une vue complète de vos écosystèmes, langages d'application, stockage de données, mise en réseau et infrastructure.

Un exemple de formulaire d'étude pourrait ressembler à ceci : 

```
Application name:  
  Language:  
     Frameworks:  
  Model layer:  
  View layer: 
  Controller layer:  
  Infra type:  
  Operating systems:
```

## Bonnes pratiques générales {#general-best-practices}

Terminez l'exercice de définition du périmètre pour comprendre les types de technologies avec lesquelles vous travaillez et commencez à les associer aux principaux produits Datadog.

### Tagging des ressources {#resource-tagging}

Datadog est un outil permettant de corréler les données machine avec les applications en cours d'exécution et leurs descripteurs physiques. Il peut effectuer des références croisées entre des données individuelles, quel que soit leur type. Le nom de host, les régions cloud, la version du système d'exploitation et l'adresse IP ne sont que quelques-uns des attributs de ressource appliqués automatiquement. De plus, Datadog vous permet de générer des tags personnalisés tels que `cost-code`, `AppName`, `environment` et `version`.

La force de Datadog réside dans sa capacité à maintenir et à gérer un vocabulaire unifié ainsi que dans ses fonctionnalités intégrées de gestion des données. [Unified Service Tagging][1] utilise des tags réservés qui permettent de corréler les données de télémétrie entre toutes les fonctionnalités de la plateforme Datadog.

Les tags sont des paires `key:value` ou des valeurs simples. Ils ajoutent une dimension aux données de performance des applications et aux métriques d'infrastructure. Avant de commencer la surveillance avec Datadog, tirez parti des capacités de tagging offertes par vos plateformes, car Datadog importe automatiquement ces tags via ses intégrations. Le tableau suivant représente le fonctionnement des paires `key:value` et indique si les tags sont ajoutés automatiquement ou manuellement.

| TAG                  | CLÉ            | VALEUR         |  MÉTHODE     |
|----------------------|----------------|---------------| ---------------|
| env:staging     | env            | staging  | automatique
| component_type:database | component_type | database      | manuel
| region:us-west-1 | region | us-west-1      | automatique


Le guide [Premiers pas avec les tags][2] est un excellent point de départ pour ce sujet. Voici quelques points saillants supplémentaires :

- Un service correspond à une application unique qui peut être déployée indépendamment.
- Les valeurs de tag doivent être cohérentes. Par exemple, « Production » est différent de « Prod ».
- Définissez des sources de vérité pour les tags dynamiques tels que la version du code.

**Recommandations** :  

- Familiarisez-vous dès que possible avec le [Datadog Unified Service Tagging][2] et définissez votre stratégie de tagging.
- Alignez votre infrastructure sur vos tags collectés et automatisez le processus de tagging lorsque cela est possible (par exemple, utilisez les valeurs de hachage git des pipelines CI comme tags de version via les labels Kubernetes). Cela unifie vos données et vous permet de créer des alertes pertinentes en attribuant des [responsables aux services][72], ainsi que de naviguer entre les métriques, les logs et les traces des services.

Le diagramme suivant illustre à quoi peut ressembler chacun des trois tags réservés au fur et à mesure que vous mettez en place votre environnement :

{{< img src="/administrators_guide/unified_service_tagging_diagram.png" alt="Diagramme d'Unified Service Tagging avec les 3 tags réservés : Service, Env, Version" style="width:90%;">}}

### Contrôle d'accès {#access-control}

Au niveau de la conception architecturale, il existe deux domaines principaux de contrôle d'accès au sein de Datadog : la structure organisationnelle et le [contrôle d'accès basé sur les rôles (RBAC)][4].

#### RBAC {#rbac}

Le contrôle d'accès basé sur les rôles de Datadog peut se connecter à votre service d'authentification SAML existant. Les mappages de groupes SAML peuvent être créés par rapport aux rôles par défaut et aux objets d'équipe de Datadog. Datadog fournit trois rôles par défaut, que vous pouvez personnaliser pour correspondre à la complexité de vos propres rôles AD/LDAP. Vous pouvez également configurer des [comptes de service][6] pour des besoins non interactifs tels que la propriété des [clés d'API et d'application][7], afin de séparer les activités des utilisateurs des tâches système. Des autorisations granulaires définissent l'accès et les protections dont vous avez besoin.  

En tant que couche supplémentaire, [Teams][8] vous permet de configurer des groupes flexibles, informels et ad hoc que les utilisateurs peuvent rejoindre ou auxquels ils peuvent être ajoutés. La fonctionnalité Teams est disponible dans tous les produits Datadog.

#### Structure multi-organisationnelle {#multi-organizational-structure}

Les clients Datadog plus importants disposent souvent de plus d'une installation Datadog. Ceci est généralement utilisé par les fournisseurs de services gérés pour garantir que leurs clients n'ont pas accès aux données des uns et des autres. Dans certains cas, une isolation complète au sein d'une même entreprise est nécessaire. Pour prendre en charge cette topologie, vous pouvez gérer [plusieurs comptes organisationnels][5]. Par exemple, vous pouvez afficher l'utilisation totale au niveau de l'organisation parent, tout en maintenant une séparation technique complète entre les organisations. Les organisations enfants doivent être gérées à partir d'un seul compte d'organisation parent. 

**Recommandations :**

- Établissez un plan spécifique pour définir les rôles utilisateur Datadog.    
- Tirez parti des comptes de service pour l'administration des clés d'API.
- Explorez Teams pour lier des ressources telles que des dashboards, des services, des moniteurs et des incidents à un groupe d'utilisateurs.

## Bonnes pratiques produit {#product-best-practices}

### APM {#apm}

L'APM dépend de l'application d'Unified Service Tagging. Ces tags sont essentiels à l'expérience opérationnelle et sont également utiles pour permettre la corrélation entre vos données de télémétrie. C'est ainsi que Datadog peut aider à déterminer le propriétaire d'un processus Java quelconque qu'il découvre.  
Habituellement, la configuration APM par défaut suffit pour la plupart des cas d'utilisation, mais si, par exemple, vous souhaitez modifier les taux d'échantillonnage ou personnaliser d'autres configurations APM, utilisez les directives suivantes.   

**Recommandations :** 
- Identifiez les services à instrumenter et déterminez s'ils sont exécutés sur des hosts, conteneurisés ou sans serveur.
- Déterminez la méthode disponible pour instrumenter vos services dans Datadog, en fonction du langage utilisé ou de leur environnement d'exécution. Ces méthodes vont de l'instrumentation en une seule étape à l'[instrumentation][75] manuelle.
- Consultez la documentation sur les [contrôles d'ingestion][9].  
- Configurez votre taux d'échantillonnage avec [Remote Configuration][10] pour adapter l'ingestion de traces de votre organisation à vos besoins, sans avoir à redémarrer votre Agent. Pour plus d'informations, consultez les [cas d'utilisation du taux d'échantillonnage][11].  
- Assurez-vous que [Unified Service Tagging][12] est appliqué et consultez la [sémantique des tags de span][13].
- Activez les [dépendances de service déduites][51] pour permettre la détection automatique de vos noms de service à partir des attributs de span.

### Log Management {#log-management}

Les fonctionnalités de Log Management vous permettent, à vous et à vos équipes, de diagnostiquer et de résoudre les problèmes de votre infrastructure. [Logging without Limits™][14] vous permet de créer des modèles de collecte de logs ajustables et d'extraire des informations de vos données de logs vers des métriques personnalisées. Vous pouvez également recevoir des alertes concernant des erreurs critiques dans vos logs, sans avoir besoin d'indexer vos logs.

{{< img src="/administrators_guide/logging_without_limits.png" alt="Diagramme Logging without Limits" style="width:90%;">}}

L'architecture d'indexation des logs de Datadog est un système de stockage distribué en colonnes, fondé sur des séries temporelles et optimisé pour traiter des requêtes portant sur de vastes balayages et agrégations. Consultez [Présentation de Husky][47] et [Analyse approfondie de Husky][48] pour plus d'informations sur l'architecture de journalisation de Datadog. 

La plateforme de journalisation peut être configurée avec plusieurs couches de stockage de logs. Chacune possède ses propres cas d'utilisation décrits ici :
|  | Données capturées | Rétention | Récupération vers Datadog | Facteur de coût |
| :---- | :---- | :---- | :---- | :---- |
| Ignoré | Non | Aucun | Aucun | S/O |
| [Ingéré][15] | Logs-to-metrics | 15m dans LiveTail | Aucun | Volume |
| [Archive][16] | Lors de la réhydratation | Illimitée | Lente | Volume |
| [Transférer les logs][17] | Conversion des logs en métriques | Déterminé par la cible | Aucune | Volume |
| [Index][18] | Oui | 3, 7, 15, 30 jours | Immédiat | Volume et nombre de messages |
| [Flex Logs][19] | Oui\* | [Niveaux de stockage][74]  | Rapide | Volume de récupération |

\* La fonctionnalité Flex Logs n'inclut ni les monitors ni les alertes, ni Watchdog. Cependant, vous pouvez toujours convertir les logs en métriques à partir du flux d'ingestion avant que les logs ne soient indexés (en mode standard ou flex) et utiliser ces métriques dans des moniteurs. La corrélation avec d'autres données de télémétrie, telles que les traces, est prise en charge.

Grâce à ces fonctions de base, vous pouvez ingérer et surveiller des logs pour certains des cas d'utilisation suivants :

Normalisation du format des logs  
: Contrôle centralisé de la date et de l'heure, du remplacement des valeurs et de la recherche par référence.

Gestion globale des données sensibles et des informations personnellement identifiables (PII)
: Les informations personnellement identifiables (PII) et les données sensibles sont d'abord expurgées à l'aide du Sensitive Data Scanner (SDS).

Routage et transfert 
: Une interface utilisateur centralisée pour envoyer les logs vers l'index, l'archive ou la destination de transfert.  

Capture de valeur à moindre coût 
: Définition souple des champs de logs et extraction des données utiles à partir de volumes importants de logs à faible valeur.  

Archive globale des logs 
: Archiveur de logs universel.  

SIEM global 
: Tous les logs font l'objet de contrôles de sécurité lors de l'ingestion, dans le cadre d'un prétraitement.

**Recommandations :**  
- Déterminez comment envoyer vos logs à Datadog, soit directement aux URL des points de terminaison d'ingestion des logs de Datadog, soit à l'aide d'outils comme Fluentbit, Syslog ou Logstash. 
- Affinez votre plan d'ingestion de logs et passez en revue les meilleures pratiques pour la gestion des logs.
- Découvrez [Logging without Limits][14]™. Identifiez l'état des services qui génèrent le plus de logs, repérez les modèles de journalisation à volume élevé et créez des filtres d'exclusion de modèles de logs.
- Configurez les [archives de logs][16].

### Real User Monitoring {#real-user-monitoring}

Real User Monitoring et Session Replay offrent des informations détaillées sur les expériences de l'utilisateur final de votre service ou application. Installez RUM sur les applications dont les sessions ont une valeur élevée afin d'exploiter les données pour apporter des changements significatifs. Session Replay fournit une représentation visuelle inestimable pour résoudre les problèmes observés par les utilisateurs. Vous pouvez suivre l'expérience client réelle, ce qui est très précieux dans les environnements de production.    

**Recommandations :** 

- Identifiez les sites Web, les écrans d'applications mobiles, les actions des utilisateurs et le code frontal essentiels à votre activité et dont vous souhaitez assurer le suivi.
- Déployez RUM et Session Replay dans les environnements de production et de pré-production.
- [Ignorer les erreurs front-end][21].  
- Configurez votre [taux d'échantillonnage RUM][22]. 

### Synthetic Monitoring {#synthetic-monitoring}

Synthetic Monitoring est une suite complète de tests synthétiques, qui comprend des tests pour les applications Web, les applications mobiles et les API. Les résultats des tests Synthetic peuvent être liés au comportement de l'application qu'ils ont généré, puis à la base de données, aux files d'attente de messages et aux services en aval.  

**Recommandations :**

- Identifiez les points de terminaison d'API et les parcours utilisateur essentiels à votre activité et testez-les fréquemment.
- Développez une feuille de route des transactions métier à tester.
- Utilisez Synthetic Monitoring conjointement avec [APM et RUM][49].
- Consultez les [considérations relatives à la consommation de Synthetic Monitoring][23].
- Réduisez la maintenance des tests en utilisant des [sous-tests][24].
- Choisissez soigneusement les emplacements où exécuter les tests. Effectuez des tests depuis les emplacements où se trouvent réellement vos clients.     
- Utilisez le [check HTTP][25] ou le [check TCP][50] pour surveiller l'expiration des certificats SSL ou la disponibilité de base.  

## Intégrations {#integrations}

Vous pouvez utiliser les {{< translate key="integration_count" >}}+ intégrations de Datadog pour rassembler toutes les métriques et les logs de votre infrastructure, afin d'obtenir des informations sur l'ensemble de votre système d'observabilité. Les intégrations, qu'elles soient basées sur le SaaS ou sur un Agent, collectent des métriques à surveiller dans Datadog. Les intégrations basées sur un host sont configurées avec des fichiers YAML qui se trouvent dans le répertoire `conf.d`, et les intégrations basées sur des conteneurs sont configurées avec des métadonnées telles que des annotations ou des étiquettes. 

Il existe différents types d'intégrations dans Datadog, et l'ordre dans lequel elles sont présentées ici est l'ordre que Datadog recommande pour leur installation.

| Catégorie                                      | Description                                                                                                                                                                                                                                   |
|-----------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Technologies cloud ([AWS][52], [Google Cloud][53], [Azure][54])  | Ces intégrations utilisent des identifiants provisionnés pour interroger les points de terminaison de surveillance pour les métriques. Affinez-les pour n'ingérer que la télémétrie souhaitée.                                                                                                  |
| Incident Response ([Slack][55], [Jira][56], [PagerDuty][57])     | Ces intégrations envoient des notifications lorsque des événements se produisent et sont essentielles pour établir un système d'alerte efficace.                                                                                                                          |
| Infrastructure ([orchestration][58], [système d'exploitation][59], [réseau][60]) | Ces intégrations servent de composants fondamentaux pour surveiller votre infrastructure, en collectant à la fois des métriques et des logs.                                                                                                               |
| Couches de données ([magasins de données][61], [files d'attente de messages][62])      | Ces intégrations effectuent généralement des requêtes sur les tables de métriques internes de la base de données, ce qui nécessite généralement qu'un administrateur de base de données donne à l'Agent les droits d'accès nécessaires.                                                                                              |
| Développement ([automatisation][63], [langages][64], [contrôle de version][65]) | Ces intégrations envoient des métriques à Datadog et nécessitent une configuration de leur côté. Certaines peuvent nécessiter DogStatsD pour envoyer des métriques.                                                                                                               |
| Security et Compliance ([Okta][66])   | Ces intégrations vous permettent de vérifier la conformité avec vos normes.                                                                                                     |

**Recommandations** :

- Commencez à collecter des métriques sur vos projets le plus tôt possible dans le processus de développement.
- Les Agents installés ont automatiquement les intégrations système et NTP en cours d'exécution et peuvent détecter automatiquement les technologies prises en charge sur le host. (La fonctionnalité [Live processes](#live-processes) doit être activée pour cela)
- Vous pouvez choisir dans la liste ci-dessus ce que vous souhaitez surveiller. S'il existe des services que vous souhaitez surveiller qui ne disposent pas d'intégration, vous pouvez explorer [Live processes](#live-processes), [Universal Services Monitoring][68], une [intégration de processus][69] ou un [check personnalisé][70].  

## Ressources supplémentaires {#additional-resources}

Vous avez obtenu des résultats importants et adopté les meilleures pratiques avec l'APM, le RUM, le Synthetic Monitoring et le Log Management. Certaines ressources supplémentaires importantes pour la planification de votre phase d'installation sont décrites ci-dessous.

### Live processes {#live-processes}

Utilisez [Live processes][26] pour afficher tous vos processus en cours d'exécution en un seul endroit. Par exemple, consultez les informations au niveau du PID d'un processus Apache en cours d'exécution pour vous aider à comprendre et à résoudre les problèmes transitoires. De plus, vous pouvez effectuer une requête pour rechercher les processus s'exécutant sur un host spécifique, dans une zone de disponibilité spécifique ou exécutant une charge de travail spécifique. [Configurez][27] les processus en direct sur vos hosts, conteneurs ou instances Amazon ECS Fargate pour tirer parti de cette fonctionnalité.

### Disponibilité, latence et expiration SSL {#availability-latency-and-ssl-expiration}

Les opérations des serveurs Web dépendent de la disponibilité réseau des ports, de la validité des certificats SSL et de faibles latences. Installez [HTTP_Check][25] pour surveiller les points de terminaison HTTP locaux ou distants, détecter les codes de réponse incorrects (tels que 404) et utiliser les tests d'API synthétiques pour identifier les [certificats SSL][71] arrivant bientôt à expiration.

### Cloud Network Monitoring {#cloud-network-monitoring}

Les serveurs Web sont presque toujours interconnectés avec d'autres services via une structure réseau vulnérable aux pertes de paquets et pouvant entraîner des retransmissions. Utilisez l'[intégration réseau][28] de Datadog et activez [Cloud Network Monitoring][29] pour obtenir une visibilité sur votre trafic réseau entre les services, les conteneurs, les zones de disponibilité et d'autres tags sur votre infrastructure.

## Services de plateforme {#platform-services}

La surveillance de l'infrastructure Datadog est fournie avec des produits supplémentaires que vous pouvez utiliser pour maximiser l'observabilité de vos environnements.

### Catalog {#catalog}

[Catalog][30] fournit une vue d'ensemble des services, indiquant ceux qui ont été récemment déployés, ceux qui n'ont pas été déployés depuis un certain temps, les services qui signalent le plus d'erreurs, ceux qui font l'objet d'incidents en cours, et bien plus encore.

Catalog vous aide également à évaluer la couverture de votre configuration d'observabilité. Au fur et à mesure de votre déploiement, vous pouvez consulter l'onglet {{< ui >}}Setup Guidance{{< /ui >}} de chacun de vos services pour vous assurer qu'ils disposent des configurations attendues :

{{< img src="/administrators_guide/software_catalog_2.png" alt="Écran d'accueil de Catalog" style="width:90%;">}}

Vous pouvez ajouter des composants que vous ne prévoyez pas de surveiller immédiatement, tels que des tâches cron ou des bibliothèques, afin de créer une vue complète de votre système et d'indiquer les membres de l'équipe responsables de ces composants avant la prochaine phase de votre déploiement Datadog.

Reportez-vous à la [liste des points de terminaison][33] pour catégoriser, surveiller les performances et la fiabilité, et gérer la propriété de vos points de terminaison d'API.

### Resource Catalog {#resource-catalog}

Utilisez le [Resource Catalog][46] pour afficher des informations clés sur les ressources, telles que les métadonnées, la propriété, les configurations, les relations entre les actifs et les risques de sécurité actifs. Il s'agit du hub central de toutes vos ressources d'infrastructure. Resource Catalog offre une visibilité sur la conformité de l'infrastructure, promeut de bonnes pratiques de tagging, réduit les risques liés aux applications en identifiant les vulnérabilités de sécurité, fournit aux responsables techniques une vue d'ensemble des pratiques de sécurité et permet l'exportation des ressources à des fins d'archivage ou d'audit.

Vous pouvez utiliser Resource Catalog dans divers contextes, notamment :

- Comprendre la propriété des ressources par les équipes et trouver celles qui sont orphelines pour les nettoyer.
- Planifier les mises à niveau des ressources exécutant des versions obsolètes.
- Accéder aux informations de configuration et à d'autres métadonnées pour accélérer la réponse aux incidents.
- Maintenir votre posture de sécurité en trouvant et en résolvant les erreurs de configuration et les vulnérabilités.

### Event Management {#event-management}

Sans configuration supplémentaire, [Event Management][31] peut afficher les statuts des événements tiers, ainsi que les événements générés par l'Agent et les intégrations installées. Datadog Event Management centralise les événements tiers, tels que les alertes et les événements de changement. Datadog crée également automatiquement des événements à partir de divers produits, notamment les monitors et Error Tracking. Vous pouvez également utiliser Event Management pour envoyer des alertes de monitor et des notifications basées sur des requêtes d'événements.

### Error Tracking {#error-tracking}

Visualisez les erreurs là où elles se produisent avec [Error Tracking][32] de Datadog. Error Tracking peut ingérer les erreurs provenant d'APM, de Log Management et de Real User Monitoring pour déboguer les problèmes plus rapidement.

### Fleet Automation {#fleet-automation}

Administrez et gérez de manière centralisée tous vos Agents Datadog avec [Fleet Automation][34]. Fleet Automation peut identifier les Agents nécessitant une mise à niveau, envoyer un flare au support et aider à désactiver ou à renouveler les clés d'API.

{{< img src="/administrators_guide/fleet_automation.png" alt="Écran d'accueil de Fleet Management" style="width:90%;">}}

### Remote Configuration {#remote-configuration}

Utilisez [Remote Configuration][35] de Datadog (activé par défaut) pour configurer et modifier à distance le comportement des composants Datadog (par exemple : les Agents, les SDK et Observability Pipelines Worker) déployés dans votre infrastructure. Pour plus d'informations, consultez [les produits et fonctionnalités pris en charge][36].

### Notebooks {#notebooks}

Utilisez les [Notebooks][37] Datadog pour partager des informations avec les membres de votre équipe et faciliter les enquêtes de dépannage ou la gestion des incidents.

## Optimisation de la collecte de données {#optimizing-data-collection}

Datadog collecte de nombreuses données dans vos environnements ; il est donc important de limiter le nombre de points de collecte et d'établir des garde-fous. Dans cette section, vous découvrirez les mécanismes qui contrôlent la collecte de télémétrie et verrez comment codifier les besoins de votre organisation.

### Infrastructure {#infrastructure}

Datadog interagit avec l'API de surveillance des gestionnaires d'hyperviseurs (Hyper-V, vSphere, PCF), des orchestrateurs de conteneurs (Kubernetes, Rancher, Docker) et des fournisseurs de cloud public (AWS, Azure, GCP). La plateforme permet de [découvrir automatiquement][38] les ressources (pods, machines virtuelles, instances EC2, ALB, Azure SQL, blobs GCP) au sein de ces environnements. Il est important de limiter le nombre de ressources surveillées, car cela a des conséquences sur la facturation.

**Recommandations** :   

Activez la collecte de ressources pour [AWS][39] et [GCP][44] afin de consulter un inventaire des ressources, ainsi que des informations sur les coûts et la sécurité. De plus, limitez la collecte de métriques pour vos [ressources Azure][40] et vos environnements [conteneurisés][45].

## Niveaux de service {#service-tiers}

Lors de la phase de planification, vous pourriez constater que toutes les instances d'observabilité ne sont pas aussi importantes les unes que les autres. Certaines sont critiques, tandis que d'autres ne le sont pas. Pour cette raison, il est utile de concevoir des modèles pour les niveaux de couverture et de déterminer les environnements que vous souhaitez surveiller avec Datadog. Par exemple, un environnement de production peut être surveillé à tous les niveaux, tandis qu'une instance de développement de la même application peut uniquement disposer des outils destinés aux développeurs.

**Recommandations** :

- Établissez des estimations des niveaux de service dès le début. Elles n'ont pas besoin d'être précises au début, mais seront utiles à mesure que l'adoption se développe.

### Cycle de vie du développement logiciel {#software-development-lifecycle}

Pour commencer à définir vos modèles d'installation, combinez les informations recueillies lors de l'[exercice de définition du périmètre](#scoping-exercise) avec la formation [Datadog 101][73] et élaborez un plan d'action. Considérez l'exemple suivant et modifiez-le pour répondre aux besoins de votre organisation. L'exemple décrit un modèle d'installation selon la dimension de l'environnement SDLC (dev, qa, phase, prod), et vous pouvez le personnaliser selon vos normes et conditions. Commencez à définir les attentes au sein de votre propre base d'utilisateurs Datadog concernant ce que signifie une « installation Datadog standard ». 

|  | Dev | QA | Staging | Prod |
| :---- | :---- | :---- | :---- | :---- |
| **APM** | Deny/Allow | Allow | Allow | Allow |
| **Synthetic Monitoring** | Deny | Deny/Allow | Allow | Allow |
| **Log Management** | Allow | Allow | Allow | Allow |
| **RUM** | Deny | Deny/Allow |  Allow | Allow |
| **DBM** | Deny/Allow | Deny/Allow | Allow | Allow |
| **Live Processes** | Deny | Deny/Allow | Allow | Allow |
|  |  |  |  |  |

**Recommandations** :
Tous les outils ne conviennent pas à tous les jobs. Évaluez les cas d'utilisation des produits Datadog et faites-les correspondre à vos besoins. Prenez en compte les niveaux du SDLC, l'importance des applications et l'objectif de chaque produit Datadog.

## Résumé {#summary}

Il est important de développer et de planifier une approche réaliste pour l'installation de Datadog. Dans cette section, vous avez découvert la phase de planification et de définition des bonnes pratiques, qui pose les bases d'un déploiement réussi de Datadog. Vous avez identifié et réuni les connaissances nécessaires et les membres de votre équipe, élaboré vos modèles d'installation, planifié les optimisations et dressé une liste de bonnes pratiques pour les produits de base. Ces bases vous préparent aux prochaines phases de l'installation de Datadog : la construction et l'exploitation.  

## Prochaines étapes {#next-steps}

Élaborez une méthode de déploiement détaillée lors de la phase de [construction][41] en vous concentrant sur la mise en place de Datadog lui-même, améliorez progressivement votre environnement, établissez des mécanismes de soutien internes et préparez la mise en production.


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}



[1]: /fr/getting_started/tagging/unified_service_tagging/
[2]: /fr/getting_started/tagging/
[3]: /fr/getting_started/tagging/unified_service_tagging
[4]: /fr/account_management/rbac/?tab=datadogapplication
[5]: /fr/account_management/multi_organization/
[6]: /fr/account_management/org_settings/service_accounts/
[7]: /fr/account_management/api-app-keys/
[8]: /fr/account_management/teams/
[9]: /fr/tracing/trace_pipeline/ingestion_controls/
[10]: /fr/tracing/trace_pipeline/ingestion_controls/#managing-ingestion-for-all-services-at-the-agent-level
[11]: /fr/tracing/guide/ingestion_sampling_use_cases/
[12]: /fr/getting_started/tagging/unified_service_tagging/?tab=kubernetes
[13]: /fr/tracing/trace_collection/tracing_naming_convention/
[14]: /fr/logs/guide/getting-started-lwl/
[15]: /fr/logs/log_configuration/logs_to_metrics/
[16]: /fr/logs/log_configuration/archives/?tab=awss3
[17]: /fr/logs/log_configuration/forwarding_custom_destinations/?tab=http
[18]: /fr/logs/log_configuration/indexes
[19]: /fr/logs/log_configuration/flex_logs/
[20]: /fr/logs/guide/best-practices-for-log-management/
[21]: /fr/real_user_monitoring/guide/enrich-and-control-rum-data/?tab=event
[22]: /fr/real_user_monitoring/guide/best-practices-for-rum-sampling/
[23]: https://www.datadoghq.com/pricing/?product=synthetic-testing--monitoring#synthetic-testing--monitoring-common-questions
[24]: /fr/synthetics/browser_tests/advanced_options/#subtests
[25]: /fr/integrations/http_check/
[26]: /fr/infrastructure/process/?tab=linuxwindows
[27]: /fr/infrastructure/process/?tab=linuxwindows\#installation
[28]: /fr/integrations/network/
[29]: /fr/network_monitoring/cloud_network_monitoring/
[30]: /fr/internal_developer_portal/catalog/
[31]: /fr/events/
[32]: /fr/error_tracking/
[33]: /fr/internal_developer_portal/catalog/endpoints/
[34]: /fr/agent/fleet_automation/
[35]: /fr/remote_configuration
[36]: /fr/remote_configuration#supported-products-and-features
[37]: /fr/notebooks/
[38]: /fr/getting_started/containers/autodiscovery/?tab=adannotationsv2agent736
[39]: /fr/account_management/billing/aws/#aws-resource-exclusion
[40]: /fr/integrations/guide/azure-native-integration/#metrics-and-logs
[41]: /fr/administrators_guide/build
[42]: https://drive.google.com/file/d/1yUuz6fUFkFagNi0cYkpyDa7b2sQLHKD6/view
[43]: /fr/integrations/ping/
[44]: /fr/integrations/google_cloud_platform/?tab=project#resource-changes-collection
[45]: /fr/containers/guide/container-discovery-management/?tab=datadogoperator
[46]: /fr/infrastructure/resource_catalog/
[47]: https://www.datadoghq.com/blog/engineering/introducing-husky/
[48]: https://www.datadoghq.com/blog/engineering/husky-deep-dive/
[49]: /fr/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser
[50]: /fr/integrations/tcp_check/?tab=host#data-collected
[51]: /fr/tracing/services/inferred_services
[52]: /fr/integrations/amazon_web_services/
[53]: /fr/integrations/google_cloud_platform/
[54]: /fr/integrations/azure/
[55]: /fr/integrations/slack/?tab=datadogforslack
[56]: /fr/integrations/jira/
[57]: /fr/integrations/pagerduty/
[58]: /fr/integrations/#cat-orchestration
[59]: /fr/integrations/#cat-os-system
[60]: /fr/integrations/network/
[61]: /fr/integrations/#cat-data-stores
[62]: /fr/integrations/#cat-message-queues
[63]: /fr/integrations/#cat-automation
[64]: /fr/integrations/#cat-languages
[65]: /fr/integrations/#cat-source-control
[66]: /fr/integrations/okta/
[68]: /fr/universal_service_monitoring/
[69]: /fr/integrations/process/
[70]: /fr/extend/custom_checks/#should-you-write-a-custom-agent-check-or-an-integration
[71]: /fr/synthetics/api_tests/ssl_tests/
[72]: /fr/internal_developer_portal/catalog/entity_model/
[73]: https://learn.datadoghq.com/courses/dd-101-sre
[74]: /fr/logs/log_configuration/flex_logs/#configure-storage-tiers
[75]: /fr/tracing/trace_collection/