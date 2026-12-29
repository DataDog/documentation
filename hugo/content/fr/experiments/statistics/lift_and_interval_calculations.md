---
description: Comment Datadog estime le lift absolu et relatif et calcule les intervalles
  à échantillon fixe, séquentiels et bayésiens.
further_reading:
- link: /experiments/statistics/analysis_methods
  tag: Documentation
  text: Méthodes d'analyse
- link: /experiments/statistics/cuped
  tag: Documentation
  text: 'CUPED : technique de réduction de la variance'
- link: /experiments/statistics/multiple_testing_correction
  tag: Documentation
  text: Correction des tests multiples
- link: /experiments/reading_results
  tag: Documentation
  text: Lecture des résultats d'expérience
title: Calculs du lift et des intervalles
---
{{< jqmath-vanilla >}}

## Présentation {#overview}

Cette page est une référence pour les lecteurs qui souhaitent reproduire ou valider les calculs de Datadog. Pour un aperçu conceptuel de chaque méthode, consultez [Méthodes d'analyse][8].

Datadog Experiments estime comment un traitement modifie une métrique par rapport à un groupe témoin. Le résultat inclut une estimation ponctuelle de l'effet et un intervalle décrivant son incertitude.

Les analyses à échantillon fixe, séquentielle et bayésienne partent du même effet observé et de la même variance d'échantillonnage estimée. L'analyse hybride séquentielle combine les méthodes séquentielle et à échantillon fixe. Les méthodes fréquentistes rapportent l'effet observé comme estimation ponctuelle. L'analyse bayésienne combine ces preuves avec une loi a priori et rapporte la moyenne a posteriori.

Cette page décrit les calculs pour le **lift absolu**, également appelé **différence de moyennes**, et le **lift relatif**.

Les exemples sur cette page utilisent tous une métrique de conversion. Chaque groupe compte 10 000 sujets. Le taux de conversion du groupe témoin est de 10 % et le taux de conversion du groupe de traitement est de 12 %. Chaque section applique sa méthode à ces chiffres, afin que vous puissiez comparer les résultats.

## Estimer la métrique dans chaque groupe {#estimate-the-metric-in-each-group}

Avant de comparer les groupes, Datadog calcule la valeur de la métrique de chaque groupe et la précision avec laquelle cette valeur est mesurée. Cette section définit également la notation utilisée tout au long de la page.

- $C$ est le groupe témoin et $T$ est le groupe de traitement.
- Les lettres grecques sont des quantités de population (estimandes).
- Un accent circonflexe indique une estimation par substitution calculée à partir des données observées.
- Les lettres majuscules sont des variables aléatoires, et les lettres minuscules sont des valeurs observées. Dans les sections bayésiennes, $Θ$ est l'effet aléatoire.
- Le $m$ minuscule est une moyenne, $s$ est un écart-type au niveau du sujet, $v$ est une variance d'échantillonnage, et $q$ est une covariance d'échantillonnage. Les indices identifient la quantité.

Soient $n\_C$ et $n\_T$ les nombres de sujets dans le groupe témoin et le groupe de traitement. Pour le sujet $i$ du groupe témoin, $Y\_{Ci}$ est la valeur aléatoire de la métrique et $y\_{Ci}$ sa valeur observée. Définissez $Y\_{Tj}$ et $y\_{Tj}$ de manière similaire pour le sujet $j$ du groupe de traitement. Les moyennes de population sont $μ\_C=E[Y\_{Ci}]$ et $μ\_T=E[Y\_{Tj}]$.

Les moyennes d'échantillon observées pour les groupes témoin et de traitement sont :

$$m\_C = {∑\_{i=1}^{n\_C} y\_{Ci}}/{n\_C}$$

$$m\_T = {∑\_{j=1}^{n\_T} y\_{Tj}}/{n\_T}$$

Pour une métrique de moyenne sans ratio, Datadog estime la variance au niveau du sujet dans chaque groupe à partir des écarts au carré autour de sa moyenne :

$$s\_C^2 = {∑\_{i=1}^{n\_C} (y\_{Ci}-m\_C)^2}/{n\_C}$$

$$s\_T^2 = {∑\_{j=1}^{n\_T} (y\_{Tj}-m\_T)^2}/{n\_T}$$

Ces variances décrivent la variation entre les sujets au sein de chaque groupe.

La division de chaque variance au niveau du sujet par la taille de l'échantillon de son groupe donne la variance d'échantillonnage estimée de la moyenne :

$$v\_C = s\_C^2/n\_C$$

$$v\_T = s\_T^2/n\_T$$

Ces variances d'échantillonnage décrivent l'incertitude des moyennes estimées des groupes témoin et de traitement. Leurs racines carrées donnent les erreurs types :

$$\text\"SE\"(m\_C) = √{v\_C} = s\_C/√{n\_C}$$

$$\text\"SE\"(m\_T) = √{v\_T} = s\_T/√{n\_T}$$

Dans l'exemple, $m\_C=0.10$ et $m\_T=0.12$. Pour une métrique de conversion, la variance au niveau du sujet est $m(1-m)$, donc $v\_C=0.10×0.90/10000=0.0000090$ et $v\_T=0.12×0.88/10000=0.00001056$. Les erreurs types sont $\text\"SE\"(m\_C)=0.0030$ et $\text\"SE\"(m\_T)≈0.0032$.

Dans les sections suivantes, l'indice $g$ fait référence à l'un ou l'autre groupe, $C$ ou $T$.

Avec des échantillons suffisamment grands et des hypothèses appropriées sur les moments et l'indépendance, le théorème central limite justifie une approximation normale de la distribution d'échantillonnage de la moyenne de chaque groupe. Les valeurs individuelles de la métrique n'ont pas besoin de suivre une loi normale.

### Métriques de ratio {#ratio-metrics}

Si votre métrique n'est pas une métrique de ratio, vous pouvez ignorer cette section.

Une métrique de ratio compare deux quantités agrégées au sein d'un groupe. Par exemple, la valeur moyenne de commande est le revenu total divisé par le nombre total de commandes. Il s'agit d'un ratio de sommes, plutôt que d'une moyenne du ratio revenu/commande de chaque sujet.

Au sein d'un groupe, soient $Y\_i$ et $Z\_i$ les variables aléatoires du numérateur et du dénominateur, avec pour moyennes de population $μ\_Y$ et $μ\_Z$. Leurs moyennes d'échantillon observées sont $m\_Y$ et $m\_Z$. L'estimande du ratio est $μ\_Y/μ\_Z$, et son estimation est :

$$r = {m\_Y}/{m\_Z}$$

Soient $v\_Y$ et $v\_Z$ les variances d'échantillonnage estimées de ces moyennes, et soit $q\_{YZ}$ leur covariance estimée. La [méthode delta][1] donne la variance d'échantillonnage du ratio :

$$v\_r ≈ v\_Y/{m\_Z^2} + {m\_Y^2 v\_Z}/{m\_Z^4} - {2m\_Y q\_{YZ}}/{m\_Z^3}$$

La covariance est importante car un sujet peut contribuer aux deux quantités. Elle est calculée au niveau de la moyenne : la covariance au niveau du sujet divisée par le nombre de sujets.

L'estimation $r$ de la métrique et sa variance d'échantillonnage $v\_r$ remplacent la moyenne d'une métrique sans ratio et sa variance d'échantillonnage dans les calculs de lift de la section suivante. Ne divisez pas à nouveau cette variance par la taille de l'échantillon.

### Métriques de centile {#percentile-metrics}

Si votre métrique n'est pas une métrique de centile, vous pouvez ignorer cette section.

Une métrique de centile décrit un point dans la distribution de la métrique, tel que la latence p95, plutôt que sa moyenne. Soit $ξ\_{g,p}$ le centile de population à la probabilité $p$ dans le groupe $g$, et $ξ↖{\\^}\_{g,p}$ son estimation. Pour p95, $p=0.95$.

Datadog estime l'incertitude d'un centile en utilisant la fraction d'observations égales ou inférieures au centile estimé et la densité estimée en ce point. Soit $v\_{g,\text\"fraction\"}$ la variance d'échantillonnage de cette fraction et $f↖{\\^}\_g$ la densité estimée. La [méthode delta][1] donne :

$$v\_{g,\text\"percentile\"} ≈ v\_{g,\text\"fraction\"}/{f↖{\\^}\_g(ξ↖{\\^}\_{g,p})^2}$$

Pour un centile par sujet, la fraction est la moyenne des indicateurs déterminant si la valeur de chaque sujet est égale ou inférieure au seuil. Pour un centile par événement, il s'agit d'un rapport de nombres d'événements, avec des contributions agrégées par sujet pour tenir compte de la dépendance entre les événements d'un sujet.

Une densité plus faible au niveau du centile signifie une plus grande incertitude dans sa valeur estimée pour la même variance de fraction. L'estimation de la densité doit être positive. L'estimation du centile et la variance d'échantillonnage résultantes sont intégrées dans les calculs de lift et d'intervalle des sections suivantes à la place de la moyenne du groupe et de sa variance d'échantillonnage.

## Estimer le lift {#estimate-the-lift}

Datadog calcule les deux formes de lift à partir des estimations de groupe et de leurs variances d'échantillonnage.

Soit $q$ la covariance estimée entre les estimations de groupe. Pour des groupes indépendants sans réduction de variance, $q=0$. Pour les métriques de ratio, substituez les estimations de ratio des groupes $r\_C$ et $r\_T$ à $m\_C$ et $m\_T$ dans les formules suivantes, avec les variances d'échantillonnage et la covariance correspondantes des ratios. Les quantités de population $μ\_C$ et $μ\_T$ représentent alors les ratios de population. Pour les métriques de centile, effectuez la substitution correspondante avec les estimations et les variances de centile de groupe. Le lift absolu est alors une différence de centiles.

### Lift absolu : différence de moyennes {#absolute-lift-difference-in-means}

Le lift absolu est la valeur de traitement moins la valeur témoin, exprimée dans les unités de la métrique.

L'estimande du lift absolu est $δ=μ\_T-μ\_C$. Son estimation, notée $δ↖{\\^}$, est :

$$δ↖{\\^} = m\_T-m\_C$$

$$v\_δ = v\_T+v\_C-2q$$

$$\text\"SE\"(δ↖{\\^}) = √{v\_δ}$$

Si le taux de conversion du groupe témoin est de 10 % et que le taux du groupe de traitement est de 12 %, le lift absolu est de 0,02, ou **2 points de pourcentage**. Dans l'exemple, $v\_δ=0.00001956$ et $\text\"SE\"(δ↖{\\^})≈0.0044$.

### Lift relatif {#relative-lift}

Le lift relatif exprime l'effet en tant que fraction de la valeur témoin. Pour une moyenne témoin non nulle, l'estimande du lift relatif est $λ=(μ\_T-μ\_C)/μ\_C$. Son estimation par substitution est :

$$λ↖{\\^} = {m\_T-m\_C}/{m\_C}$$

De manière équivalente, $λ↖{\\^}=m\_T/m\_C-1$.

L'application de la [méthode delta][1] au lift relatif donne la variance d'échantillonnage :

$$v\_λ ≈ v\_T/m\_C^2 + {m\_T^2 v\_C}/m\_C^4 - {2m\_T q}/m\_C^3$$

$$\text\"SE\"(λ↖{\\^}) = √{v\_λ}$$

Pour un taux de conversion témoin de 10 % et un taux de conversion de traitement de 12 %, le lift relatif est $(0.12-0.10)/0.10=0.20$, ou **20 %**. Multipliez une estimation relative et les deux bornes d'intervalle par 100 pour les exprimer en pourcentages. Dans l'exemple, $v\_λ≈0.00235$ et $\text\"SE\"(λ↖{\\^})≈0.0485$.

<div class="alert alert-warning">L'erreur type du lift relatif n'est généralement pas l'erreur type du lift absolu divisée par la moyenne témoin observée. De même, un intervalle de lift relatif n'est généralement pas obtenu en divisant un intervalle de lift absolu par la moyenne témoin.</div>

Dans l'exemple, diviser l'erreur type du lift absolu par la moyenne témoin donne $0.0044/0.10=0.044$. Cette valeur est inférieure à l'erreur type du lift relatif, qui est de $0.0485$, car elle ne tient pas compte de l'incertitude sur la moyenne du groupe témoin.

### Réduction de la variance avec CUPED {#variance-reduction-with-cuped}

[CUPED][9] réduit le bruit dans les résultats de l'expérience en tenant compte du comportement de chaque sujet avant l'expérience, ce qui produit des intervalles plus étroits.

Lorsque CUPED est activé, Datadog utilise des estimations de groupe ajustées et leurs variances d'échantillonnage. Pour un groupe avec un ajustement moyen $m\_{a,g}$ et un ajustement moyen à l'échelle de l'expérience $m\_{a,\text\"pool\"}$, l'estimation ajustée de la métrique est :

$$m\_g^{\text\"adj\"} = m\_g-(m\_{a,g}-m\_{a,\text\"pool\"})$$

L'ajustement groupé partagé peut introduire une covariance entre les estimations ajustées du témoin et du traitement. Les formules du lift conservent le terme de covariance $q$ pour tenir compte de cette dépendance. Chaque méthode de calcul d'intervalle utilise ensuite l'estimation ajustée de l'effet et l'erreur type.

## Calculer l'intervalle {#calculate-the-interval}

Un intervalle décrit la plage d'effets cohérents avec les données. Chaque méthode d'analyse construit cet intervalle différemment, comme résumé dans le tableau suivant. Les sections après le tableau fournissent les formules.

| Méthode | Estimation ponctuelle | Intervalle | Valide pour vérifier les résultats avant la fin prévue ? |
|---|---|---|---|
| À échantillon fixe | Effet observé | Intervalle de confiance à 95 % : effet observé ± 1,96 fois l'erreur type | Non |
| Séquentielle | Effet observé | Séquence de confiance, plus large que l'intervalle à échantillon fixe, dont la largeur dépend de la taille de l'échantillon | Oui |
| Séquentielle hybride | Effet observé | Intervalle séquentiel pendant l'expérience, intervalle à échantillon fixe à la fin prévue, chacun à la moitié du seuil de signification | Oui |
| Bayésienne | Moyenne a posteriori, tirée vers zéro par la loi a priori | Intervalle de crédibilité | Non applicable |

Soit $θ↖{\\^}$ l'estimation de l'effet observé par substitution : $δ↖{\\^}$ pour le lift absolu ou $λ↖{\\^}$ pour le lift relatif. Soit $v\_θ$ sa variance d'échantillonnage estimée et $√{v\_θ}$ son erreur type. Notons l'effet de population inconnu par $θ$ : soit $δ$, soit $λ$. Soit $X$ l'estimateur aléatoire dont la valeur observée est $θ↖{\\^}$.

L'approximation normale courante pour la distribution d'échantillonnage est :

$$X ∼ N(θ,σ^2)$$

Ici, $σ^2$ est la variance d'échantillonnage de $X$, estimée par $v\_θ$. Les calculs d'intervalle substituent $v\_θ$ à $σ^2$.

Soit $c$ le niveau d'intervalle et $α=1-c$. Pour un intervalle à 95 %, $α=0.05$.

### Analyse fréquentiste à échantillon fixe {#fixed-sample-frequentist-analysis}

L'analyse à échantillon fixe est valide lorsque vous évaluez les résultats une seule fois, à la fin prévue de l'expérience. Elle utilise un intervalle normal autour de l'effet observé :

$$z\_{1-α/2} = Φ^{-1}(1-α/2)$$

$$l=θ↖{\\^}-z\_{1-α/2}√{v\_θ}$$

$$u=θ↖{\\^}+z\_{1-α/2}√{v\_θ}$$

Ici, $Φ$ est la fonction de répartition de la loi normale centrée réduite. À un niveau de confiance de 95 %, $z\_{1-α/2}$ est d'environ 1,96.

Selon les hypothèses de l'approximation, une procédure de confiance à 95 % couvre l'effet de population fixe dans environ 95 % des expériences répétées. Il s'agit d'une propriété de la procédure, plutôt que d'une probabilité a posteriori attribuée à l'intervalle particulier après l'observation des données.

Le test bilatéral d'effet nul utilise :

$$z\_{\text\"obs\"}=θ↖{\\^}/√{v\_θ}$$

$$\text\"p-value\"=2(1-Φ(|z\_{\text\"obs\"}|))$$

Datadog rapporte $z\_{\text\"obs\"}$ comme le score z pour toutes les méthodes fréquentistes. L'analyse séquentielle et l'analyse hybride séquentielle calculent leurs p-values différemment, comme décrit dans les sections suivantes.

Dans l'exemple, l'intervalle à 95 % pour le gain absolu est $0.02±1.96×0.0044$, ou **[0,011, 0,029]**. Pour le gain relatif, il est de $0.20±1.96×0.0485$, ou **[10,5 %, 29,5 %]**.

<div class="alert alert-warning">Vérifier de manière répétée un résultat à échantillon fixe et s'arrêter lorsque l'intervalle exclut zéro augmente le taux de faux positifs. Pour vérifier les résultats pendant que l'expérience est en cours, utilisez l'analyse séquentielle ou l'analyse hybride séquentielle.</div>

### Analyse fréquentiste séquentielle {#sequential-frequentist-analysis}

L'analyse séquentielle vous permet de vérifier les résultats à tout moment sans augmenter le taux de faux positifs. Datadog rapporte l'effet observé comme estimation ponctuelle. Au lieu de la valeur critique normale fixe, il utilise une borne qui dépend de la taille de l'échantillon, ce qui produit des intervalles plus larges.

La borne suit la construction fondée sur un mélange de lois normales de [Howard et al. (2021)][2]. Pour la comparaison contrôle-traitement, soit $t=n\_C+n\_T$. Datadog calcule :

$$a=-2\ln(α)$$

$$ρ={10000}/{a+\ln(1+a)}-1$$

$$b(t,α)=√{{t+ρ}/t (\ln({t+ρ}/ρ)+a)}$$

L'intervalle est :

$$l\_t=θ↖{\\^}\_t-√{v\_{θ,t}} b(t,α)$$

$$u\_t=θ↖{\\^}\_t+√{v\_{θ,t}} b(t,α)$$

Ici $θ↖{\\^}\_t$ et $v\_{θ,t}$ sont l'estimation de l'effet et sa variance d'échantillonnage après $t$ sujets.

La valeur 10 000 dans la formule de $ρ$ est un paramètre de réglage pour la borne. Elle n'est pas liée à la taille de groupe de l'exemple et ne constitue pas une taille d'échantillon minimale requise.

Dans l'exemple, $t=20000$ et $b(t,0.05)≈3.06$, contre 1,96 pour une analyse à échantillon fixe. L'intervalle à 95 % pour le gain absolu est **[0,006, 0,034]**, et pour le gain relatif, il est de **[5,2 %, 34,8 %]**.

Soient $L\_t$ et $U\_t$ les bornes aléatoires de l'intervalle, avec les valeurs observées $l\_t$ et $u\_t$. L'objectif de la séquence de confiance est de couvrir le même effet de population à travers les temps d'analyse, plutôt qu'uniquement à un moment prédéterminé :

$$P(L\_t≤θ≤U\_t \text\" for all analysis times \")≥1-α$$

Datadog utilise la borne fondée sur un mélange de lois normales avec des variances d'échantillonnage estimées et, pour le gain relatif, une approximation par la méthode delta. Voir [Waudby-Smith et al. (2024)][3] pour la théorie des séquences de confiance asymptotiques. La validité de la borne dépend de ces approximations. Elle ne garantit pas une couverture exacte sur échantillon fini pour chaque distribution de métrique.

La p-valeur séquentielle est obtenue en inversant la borne séquentielle : en trouvant le niveau de signification auquel l'intervalle atteint zéro. Ce n'est pas la p-valeur calculée à partir de $z\_{\text\"obs\"}$ pour la queue de la loi normale à échantillon fixe.

La p-valeur séquentielle reste valide lorsque vous vérifiez les résultats de manière répétée. Sous les mêmes approximations, si le traitement n'a aucun effet, la probabilité que la p-valeur descende à $α$ ou en dessous à un moment quelconque est au plus $α$. Au début d'une expérience, la borne est large et la p-valeur est souvent 1. Une p-valeur de 1 signifie qu'il n'y a pas encore assez de preuves, et non qu'il y a une preuve d'absence d'effet.

### Analyse hybride séquentielle {#sequential-hybrid-analysis}

La méthode hybride utilise l'inférence séquentielle pendant que l'expérience est en cours ou s'est terminée prématurément, et l'inférence à échantillon fixe lorsqu'elle atteint sa fin prévue. Elle divise le budget de signification entre ces deux branches.

Pour un niveau de signification global $α$, chaque branche utilise $α/2$. Par exemple, un niveau global de 95 % utilise un intervalle de 97,5 % au sein de la branche sélectionnée. La p-valeur rapportée pour la branche est multipliée par deux et plafonnée à un. Cet ajustement donne à la p-valeur hybride la même garantie que la p-valeur séquentielle. Si le traitement n'a aucun effet, la probabilité qu'elle descende à $α$ ou en dessous à un moment quelconque est au plus $α$.

Dans l'exemple, la branche séquentielle utilise $b(t,0.025)≈3.30$ avant la fin prévue. Elle donne **[0,005, 0,035]** pour le gain absolu et **[4,0 %, 36,0 %]** pour le gain relatif. À la fin prévue, la branche à échantillon fixe utilise $z\_{0.9875}≈2.24$. Elle donne **[0,010, 0,030]** pour le gain absolu et **[9,1 %, 30,9 %]** pour le gain relatif.

### Analyse bayésienne {#bayesian-analysis}

L'analyse bayésienne combine les données de l'expérience avec une hypothèse a priori selon laquelle la plupart des effets sont faibles, de sorte que les effets faibles ou bruités sont ramenés vers zéro. Datadog rapporte la moyenne a posteriori comme estimation ponctuelle et un **intervalle de crédibilité** à queues égales pour exprimer l'incertitude.

#### Loi a priori normale {#normal-prior}

Une loi a priori normale donne une loi a posteriori sous forme fermée. Dans l'analyse bayésienne, l'effet incertain est représenté par la variable aléatoire $Θ$. Pour une loi a priori normale avec une moyenne $m\_{\text\"prior\"}$ et une variance $τ^2$ :

$$Θ∼N(m\_{\text\"prior\"},τ^2)$$

La [mise à jour conjuguée normale][4] donne une loi a posteriori normale, avec une moyenne $m\_{\text\"post\"}$ et une variance $v\_{\text\"post\"}$ :

$$v\_{\text\"post\"}={1}/{1/τ^2+1/v\_θ}$$

$$m\_{\text\"post\"}=v\_{\text\"post\"}(m\_{\text\"prior\"}/τ^2+θ↖{\\^}/v\_θ)$$

La loi a priori normale utilisée par Datadog est centrée sur zéro. Dans ce cas :

$$m\_{\text\"post\"}={τ^2}/{τ^2+v\_θ}θ↖{\\^}$$

Ce facteur de contraction ramène l'effet observé vers zéro. L'ajustement est plus fort lorsque l'estimation observée est incertaine par rapport à la loi a priori. À mesure que la variance d'échantillonnage diminue, la moyenne a posteriori se rapproche de l'effet observé.

#### Échelle a priori pour le gain relatif et absolu {#prior-scale-for-relative-and-absolute-lift}

La loi a priori bayésienne par défaut est normale, centrée sur zéro, avec un écart-type configuré de 0,05. Pour le gain relatif, cet écart-type est sur l'échelle du gain relatif, ce qui correspond à un gain relatif de 5 %. Les paramètres de l'organisation ou de l'expérience peuvent remplacer la valeur par défaut.

Pour le lift absolu, Datadog multiplie l'écart-type a priori configuré $k$ par une échelle regroupée :

$$s\_{\text\"pool\"}^2={n\_C^2 v\_C+n\_T^2 v\_T}/{n\_C+n\_T}$$

$$τ=k s\_{\text\"pool\"}$$

Pour les métriques de moyenne ordinaires non ajustées, cela correspond à la variance groupée au niveau des sujets, pondérée par la taille des échantillons. Avec d'autres estimateurs de métriques ou CUPED, cela se calcule à partir des variances d'échantillonnage de leurs groupes, selon la même expression.

Cette mise à l'échelle exprime l'a priori en unités d'effet standardisées et le convertit dans les unités de la métrique. Son interprétation comme une inférence sur une différence de moyennes standardisée repose sur une approximation supposant un effet faible et des variances égales.

Les lifts relatif et absolu ont des variances de vraisemblance et des échelles a priori distinctes ; Datadog calcule donc séparément leurs estimations et leurs intervalles bayésiens. Ne convertissez pas l'un en l'autre en multipliant ou en divisant par la moyenne de contrôle observée.

Dans l'exemple, l'a priori du lift relatif a $τ=0.05$. Le lift relatif observé de 20 % est important par rapport à cet a priori, donc la moyenne a posteriori est ramenée à environ **10,3 %**. L'intervalle de crédibilité à 95 % est **[3,5 %, 17,1 %]**. Pour le lift absolu, $s\_{\text\"pool\"}≈0.313$ et $τ≈0.0156$. La moyenne a posteriori est d'environ **0,0185**, avec un intervalle de crédibilité à 95 % de **[0,010, 0,027]**.

#### Interprétation de l'a priori du lift absolu comme une taille d'échantillon {#interpreting-the-absolute-lift-prior-as-a-sample-size}

Mettre à l'échelle l'a priori du lift absolu par $s\_{\text\"pool\"}$ vous permet d'interpréter la force de l'a priori normal en termes de taille d'échantillon. Pour une métrique de moyenne non ajustée, supposez que les deux groupes ont des variances égales et contiennent $n$ sujets chacun. Avec l'écart-type a priori configuré $k$, les précisions de l'a priori et de la vraisemblance sont égales lorsque :

$$n=2/k^2$$

Avec la valeur par défaut $k=0.05$, cela représente **800 sujets par groupe**, soit **1 600 sujets au total**. À ce stade, la moyenne a posteriori se situe à mi-chemin entre zéro et le lift absolu observé. Des échantillons plus grands donnent plus de poids à la vraisemblance ; des échantillons plus petits donnent plus de poids à la loi a priori. Il s'agit d'une mesure de la force de la loi a priori, et non d'une taille d'échantillon minimale ou d'un calcul de puissance. Avec 10 000 sujets par groupe, la moyenne a posteriori du lift absolu de l'exemple, soit 0,0185, reste proche de la valeur observée de 0,02.

Cette interprétation suppose une loi a priori normale, des tailles de groupe égales et des variances égales. Elle ne décrit pas directement le rétrécissement dépendant de l'effet d'une loi t de Student a priori.

#### Intervalle de crédibilité et probabilité d'un effet {#credible-interval-and-probability-of-an-effect}

Pour une loi a posteriori normale, l'intervalle à queues égales est :

$$l=m\_{\text\"post\"}-z\_{1-α/2}√{v\_{\text\"post\"}}$$

$$u=m\_{\text\"post\"}+z\_{1-α/2}√{v\_{\text\"post\"}}$$

Étant donné la loi a priori, le modèle et les données observées, cet intervalle contient une probabilité a posteriori $c$. Cela diffère de l'interprétation de la couverture d'un intervalle de confiance fréquentiste sur des expériences répétées.

La loi a posteriori donne également la probabilité d'un effet positif :

$$P(Θ>0∣\text\"data\")=Φ(m\_{\text\"post\"}/√{v\_{\text\"post\"}})$$

Un effet positif signifie que la métrique a augmenté. Le fait que cela soit souhaitable dépend de la métrique : une augmentation du taux de conversion et une augmentation de la latence ont des interprétations commerciales différentes. La statistique {{< ui >}}Prob. Beats Control{{< /ui >}} sur la page des résultats de l'expérience en tient compte. La statistique rapporte $P(Θ>0∣\text\"data\")$ pour les métriques qui devraient augmenter et $P(Θ<0∣\text\"data\")$ pour les métriques qui devraient diminuer.

La loi a posteriori donne également le regret attendu minimum et la valeur attendue de l'information de l'échantillon (EVSI). Pour ces calculs, voir [Regret attendu et EVSI][10].

#### Loi t de Student a priori {#students-t-prior}

La loi t de Student a priori est centrée sur zéro et possède des queues plus lourdes qu'une loi normale a priori, ce qui accorde une probabilité plus élevée aux effets de traitement importants. Datadog combine cette loi a priori avec l'effet observé et son incertitude pour obtenir une distribution a posteriori. L'estimation rapportée est la moyenne a posteriori, et l'intervalle de crédibilité contient la proportion spécifiée de probabilité a posteriori, avec une probabilité égale dans chaque queue.

Cette loi a priori est utile lorsque vous vous attendez à ce que les effets soient proches de zéro, tout en souhaitant tenir compte d'effets importants occasionnels. Comparée à une loi normale a priori, ses queues plus épaisses peuvent réduire le rétrécissement des effets importants lorsque les données les étayent. Les degrés de liberté contrôlent l'épaisseur des queues : les valeurs plus faibles permettent des queues plus épaisses, tandis que les valeurs plus élevées se rapprochent d'une loi normale a priori. L'écart-type a priori contrôle sa dispersion globale et utilise l'échelle du lift relatif ou du lift absolu décrite dans [Échelle a priori pour les lifts relatif et absolu](#prior-scale-for-relative-and-absolute-lift).

Contrairement à la loi normale a priori, la loi t de Student a priori ne donne pas d'expressions élémentaires sous forme fermée pour la moyenne a posteriori et l'intervalle de crédibilité sous une vraisemblance normale. Datadog calcule des approximations numériques de ces quantités.

## Correction des tests multiples {#multiple-testing-correction}

Lorsqu'une expérience teste plusieurs métriques ou variantes, Datadog ajuste le seuil de signification de chaque comparaison pour limiter le taux global de faux positifs. Les formules d'intervalle fréquentiste utilisent ce seuil ajusté, y compris dans les deux branches de l'analyse hybride. Pour savoir comment le seuil est alloué, voir [Correction des tests multiples][5]. L'analyse bayésienne ne prend pas en charge cette correction.

## Lorsque les approximations deviennent peu fiables {#when-the-approximations-become-unreliable}

Les calculs de ratio nécessitent un dénominateur suffisamment éloigné de zéro. Datadog signale un dénominateur comme non fiable lorsque son erreur type divisée par la valeur absolue de sa moyenne estimée dépasse 0,1. Il s'agit d'un critère pratique de fiabilité associé à [Kuethe et al. (2000)][6] et discuté par [Díaz-Francés et Rubio (2013)][7], plutôt qu'une garantie universelle d'une approximation normale. Pour le lift relatif, cette vérification s'applique également à l'estimation de la métrique de contrôle :

$$\text\"SE\"(m\_C)/|m\_C|>0.1$$

Dans l'exemple, $\text\"SE\"(m\_C)/|m\_C|=0.0030/0.10=0.03$, l'approximation du lift relatif est donc fiable.

<div class="alert alert-warning">Le lift relatif n'est pas fiable lorsque la moyenne de contrôle est proche de zéro par rapport à son erreur type. Ni une autre méthode de calcul de l'intervalle ni une loi a priori ne permettent de remédier à un dénominateur trop proche de zéro pour obtenir une approximation fiable du lift relatif.</div>

Pour les métriques de ratio, des vérifications s'appliquent également aux dénominateurs au sein des groupes. Un dénominateur nul empêche le calcul du ratio correspondant. Une variance nulle du numérateur peut également empêcher l'estimation.

Un intervalle étroit n'est informatif que lorsque la conception de l'expérience, les données et les approximations statistiques sont appropriées.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://alexdeng.github.io/public/files/kdd2018-dm.pdf
[2]: https://arxiv.org/abs/1810.08240
[3]: https://arxiv.org/abs/2103.06476
[4]: https://www.cs.ubc.ca/~murphyk/Papers/bayesGauss.pdf
[5]: /fr/experiments/statistics/multiple_testing_correction/
[6]: https://doi.org/10.1152/jappl.2000.88.6.2279
[7]: https://doi.org/10.1007/s00362-012-0429-2
[8]: /fr/experiments/statistics/analysis_methods/
[9]: /fr/experiments/statistics/cuped/
[10]: /fr/experiments/statistics/expected_regret_and_evsi/