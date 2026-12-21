---
further_reading:
- link: https://docs.aws.amazon.com/step-functions/latest/dg/redrive-executions.html
  tag: Guide du développeur AWS
  text: Redémarrage des exécutions de machines d'état par relance dans Step Functions
- link: /actions/app_builder/
  tag: Documentation
  text: Datadog App Builder
title: Relancer des exécutions AWS Step Functions
---
Cette page explique comment [relancer][1] des exécutions directement depuis Datadog pour reprendre les exécutions AWS Step Functions ayant échoué à partir du point de défaillance, sans redémarrer la machine d'état.

{{< img src="serverless/step_functions/redrive_2.png" alt="Une visualisation d'une exécution Step Function ayant échoué." style="width:100%;" >}}

## Activer la relance dans Datadog {#enable-redrive-within-datadog}
Pour pouvoir relancer des exécutions depuis Datadog, configurez une [connexion AWS][3] avec [Datadog App Builder][4]. Assurez-vous que vos rôles IAM incluent les autorisations permettant d'exécuter une Step Function pour l'action de nouvelle tentative (`StartExecution`) ou de relancer une Step Function pour l'action de relance (`RedriveExecution`).

## Utilisation {#usage}
Pour effectuer une action sur une Step Function dans Datadog : 
1. Accédez à la page [Step Functions][2]. 
2. Recherchez la Step Function que vous souhaitez relancer.
3. Ouvrez le panneau latéral de cette Step Function. Sous l'onglet {{< ui >}}Executions{{< /ui >}}, localisez l'exécution ayant échoué que vous souhaitez relancer.
4. Cliquez sur la pastille {{< ui >}}Failed{{< /ui >}} pour ouvrir une fenêtre modale de relance.
5. Cliquez sur le bouton {{< ui >}}Redrive{{< /ui >}}.

## Suivi des relances {#tracing-redrives}
Lors de la surveillance des exécutions relancées, utilisez la vue {{< ui >}}Waterfall{{< /ui >}}, car l'écart important entre l'exécution initiale et la relance peut rendre la vue {{< ui >}}Flame Chart{{< /ui >}} impossible à discerner.

### Dépannage des traces de relance manquantes {#troubleshooting-missing-redrive-traces}
Une relance ne partage pas toujours la même décision d'échantillonnage que l'exécution initiale. Pour vous assurer que l'exécution relancée est également échantillonnée, vous pouvez référencer le tag de span `@redrive:true` dans une requête de rétention.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.aws.amazon.com/step-functions/latest/dg/redrive-executions.html
[2]: https://app.datadoghq.com/functions?cloud=aws&entity_view=step_functions
[3]: https://docs.aws.amazon.com/dtconsole/latest/userguide/welcome-connections.html
[4]: /fr/actions/app_builder/