---
algolia:
  rank: 65
  tags:
  - mcp
  - mcp server
  - code execution
  - code-exec
description: Exécutez du JavaScript écrit par l'agent via les API Datadog en un seul
  appel d'outil MCP pour enquêter sur des problèmes et modifier les ressources prises
  en charge.
further_reading:
- link: mcp_server
  tag: Documentation
  text: Datadog MCP Server
- link: mcp_server/setup
  tag: Documentation
  text: Configurer Datadog MCP Server
- link: mcp_server/tools
  tag: Documentation
  text: Outils de Datadog MCP Server
title: Exécution de code avec le serveur MCP
---
## Présentation {#overview}

L'exécution de code dans le Datadog MCP Server permet à votre agent IA d'écrire et d'exécuter du JavaScript via les API Datadog en un seul appel d'outil MCP, au lieu d'un appel d'outil par requête API. Le code généré par l'agent s'exécute dans un bac à sable géré par Datadog. La seule donnée renvoyée à l'agent est la valeur que le code retourne. Cela permet d'éviter d'inclure les réponses API volumineuses dans le contexte du modèle.

Utilisez l'exécution de code pour les investigations qui couvrent plusieurs produits Datadog ou qui nécessitent que l'agent assemble, filtre ou résume des données issues de plusieurs appels. Un exemple est la corrélation des logs d'erreurs avec la latence APM pour le même service et la même fenêtre temporelle.

Avec `execute_code_write`, les agents peuvent également créer, mettre à jour ou supprimer des ressources Datadog prises en charge et agir sur les résultats dans le même workflow. Par exemple, un agent peut enquêter sur un pic d'erreurs, créer un dossier et vérifier les détails de ce dossier dans un seul script.

## Pourquoi utiliser l'exécution de code {#why-use-code-execution}

Sans exécution de code, un agent chargé d'enrichir les services générant le plus d'erreurs avec des données de latence APM nécessite un appel d'outil distinct pour chaque service. Il nécessite également des itérations supplémentaires pour combiner les résultats. Chacun de ces appels et itérations consomme de l'espace dans la fenêtre de contexte.

Avec l'exécution de code, l'agent exprime la même investigation sous la forme d'un script unique :

1. Interroger les logs pour les services ayant le plus grand nombre de logs d'erreurs dans une fenêtre temporelle.
1. Pour chaque service renvoyé, interroger les spans pour obtenir des données de latence.
1. Joindre les deux ensembles de résultats et renvoyer un objet compact.

Le serveur MCP exécute le script et renvoie uniquement le résultat joint. L'agent termine l'investigation en un seul appel d'outil au lieu d'un appel par service.

## Outils disponibles {#available-tools}

Les ensembles d'outils `core` et `code-exec` fournissent :

| <span style="display:inline-block; min-width:20ch">Outil</span> | Description |
| --- | --- |
| [`execute_code`][1] | Exécute du JavaScript avec un accès API en lecture seule dans le bac à sable pour les enquêtes et l'analyse, et renvoie un résultat structuré. |
| [`execute_code_write`][7] | Exécute du JavaScript dans le bac à sable pour créer, mettre à jour ou supprimer des ressources Datadog prises en charge, et renvoie un résultat structuré. |
| [`search_datadog_sdk`][2] | Recherche les opérations du kit de développement logiciel, les types de requête et les types de réponse. |

Consultez les entrées correspondantes dans la référence des outils du serveur MCP pour connaître les autorisations et voir des exemples d'invites.

Le code généré est du JavaScript basé sur le [client Datadog API pour TypeScript][3] public.

## Ce à quoi le bac à sable peut accéder {#what-the-sandbox-can-access}

Les scripts d'exécution de code s'exécutent via les API Datadog en utilisant votre identité utilisateur. Chaque appel API est autorisé indépendamment avec vos [autorisations de rôle][4] existantes. L'exécution de code ne peut pas accorder d'accès au-delà de ces autorisations.

- `execute_code` expose des appels API Datadog en lecture seule pour les enquêtes et l'analyse.
- `execute_code_write` peut créer, mettre à jour ou supprimer des ressources prises en charge, telles que des moniteurs, des SLO, des configurations de logs, des incidents et des cas. Utilisez `search_datadog_sdk` avec `target: "execute_code_write"` pour confirmer quelles opérations sont disponibles.
- L'accès à Teams est en lecture seule. La création ou la mise à jour d'équipes, la modification de leur composition et les autres opérations d'écriture sur les équipes ne sont pas disponibles via l'exécution de code.
- La création et la mise à jour de Dashboards et de notebooks ne sont pas disponibles via l'exécution de code. Utilisez [`upsert_datadog_dashboard`][8] et les [outils de notebook][9] dédiés pour ces actions. L'exécution de code prend en charge la lecture et la suppression de dashboards et de notebooks.
- La gestion des identifiants, la gestion des utilisateurs et des rôles, ainsi que d'autres API administratives sensibles restent indisponibles, même si vous pouvez y accéder ailleurs dans Datadog.
- Le bac à sable est isolé. Les scripts ne peuvent pas accéder à votre machine locale, au système de fichiers, à des destinations réseau arbitraires ou à des identifiants Datadog bruts.
- Les réponses d'API brutes restent dans le bac à sable pendant que le script les traite. La seule donnée renvoyée à l'agent est la valeur que le code retourne. Examinez ce qu'un script renvoie si les données sous-jacentes sont sensibles, comme des données client stockées dans des logs.

## Activer l'exécution de code {#enable-code-execution}

L'ensemble d'outils `core` par défaut inclut les trois outils d'exécution de code : `execute_code`, `execute_code_write` et `search_datadog_sdk`.

Pour activer uniquement les outils d'exécution de code, définissez `toolsets=code-exec` lors de la connexion de votre client IA au Datadog MCP Server. Consultez [Configurer Datadog MCP Server][5] pour des instructions de connexion spécifiques au client. La sélection de l'ensemble d'outils ne modifie pas les [autorisations de rôle][4] requises.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
En fonction de votre [site Datadog][6] sélectionné ({{< region-param key="dd_site_name" >}}), cette URL active uniquement les outils d'exécution de code :

<pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=code-exec</code></pre>

`toolsets=all` inclut également les trois outils d'exécution de code.

[6]: /fr/getting_started/site/
{{< /site-region >}}

### Activer les opérations d'écriture {#enable-write-operations}

L'outil `execute_code_write` est inclus dans les ensembles d'outils `core` et `code-exec` ainsi que dans `toolsets=all`.

Pour utiliser les opérations d'écriture :

1. Vérifiez que **MCP Write Access** est activé dans Organization Settings. Il est activé par défaut. S'il est désactivé, le serveur MCP masque les outils d'écriture pour tous les utilisateurs, et un administrateur de l'organisation doit l'activer. Consultez [Write tools are missing](/mcp_server/setup/#write-tools-are-missing).
1. Attribuez à votre rôle l'autorisation `mcp_write` ainsi que les autorisations requises pour les ressources en cours de modification. Par exemple, la création d'un moniteur nécessite `Monitors Write` en plus de `mcp_write`.
1. Si votre client IA s'est connecté avant que votre rôle ne dispose de `mcp_write`, réautorisez la connexion MCP pour consentir aux portées d'écriture supplémentaires.

## Examiner et réessayer les opérations d'écriture en toute sécurité {#review-and-retry-write-operations-safely}

<div class="alert alert-warning"><code>execute_code_write</code> peut écraser ou supprimer des données, et réexécuter un script peut dupliquer les modifications. Les scripts ne sont pas des transactions. Les écritures effectuées demeurent si une opération ultérieure échoue ou expire, et une réponse perdue peut laisser le résultat d'une écriture inconnu.</div>

Le comportement d'approbation normal du client IA s'applique. Le serveur MCP n'ajoute pas d'étape de confirmation distincte.

Avant de réessayer un script :

1. Examinez le résultat de l'outil, y compris les diagnostics d'échec partiel.
1. Inspectez les ressources affectées pour déterminer quelles opérations ont été effectuées.
1. Réessayez uniquement les opérations incomplètes au lieu de réexécuter tout le script.

Pour les modifications sensibles, demandez à l'agent de présenter son plan avant l'écriture. Utilisez des invites à portée limitée et demandez un résultat compact avec les identifiants des ressources affectées et les actions effectuées.

## Exemples d'invites {#example-prompts}

Les invites suivantes utilisent `execute_code_write` pour modifier des ressources Datadog :

- Créez un moniteur pour `checkout-api` qui alerte lorsque son taux d'erreur dépasse 5 % sur 5 minutes. Renvoyez l'identifiant du moniteur et vérifiez sa requête ainsi que son message de notification.
- Recherchez les moniteurs appartenant à `payments-team` qui n'ont pas envoyé de notification depuis 90 jours. Affichez les modifications proposées, puis mettez en sourdine uniquement les moniteurs approuvés.
- Créez un dossier pour l'incident actuel, assignez-le à l'équipe d'astreinte et incluez des liens vers les traces et logs pertinents.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/mcp_server/tools/#execute_code
[2]: /fr/mcp_server/tools/#search_datadog_sdk
[3]: https://github.com/DataDog/datadog-api-client-typescript
[4]: /fr/account_management/rbac/permissions/
[5]: /fr/mcp_server/setup
[7]: /fr/mcp_server/tools/#execute_code_write
[8]: /fr/mcp_server/tools/#upsert_datadog_dashboard
[9]: /fr/mcp_server/tools/#notebooks