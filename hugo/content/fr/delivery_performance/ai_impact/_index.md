---
aliases:
- /fr/dora_metrics/ai-impact/
- /fr/dora_metrics/ai_impact/
description: Mesurez l'impact des agents de codage IA et des agents de revue IA sur
  vos performances de livraison de logiciels.
further_reading:
- link: /delivery_performance/ai_impact/setup
  tag: Documentation
  text: Configurer AI Impact
- link: /delivery_performance/dora_metrics/
  tag: Documentation
  text: En savoir plus sur DORA Metrics
- link: /delivery_performance/dora_metrics/setup/
  tag: Documentation
  text: Configurer DORA Metrics
- link: /delivery_performance/dora_metrics/calculation/
  tag: Documentation
  text: Découvrez comment les métriques DORA sont calculées
- link: https://www.datadoghq.com/blog/devex-measurement-pitfalls-ai-era/
  tag: Blog
  text: 5 pièges à éviter lors de la mesure de l'expérience des développeurs à l'ère
    de l'IA
- link: https://www.datadoghq.com/blog/ai-impact/
  tag: Blog
  text: Mesurez l'impact réel des outils de codage IA sur la livraison de logiciels
    avec Datadog AI Impact
- link: https://www.datadoghq.com/blog/how-to-measure-developer-experience-in-the-ai-era/
  tag: Blog
  text: Comment mesurer l'expérience des développeurs à l'ère de l'IA
title: Impact de l'IA
---
{{< callout url="#" btn_hidden="true" header="Rejoignez la Preview !" >}}
AI Impact est disponible pour tous les clients Datadog en version Preview.
{{< /callout >}}

AI Impact mesure comment les outils de codage IA affectent vos performances de livraison de logiciels. Les responsables techniques peuvent comparer les résultats du travail impliquant des outils d'IA avec d'autres travaux, et comparer les outils entre eux pour guider les décisions d'adoption et de standardisation. Analysez l'impact par dépôt, équipe, service et plus encore.

<div class="alert alert-info">AI Impact montre une corrélation, pas une causalité. Une différence de résultats entre le travail impliquant des outils d'IA et les autres travaux ne prouve pas qu'un outil d'IA a causé cette différence.</div>

## Mise en route {#getting-started}

Datadog détecte automatiquement certaines activités d'IA après la configuration de [DORA Metrics][1] à l'aide des données de déploiement, de commit et de pull request. Les outils d'IA peuvent être identifiés grâce aux signatures de co-auteur, aux commentaires de revue et à d'autres informations d'auteur dans les commits qui indiquent généralement une implication de l'IA. Pour capturer plus complètement l'activité d'IA dans votre organisation, consultez [Configurer AI Impact][2] pour configurer les sources et les règles de mappage qui identifient vos outils d'IA spécifiques et leurs contributions.

## Coding Agents {#coding-agents}

La vue {{< ui >}}Coding Agents{{< /ui >}} couvre les assistants de codage, qui aident un développeur à écrire du code, et les agents autonomes, qui créent des pull requests (PR) par eux-mêmes. Elle montre dans quelle mesure chaque outil est adopté et compare l'impact des outils sur vos résultats de livraison. Les mêmes métriques d'impact s'appliquent à la fois aux assistants de codage et aux agents autonomes. Regroupez les résultats par une dimension telle que les outils d'IA, les LLM, les équipes ou les dépôts.

{{< img src="/delivery_performance/ai_impact/coding-agents.png" alt="Vue Coding Agents montrant l'impact des assistants de codage et des agents autonomes" >}}

### Métriques d'impact pour les agents de codage {#impact-metrics-for-coding-agents}

Les métriques d'impact comparent les PR, les déploiements et les auteurs impliquant l'IA avec ceux qui ne l'impliquent pas.

| Métrique | Définition |
|--------|------------|
| AI-assisted PRs | PR contenant au moins un commit assisté par l'IA, divisées par le nombre total de PR. |
| PR Throughput | Nombre de PR déployées par utilisateur et par jour pour les auteurs assistés par l'IA par rapport aux auteurs non assistés. |
| PR Cycle Time | Temps médian de fusion pour les PR assistées par l'IA par rapport aux PR non assistées. Le chronomètre démarre au premier commit de la PR ou au moment de la création de la PR, selon la première éventualité. |
| Change Failure Rate | Taux d'échec pondéré par la proportion de commits assistés par l'IA dans chaque déploiement, par rapport au taux pondéré pour les commits non assistés. Par exemple, si un déploiement ayant échoué comporte 3 commits sur 10 assistés par l'IA, seuls 30 % de cet échec sont attribués à l'IA. |
| Recovery Time | Temps de rétablissement médian des déploiements ayant échoué contenant des commits assistés par l'IA par rapport aux déploiements sans commits assistés par l'IA. |
| PR Size (GitHub only) | Nombre moyen de lignes modifiées par PR pour les PR assistées par l'IA par rapport aux PR non assistées. |
| CI Failure Rate | Pourcentage de tâches de CI qui échouent pour les PR assistées par l'IA par rapport aux PR non assistées. Nécessite CI Visibility. |
| Time CI Broken | Temps total pendant lequel la CI est restée en état d'échec sur l'ensemble des commits des PR assistées par l'IA par rapport aux PR non assistées. Nécessite CI Visibility. |
| New Flaky Test Rate | Pourcentage de PR assistées par l'IA qui introduisent au moins un nouveau test instable par rapport aux PR non assistées. Nécessite Test Optimization. |
| Patch Coverage | Pourcentage médian de lignes modifiées couvertes par des tests dans les PR assistées par l'IA par rapport aux PR non assistées. Nécessite Code Coverage. |

Pour les champs qui déterminent les métriques de taille des PR, de CI et de couverture, consultez [Données collectées][4].

<div class="alert alert-info">Le taux d'échec des changements inclut uniquement les déploiements liés à des modifications de code. Les déploiements portant uniquement sur la configuration et les déploiements d'infrastructure sont exclus afin que la comparaison reflète l'impact de l'IA sur les échecs liés au code. Cela diffère de la métrique DORA Change Failure Rate standard, qui comptabilise tous les types de déploiement.</div>

<div class="alert alert-info">Pour GitHub uniquement, les métriques au niveau des PR excluent les PR dont les commits sont entièrement rédigés par des bots. Cela permet d'exclure l'activité automatisée de la ligne de base non-IA.</div>

### Fonctionnement de la détection des agents de codage {#how-detection-works-for-coding-agents}

Datadog détecte automatiquement certaines activités d'IA une fois la configuration de [DORA Metrics][1] terminée. Les sources incluent les modèles de co-auteur dans les métadonnées de commit, les intégrations de fournisseurs, les étiquettes de pull request, les règles de mappage et les données que vous envoyez vous-même. Pour plus de détails sur la façon dont Datadog détecte les assistants de codage et les agents autonomes, consultez [Comment fonctionne la détection de l'IA][3].

## Review Agents {#review-agents}

La vue {{< ui >}}Review Agents{{< /ui >}} couvre les agents de revue, qui examinent les PR. Utilisez-la pour voir quels agents fournissent des commentaires utiles, afin de décider lesquels conserver ou déployer plus largement. Comparez la fréquence à laquelle les développeurs donnent suite aux observations de chaque agent, la manière dont ses revues sont liées au taux d'échec des changements et l'effort de revue humaine restant.

{{< img src="/delivery_performance/ai_impact/review-agents.png" alt="Vue Review Agents montrant l'impact des agents de revue sur les PR" style="width:100%;" >}}

### Métriques d'impact pour les agents de revue {#impact-metrics-for-review-agents}

Les métriques d'impact comparent les PR revues par des agents de revue avec les PR qui ne sont pas revues par des agents. Certaines métriques dépendent de données disponibles uniquement sur GitHub, tandis que d'autres sont disponibles pour tous les fournisseurs Git pris en charge.

| Métrique | Définition | Disponibilité |
|--------|------------|--------------|
| PRs Reviewed by Agents | Le nombre et le pourcentage de PR qu'un agent de revue examine. | Tous les fournisseurs |
| PRs with Findings | Le nombre et le pourcentage de PR revues pour lesquelles l'agent a formulé au moins une observation. | GitHub uniquement |
| Findings Addressed | Le nombre et le pourcentage de changements suggérés par un agent que les développeurs prennent en compte. Une suggestion est comptabilisée comme prise en compte lorsque le code auquel elle fait référence est modifié par la suite, ce qui amène GitHub à la marquer comme **Outdated**. | GitHub uniquement |
| Change Failure Rate | Le taux d'échec des changements des PR revues par des agents de revue par rapport aux PR sans agents de revue. | Tous les fournisseurs |
| Reviewer Comments | Le nombre moyen de commentaires que les relecteurs humains laissent sur les PR revues par des agents de revue, par rapport aux PR sans agents de revue. | GitHub uniquement |
| Review Time | Le temps médian entre le moment où une PR est marquée comme prête à être revue et celui où elle est approuvée, par rapport aux PR sans agents de revue. | Tous les fournisseurs |

### Fonctionnement de la détection des agents de revue {#how-detection-works-for-review-agents}

Datadog détecte automatiquement les agents de revue courants. Sur GitHub, une PR est considérée comme revue lorsqu'un agent de revue ajoute une réaction « pouce levé » à la PR ou à un commentaire de revue, ou laisse un commentaire de revue. Chez les autres fournisseurs Git pris en charge, l'agent de revue doit laisser un commentaire de revue. Pour suivre un agent de revue personnalisé, définissez une règle de mappage qui correspond à l'identifiant de connexion de l'auteur de ses commentaires de revue ou de ses réactions GitHub. Voir [Configurer des agents de revue][5].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/delivery_performance/dora_metrics/setup/
[2]: /fr/delivery_performance/ai_impact/setup/
[3]: /fr/delivery_performance/ai_impact/setup/#how-ai-detection-works
[4]: /fr/delivery_performance/dora_metrics/data_collected/#pull-request-fields
[5]: /fr/delivery_performance/ai_impact/setup/#set-up-review-agents