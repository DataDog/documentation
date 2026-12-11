---
algolia:
  tags:
  - bits agent builder
  - agent builder
  - agents
  - agent observability
description: Utilisez les traces d'Agent Observability pour repérer les échecs récurrents,
  épingler les paramètres d'outil répétés et déplacer les instructions conditionnelles
  dans des compétences.
disable_toc: false
further_reading:
- link: /actions/agents/
  tag: Documentation
  text: Bits Agent Builder
- link: /llm_observability/guide/agent_monitoring/
  tag: Documentation
  text: Surveillance des Agents
site_support_id: bits_agent_builder
title: Améliorer les Agents à l'aide de leurs traces d'exécution
---
## Présentation {#overview}

Lorsque vous activez le traçage sur un Agent, [Agent Observability][1] enregistre une *trace* à chaque exécution de l'Agent. Une trace est un enregistrement d'une exécution depuis l'entrée initiale jusqu'à la réponse finale, incluant chaque appel LLM et appel d'outil. Chaque étape d'une trace est un *span*, qui capture des détails tels que les paramètres d'outil transmis par l'Agent et le résultat reçu. Pour plus d'informations, consultez [Termes et concepts d'Agent Observability][5].

Ce guide montre comment utiliser les traces, ainsi que les capacités d'amélioration propres à l'Agent, pour repérer des schémas d'échec, des appels d'outil inutiles et des instructions qui occupent de l'espace dans le contexte sans être utiles à chaque exécution. La résolution de ces problèmes rend vos Agents Bits Agent Builder existants plus fiables et efficaces.

## Avant de commencer {#before-you-begin}

Activez le traçage sur l'Agent. Agent Observability enregistre les traces uniquement pour les exécutions qui se produisent après l'activation du traçage. Pour activer le traçage, ouvrez l'Agent dans [Bits Agent Builder][3] et sélectionnez **Enable Tracing**. Le traçage est inclus avec Bits Agent Builder sans coût supplémentaire.

Votre Agent doit également disposer de :

- Exécutions récentes qui représentent une utilisation réelle, avec suffisamment d'historique pour distinguer un comportement récurrent d'un problème ponctuel.
- Accès aux [outils de trace et de span][2] de Datadog MCP Server afin qu'il puisse inspecter ses traces. Si votre configuration n'active pas tous les outils de Datadog MCP Server, vérifiez que les outils de trace et de span sont activés.
- Autorisation de modification pour sa propre configuration, afin qu'il puisse proposer des mises à jour.

## Workflow d'amélioration des Agents {#agent-improvement-workflow}

Datadog recommande d'apporter de petites améliorations itératives aux Agents, en se concentrant sur un schéma à la fois. Les petits changements demandent moins d'efforts à valider et sont moins susceptibles d'introduire un comportement inattendu ailleurs.

Pour améliorer les Agents Bits Agent Builder, répétez régulièrement le workflow suivant :

1. [Examinez les traces et identifiez un schéma récurrent](#step-1-review-traces-and-identify-a-pattern).
1. [Demandez à l'Agent de proposer une correction](#step-2-ask-the-agent-to-propose-a-fix).
1. [Examinez et approuvez le changement](#step-3-review-and-approve-the-change).
1. [Validez le changement](#step-4-validate-the-change).

## Étape 1 : Examiner les traces et identifier un schéma {#step-1-review-traces-and-identify-a-pattern}

L'examen des traces provenant à la fois d'exécutions réussies et infructueuses vous aide à identifier un comportement qui se répète au fil des exécutions, plutôt que des problèmes ponctuels.

Pour examiner les traces et identifier un schéma :

1. Dans [Bits Agent Builder][3], ouvrez l'Agent et sélectionnez **View Agent Traces**. Les traces de l'Agent s'ouvrent dans Agent Observability.
1. Ouvrez des traces individuelles provenant à la fois d'exécutions réussies et infructueuses. Pour chaque trace, inspectez l'entrée, la réponse et la séquence d'appels d'outils.
1. Identifiez un schéma récurrent à traiter. Le tableau suivant répertorie les schémas courants et leurs correctifs associés :

    | Schéma dans les traces | Correctif |
    |---|---|
    | Exécutions ayant échoué, exécutions arrêtées par des garde-fous ou appels répétés au même outil | [Corriger les échecs récurrents](#fix-recurring-failures) |
    | Outils qui renvoient systématiquement des erreurs | [Corriger les échecs récurrents](#fix-recurring-failures) |
    | Paramètres qui reçoivent la même valeur à chaque exécution | [Fixer les paramètres qui ne changent jamais](#pin-parameters-that-never-change) |
    | Chemins d'exécution longs qui pourraient être simplifiés | [Fixer les paramètres qui ne changent jamais](#pin-parameters-that-never-change) ou [déplacer les instructions conditionnelles dans des compétences](#move-conditional-instructions-into-skills) |

## Étape 2 : Demander à l'Agent de proposer une correction {#step-2-ask-the-agent-to-propose-a-fix}

Une fois que vous avez identifié un schéma, demandez à l'Agent d'examiner ses propres traces et de proposer une correction. L'Agent recherche dans son historique d'exécution, inspecte les traces concernées et identifie le comportement répété qui a causé le problème. Il propose ensuite une mise à jour de sa configuration.

Cette section fournit des exemples de prompts pour résoudre les problèmes courants. Utilisez le prompt qui correspond au schéma que vous avez identifié.

### Corriger les échecs récurrents {#fix-recurring-failures}

Un échec récurrent est un problème qui se produit de la même manière lors de plusieurs exécutions. Les exemples incluent les boucles bloquées, les exécutions arrêtées par des garde-fous et les appels d'outils qui renvoient systématiquement des erreurs.

Par exemple, un agent peut tenter à plusieurs reprises de lire un fichier à partir d'un chemin obsolète. Ses instructions lui disent de continuer à réessayer le même chemin et lui interdisent de chercher une alternative. Ensemble, ces instructions créent une boucle inévitable.

Pour trouver et corriger une telle boucle, demandez à l'agent :

```
Read your Agent Observability traces. Find any runs that ended in a stuck
loop, explain why they happened, and update your instructions to fix them.
```

Dans cet exemple, l'agent propose une correction qui :

- Corrige le chemin de fichier obsolète
- Limite les nouvelles tentatives à un seul essai supplémentaire
- Indique à l'agent de rechercher dans le dépôt lorsque le chemin attendu échoue
- Ajoute une solution de secours pour les cas où le fichier reste introuvable

Pour d'autres types de défaillances récurrentes, mettez à jour l'exemple de prompt avec une description du schéma que vous avez identifié dans vos traces.

### Épingler les paramètres qui ne changent jamais {#pin-parameters-that-never-change}

Épingler un paramètre définit sa valeur dans la configuration de l'outil de l'agent au lieu d'exiger que l'agent fournisse la valeur à chaque exécution.

Lorsqu'un paramètre est épinglé :

- La même valeur est envoyée à chaque appel de cet outil.
- L'agent n'a plus à déterminer quelle valeur transmettre, ce qui réduit le nombre de jetons utilisés à chaque exécution et raccourcit le processus de décision.
- L'agent ne peut pas remplacer la valeur, donc un argument mal formé ou incorrect n'est plus possible pour ce paramètre.

Les traces vous indiquent quels paramètres valent la peine d'être épinglés, car l'historique d'exécution montre quelles valeurs ne varient jamais.

Pour épingler des paramètres, demandez à l'agent :

```
In your traces, which tool parameters do you always pass the same value?
Pin those as default parameters.
```

L'agent examine les appels d'outils récents, identifie les paramètres dont les valeurs restent constantes, vérifie les schémas des outils correspondants et propose des configurations d'outils mises à jour.

Vous pouvez également épingler vous-même des paramètres en les codant en dur dans le [panneau de configuration de l'outil][4].

### Déplacer les instructions conditionnelles dans des compétences {#move-conditional-instructions-into-skills}

Les prompts système volumineux contiennent souvent des procédures détaillées qui ne sont pertinentes que pour un sous-ensemble de requêtes. Conserver ces conseils dans les instructions principales consomme du contexte à chaque exécution.

Pour éviter de consommer du contexte avec des conseils dont la plupart des exécutions n'ont pas besoin, déplacez les procédures spécialisées dans des [compétences][6]. Les compétences sont des ensembles réutilisables d'instructions et de connaissances métier que vous attachez à un agent séparément de ses instructions principales. Les bons candidats pour les compétences incluent :

- Procédures d'investigation de service
- Instructions de recherche de configuration
- Analyse des pull requests et des tests
- Consignes de remontée
- Expertise produit ou métier rarement mobilisée
- Les propres procédures de maintenance de l'agent

Pour déplacer les instructions conditionnelles hors des instructions principales et vers des compétences, demandez à l'agent :

```
Which sections of your instructions are only needed for some questions?
Move them into skills, and replace each with one line saying when to load it.
```

L'agent identifie les procédures spécialisées, crée des compétences pour celles-ci et remplace les instructions complètes par des règles de routage courtes. Par exemple :

```
For questions asking why a service is erroring or whether the problem is
caused by a dependency, load the `acme-eng-help-service-erroring` skill
before calling other tools.
```

## Étape 3 : Examiner et approuver la modification {#step-3-review-and-approve-the-change}

Examinez les preuves citées par l'agent et les modifications qu'il propose. Sélectionnez **Accept** pour appliquer la mise à jour ou **Reject** pour laisser l'Agent inchangé.

Avant d'accepter, vérifiez les points suivants, selon le type de correctif :

- **Mises à jour des instructions** : Confirmez que la modification traite le comportement montré dans les traces et n'est pas plus large que nécessaire.
- **Paramètres épinglés** : Étant donné qu'une valeur épinglée s'applique à chaque exécution, vérifiez que chacune d'entre elles est réellement universelle. N'épinglez pas de valeurs qui varient selon l'environnement, le référentiel, le service, l'utilisateur ou le type de requête. Épingler des valeurs qui ne sont pas universelles conduit l'agent à se tromper sans le signaler sur toute requête nécessitant une valeur différente.
- **Compétences** : Confirmez que l'identité, l'objectif principal, les règles de sécurité et le comportement universellement applicable de l'agent restent dans les instructions principales.

## Étape 4 : Valider la modification {#step-4-validate-the-change}

Après avoir accepté les modifications proposées, relancez des requêtes représentatives, y compris les entrées qui avaient échoué précédemment. Examinez les nouvelles traces dans Agent Observability pour confirmer que l'amélioration a modifié le chemin d'exécution comme prévu.

Par exemple, confirmez que l'agent :

- Termine la tâche sans répéter les appels ayant échoué
- Utilise correctement les paramètres épinglés
- Charge les compétences spécialisées uniquement lorsqu'elles sont pertinentes
- Produit une réponse étayée par des preuves
- S'arrête après avoir atteint son objectif
- Utilise une solution de repli ou transmet la demande à un niveau supérieur lorsqu'il ne peut pas vérifier une réponse

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/llm_observability/
[2]: /fr/llm_observability/build_with_ai/mcp_server/#trace-and-span-tools
[3]: https://app.datadoghq.com/actions/agents
[4]: /fr/actions/agents/#tools
[5]: /fr/llm_observability/quickstart/terms/
[6]: /fr/actions/agents/#skills