---
aliases:
- /fr/graphing/functions/arithmetic/
description: Effectuez des opérations mathématiques sur des métriques, notamment des
  calculs de valeurs absolues, des arrondis, des logarithmes, des puissances et des
  sommes cumulées.
title: Opérations arithmétiques
---
## Fonctions de requête arithmétiques {#arithmetic-query-functions}

Sélectionnez **Modify > Arithmetic** dans l'éditeur de graphique pour appliquer ces fonctions à une requête.

### Absolu {#absolute}

| Fonction | Description                             | Exemple                 |
| :----    | :-------                                | :---------              |
| `abs()`  | Représente graphiquement la valeur absolue de la métrique. | `abs(<METRIC_NAME>{*})` |

Transforme cette série temporelle sinusoïdale `sin{*}` :

{{< img src="dashboards/functions/arithmetic/sinus.png" alt="Fonction sinus" style="width:80%;">}}

en celle-ci `abs(sin{*})` :

{{< img src="dashboards/functions/arithmetic/sinus_abs.png" alt="Fonction sinus avec abs" style="width:80%;">}}

### Logarithme {#logarithm}

#### Logarithme en base 2 {#log-base-2}

| Fonction | Description                               | Exemple                  |
| :----    | :-------                                  | :---------               |
| `log2()` | Représente graphiquement le logarithme en base 2 de la métrique. | `log2(<METRIC_NAME>{*})` |

Exemple :

Si une métrique, `x{*}`, s'incrémente de 1 pour chaque point de données, alors `log2(x{*})` a la forme suivante :

{{< img src="dashboards/functions/arithmetic/log2.png" alt=" fonction log2" style="width:80%;">}}

#### Logarithme en base 10 {#log-base-10}

| Fonction  | Description                                | Exemple                   |
| :----     | :-------                                   | :---------                |
| `log10()` | Représente graphiquement le logarithme en base 10 de la métrique. | `log10(<METRIC_NAME>{*})` |

Exemple :

Si une métrique, `x{*}`, s'incrémente de 1 pour chaque point de données, alors `log10(x{*})` a la forme suivante :

{{< img src="dashboards/functions/arithmetic/log10.png" alt="fonction log10" style="width:80%;">}}

### Somme cumulée {#cumulative-sum}

| Fonction   | Description                                                          | Exemple                    |
| :----      | :-------                                                             | :---------                 |
| `cumsum()` | Représente graphiquement la somme cumulée de la métrique sur la fenêtre temporelle visible. | `cumsum(<METRIC_NAME>{*})` |

Exemple :

Si une métrique, `const_1{*}`, est une constante avec la valeur `1`, alors `cumsum(const_1{*})` a la forme suivante :

{{< img src="dashboards/functions/arithmetic/cumsum.png" alt="fonction somme cumulée avec abs" style="width:80%;">}}

#### Somme cumulée dans les moniteurs {#cumulative-sum-in-monitors}

La somme cumulée doit être évitée dans les requêtes de moniteur, car la fonction de somme cumulée est une fonction visuelle. Lorsqu'elle est utilisée dans un dashboard ou un notebook, les points reflètent des valeurs basées sur la période sélectionnée. Cela ne fonctionne pas bien dans un moniteur, car celui-ci ne sait pas quelle fenêtre temporelle utiliser.

Configurez plutôt des [fenêtres temporelles cumulatives][1] pour la période d'évaluation de votre moniteur.

### Exposant {#exponent}

| Fonction | Description | Exemple |
| :----    | :-------    | :------ |
| `pow()`  | Élève chaque point d'une métrique ou d'une constante à la puissance d'une autre métrique ou constante. | `pow(<METRIC_NAME>{*}, CONSTANT)`, `pow(<METRIC_NAME>{*}, <METRIC_NAME>{*})`, `pow(CONSTANT, <METRIC_NAME>{*})`, `pow(CONSTANT, CONSTANT)` |

Utilisez `pow()` lorsque vous avez besoin d'une exponentiation dans une formule. Par exemple, vous pouvez mettre une métrique au carré avec `pow(<METRIC_NAME>{*}, 2)` ou utiliser une métrique comme exposant avec `pow(2, <METRIC_NAME>{*})`.

### Intégrale {#integral}

| Fonction     | Description                       | Exemple                             |
| :----        | :-------                          | :---------                          |
| `integral()` | Représente graphiquement l'intégrale de la métrique. | `integral(<METRIC_NAME>{*})` |

**Remarque** : `integral()` de Datadog est la somme cumulée de `[time delta] x [value delta]` sur toutes les paires de points consécutifs dans la fenêtre temporelle visible pour une métrique donnée.

{{< img src="dashboards/functions/arithmetic/integral.png" alt="fonction intégrale avec abs" style="width:80%;">}}

## Arrondi {#rounding}

Sélectionnez **Modify > Rounding** dans l'éditeur de graphique pour appliquer ces fonctions à une requête.

| Fonction | Description | Exemple |
| :----    | :-------    | :------ |
| `ceil()` | Arrondit chaque point de la métrique à l'entier supérieur le plus proche. | `ceil(<METRIC_NAME>{*})` |
| `floor()` | Arrondit chaque point de la métrique à l'entier inférieur le plus proche. | `floor(<METRIC_NAME>{*})` |
| `round()` | Arrondit chaque point de la métrique à la valeur la plus proche. Vous pouvez éventuellement choisir la précision. | `round(<METRIC_NAME>{*})`, `round(<METRIC_NAME>{*}, <DECIMAL_PLACES>)` |

Utilisez le deuxième argument optionnel avec `round()` pour définir le nombre de décimales à conserver.

## Fonctions de formule {#formula-functions}

Saisissez ces fonctions directement dans le champ de formule de l'éditeur de graphique.

### Minimum et maximum {#minimum-and-maximum}

| Fonction | Description | Exemple |
| :---- | :------- | :--------- |
| `minimum()` | Renvoie la valeur minimale à chaque point parmi deux entrées ou plus. | `minimum(a, b, c)` |
| `maximum()` | Renvoie la valeur maximale à chaque point parmi deux entrées ou plus. | `maximum(a, b, c, d, 100)` |

Pour chaque point dans la plage temporelle, `minimum()` et `maximum()` renvoient la valeur minimale ou maximale parmi les requêtes et constantes listées.

Utilisez `minimum()` et `maximum()` avec deux entrées ou plus. Dans ces exemples, `a`, `b`, `c` et `d` sont des étiquettes de requête assignées dans l'éditeur de graphique. Vous pouvez également utiliser des expressions arithmétiques, telles que `minimum(a / 2, b, c)`.

**Remarque** : par défaut, une comparaison avec une valeur `NaN` renvoie `NaN`. Pour renvoyer la valeur numérique lors de la comparaison avec `NaN`, ajoutez `'fmin'` à `minimum()` ou `'fmax'` à `maximum()` en tant que dernier argument :

```text
minimum(a, b, c, 'fmin')
maximum(a, b, c, d, 100, 'fmax')
```

Un point où toutes les entrées sont `NaN` reste `NaN`.

### Moyenne {#mean}

| Fonction | Description | Exemple |
| :---- | :------- | :--------- |
| `mean()` | Calcule la moyenne à chaque point parmi une ou plusieurs entrées. | `mean(a, b, c, d, 100)` |

Pour chaque point dans la plage temporelle, `mean()` renvoie la moyenne parmi les requêtes et constantes listées. `mean(a, b)` est équivalent à `(a + b) / 2`. Utilisez `mean()` avec une ou plusieurs entrées, telles que `mean(a)`, `mean(a, b, c, d, 100)` ou `mean(a, 10)`.

Par exemple, `mean(a, b, c, d, 100)` est équivalent à `((((a + b) + c) + d) + 100) / 5`.

## Autres fonctions {#other-functions}

{{< whatsnext desc="Consultez les autres fonctions disponibles :" >}}
    {{< nextlink href="/dashboards/functions/algorithms" >}}Algorithmique : implémentez la détection d'anomalies ou de singularités sur votre métrique.{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/count" >}}Compte : comptez les valeurs non égales à zéro ou non nulles de votre métrique. {{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/exclusion" >}}Exclusion : excluez certaines valeurs de votre métrique.{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/interpolation" >}}Interpolation : remplissez ou définissez des valeurs par défaut pour votre métrique.{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/rank" >}}Rang : sélectionnez uniquement un sous-ensemble de métriques. {{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/rate" >}}Taux : calculez une dérivée personnalisée sur votre métrique.{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/regression" >}}Régression : appliquez une fonction d'apprentissage automatique à votre métrique.{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/rollup" >}}Rollup : contrôlez le nombre de points bruts utilisés dans votre métrique. {{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/smoothing" >}}Lissage : lissez les variations de votre métrique.{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/timeshift" >}}Timeshift : décalez les points de données de votre métrique sur la chronologie. {{< /nextlink >}}
{{< /whatsnext >}}

[1]: /fr/monitors/configuration/?tab=thresholdalert#cumulative-time-windows