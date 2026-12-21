---
description: Apprenez à diagnostiquer et à résoudre les problèmes liés au statut No
  Data lors de l'évaluation des moniteurs
further_reading:
- link: /monitors/configuration/
  tag: Documentation
  text: Configurez des monitors
- link: /monitors/guide/adjusting-no-data-alerts-for-metric-monitors/
  tag: Documentation
  text: Ajustement des alertes No Data pour les moniteurs de métriques
- link: /monitors/notify/
  tag: Documentation
  text: Notifications des monitors
title: Dépannage du statut No Data des moniteurs
---
## Présentation {#overview}

Lorsqu'un moniteur affiche `No Data` ou que son évaluation ne se déroule pas comme prévu, plusieurs paramètres de configuration et caractéristiques des données sont à vérifier. Ce guide vous aide à diagnostiquer et à résoudre les problèmes liés à `No Data` lors de l'évaluation des moniteurs, notamment :
- [Dépannage des moniteurs affichant No Data de manière inattendue](#troubleshooting-unexpected-no-data-monitors).
- [Dépannage des moniteurs qui *ne* déclenchent pas d'alerte en cas d'absence de données](#troubleshooting-missing-no-data-alerts).

Commencez par [Paramètres de configuration clés](#key-configuration-settings) pour vérifier les trois problèmes les plus courants.

## Paramètres de configuration clés {#key-configuration-settings}

Lorsqu'un moniteur affiche `No Data` alors que vous vous attendez à ce qu'il dispose de données, vérifiez d'abord ces trois paramètres :

Fenêtre d'évaluation (période d'alerte)
: Ce paramètre, disponible dans {{< ui >}}Evaluation Details{{< /ui >}}, définit la période utilisée par le moniteur pour évaluer votre requête. Une fenêtre trop courte peut ne pas capturer suffisamment de points de données.

Délai d'évaluation / délai pour les nouveaux groupes
: Ce paramètre, disponible dans {{< ui >}}Advanced Options{{< /ui >}}, introduit un délai avant que le moniteur n'évalue les données. C'est essentiel pour les métriques transmises avec un certain délai, comme celles des fournisseurs de services cloud.
  - **Métriques AWS et métriques issues de robots d'exploration**: Un délai d'au moins 15 minutes (900 secondes) est recommandé.
  - Consultez [New Group Delay][1] pour en savoir plus sur la gestion des données éparses.

Exiger des données pour toute la fenêtre d'évaluation
: Ce paramètre, disponible dans {{< ui >}}Advanced Options{{< /ui >}}, détermine si le moniteur exige des données pour toute la fenêtre d'évaluation avant de déclencher une alerte.
  - {{< ui >}}Do not require{{< /ui >}}: Le moniteur évalue les données partielles (recommandé pour les métriques éparses).
  - {{< ui >}}Require{{< /ui >}}: Le moniteur attend une fenêtre d'évaluation complète avant de procéder à l'évaluation.

{{< img src="/monitors/guide/troubleshooting_no_data/key_configuration_ui.png" alt="Paramètres de configuration clés dans l'interface utilisateur de configuration du moniteur" style="width:80%;" >}}

## Dépannage des moniteurs affichant No Data de manière inattendue {#troubleshooting-unexpected-no-data-monitors}

Utilisez les sections suivantes pour comprendre pourquoi votre moniteur affiche `No Data` alors que vous vous attendez à ce qu'il dispose de données.

{{% collapse-content title="Aucune donnée n'apparaît lors de la représentation graphique des métriques" level="h3" %}}

#### Cause première {#root-cause}
Le moniteur affiche `No Data` lorsque vous représentez la métrique graphiquement. Aucune donnée n'apparaît car il n'y a aucune donnée.

#### Vérifiez si des données existent {#verify-whether-data-exists}
1. Identifiez la métrique (telle qu'une métrique AWS ou une métrique personnalisée).
2. Représentez-la graphiquement dans un notebook ou un dashboard.
3. Définissez le périmètre temporel du graphique sur la même période que celle du moniteur.
4. Vérifiez si des points de données apparaissent.

#### Comprendre la différence entre (no groups found) et No Data {#understanding-no-groups-found-vs-no-data}
Bien qu'ils se ressemblent, `(no groups found)` est spécifique aux moniteurs d'alerte multiple (regroupés par un tag). Cela indique que le moniteur n'a aucune entité active à évaluer, tandis que `No Data` indique que la métrique elle-même ne contient aucune donnée. Ce comportement dépend des paramètres **If data is missing** du moniteur.

`(no groups found)` se produit généralement dans les cas suivants :

- Nouvelle configuration : le moniteur n'a reçu de données pour aucun groupe depuis sa création.
- Expiration : les groupes précédemment actifs ont cessé d'envoyer des données et ont été effacés de la mémoire du moniteur. La période de rétention dépend du type de moniteur. Pour les moniteurs à alertes multiples qui prennent en charge la rétention personnalisée, vous pouvez la modifier avec l'option {{< ui >}}Remove the non-reporting group after{{< /ui >}}. Pour plus de détails, consultez [Durée de rétention du groupe][3].

{{% /collapse-content %}}

{{% collapse-content title="Les données sont éparses ou retardées" level="h3" %}}

#### Cause première {#root-cause-1}
Les données existent, mais n'apparaissent pas régulièrement ou arrivent en retard.

#### Vérifiez la fréquence des données {#verify-data-frequency}
1. Représentez graphiquement la métrique sur 2 à 3 fois la période d'évaluation.
   - Exemple : pour une fenêtre d'évaluation de 5 minutes, représentez graphiquement les 15 dernières minutes.
2. Recherchez des interruptions entre les points de données ou des intervalles d'envoi des données irréguliers, qui indiquent que les métriques sont éparses ou arrivent en retard.

#### Solutions possibles {#possible-solutions}
- Dans [Options avancées du moniteur de métriques][6], activez le paramètre {{< ui >}}Do not require a full window of data for evaluation{{< /ui >}}.
- Augmentez la fenêtre d'évaluation pour capturer davantage de points de données.
- Ajoutez un délai d'évaluation pour tenir compte des retards d'ingestion des données.
- Pour des agrégations telles que `avg`, `min` et `max`, envisagez une période plus longue.

Pour savoir comment appliquer ces modifications, consultez [Ajustement des alertes No Data pour les moniteurs de métriques][2].

{{% /collapse-content %}}

{{% collapse-content title="Une requête avec un rollup affiche No Data" level="h3" %}}

#### Cause première {#root-cause-2}
Le moniteur affiche `No Data` même si des données existent. Si votre requête contient une fonction [`rollup`][7], cela pourrait être la cause de `No Data`.

#### Pourquoi cela se produit {#why-this-happens}
Les rollups agrègent les données de métriques dans des compartiments. Si le moniteur ne dispose pas d'au moins un compartiment complet, il signale `No Data`. De plus, les intervalles de rollup sont alignés sur l'heure UNIX, et non sur le début et la fin des requêtes de moniteur. Un moniteur peut évaluer un intervalle de rollup incomplet ne contenant qu'un petit échantillon de données, ce qui peut entraîner `No Data`.

Par exemple, si un moniteur a un rollup de 4 minutes et une fenêtre d'évaluation de 20 minutes, il produit un point de données toutes les 4 minutes, ce qui conduit à un maximum de 5 points de données dans la fenêtre. Si l'option {{< ui >}}Require Full Window{{< /ui >}} est activée, l'évaluation peut aboutir à No Data, car la fenêtre n'est pas entièrement remplie.

#### Solution {#solution}
<div class="alert alert-tip">À moins que vous ne surveilliez une valeur agrégée sur une longue période ou que vous ne surveilliez des métriques éparses (généralement sur 24 heures), Datadog recommande d'éviter les rollups dans les requêtes de moniteur. Pour plus d'informations sur les rollups, consultez <a href="/dashboards/functions/rollup/#rollups-in-monitors">Rollups dans les moniteurs</a>.</div>

Si vous utilisez des rollups dans votre requête de moniteur, ajoutez un délai d'évaluation au moins égal à la période de rollup. Cela garantit que le moniteur dispose d'au moins un compartiment de données à évaluer. Par exemple, un rollup d'une heure nécessite un délai d'évaluation de 3 600 secondes.

{{% /collapse-content %}}

{{% collapse-content title="Les tags contiennent des valeurs N/A" level="h3" %}}

#### Cause première {#root-cause-3}
Le moniteur affiche `No Data`, mais des données existent dans les dashboards. Il manque à la métrique un ou plusieurs tags sur lesquels le moniteur effectue un regroupement.

#### Pourquoi cela se produit {#why-this-happens-1}
Lorsqu'il manque à une métrique un ou plusieurs des tags sur lesquels votre requête de moniteur effectue un regroupement, Datadog attribue N/A à ces tags. Dans les dashboards, les valeurs N/A sont affichées automatiquement, mais les moniteurs utilisent une logique ET — tous les tags spécifiés doivent être présents sur la métrique. Si un tag requis est N/A, le moniteur signale `No Data`. Par exemple, une requête dont le périmètre est défini par `env:production` ne correspondra pas aux métriques pour lesquelles le tag `env` est N/A.

#### Identifier les valeurs de tag N/A {#identify-na-tag-values}
Confirmez que les valeurs de tag N/A entraînent l'état No Data dans votre moniteur :
1. Créez un notebook ou un dashboard avec la requête de votre moniteur.
2. Recherchez les groupes avec des valeurs de tag N/A.

#### Solution {#solution-1}
Assurez-vous que tous les tags spécifiés dans la requête de votre moniteur sont présents dans vos données de métriques. Si un tag est manquant (il s'affiche comme N/A), mettez à jour l'envoi de vos métriques pour inclure tous les tags requis, ou ajustez la requête de votre moniteur pour regrouper les données ou définir le périmètre uniquement à partir de tags toujours disponibles.

{{% /collapse-content %}}

{{% collapse-content title="Données historiques insuffisantes (moniteurs d'anomalies et de prévisions)" level="h3" %}}

#### Cause principale {#root-cause-4}
Contrairement aux moniteurs standard, les moniteurs d'anomalies et de prévisions ont besoin de données historiques pour effectuer leurs évaluations. Sans suffisamment d'historique, ils ne peuvent pas produire de résultat et signalent `No Data`.

#### Pourquoi cela se produit {#why-this-happens-2}
- Les moniteurs d'anomalies nécessitent au moins 3 saisons (cycles répétitifs, tels que quotidiens ou hebdomadaires) de données historiques pour établir une ligne de base.
- Les moniteurs de prévision ont besoin de quantités variables de données historiques en fonction de la durée de la période de prévision.

Si votre requête contient un cumul, consultez [La requête avec un cumul affiche No Data](#query-with-a-rollup-shows-no-data).

#### Solution {#solution-2}
Laissez le temps à la métrique d'accumuler davantage de données.

{{% /collapse-content %}}

{{% collapse-content title="Arithmétique avec des valeurs NaN" level="h3" %}}

#### Cause principale {#root-cause-5}
Un moniteur signale `No Data` dès qu'une requête de son expression arithmétique renvoie NaN.

#### Pourquoi cela se produit {#why-this-happens-3}
Si une partie d'une expression arithmétique est NaN (Not a Number, ce qui peut arriver, par exemple, lors d'une tentative de division par zéro), l'expression entière devient NaN et ne peut pas être évaluée. Par exemple :
- Expression : `a + b`.
- Si `a` est NaN, alors `a + b` est NaN.
- Le moniteur n'effectuera pas l'évaluation.

<div class="alert alert-info">L'exception est que les requêtes utilisant <code>as_count()</code> renvoient 0 pour les valeurs manquantes au lieu de NaN. Pour plus d'informations, consultez <a href="/monitors/guide/as-count-in-monitor-evaluations/">la documentation d'as_count()</a>.</div>

#### Identifier la requête NaN {#identify-the-nan-query}
Tracez séparément chaque partie de l'expression arithmétique pour déterminer quelle requête renvoie NaN :
1. Créez un notebook ou un dashboard.
2. Tracez séparément chaque partie de l'expression arithmétique.
3. Déterminez quelle requête renvoie NaN.
4. Si au moins une requête répond aux critères `No Data`, le moniteur s'est comporté comme prévu.

{{% /collapse-content %}}

## Dépannage des alertes No Data manquantes {#troubleshooting-missing-no-data-alerts}

Si vous attendez une alerte `No Data` mais que vous n'en recevez pas, assurez-vous d'avoir les paramètres requis :
1. {{< ui >}}If data is missing{{< /ui >}} doit être défini sur {{< ui >}}Show NO DATA and notify{{< /ui >}}.
    {{< img src="/monitors/guide/troubleshooting_no_data/enabling_no_data_notifications.png" alt="Activation des notifications No Data dans la configuration du moniteur" style="width:90%;" >}}
2. {{< ui >}}Notification message{{< /ui >}} doit :
   - S'appliquer à tous les changements d'état (sans blocs conditionnels), ou
   - Inclure la variable de modèle `{{#is_no_data}}`.
   ```
   {{#is_no_data}}
   No Data : {{monitor.name}} ne transmet plus de données.
   Vérifiez votre pipeline de données pour confirmer que les métriques remontent comme prévu.
   {{/is_no_data}}
   ```

### Additional settings to check 
If your monitor still isn't alerting as expected, verify the following:
  - Set the `No Data` timeframe to at least 2x the evaluation window.
  - Remove conditional blocks that exclude `No Data` from the notification message, or add the `{{#is_no_data}}` variable de modèle.
  - Confirmez que {{< ui >}}No Data notification{{< /ui >}} est activé dans la configuration de votre moniteur.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/monitors/configuration/#new-group-delay
[2]: /fr/monitors/guide/adjusting-no-data-alerts-for-metric-monitors/
[3]: /fr/monitors/configuration/?tab=thresholdalert#group-retention-time
[6]: /fr/monitors/types/metric/?tab=threshold#advanced-alert-conditions
[7]: /fr/dashboards/functions/rollup/