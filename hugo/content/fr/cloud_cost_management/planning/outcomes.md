---
description: Mesurez l'économie unitaire en associant les dépenses cloud et IA aux
  résultats métier qu'elles produisent dans Cloud Cost Management.
further_reading:
- link: /cloud_cost_management/planning/
  tag: Documentation
  text: Planification
- link: /cloud_cost_management/ai_costs/
  tag: Documentation
  text: Coûts de l'IA
- link: /cloud_cost_management/planning/budgets
  tag: Documentation
  text: Budgets
- link: /cloud_cost_management/tags/
  tag: Documentation
  text: Tags
- link: /metrics/custom_metrics/
  tag: Documentation
  text: Custom Metrics
title: Résultats
---
<div class="alert alert-info">Outcomes est en préversion.</div>

## Présentation {#overview}

Cloud Cost Management Outcomes vous aide à comprendre votre {{< tooltip text="unit economics" tooltip="Le coût pour fournir une unité de valeur, telle qu'une commande, un utilisateur actif ou un million de jetons." >}} en suivant ce que chaque unité de valeur vous coûte.

Un résultat associe une partie de vos dépenses au résultat qu'elle produit, comme les jetons traités, les utilisateurs actifs ou les commandes terminées, et affiche le coût par unité au fil du temps. Les dépenses totales vous indiquent combien vous payez, mais pas ce que vous obtenez en retour. Lorsque votre facture augmente, Outcomes indique si chaque unité coûte également plus cher. Si ce n'est pas le cas, vos dépenses augmentent avec la demande. Si c'est le cas, vos coûts perdent en efficacité.

Avec Outcomes, vous pouvez :

- Comprendre le retour sur investissement d'une fonctionnalité, d'un produit ou d'un outil d'IA
- Suivre si votre coût unitaire s'améliore ou se détériore au fil du temps
- Comparer l'efficacité entre les fournisseurs, les équipes et les services
- Partir des résultats suggérés ou créer les vôtres en fonction des métriques qui comptent pour votre entreprise

## Mise en route {#getting-started}

Utilisez Outcomes pour comprendre ce que vos dépenses produisent.

1. Accédez à [**Cloud Cost > Plan > Outcomes**][1].
2. Examinez les résultats que votre organisation suit, ainsi que toutes les suggestions de résultats de Datadog. Consultez la section [Résultats suggérés](#suggested-outcomes).
3. Commencez à suivre les suggestions qui vous importent, ou [créez votre propre résultat](#create-an-outcome) pour une fonctionnalité ou un service que vous souhaitez mesurer.
4. Étudiez les résultats dont le coût par unité augmente. Pour des exemples, consultez la section [Cas d'utilisation](#use-cases).

## Voir les résultats {#view-outcomes}

La page Outcomes affiche chaque résultat suivi par votre organisation sous forme de carte, afin que vous puissiez voir en un coup d'œil combien coûte chaque unité de valeur et quelle est sa tendance.

{{< img src="cloud_cost/planning/outcomes-overview-1.png" alt="La page Outcomes regroupée par équipe, avec des cartes affichant le coût par unité, la variation par rapport à la période précédente et un graphique de tendance." style="width:100%;" >}}

Chaque carte affiche :

- {{< ui >}}Cost per unit{{< /ui >}} : Le coût de chaque résultat au cours de la période sélectionnée.
  - _Exemple : `$14.98 / 1M tokens` signifie que vous avez dépensé 14,98 $ pour chaque million de jetons traités._
- {{< ui >}}vs. previous period{{< /ui >}} : Le pourcentage de variation du coût par unité par rapport à la période précédente.
- {{< ui >}}Trend graph{{< /ui >}} : Le coût par unité au fil du temps. Survolez le graphique pour voir la valeur à une date donnée.
- {{< ui >}}Created by{{< /ui >}} : Indique si Datadog a suggéré le résultat ou si quelqu'un dans votre organisation l'a créé, ainsi que les équipes ou les tags qui lui sont associés.

## Résultats suggérés {#suggested-outcomes}

Si vous avez configuré [AI Costs][2] pour OpenAI ou Anthropic, vous pourriez voir des suggestions telles que le coût par 1M de jetons OpenAI, le coût par 1M de jetons Anthropic, le coût par utilisateur OpenAI et le coût par utilisateur Anthropic.

{{< img src="cloud_cost/planning/outcomes-suggested-1.png" alt="Résultats suggérés pour les jetons et les utilisateurs OpenAI et Anthropic, chacun avec des boutons Dismiss et Start tracking." style="width:100%;" >}}

Cliquez sur {{< ui >}}Start tracking{{< /ui >}} pour ajouter une suggestion aux résultats de votre organisation, ou cliquez sur {{< ui >}}Dismiss{{< /ui >}} pour masquer celle qui n'est pas pertinente pour vous.

## Créer un résultat {#create-an-outcome}

Les résultats personnalisés vous permettent de mesurer la valeur de tout ce pour quoi vous dépensez de l'argent. Au lieu d'exporter les données de coût et d'utilisation dans un tableur pour calculer manuellement le coût par unité, vous pouvez associer une partie de vos dépenses à n'importe quelle métrique dans Datadog et suivre le ratio au fil du temps.

1. Accédez à [**Cloud Cost > Plan > Outcomes**][1] et cliquez sur {{< ui >}}New Outcome{{< /ui >}}.
2. {{< ui >}}Name the feature to track{{< /ui >}} : Donnez à votre résultat un nom descriptif, tel que `Cost per active Anthropic user`.
3. {{< ui >}}Define the cost{{< /ui >}} : Choisissez les coûts que vous souhaitez mesurer. Utilisez {{< ui >}}Simple filtering{{< /ui >}} pour sélectionner des valeurs telles que {{< ui >}}Provider{{< /ui >}}, {{< ui >}}Org Type{{< /ui >}} ou {{< ui >}}Model{{< /ui >}}, et cliquez sur {{< ui >}}+ Filter{{< /ui >}} pour ajouter d'autres tags. Pour plus de contrôle, utilisez {{< ui >}}Advanced filtering{{< /ui >}} pour rédiger une requête de coût.
4. {{< ui >}}Define the outcome{{< /ui >}} : Interrogez la métrique qui représente le résultat pour lequel vous payez, comme les pull requests fusionnées, les sessions de chat réussies ou les utilisateurs actifs.
5. {{< ui >}}Add tags{{< /ui >}} : Attribuez le résultat aux [{{< ui >}}Teams{{< /ui >}}][4] qui en sont responsables, et ajoutez les {{< ui >}}Tags{{< /ui >}} par lesquels vous souhaitez filtrer, afin que les bonnes personnes puissent le trouver et le suivre.
6. Vérifiez le panneau {{< ui >}}Preview{{< /ui >}}, puis cliquez sur {{< ui >}}Save Outcome{{< /ui >}}.

{{< img src="cloud_cost/planning/outcomes-create-1.png" alt="L'éditeur de résultats avec les champs nom, coût, résultat et tag à côté d'un aperçu du coût par utilisateur Anthropic." style="width:100%;" >}}

_Exemple : environ 37 300 $ de dépenses Anthropic en entreprise pour 46 utilisateurs actifs représentent un coût de 809,92 $ par utilisateur Anthropic._

## Ajouter des résultats aux dashboards et aux notebooks {#add-outcomes-to-dashboards-and-notebooks}

Ajoutez des résultats aux [dashboards][7] et aux [notebooks][8] pour suivre votre économie unitaire parallèlement aux métriques opérationnelles qui l'influencent. Par exemple, placez le coût par commande terminée à côté de la latence de paiement et des taux d'erreur, afin de voir comment les changements de performance affectent le coût de chaque commande.

## Cas d'utilisation {#use-cases}

### Comprendre le coût de chaque utilisateur IA {#understand-the-cost-of-each-ai-user}

Votre organisation paie pour un forfait Anthropic entreprise et l'adoption augmente. Le service financier souhaite savoir ce que coûte chaque utilisateur actif et si ce coût reste stable à mesure que davantage de personnes commencent à l'utiliser.

Pour répondre à cette question, créez un résultat nommé `Cost per active Anthropic user`. Sous {{< ui >}}Define the cost{{< /ui >}}, définissez {{< ui >}}Provider{{< /ui >}} sur `Anthropic` et {{< ui >}}Org Type{{< /ui >}} sur `enterprise`. Sous {{< ui >}}Define the outcome{{< /ui >}}, interrogez votre métrique d'utilisation des jetons Anthropic et additionnez-la par tag utilisateur, tel que `user_name`. Appliquez [`count_nonzero`][5] pour compter chaque utilisateur ayant une utilisation de jetons pendant la période donnée. Définissez l'étiquette d'affichage sur `Anthropic user`.

Le résultat montre ce que chaque utilisateur actif coûte au fil du temps. Si le coût par utilisateur augmente plus rapidement que l'adoption, un petit groupe d'utilisateurs intensifs pourrait être à l'origine de la majeure partie des dépenses. Créez un résultat correspondant pour chaque fournisseur d'IA afin de les comparer côte à côte, et utilisez les résultats pour planifier les licences et les postes utilisateurs.

Si vous vous souciez davantage de l'efficacité que de l'effectif, suivez plutôt le coût par million de jetons. Une baisse du coût par million de jetons après le transfert des charges de travail vers un modèle plus petit montre que le changement a réduit le coût de chaque jeton.

### Comprendre le coût de chaque commande {#understand-the-cost-of-each-order}

Votre service de paiement fonctionne sur des ressources de calcul dans le cloud et une base de données gérée, et sa facture d'infrastructure augmente chaque mois. Vous voulez savoir si cette croissance provient d'un plus grand nombre de commandes ou d'une infrastructure moins efficace.

Pour répondre à cette question, créez un résultat nommé `Cost per completed order`. Sous {{< ui >}}Define the cost{{< /ui >}}, filtrez les ressources qui prennent en charge le paiement, telles que celles taguées `service:checkout`. Sous {{< ui >}}Define the outcome{{< /ui >}}, interrogez la [métrique personnalisée][6] que votre application émet pour chaque commande terminée, et définissez l'étiquette d'affichage sur `order`.

Si le coût total augmente mais que le coût par commande reste stable, vos dépenses évoluent en fonction de la demande. Si le coût par commande augmente, recherchez les changements récents qui ont rendu votre infrastructure moins efficace. Vous pouvez également utiliser ce résultat pour montrer l'impact des optimisations sur l'activité, telles que le redimensionnement ou les nouveaux engagements, dans une unité que les équipes financières et produit comprennent.

La même approche fonctionne pour tout résultat que vous pouvez mesurer dans Datadog, tel que le coût par pull request fusionnée, le coût par session de chat réussie ou le coût par requête API.

## Autorisations {#permissions}

| Action | Autorisation requise |
|--------|---------------------|
| Afficher les résultats | `cloud_cost_management_read` |
| Créer, modifier ou supprimer un résultat | `cloud_cost_management_write` |

Pour obtenir la liste complète des autorisations CCM, consultez la [documentation sur les autorisations][3].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/plan/outcomes
[2]: /fr/cloud_cost_management/ai_costs/
[3]: /fr/cloud_cost_management/setup/permissions
[4]: /fr/account_management/teams/
[5]: /fr/dashboards/functions/count/
[6]: /fr/metrics/custom_metrics/
[7]: /fr/dashboards/
[8]: /fr/notebooks/