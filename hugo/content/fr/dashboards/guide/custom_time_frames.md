---
description: Utilisez des syntaxes de plages temporelles personnalisées, notamment
  des dates fixes, des dates relatives et des périodes alignées sur le calendrier,
  dans les dashboards Datadog.
title: Plages temporelles personnalisées
---
## Présentation {#overview}

<div class="alert alert-info">Les requêtes sont exécutées en heure UTC, mais la plage temporelle de la requête est sélectionnée en fonction du <strong>fuseau horaire de votre navigateur</strong>. Basculez entre l'affichage du fuseau horaire par défaut et celui du fuseau UTC depuis l'action de configuration du dashboard. Pour plus d'informations, consultez la <a href="/dashboards/configure/#configuration-actions">documentation sur la configuration des dashboards</a>.</div>

De nombreuses vues dans Datadog peuvent être limitées à une plage temporelle spécifique. Les commandes temporelles incluent une liste de plages temporelles courantes et un sélecteur de calendrier pour une sélection rapide.

Les plages temporelles peuvent être :

- **Glissantes** : le début et la fin avancent au fil du temps (par exemple, `5h` affiche toujours les 5 dernières heures).
- **Extensibles** : un début fixe avec une fin qui suit le moment présent (par exemple, `since Jun 1` affiche tout depuis le 1er juin jusqu'à l'heure actuelle).
- **Fixes** : le début et la fin sont figés sur des points précis dans le temps (par exemple, `Jan 1 - Jan 2`).

Pour incrémenter par mois, jour, année, heure ou minute, mettez en surbrillance une partie de la plage temporelle et utilisez les touches `[↑]` et `[↓]` :

{{< img src="dashboards/guide/custom_time_frames/increment_with_arrow_keys.mp4" alt="Incrémenter le temps avec les touches fléchées" video="true" width="500" >}}

## Syntaxes prises en charge {#supported-syntaxes}

### Dates fixes {#fixed-dates}

{{< img src="dashboards/guide/custom_time_frames/custom_fixed_time_frame.mp4" alt="Saisir une plage temporelle fixe personnalisée" video="true" width="500" >}}

| Format                       | Exemples                                         |
| ---------------------------- | ------------------------------------------------ |
| `{MMM/MMMM} D`               | Jan 1<br>January 1                               |
| `M/D`                        | 1&#8203;/&#8203;1                                |
| `M-D`                        | 1-1                                              |
| `M/D/{YY/YYYY}`              | 1/1/19<br>1/1/2019                               |
| `M-D-{YY/YYYY}`              | 1-1-19<br>1-1-2019                               |
| `{MMM/MMMM} D, h:mm a`       | Jan 1, 1:00 pm<br>January 1, 1:00 pm             |
| `{MMM/MMMM} D, YYYY, h:mm a` | Jan 1, 2019, 1:00 pm<br>January 1, 2019, 1:00 pm |
| `h:mm a`                     | 1:00 pm                                          |
| Horodatage Unix en secondes       | 1577883600                                       |
| Horodatage Unix en millisecondes  | 1577883600000                                    |

Toute date fixe peut être saisie dans le cadre d'une plage. Par exemple :

- `1577883600 - 1578009540`
- `Jan 1 - Jan 2`
- `6:00 am - 1:00 pm`

**Remarque** : une plage temporelle ne peut pas s'étendre dans le futur. Si vous saisissez une date sans année ou une heure sans date, Datadog complète les parties manquantes en utilisant la date actuelle. Si la plage temporelle obtenue s'étend dans le futur, Datadog décale l'ensemble de la plage temporelle vers le passé :

- Une date sans année est ramenée à l'année précédente.
- Une heure sans date est ramenée au jour précédent.

Par exemple, le 11 novembre 2026 à 11 h 00 :

- `Dec 1 - Dec 5` correspond à la période du 1er au 5 décembre 2025.
- `9:00 am - 3:00 pm` correspond à la période de 9 h 00 à 15 h 00 le 10 novembre. L'heure de début est également décalée vers le passé, même si 9 h 00 le 11 novembre appartient au passé.

Si vous incluez une année et que la date est dans le futur, comme `Dec 1, 2026 - Dec 5, 2026`, la plage temporelle ne peut pas être appliquée.

### Dates relatives {#relative-dates}

Les dates relatives se mettent à jour au fil du temps ; elles sont calculées à partir de l'heure actuelle.

{{< img src="dashboards/guide/custom_time_frames/custom_relative_time_frame.mp4" alt="Saisir une plage temporelle relative personnalisée" video="true" width="500" >}}

| Format                                             | Description                                                                                                                                                                                                                                                                                          |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N{unit}` | Affiche une fenêtre glissante des N dernières unités. Les unités acceptées sont listées ci-dessous. Le début et la fin avancent avec le temps. Par exemple, **3 mo** (les 3 derniers mois). Pour créer une fenêtre extensible dont la fin reste fixée à « maintenant », utilisez la syntaxe `to now` (par exemple, `10am to now`). Pour plus d'informations, consultez [Plages temporelles extensibles](#growing-time-frames). |

Les chaînes suivantes sont acceptées pour tout `{unit}` dans une date relative :

- Minutes : `m`, `min`, `mins`, `minute`, `minutes`
- Heures : `h`, `hr`, `hrs`, `hour`, `hours`
- Jours : `d`, `day`, `days`
- Semaines : `w`, `week`, `weeks`
- Mois : `mo`, `mos`, `mon`, `mons`, `month`, `months`

### Plages temporelles extensibles {#growing-time-frames}

Les plages temporelles extensibles ont un début fixe et s'étendent automatiquement jusqu'à l'heure actuelle (« maintenant »). Elles sont utiles lorsque vous souhaitez voir toute l'activité depuis un point précis dans le temps.

{{< img src="dashboards/guide/custom_time_frames/custom_growing_time_frame.mp4" alt="Saisir une plage temporelle extensible personnalisée" video="true" width="500" >}}

| Format          | Description                                                                                                 |
| --------------- | ----------------------------------------------------------------------------------------------------------- |
| `{date} to now` | Une période extensible allant de `{date}` à maintenant. Par exemple, **Jan 1 to now**.                                    |
| `{date} - now`  | Équivalent à `{date} to now`. Par exemple, **Jan 1 - now**.                                                |
| `since {date}`  | Équivalent à `{date} to now`. Par exemple, **since Jun 1**, **since 5h**, **since 1549116000**.            |
| `from {date}`   | Équivalent à `{date} to now`. Par exemple, **from Jun 1**, **from 5h**.                                    |

Le `{date}` dans les deux formats accepte l'une des valeurs suivantes :

- Abréviation relative (par exemple, `5h`, `2d`, `3w`)
- Dates fixes (par exemple, `Jun 1`, `Feb 2 2pm`, `1/15/2024`)
- Horodatages Unix en secondes ou millisecondes (par exemple, `1549116000`, `1549116000000`)

### Dates alignées sur le calendrier {#calendar-aligned-dates}

Les dates alignées sur le calendrier s'ajustent aux limites du calendrier (telles que minuit, le début de la semaine et le début du mois) et se mettent à jour en conséquence au fil du temps.

| Format            | Description                                                                           |
| ----------------- | ------------------------------------------------------------------------------------- |
| `today`           | Le jour civil en cours jusqu'à maintenant                                                |
| `yesterday`       | Le jour civil précédent complet                                                        |
| `week to date`    | La semaine en cours, de lundi minuit à maintenant                                       |
| `month to date`   | Le mois en cours, du 1er jusqu'à aujourd'hui                                          |
| `year to date`    | L'année en cours, du 1er janvier jusqu'à aujourd'hui                                         |
| `this {unit}`     | L'unité calendaire en cours jusqu'à présent. Par exemple, **this month**, **this year**   |
| `last {unit}`     | L'unité calendaire précédente dans son intégralité. Par exemple, **last month**, **last year**           |
| `previous {unit}` | Équivalent à `last {unit}`. Par exemple, **previous week**, **previous month**       |
| `N {units} ago`   | L'unité calendaire complète d'il y a N périodes. Par exemple, **il y a 2 semaines**, **il y a 3 mois** |

## URL {#urls}

Vous pouvez manipuler les requêtes temporelles dans l'URL d'un dashboard.

Prenez l'URL de dashboard suivante :

```
https://app.datadoghq.com/dash/host/<DASHBOARD_ID>?from_ts=<QUERY_START>&to_ts=<QUERY_END>&live=true
```

- Le paramètre `from_ts` est l'horodatage Unix en millisecondes correspondant au début de la requête. Par exemple, `1683518770980`.
- Le paramètre `to_ts` est l'horodatage Unix en millisecondes correspondant à la fin de la requête. Par exemple, `1683605233205`.
- `live=true` indique que les spécifications de temps relatif sont conservées lorsqu'une requête est enregistrée ou partagée. Vous pouvez également utiliser `live=false`.