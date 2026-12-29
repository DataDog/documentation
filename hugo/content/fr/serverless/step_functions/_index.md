---
further_reading:
- link: /serverless/step_functions/installation
  tag: Documentation
  text: Installer Serverless Monitoring pour AWS Step Functions
- link: /serverless/step_functions/merge-step-functions-lambda
  tag: Documentation
  text: Fusionner les traces de Step Functions et de Lambda
- link: /serverless/step_functions/enhanced-metrics
  tag: Documentation
  text: Métriques améliorées pour AWS Step Functions
- link: /serverless/step_functions/redrive
  tag: Documentation
  text: Relancer les exécutions
- link: /serverless/step_functions/distributed-maps
  tag: Documentation
  text: Traçage des états de mappage distribué
- link: /serverless/step_functions/troubleshooting
  tag: Documentation
  text: Dépanner Serverless Monitoring pour AWS Step Functions
- link: /serverless/guide/disable_serverless
  tag: Documentation
  text: Désactiver Serverless Monitoring
title: Serverless Monitoring pour AWS Step Functions
---
AWS Step Functions est un service d'orchestration Serverless qui permet aux développeurs de créer et de gérer des workflows d'application à plusieurs étapes. En plus d'obtenir des métriques CloudWatch à partir de l'[intégration AWS Step Functions][2] de Datadog, Datadog fournit également le traçage des AWS Step Functions, leurs logs et des [métriques améliorées][3] grâce à la collecte de logs CloudWatch.

{{< img src="serverless/step_functions/overview_725.png" alt="Un onglet de présentation d'AWS Step Function." style="width:100%;" >}}

### Fonctionnement {#how-it-works}
La surveillance Datadog AWS Step Functions utilise les métriques CloudWatch issues de l'[intégration AWS Step Functions][2] et les logs CloudWatch envoyés via le Datadog Forwarder ou Amazon Data Firehose. Le Forwarder et Amazon Data Firehose s'exécutent tous deux dans votre environnement. L'envoi de logs CloudWatch permet d'obtenir le traçage et des [métriques améliorées][3].

<!-- {{< img src="serverless/step_functions/how_it_works.png" alt="Diagramme montrant deux composants de la surveillance Datadog AWS Step Function : les métriques CloudWatch envoyées via l'intégration AWS Step Functions, et les logs, traces et métriques améliorées envoyés via le Datadog Lambda Forwarder ou Amazon Data Firehose." style="width:100%;" >}} -->

### Surveiller la santé globale de Step Functions dans la vue Serverless {#monitor-the-overall-health-of-step-functions-in-the-serverless-view}
La vue {{< ui >}}Serverless{{< /ui >}} affiche les métriques clés de vos Step Functions au même endroit pour fournir facilement un aperçu de la santé de vos Step Functions. Vous pouvez accéder à une vue détaillée de chaque Step Function pour voir toutes les métriques, logs et traces associés sur une période donnée et définir des monitors pour les exécutions problématiques. 

{{< img src="serverless/step_functions/overview_trace_725.png" alt="Une visualisation AWS Step Function avec des tags de span." style="width:100%;" >}}


###  Visualiser les traces AWS Step Function sur une carte de machine à états {#visualize-aws-step-function-traces-on-a-state-machine-map}
Lorsque le [traçage Step Function est activé][1], vous pouvez utiliser une représentation visuelle d'une exécution AWS Step Function via une carte de machine à états. Obtenez une vue d'ensemble pour savoir si une exécution réussie ou échouée a suivi le chemin prévu dans la machine à états. Analysez toute exécution anormale pour identifier les états problématiques ou présentant une latence élevée.

{{< img src="serverless/step_functions/traceview_725.png" alt="Un span AWS Step Function affiché dans une visualisation en graphique en flamme." style="width:100%;" >}}


### Réduire le temps de débogage de Step Function grâce à des traces d'exécution détaillées {#reduce-step-function-debugging-time-with-detailed-execution-traces}
Vous pouvez consulter des traces de bout en bout pour une exécution unique de Step Function ainsi que les logs, les erreurs et les métriques qui lui sont associés, ce qui vous permet d'identifier les problèmes dans votre logique Step Function. Les spans Step Function contiennent également des métadonnées riches pour les entrées et sorties d'étape, les traces Lambda associées et la durée de l'étape, qui vous aident à reproduire les bugs et à corriger les goulots d'étranglement.

Pour commencer, suivez les [instructions d'installation][1].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/serverless/step_functions/installation
[2]: /fr/integrations/amazon_step_functions/
[3]: /fr/serverless/step_functions/enhanced-metrics