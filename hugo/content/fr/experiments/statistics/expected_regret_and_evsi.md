---
description: Comment Datadog calcule le regret minimum attendu et la valeur espérée
  de l'information d'échantillonnage (EVSI) pour les résultats d'expériences bayésiennes.
further_reading:
- link: /experiments/statistics/lift_and_interval_calculations
  tag: Documentation
  text: Calculs de lift et d'intervalle
- link: /experiments/statistics/analysis_methods
  tag: Documentation
  text: Méthodes d'analyse
- link: /experiments/reading_results
  tag: Documentation
  text: Lecture des résultats d'expérience
title: Regret attendu et EVSI
---
{{< jqmath-vanilla >}}

## Présentation {#overview}

L'analyse bayésienne présente deux statistiques qui vous aident à décider s'il faut arrêter une expérience ou la poursuivre :

- **Regret minimum attendu** : le lift que vous perdez si la variante qui semble meilleure s'avère être le mauvais choix, pondéré par la probabilité que ce soit le cas.
- **Valeur espérée de l'information d'échantillonnage (EVSI)** : la diminution probable du regret minimum attendu si l'expérience se poursuit au rythme de son trafic récent. Datadog base l'EVSI sur une semaine de données supplémentaire, comme décrit dans la section [Comment Datadog projette les données supplémentaires](#how-datadog-projects-the-extra-data).

Les deux statistiques apparaissent dans l'onglet [Statistical details][1] de la page des résultats de l'expérience. Elles ne sont disponibles que pour les expériences qui utilisent l'[analyse bayésienne][2].

Cette page est une référence pour les lecteurs qui souhaitent comprendre ou reproduire ces calculs. Elle utilise la notation et la loi a posteriori bayésienne définies dans [Calculs de lift et d'intervalle][3].

## Notation {#notation}

Soit $Θ$ l'effet aléatoire, qu'il s'agisse du lift absolu ou relatif. La loi a posteriori de $Θ$ a pour moyenne $m\_{\text\"post\"}$ et pour variance $v\_{\text\"post\"}$, telles que calculées dans [Analyse bayésienne][4]. Soient $Φ$ et $φ$ la fonction de répartition et la fonction de densité de la loi normale centrée réduite.

Un $Θ$ positif signifie que le traitement a augmenté la métrique. Les formules sur cette page supposent qu'une augmentation est souhaitable. Si votre métrique doit diminuer, inversez les rôles entre le déploiement du traitement et le maintien du témoin. Le regret minimum attendu et l'EVSI sont identiques dans les deux cas.

## Regret minimum attendu {#minimum-expected-regret}

Après une expérience, vous choisissez entre deux décisions : déployer le traitement ou conserver le témoin. **Le regret** est le lift auquel vous renoncez en prenant une décision, par rapport à la décision que vous prendriez si vous connaissiez l'effet réel :

| Décision | Effet réel positif ($Θ>0$) | Effet réel négatif ($Θ<0$) |
|---|---|---|
| **Déployer le traitement** | 0 | $-Θ$ |
| **Conserver le témoin** | $Θ$ | 0 |

Un regret de zéro signifie que vous avez pris la meilleure décision. Vous ne connaissez pas l'effet réel. Datadog calcule donc le regret moyen pour chaque ligne selon la loi a posteriori :

$$R\_T=E[\max(-Θ,0)∣\text\"data\"]$$

$$R\_C=E[\max(Θ,0)∣\text\"data\"]$$

La différence entre les deux regrets attendus est égale à la moyenne a posteriori, $R\_C-R\_T=m\_{\text\"post\"}$. Lorsque la moyenne a posteriori est positive, le déploiement du traitement présente le regret attendu le plus faible. Lorsqu'elle est négative, c'est la conservation du témoin qui le présente. Datadog indique le **regret minimum attendu** :

$$R=\min(R\_T,R\_C)$$

Le regret minimum attendu est également égal à la **valeur attendue de l'information parfaite** : le gain attendu découlant de la connaissance de l'effet réel avant de prendre une décision. Une valeur proche de zéro signifie qu'il y a peu d'inconvénients à décider avec les données actuelles.

### Loi a priori normale {#normal-prior}

Pour une [loi a priori normale][5], la distribution a posteriori est normale et le regret possède une forme fermée. Soit $s\_{\text\"post\"}=√{v\_{\text\"post\"}}$. Alors :

$$R=s\_{\text\"post\"}φ({|m\_{\text\"post\"}|}/{s\_{\text\"post\"}})-|m\_{\text\"post\"}|Φ(-{|m\_{\text\"post\"}|}/{s\_{\text\"post\"}})$$

Le regret a les mêmes unités que le lift. Le regret du lift relatif est une proportion de la moyenne du témoin : un regret de 0,005 correspond donc à 0,5 % de la valeur du témoin.

### Loi a priori t de Student {#students-t-prior}

Datadog approxime la [loi a priori t de Student][6] par un mélange de lois normales centrées sur zéro. La loi a posteriori est alors également un mélange de lois normales. Chaque composante a posteriori $k$ a un poids $w\_k$, une moyenne $m\_k$ et une variance $v\_k$. Datadog calcule $R\_T$ et $R\_C$ à partir des espérances de suivi sous forme fermée de chaque composante, pondérées par $w\_k$, et indique la plus petite des deux valeurs.

## Valeur espérée de l'information d'échantillonnage {#expected-value-of-sample-information}

Si vous poursuivez l'expérience, les données supplémentaires mettent à jour la loi a posteriori et pourraient modifier votre décision. L'EVSI est la réduction attendue du regret minimum attendu grâce à ces données supplémentaires :

$$\text\"EVSI\"=R-E[R\_{\text\"after\"}]$$

Ici, $R\_{\text\"after\"}$ est le regret minimum attendu calculé après l'observation des données supplémentaires. L'espérance porte sur les données que vous pourriez observer, selon la loi a posteriori actuelle.

L'EVSI n'est jamais négative et ne dépasse jamais le regret minimum attendu actuel. Au mieux, davantage de données peuvent réduire le regret minimum attendu à zéro.

### Comment Datadog projette les données supplémentaires {#how-datadog-projects-the-extra-data}

Datadog prévoit une semaine de données supplémentaire à partir du trafic récent de l'expérience :

1. Datadog compte les premières expositions, pour toutes les variantes, au cours des sept derniers jours complets de trafic. Le premier jour de l'expérience et le jour le plus récent sont exclus car il pourrait s'agir de journées partielles. Appelez ce nombre $M$.
1. Datadog suppose que les sept prochains jours ont le même nombre de premières expositions, $M$.

Datadog traite les données de ces nouveaux sujets comme une estimation indépendante du même lift. L'erreur type de cette estimation correspond à l'erreur type actuelle ajustée à la nouvelle taille de l'échantillon :

$$s\_f=√{v\_θ}√{N/M}$$

Ici, $√{v\_θ}$ est l'erreur type actuelle de l'estimation du lift et $N$ est le nombre total de sujets exposés jusqu'à présent. La mise à l'échelle suppose que les erreurs types diminuent de façon inversement proportionnelle à la racine carrée de la taille de l'échantillon et que la répartition entre les variantes reste la même.

L'infobulle de la colonne {{< ui >}}EVSI{{< /ui >}} affiche le nombre supposé d'expositions par jour et le total pour les sept prochains jours.

### Loi a priori normale {#normal-prior-1}

Pour une loi a priori normale, une estimation future avec une erreur type $s\_f$ déplace la moyenne a posteriori d'une quantité qui suit une loi normale, avec un écart-type :

$$ω={v\_{\text\"post\"}}/{√{v\_{\text\"post\"}+s\_f^2}}$$

L'EVSI utilise la même forme fermée que le regret minimum attendu, avec $ω$ à la place de $s\_{\text\"post\"}$ :

$$\text\"EVSI\"=ωφ({|m\_{\text\"post\"}|}/{ω})-|m\_{\text\"post\"}|Φ(-{|m\_{\text\"post\"}|}/{ω})$$

Comme $ω$ est plus petit que $s\_{\text\"post\"}$, l'EVSI est inférieure au regret minimum attendu. Avec beaucoup de données supplémentaires, $s\_f$ tend vers zéro, $ω$ tend vers $s\_{\text\"post\"}$ et l'EVSI tend vers le regret minimum attendu. Avec peu de données supplémentaires, $s\_f$ est grand et l'EVSI tend vers zéro.

### Loi a priori t de Student {#students-t-prior-1}

Pour le mélange de lois normales qui approxime une loi a priori t de Student, l'estimation future $Y$ modifie la décision à un seuil unique $y^{\*}$. La moyenne a posteriori mise à jour est positive lorsque $Y$ est supérieur à $y^{\*}$ et négative lorsqu'il est inférieur. Datadog détermine $y^{\*}$ par calcul numérique.

Le regret espéré après les données supplémentaires s'exprime alors sous forme fermée. Pour chaque composante a posteriori $k$, soit $V\_k=v\_k+s\_f^2$ et $β\_k=(y^{\*}-m\_k)/√{V\_k}$. Alors :

$$E[R\_{\text\"after\"}]=∑\_k w\_k(m\_kΦ(β\_k)-{v\_k}/{√{V\_k}}φ(β\_k))-E[\min(Θ,0)∣\text\"data\"]$$

L'EVSI est le regret espéré minimal actuel moins cette valeur.

### Lorsque l'EVSI n'est pas disponible {#when-evsi-is-unavailable}

Datadog ne calcule pas l'EVSI et la colonne {{< ui >}}EVSI{{< /ui >}} affiche un tiret dans les cas suivants :

- L'expérience ne compte pas encore sept jours complets de trafic, sans compter le premier jour et le jour le plus récent.
- Aucune première exposition n'a été enregistrée au cours des sept derniers jours complets.
- Aucune exposition n'a été enregistrée pour l'expérience.
- Les données de trafic ne sont pas disponibles pour l'expérience.
- Les volumes de trafic enregistrés sont négatifs, ou les sept derniers jours comptent plus de premières expositions que l'ensemble de l'expérience.
- L'erreur type de l'estimation de l'élévation est nulle ou n'est pas un nombre valide.

Survolez le tiret pour voir la raison d'un résultat spécifique.

## Interpréter le regret espéré minimal et l'EVSI {#interpret-minimum-expected-regret-and-evsi}

Le regret espéré minimal et l'EVSI sont sur la même échelle, vous pouvez donc les comparer directement :

- **Le regret espéré minimal est proche de zéro** : il y a peu d'inconvénients à prendre une décision avec les données actuelles. Choisissez la variante qui semble la meilleure.
- **L'EVSI est proche du regret espéré minimal** : les données supplémentaires supposées par l'EVSI sont susceptibles de résoudre la majeure partie de l'incertitude restante. Envisagez de prolonger l'expérience.
- **L'EVSI est bien plus faible que le regret espéré minimal** : l'incertitude demeure, mais il est peu probable que les données supplémentaires supposées par l'EVSI permettent de la lever en grande partie. Envisagez de prendre une décision avec les données actuelles, ou prévoyez une expérience plus longue ou un trafic plus important.

Prolonger une expérience a également des coûts, comme le retard du déploiement d'une meilleure variante ou le maintien des utilisateurs sur une variante moins performante. Pour comparer l'EVSI à ces coûts, convertissez-les dans les mêmes unités, comme le revenu.

Les deux statistiques dépendent de la loi a priori. Une loi a priori plus étroite resserre la distribution a posteriori vers la moyenne a priori (zéro par défaut) et peut réduire l'impact des données supplémentaires sur la distribution a posteriori.

## Exemple {#example}

Cet exemple diffère de celui présenté dans [Calculs de l'élévation et de l'intervalle][3]. Il utilise une métrique de conversion avec 10 000 sujets dans chaque groupe. Le taux de conversion du groupe témoin est de 10 % et le taux de conversion du groupe de traitement est de 10,3 %. L'analyse utilise la loi a priori normale par défaut pour l'élévation relative, avec $τ=0.05$.

L'élévation relative observée est de 3 %, avec une erreur type d'environ 0,0433, soit 4,33 points de pourcentage. La moyenne a posteriori est d'environ **1,71 %**, avec un écart-type a posteriori d'environ 0,0328, soit 3,28 points de pourcentage. La probabilité que le traitement surpasse le témoin est d'environ **70,0 %**.

Les regrets espérés sont :

- Déployer le traitement : $R\_T≈0.00625$, soit 0,625 % de la valeur du témoin.
- Conserver le témoin : $R\_C=R\_T+m\_{\text\"post\"}≈0.0234$, soit 2,34 %.

Le déploiement du traitement présente le regret espéré le plus faible ; le regret espéré minimal est donc d'environ **0,625 %**.

Supposons que l'expérience ait exposé 20 000 sujets jusqu'à présent, et que 10 000 d'entre eux aient été exposés pour la première fois au cours des sept derniers jours complets. L'erreur type future est $s\_f≈0.0433×√{20000/10000}≈0.0613$, ce qui donne $ω≈0.0154$ et une EVSI d'environ **0,104 %**.

Une semaine de données supplémentaire devrait réduire le regret espéré minimal d'environ 0,625 % à environ 0,521 %. La semaine supplémentaire permet de résorber environ un sixième du regret actuel. Il est peu probable qu'une grande partie de l'incertitude restante se résolve en une semaine au niveau de trafic actuel.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/experiments/reading_results/#statistical-details
[2]: /fr/experiments/statistics/analysis_methods/#bayesian-analysis
[3]: /fr/experiments/statistics/lift_and_interval_calculations/
[4]: /fr/experiments/statistics/lift_and_interval_calculations/#bayesian-analysis
[5]: /fr/experiments/statistics/lift_and_interval_calculations/#normal-prior
[6]: /fr/experiments/statistics/lift_and_interval_calculations/#students-t-prior