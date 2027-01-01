---
description: Agent Observability Insights identifie les problèmes récurrents de coût
  et de fiabilité dans les traces existantes et, selon le type d'insight, recommande
  des correctifs.
further_reading:
- link: /llm_observability/investigate/cost/
  tag: Documentation
  text: Surveiller les coûts des LLM
- link: /llm_observability/investigate/evaluations/
  tag: Documentation
  text: Évaluer vos applications LLM
- link: /llm_observability/build_with_ai/mcp_server/
  tag: Documentation
  text: Connecter des agents IA à Agent Observability
- link: https://www.datadoghq.com/blog/improving-insights-agent-observability/
  tag: Blog
  text: Comment nous utilisons Insights pour améliorer l'agent à l'origine d'Insights
- link: https://www.datadoghq.com/blog/automate-improvements-datadog-agent-observability/
  tag: Blog
  text: Automatiser la boucle d'amélioration de l'agent dans Datadog Agent Observability
title: Insights
---
## Présentation {#overview}

Agent Observability Insights analyse automatiquement les traces qu'Agent Observability reçoit de votre application pour trouver les problèmes récurrents de coût et de fiabilité. Utilisez Insights pour hiérarchiser ce qui doit être corrigé sans examiner les traces une par une.

{{< youtube id="XrgRDH0LOLc" title="Trouver et corriger les problèmes de qualité des agents IA avec Datadog Agent Observability Insights" >}}
<br/>

Chaque insight inclut une cause racine qui décrit le comportement récurrent, ainsi que des preuves de trace et de span qui étayent la conclusion. Selon le type d'insight, un insight peut également inclure :

- Une évaluation de l'impact, telle que les dépenses récupérables ou le nombre d'appels ou de sessions affectés
- Un correctif recommandé, avec un moyen de le valider

<div class="alert alert-info">Les Insights ne nécessitent aucune configuration supplémentaire. Datadog analyse les traces que votre application a déjà envoyées à Agent Observability.</div>

## Fonctionnement d'Insights {#how-insights-works}

Datadog analyse les traces récentes sur plusieurs appels ou sessions pour identifier les problèmes récurrents de coût et de fiabilité. Il vérifie le comportement attendu, tel que les tentatives réussies ou les réponses longues requises par la tâche.

Datadog regroupe les conclusions ayant la même cause profonde dans un insight. Les analyses ultérieures mettent à jour l'insight et le résolvent automatiquement lorsque le problème n'apparaît plus. Si le problème réapparaît, Datadog le signale à nouveau.

### Types d'insights {#insight-types}

| Catégorie | Type d'insight | Ce qu'il identifie |
|---|---|---|
| Coût | Mise en cache inefficace des prompts | Contenu de prompt réutilisable qui manque le cache du fournisseur et augmente le coût des jetons d'entrée. |
| Coût | Résultats d'outils volumineux | Résultats d'outils qui ajoutent du contenu inutile aux requêtes ultérieures du modèle et augmentent l'utilisation des jetons ou la pression sur le contexte. |
| Coût | Sortie de modèle verbeuse | Réponses ou raisonnements du modèle qui utilisent plus de jetons de sortie que la tâche ne l'exige. |
| Coût | Dimensionnement des modèles de pointe | Dépenses liées aux modèles premium justifiant le test d'alternatives moins coûteuses. |
| Fiabilité | Erreurs d'appel d'outil | Échecs récurrents d'outils ayant une cause commune qui bloquent les tâches, dégradent les résultats ou ajoutent du travail de récupération. |
| Fiabilité | Boucles de nouvelle tentative d'appel d'outil | Appels répétés au même outil qui utilisent des arguments presque identiques et ne progressent pas. |
| Fiabilité | Violations des règles de prompt | Comportement de l'Agent qui enfreint une règle explicite dans une description de prompt, de compétence ou d'outil. |
| Fiabilité | Dépréciation des modèles | Modèles que l'application appelle encore après que le fournisseur du modèle a annoncé une date d'arrêt. |

### Dimensionnement des modèles de pointe {#frontier-model-sizing}

Le dimensionnement des modèles de pointe identifie les applications permettant potentiellement de réaliser des économies en testant des modèles moins coûteux à la place des modèles premium. Utilisez cet insight pour hiérarchiser les évaluations de modèles, en commençant par les charges de travail qui représentent le plus de dépenses.

L'insight affiche :

- Dépenses totales et dépenses quotidiennes moyennes observées pour les modèles premium, et leur part dans le coût LLM mesuré de l'application
- Une ventilation par modèle et par opération, avec des traces représentatives montrant le travail effectué par ces modèles
- Économies quotidiennes estimées dans un scénario avec une utilisation inchangée et des modèles coûtant 80 % de moins

Le scénario d'économies utilise les dépenses observées. Cela n'établit pas qu'un modèle à moindre coût répond aux mêmes exigences de qualité. Les totaux des dépenses excluent les appels dont les données de coût ne sont pas disponibles. L'insight décrit ces limites de couverture.

Testez des modèles à moindre coût sur un échantillon des tâches observées. Comparez la qualité des réponses, l'achèvement des tâches, le temps de réponse et le coût par tâche terminée à ceux des modèles existants. Étendez l'utilisation là où les modèles à moindre coût répondent à vos exigences.

### Erreurs d'appel d'outil {#tool-call-errors}

Les insights sur les erreurs d'appel d'outil identifient les échecs récurrents d'une même opération d'outil ayant une cause commune. Les exemples incluent des arguments non valides, des échecs d'accès, des délais d'attente, des limites de débit et des dépendances indisponibles. Les échecs peuvent se produire avec différentes entrées, au sein d'une même trace ou entre plusieurs traces, sans former de boucle de nouvelle tentative.

L'insight indique l'outil et l'opération en échec, le déclencheur commun, le nombre d'appels ayant échoué et de traces affectées pendant la période d'analyse, ainsi que des exemples associés. Il indique également si l'agent a pu reprendre son exécution, a renvoyé un résultat dégradé ou n'a pas pu terminer la tâche. Datadog vérifie à la fois les erreurs de span et les erreurs dans le contenu renvoyé par l'outil.

Une erreur transitoire isolée suivie d'une reprise réussie ne répond pas aux critères. Les échecs récurrents peuvent répondre aux critères lorsque la reprise entraîne un travail supplémentaire ou retarde les résultats.

Appliquez le correctif recommandé pour la cause, comme la correction de la validation des arguments, la configuration des autorisations requises ou la modification de la manière dont l'outil gère les limites de débit. Rejouez les requêtes affectées et vérifiez que les erreurs cessent et que la tâche réussit.

### Dépréciation des modèles {#model-deprecations}

Les insights sur la dépréciation des modèles identifient les modèles que l'application continue d'appeler après que leur fournisseur a annoncé une date d'arrêt. Datadog génère cet insight quel que soit le montant dépensé par l'application pour ces modèles.

Le tableau **Announced deprecations** répertorie chaque modèle déprécié, les modèles étant triés par date d'arrêt, de la plus proche à la plus éloignée. Le tableau inclut les colonnes suivantes :

- **Provider** : fournisseur du modèle
- **Model** : modèle déprécié
- **Shutdown date** : date d'arrêt annoncée par le fournisseur
- **Calls** : nombre d'appels au modèle pendant la période d'analyse
- **Status** : temps restant avant l'arrêt, indiqué par `<N> days left`, ou `Shut down on <DATE>` si le modèle a déjà été arrêté

Datadog vérifie les dates d'arrêt annoncées par OpenAI et Anthropic. Une note sur la couverture, placée après le tableau, explique comment Datadog a comptabilisé les appels et indique les modèles dépréciés qui ne figurent pas dans le tableau.

Datadog définit la gravité en fonction de la date d'arrêt la plus proche, par rapport à la fin de la période d'analyse :

- **High** : un modèle a déjà été arrêté ou sera arrêté dans les 30 jours
- **Medium** : un modèle sera arrêté dans les 90 jours
- **Low** : la date d'arrêt la plus proche est dans plus de 90 jours

Les insights sur la dépréciation des modèles n'incluent pas d'évaluation d'impact. Lorsqu'un insight inclut une correction recommandée, celle-ci répertorie les sites d'appel à modifier pour chaque modèle déprécié. Si le fournisseur nomme un modèle de remplacement, la correction l'inclut également.

Migrez chaque site d'appel vers un modèle pris en charge avant la date d'arrêt du modèle déprécié, et validez la qualité, la latence et le coût sur le modèle de remplacement.

## Comprendre l'impact et les preuves {#understand-impact-and-evidence}

Selon le type, un Insight de coût affiche les dépenses récupérables estimées ou le coût exact du travail du modèle qui n'a pas produit de résultat utilisable. Les Insights de fiabilité affichent les appels ou sessions confirmés affectés par le problème. Les insights sur la dépréciation des modèles affichent les modèles dépréciés et la date d'arrêt la plus proche au lieu des appels ou sessions affectés.

Ouvrez les traces et les spans associés pour comparer les preuves avec la cause première indiquée. Le fil d'investigation montre les étapes et les preuves justificatives qui ont conduit à ce constat.

### Dépenses inutiles {#wasted-spend}

Certains insights de fiabilité affichent également des dépenses inutiles : le coût observé du travail effectué par les LLM que le problème a rendu inutilisable. Cela peut inclure une réponse rejetée, même lorsqu'une nouvelle tentative ultérieure réussit. Cela peut également inclure tous les appels de modèle dans une trace ayant échoué lorsque rien de ce travail n'a contribué à un résultat utilisable.

Datadog compte chaque appel de modèle affecté une fois et lie le montant aux traces et spans correspondants. Lorsque l'analyse examine un échantillon, le montant couvre le travail confirmé dans cet échantillon. Il s'agit d'une borne inférieure du gaspillage observé, sans extrapolation à l'ensemble du trafic de l'application. L'insight identifie également les données de coût manquantes qui limitent le montant mesuré.

Utilisez les éléments de preuve associés pour identifier le travail rejeté et appliquez le correctif recommandé par l'insight. Relancez les tâches affectées pour vérifier qu'elles produisent des résultats utilisables sans répéter ce travail. Pour une vue d'ensemble par application, consultez [Wasted Spend dans Cost Overview][3].

## Examiner et agir sur les insights {#review-and-act-on-insights}

1. Dans Datadog, accédez à [**AI Observability > Agent Observability > Insights**][1].
2. Utilisez la vue d'ensemble et les filtres pour hiérarchiser les Insights par application, type, gravité, statut ou impact.
3. Ouvrez un Insight pour examiner la constatation.
4. Appliquez et validez le correctif recommandé, si l'insight en inclut un. Vous pouvez utiliser **Fix with Bits** ou un agent de codage compatible MCP. Avec un accès en lecture et écriture à Work Management, vous pouvez également créer ou lier un ticket Jira ou un problème Linear.
5. Définissez le statut sur **For Review**, **In Progress**, **Completed** ou **Ignored** pour enregistrer votre décision. Datadog définit le statut sur **Automatically Resolved** lorsque l'analyse ultérieure ne détecte plus le problème.

Les Insights apparaissent sur la page de présentation d'une application. Les Cost Insights apparaissent également sur la page **Coût** à côté des dépenses associées.

## Utilisez les Insights avec un agent de codage {#use-insights-with-a-coding-agent}

Connectez le [Datadog MCP Server][2] à un agent de codage compatible MCP. L'agent peut récupérer la cause première et les preuves d'un insight pour mettre en œuvre et tester une modification. Lorsque l'insight inclut un correctif recommandé et des conseils de validation, l'agent peut également les récupérer.

### Automatisez l'examen et la correction des insights {#automate-insight-reviews-and-fixes}

Configurez un workflow récurrent dans votre agent de codage pour examiner et corriger les insights. Par exemple :

```text
Use Datadog MCP to list Agent Observability insights with status `for_review` for `<ML_APP>`. Prioritize the returned Insights by severity. For each Insight, review the evidence, implement and validate the recommended fix if the insight includes one, and update the insight status based on the result.
```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/insights
[2]: /fr/llm_observability/build_with_ai/mcp_server/
[3]: /fr/llm_observability/investigate/cost/#view-costs-in-agent-observability