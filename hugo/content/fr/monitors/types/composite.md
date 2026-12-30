---
aliases:
- /fr/guides/composite_monitors
- /fr/monitors/monitor_types/composite
- /fr/monitors/create/types/composite/
- /fr/monitors/guide/create-monitor-dependencies/
- /fr/monitors/faq/can-i-create-monitor-dependencies
description: Alerter sur une expression combinant plusieurs moniteurs
further_reading:
- link: /monitors/guide/composite_use_cases
  tag: Documentation
  text: Cas d'utilisation des moniteurs composites
- link: /monitors/notify/
  tag: Documentation
  text: Configurer les notifications de vos monitors
- link: /monitors/downtimes/
  tag: Documentation
  text: Planifier un downtime pour désactiver un monitor
- link: /monitors/status/
  tag: Documentation
  text: Vérifier le statut de votre monitor
title: Moniteur composite
---
## Présentation {#overview}

Les moniteurs composites combinent des moniteurs individuels en un seul moniteur pour définir des conditions d'alerte plus spécifiques.

Choisissez des moniteurs existants pour créer un moniteur composite, par exemple : le moniteur `A` et le moniteur `B`. Définissez ensuite une condition de déclenchement à l'aide d'opérateurs booléens, tels que `A && B`. Le moniteur composite se déclenche lorsque les moniteurs individuels ont simultanément des valeurs qui rendent vraie la condition de déclenchement du moniteur composite.

{{< img src="monitors/monitor_types/composite/overview.jpg" alt="exemple de moniteur composite" style="width:80%;">}}

À des fins de configuration, un moniteur composite est indépendant des moniteurs qui le composent. La politique de notification d'un moniteur composite peut être modifiée sans affecter les politiques des moniteurs qui le composent, et vice versa. De plus, la suppression d'un moniteur composite ne supprime pas les moniteurs qui le composent. Un moniteur composite ne possède pas d'autres moniteurs ; il utilise uniquement leurs résultats. De même, plusieurs moniteurs composites peuvent référencer le même moniteur individuel.

**Remarques**

- Les termes `individual monitors`, `constituent monitors` et `non-composite monitors` font tous référence à des moniteurs utilisés par un moniteur composite pour calculer son statut.
- Les résultats composites nécessitent des regroupements communs. Si vous choisissez des moniteurs qui n'ont pas de regroupements communs, les moniteurs sélectionnés dans l'expression peuvent ne pas mener à un résultat composite.
- Les moniteurs composites ne peuvent pas être basés sur d'autres moniteurs composites.

## Création de monitor {#monitor-creation}

Pour créer un [moniteur composite][1] dans Datadog, utilisez la navigation principale : {{< ui >}}Monitors{{< /ui >}} --> {{< ui >}}New Monitor{{< /ui >}} --> {{< ui >}}Composite{{< /ui >}}.

### Sélectionnez des moniteurs et définissez des conditions de déclenchement {#select-monitors-and-set-triggering-conditions}

#### Sélectionnez des moniteurs {#select-monitors}

Choisissez jusqu'à **10** moniteurs individuels à utiliser dans un moniteur composite. Les moniteurs peuvent être de différents types d'alerte (alertes simples, alertes multiples ou une combinaison des deux). Aucun moniteur individuel ne peut lui-même être un moniteur composite. Après avoir choisi votre premier moniteur, l'interface affiche son type d'alerte et son statut actuel.

Si vous choisissez un moniteur à alertes multiples, l'interface affiche la clause de regroupement du moniteur et le nombre de sources distinctes qui transmettent actuellement des données, par exemple : `Returns 5 host groups`. Lorsque vous combinez des moniteurs à alertes multiples, ces informations vous aident à choisir des moniteurs qui s'associent naturellement.

{{< img src="monitors/monitor_types/composite/composite_example.jpg" alt="exemple de moniteur composite"style="width:80%;">}}

Choisissez des moniteurs qui ont les mêmes groupes. Sinon, l'interface vous avertit qu'un tel moniteur composite pourrait ne jamais se déclencher :

{{< img src="monitors/monitor_types/composite/composite_common_group.jpg" alt="groupes communs des moniteurs composites" style="width:80%;">}}


Même si vous choisissez des moniteurs à alertes multiples avec les mêmes groupes, vous pourriez toujours voir un `Group Matching Error` si les moniteurs n'ont aucune source commune transmettant des données (ces sources sont également appelées regroupements communs). S'il n'y a aucune source commune transmettant des données, Datadog ne peut pas calculer le statut du moniteur composite, qui ne se déclenche donc jamais. Cependant, vous _pouvez_ ignorer l'avertissement et créer le moniteur malgré tout. Pour plus de détails, consultez [Comment les moniteurs composites sélectionnent les sources communes transmettant des données](#select-monitors-and-set-triggering-conditions).

Lorsque vous sélectionnez un deuxième moniteur qui ne provoque pas d'avertissement, l'interface remplit le champ {{< ui >}}Trigger when{{< /ui >}} avec la condition de déclenchement par défaut `a && b` et affiche le statut du moniteur composite proposé.

#### Définir les conditions de déclenchement {#set-triggering-conditions}

Dans le champ {{< ui >}}Trigger when{{< /ui >}}, écrivez votre condition de déclenchement souhaitée en utilisant des opérateurs booléens, en faisant référence aux moniteurs individuels par leurs étiquettes sous la forme `a`, `b`, `c`, etc. Utilisez des parenthèses pour contrôler la priorité des opérateurs et créer des conditions plus complexes.

Voici des exemples de conditions de déclenchement valides :

```text
!(a && b)
a || b && !c
(a || b) && (c || d)
```

#### Conditions d'alerte avancées {#advanced-alert-conditions}

##### No data {#no-data}

Choisissez ce qui se passe lorsque le moniteur composite ne reçoit pas de données :

- {{< ui >}}Show last known status{{< /ui >}} : Le moniteur composite conserve son dernier statut connu.
- {{< ui >}}Show NO DATA{{< /ui >}} : Le statut du moniteur composite est défini sur `No Data`.
- {{< ui >}}Show NO DATA and notify{{< /ui >}} : Le statut du moniteur composite est défini sur `No Data` et une notification est envoyée.

Ces options ne s'appliquent que lorsque la condition de déclenchement est évaluée à `No Data`. Pour plus d'informations, consultez la section [Calcul des conditions de déclenchement](#computing-trigger-conditions).

Pour qu'un moniteur composite détecte des données manquantes provenant d'un moniteur individuel, l'option [relative aux données manquantes][5] du moniteur individuel doit être définie sur {{< ui >}}Show NO DATA{{< /ui >}} ou {{< ui >}}Show NO DATA and notify{{< /ui >}}. Sélectionnez {{< ui >}}Show NO DATA{{< /ui >}} si vous ne souhaitez pas que le moniteur individuel envoie sa propre notification.

<div class="alert alert-info">Si le moniteur individuel utilise l'option héritée <code>notify_no_data</code> au lieu de <code>on_missing_data</code>, définissez <code>notify_no_data</code> par <code>true</code>.</div>

##### Autres options {#other-options}

Pour obtenir des instructions détaillées concernant les options d'alerte avancées (résolution automatique, etc.), consultez la documentation relative à la [configuration des moniteurs][2].

### Notifications {#notifications}

Pour obtenir des instructions sur l'utilisation des variables de modèle issues des moniteurs qui composent un moniteur composite dans vos notifications, consultez la page [variables de moniteur composite][4]. Pour des instructions détaillées sur la section {{< ui >}}Configure notifications and automations{{< /ui >}}, consultez la page [Notifications][3].

### API {#api}

Lors de l'utilisation de l'API, la requête d'un moniteur composite est définie à partir de ses sous-moniteurs, à l'aide des ID de moniteur.

Par exemple, deux moniteurs non composites ont les requêtes et les ID suivants :

```text
"avg(last_1m):avg:system.mem.free{role:database} < 2147483648" # Monitor ID: 1234
"avg(last_1m):avg:system.cpu.system{role:database} > 50" # Monitor ID: 5678
```

La requête d'un moniteur composite combinant les moniteurs ci-dessus pourrait être `"1234 && 5678"`, `"!1234 || 5678"`, etc.

## Fonctionnement des moniteurs composites {#how-composite-monitors-work}

Cette section utilise des exemples pour montrer comment les conditions de déclenchement sont calculées, ainsi que le nombre d'alertes que vous pouvez recevoir dans différents scénarios.

### Calcul des conditions de déclenchement {#computing-trigger-conditions}

Un moniteur composite peut avoir 4 statuts différents, dont 3 nécessitent une alerte :

| Statut    | Nécessite une alerte         |Gravité           |
|-----------|----------------------|-------------------|
| `Alert`   | True                 |4 (le plus grave)    |
| `Warn`    | True                 |3                  |
| `No Data` | True                 |2                  |
| `Ok`      | False                |1 (le moins grave)   |

Les opérateurs booléens utilisés (`&&`, `||`, `!`) s'appliquent au fait que le statut du moniteur composite nécessite ou non une alerte.

* Si `A && B` nécessite une alerte, le résultat est l'état le **moins** grave entre A et B.
* Si `A || B` nécessite une alerte, le résultat est l'état le **plus** grave entre A et B.
* Si `A` est `No Data`, `!A` est `No Data`
* Si `A` nécessite une alerte, `!A` est `OK`
* Si `A` ne nécessite pas d'alerte, `!A` est `Alert`

Considérez un moniteur composite qui utilise deux moniteurs individuels : `A` et `B`. Le tableau suivant indique le statut du moniteur composite selon la condition de déclenchement (`&&` ou `||`) et les différents statuts de ses moniteurs individuels (la nécessité d'une alerte est indiquée par T ou F) :

| Moniteur A   | Moniteur B   | Condition   | Notify No Data   | Statut du moniteur composite | Alerte déclenchée ? |
|-------------|-------------|-------------|------------------|------------------|------------------|
| Alert (T)   | Warn (T)    | `A && B`    |                  | Warn (T)         | {{< X >}}        |
| Alert (T)   | Warn (T)    | `A \|\| B`  |                  | Alert (T)        | {{< X >}}        |
| Alerte (T)   | Ok (F)      | `A && B`    |                  | OK (F)           |                  |
| Alert (T)   | Ok (F)      | `A \|\| B`  |                  | Alert (T)        | {{< X >}}        |
| Warn (T)    | Ok (F)      | `A && B`    |                  | OK (F)           |                  |
| Warn (T)    | Ok (F)      | `A \|\| B`  |                  | Warn (T)         | {{< X >}}        |
| No Data (T) | Warn (T)    | `A && B`    | True             | No Data (T)      | {{< X >}}        |
| No Data (T) | Warn (T)    | `A \|\| B`  | True             | Warn (T)         | {{< X >}}        |
| No Data (T) | Warn (T)    | `A && B`    | False            | Last known       |                  |
| No Data (T) | Warn (T)    | `A \|\| B`  | False            | Warn (T)         | {{< X >}}        |
| No Data (T) | OK (F)      | `A && B`    | False            | OK (F)           |                  |
| No Data (T) | OK (F)      | `A \|\| B`  | False            | Last known       |                  |
| No Data (T) | OK (F)      | `A && B`    | True             | OK (F)           |                  |
| No Data (T) | OK (F)      | `A \|\| B`  | True             | No Data (T)      | {{< X >}}        |
| No Data (T) | No Data (T) | `A && B`    | True             | No Data (T)      | {{< X >}}        |
| No Data (T) | No Data (T) | `A \|\| B`  | True             | No Data (T)      | {{< X >}}        |

**Remarque** : Lorsque le composite a `notify_no_data` défini sur false et que le résultat de l'évaluation des sous-moniteurs devrait donner un statut `No Data` au composite, celui-ci utilise plutôt le dernier état connu.

### Composites et downtimes {#composites-and-downtimes}

Un moniteur composite et ses moniteurs individuels sont indépendants les uns des autres.

#### Downtime sur un moniteur composite {#downtime-on-a-composite-monitor}

Considérez un moniteur composite `C` qui se compose de deux moniteurs individuels avec la condition `A || B`. La création d'un downtime sur le moniteur composite supprimera uniquement les notifications de `C`.

Si le moniteur `A` ou le moniteur `B` envoie des notifications à des services ou à des équipes selon leurs configurations respectives, le downtime sur le composite `C` ne désactive aucune notification provenant de `A` ou de `B`. Pour désactiver les notifications de `A` ou de `B`, définissez un downtime sur ces moniteurs.

#### Downtime sur un moniteur individuel utilisé dans un moniteur composite {#downtime-on-an-individual-monitor-used-in-a-composite-monitor}

La création d'un downtime sur un moniteur individuel `A`, utilisé au sein d'un moniteur composite, ne désactive pas les notifications du moniteur composite.

Par exemple, un downtime désactive les notifications du moniteur `A`, et plus précisément de son groupe `env:staging`. Une fois que le groupe `env:staging` atteint un état justifiant une alerte, la notification provenant du moniteur individuel est supprimée tandis que le moniteur composite envoie une notification d'alerte.

### Nombre d'alertes {#number-of-alerts}

Le nombre d'alertes que vous recevez dépend du type d'alerte du moniteur individuel.
Si tous les moniteurs individuels sont de type alerte simple, le moniteur composite est également de type alerte simple. Le moniteur composite déclenche une notification unique lorsque les requêtes pour `A` et `B` sont toutes `true` en même temps.

Si un seul moniteur individuel est de type multi-alerte, le moniteur composite est également de type multi-alerte. Le _nombre_ d'alertes qu'il peut envoyer à la fois dépend du fait que le moniteur composite utilise un ou plusieurs moniteurs multi-alertes.


### Sources de rapport communes {#common-reporting-sources}

Les moniteurs composites qui utilisent de nombreux moniteurs multi-alertes ne prennent en compte que les *sources de rapport communes* des moniteurs individuels.

**Exemple de multi-alerte**

Considérez un scénario où les moniteurs `A` et `B` sont multi-alertes et regroupés par host.

* Les hosts de `host:web01` à `host:web05` envoient des rapports pour le moniteur `A`.
* Les hosts de `host:web04` à `host:web09` envoient des rapports pour le moniteur `B`.

Le moniteur composite ne prend en compte _que_ les sources communes (`web04` et `web05`). Jusqu'à deux alertes peuvent être reçues au cours d'un cycle d'évaluation.

**Valeur de groupe commune avec des noms de groupe différents**

Les moniteurs composites ne regardent que les *valeurs* des tags (`web04`), pas les *clés* des tags (`host`).
Si l'exemple ci-dessus incluait un moniteur multi-alerte `C` regroupé par `service` avec une source de rapport unique, `service:web04`, alors le moniteur composite considérerait `web04` comme la source de rapport commune unique entre `A`, `B` et `C`.

**Moniteur regroupé selon deux dimensions ou plus**

Dans le cas d'un moniteur multi-alerte divisé selon deux tags ou plus, un groupe du moniteur correspond à la combinaison complète des tags.
Par exemple, si le moniteur `1` est un moniteur multi-alerte par `device,host`, et que le moniteur `2` est un moniteur multi-alerte par `host`, un moniteur composite peut combiner le moniteur `1` et le moniteur `2`.

{{< img src="monitors/monitor_types/composite/multi-alert-1.png" alt="rédaction de la notification" style="width:80%;">}}

Cependant, considérez le moniteur `3`, un moniteur multi-alerte par `host,url`. Le moniteur `1` et le moniteur `3` peuvent ne pas créer de résultat composite car les regroupements sont trop différents :
{{< img src="monitors/monitor_types/composite/multi-alert-2.png" alt="rédaction de la notification" style="width:80%;">}}


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/create/composite
[2]: /fr/monitors/configuration/#advanced-alert-conditions
[3]: /fr/monitors/notify/
[4]: /fr/monitors/notify/variables/?tab=is_alert#composite-monitor-variables
[5]: /fr/monitors/configuration/#no-data