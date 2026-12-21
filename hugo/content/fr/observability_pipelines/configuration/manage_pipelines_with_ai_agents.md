---
description: Découvrez comment créer, inspecter, mettre à jour et supprimer des pipelines
  dans Observability Pipelines avec des agents IA, en utilisant le Datadog MCP Server,
  Pup CLI et Bits AI dans le générateur de pipelines.
disable_toc: false
further_reading:
- link: mcp_server/tools/#observability-pipelines
  tag: Documentation
  text: Outils MCP pour Observability Pipelines
- link: cli/
  tag: Documentation
  text: Interface de ligne de commande Pup
- link: https://docs.datadoghq.com/api/latest/observability-pipelines/
  tag: Documentation
  text: Observability Pipelines API
title: Gérer Observability Pipelines avec des agents IA
---
## Présentation {#overview}

Vous pouvez utiliser des agents IA pour créer et maintenir vos pipelines des manières suivantes :

- [Bits dans le générateur de pipelines](#bits-in-the-pipeline-builder) : Demandez à Bits dans l'interface utilisateur d'Observability Pipelines d'inspecter, de valider, de créer et de modifier des pipelines. Bits peut effectuer toutes les opérations du jeu d'outils du serveur MCP et peut également mettre à jour les pipelines. Vous pouvez examiner chaque modification avant de la déployer.
- [Datadog MCP Server](#datadog-mcp-server) : Connectez un agent IA, tel que Claude Code ou Cursor, au jeu d'outils `observability-pipelines` pour inspecter, valider et créer des pipelines.
- [Pup CLI](#pup-cli) : Laissez un agent IA exécuter des commandes Pup pour effectuer toute action disponible dans l'API, telle que lister, créer, mettre à jour et supprimer des pipelines.

| Action | Bits dans le générateur de pipelines | Serveur MCP | Pup CLI |
|---|---|---|---|
| Lister et inspecter les pipelines | {{< X >}} | {{< X >}} | {{< X >}} |
| Valider une configuration | {{< X >}} | {{< X >}} | {{< X >}} |
| Créer un pipeline | {{< X >}} | {{< X >}} | {{< X >}} |
| Mettre à jour un pipeline | {{< X >}} | | {{< X >}} |
| Supprimer un pipeline | | | {{< X >}} |

Un nouveau pipeline ne traite pas de données tant que vous n'avez pas [installé le Worker][1] correspondant. Les modifications sont soumises aux mêmes [autorisations][2] que celles effectuées dans l'interface utilisateur.

La manière dont une mise à jour est effectuée sur un pipeline actif dépend de l'outil utilisé pour effectuer la modification :

- **Bits dans le générateur de pipelines** : Les modifications restent sur la page Edit du pipeline. Le pipeline continue d'exécuter sa configuration déployée jusqu'à ce que vous cliquiez sur {{< ui >}}Next: Deploy changes{{< /ui >}}.
- **Pup CLI et l'API** : Il n'y a pas d'étape de révision ou de déploiement. La nouvelle configuration est transmise à vos Workers et **devient immédiatement active** sur chaque Worker exécutant le pipeline.

<div class="alert alert-warning">Consultez <a href="#risks-of-updating-pipelines-with-pup-or-the-api">Risques liés à la mise à jour des pipelines avec Pup ou l'API</a> avant de laisser un agent mettre à jour un pipeline.</div>

## Bits dans le générateur de pipelines {#bits-in-the-pipeline-builder}

{{< callout url="#" btn_hidden="true">}}
Bits dans le générateur de pipelines est en Preview. Contactez votre responsable de compte pour demander l'accès.
{{< /callout >}}

Pour créer un pipeline avec Bits :

1. Sur la page [{{< ui >}}Create pipeline{{< /ui >}}][8], décrivez le pipeline que vous souhaitez, choisissez l'un des pipelines suggérés ou cliquez sur {{< ui >}}Let Bits guide you{{< /ui >}}. Bits ouvre un brouillon dans le générateur de pipelines et le construit un composant à la fois. Chaque étape est prévisualisée sur le canevas, avec les composants ajoutés ou modifiés mis en surbrillance.
1. Cliquez sur un composant mis en surbrillance pour examiner ses paramètres, puis acceptez ou rejetez l'étape. Vérifiez soigneusement les fonctions personnalisées et les requêtes de filtrage. Pour accepter les étapes automatiquement, activez {{< ui >}}Auto-approve{{< /ui >}} dans Bits.
1. Lorsque Bits a terminé, examinez le pipeline et cliquez sur {{< ui >}}Next: Install{{< /ui >}} pour installer le Worker et déployer le pipeline. Bits ne déploie jamais le brouillon.

Pour mettre à jour un pipeline déployé :

1. Ouvrez le pipeline et demandez à Bits d'effectuer la modification. Bits prévisualise chaque étape sur le canevas et met en surbrillance les composants qu'il modifie.
1. Cliquez sur un composant mis en surbrillance pour examiner ses paramètres, puis acceptez ou rejetez l'étape. Vérifiez soigneusement les fonctions personnalisées et les requêtes de filtrage. Les étapes acceptées ne sont pas déployées automatiquement et le pipeline continue d'exécuter sa configuration actuelle.
1. Cliquez sur {{< ui >}}Next: Deploy changes{{< /ui >}} pour déployer les modifications acceptées. Quitter ou recharger la page supprime les modifications non déployées.

## Datadog MCP Server {#datadog-mcp-server}

L'ensemble d'outils `observability-pipelines` permet à un agent IA de lister et de décrire vos pipelines, de rechercher les champs de chaque source, processeur et destination, de valider une configuration et de créer un pipeline. L'ensemble d'outils ne peut pas mettre à jour ou supprimer des pipelines existants. Pour mettre à jour un pipeline, Datadog recommande d'utiliser [Bits dans le générateur de pipelines](#bits-in-the-pipeline-builder).

1. [Set up the Datadog MCP Server][4].
1. Ajoutez `observability-pipelines` au paramètre de requête `toolsets` de l'endpoint du serveur MCP, par exemple :
   
1. Interrogez votre agent sur vos pipelines. Par exemple :
   - « Expliquez ce que fait le pipeline Prod Agent Logs. »
   - « Créez un pipeline de logs qui reçoit les logs du Datadog Agent, supprime les logs de débogage et envoie le reste à Datadog. »

Consultez [Outils Observability Pipelines][5] pour obtenir la liste des outils et les autorisations requises pour chacun d'eux.

## Pup CLI {#pup-cli}

<div class="alert alert-danger"><code>pup obs-pipelines update</code> envoie la nouvelle configuration directement à vos Workers en cours d'exécution, sans étape de déploiement ni restauration automatique. Utilisez-le uniquement si chaque Worker exécutant le pipeline est à la dernière version, et si chaque secret, variable d'environnement et fichier référencé par la configuration (tels que les certificats TLS, les fichiers de tableau d'enrichissement et les fichiers d'identifiants) existe sur le host de chaque Worker. Consultez <a href="#risks-of-updating-pipelines-with-pup-or-the-api">Risques liés à la mise à jour des pipelines avec Pup ou l'API</a>.</div>

[Pup][6] est l'interface de ligne de commande de Datadog pour les agents IA et l'automatisation. Ses commandes `obs-pipelines` couvrent l'intégralité du cycle de vie du pipeline, y compris les mises à jour et les suppressions :

| Commande | Description |
|---|---|
| `pup obs-pipelines list` | Lister les pipelines. |
| `pup obs-pipelines get` | Obtenir la configuration d'un pipeline au format JSON. |
| `pup obs-pipelines validate` | Valider une configuration sans la créer. |
| `pup obs-pipelines create` | Créer un pipeline à partir d'un fichier JSON. |
| `pup obs-pipelines diff` | Comparer un fichier JSON avec le pipeline actif. |
| `pup obs-pipelines update` | Mettre à jour un pipeline à partir d'un fichier JSON. La modification est appliquée immédiatement. |
| `pup obs-pipelines delete` | Supprimer un pipeline, y compris un pipeline déployé. |

Pup utilise le format de l'[API Observability Pipelines][3]. Pour les arguments et les options de chaque commande, consultez la [référence des commandes Pup][12] ou exécutez `pup obs-pipelines --help`.

### Risques liés à la mise à jour des pipelines avec Pup ou l'API {#risks-of-updating-pipelines-with-pup-or-the-api}

- **Les modifications sont appliquées immédiatement.** Pup transmet la nouvelle configuration à vos Workers. Il n'y a pas d'étape de brouillon, de révision ou de déploiement, ni de restauration automatique.
- **La validation ne suffit pas pour les anciens Workers.** `pup obs-pipelines validate` vérifie la configuration par rapport à la dernière version du Worker. Une configuration qui réussit la validation peut toujours être incompatible avec un ancien Worker. L'interface utilisateur du générateur de pipelines effectue des vérifications supplémentaires et vous avertit lorsqu'une configuration n'est pas compatible avec votre version de Worker, mais ce n'est pas le cas de Pup et de l'API.
- **Une configuration qui ne parvient pas à se charger arrête le pipeline.** Si un Worker ne peut pas charger la nouvelle configuration, il arrête l'exécution du pipeline au lieu de revenir à la configuration précédente. Le pipeline ne traite pas les données sur ce Worker tant que vous n'avez pas transmis une configuration corrigée. Cela garantit que tous les Workers traitent les données en utilisant la même configuration.
- **Pup ne signale pas les erreurs des Workers.** `pup obs-pipelines update` réussit dès que l'API accepte la configuration. Il ne vous indique pas si les Workers l'ont chargée.

Pour mettre à jour un pipeline avec Pup :

1. [Mettez à niveau chaque Worker][9] exécutant le pipeline vers la dernière version. Si vous ne pouvez pas le faire, effectuez plutôt la modification avec [Bits dans le générateur de pipelines](#bits-in-the-pipeline-builder) ou dans l'interface utilisateur.
1. Enregistrez la configuration actuelle dans un fichier de sauvegarde avec `pup obs-pipelines get` afin de pouvoir la restaurer. Si l'ancien champ `processors` est toujours présent, supprimez-le du fichier et conservez `processor_groups` : l'API rejette une configuration qui contient les deux.
1. Faites une copie de la sauvegarde et modifiez-la, par exemple pour changer les paramètres d'un processeur.
1. Vérifiez que chaque secret, fichier et [variable d'environnement][10] référencé par la configuration existe sur chaque host de Worker.
1. Vérifiez les modifications avec `pup obs-pipelines validate` et `pup obs-pipelines diff`.
1. Appliquez-les avec `pup obs-pipelines update`.
1. Si vous avez ajouté, mis à jour ou supprimé une source, une destination ou les secrets correspondants, redémarrez le Worker pour que la modification prenne effet. Voir [Mettre à jour les Pipelines existants][7].
1. Confirmez que les Workers ont chargé la nouvelle configuration et que les données circulent. Voir [Surveillance et dépannage][11] pour étudier le problème. Si les données ne circulent pas, restaurez immédiatement la sauvegarde avec `pup obs-pipelines update`.

Si un agent IA exécute Pup pour vous, configurez l'agent pour qu'il demande votre approbation avant d'exécuter `pup obs-pipelines update` ou `pup obs-pipelines delete`.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/observability_pipelines/configuration/install_the_worker/
[2]: /fr/observability_pipelines/configuration/access_control/
[3]: /fr/api/latest/observability-pipelines/
[4]: /fr/mcp_server/setup/
[5]: /fr/mcp_server/tools/#observability-pipelines
[6]: /fr/cli/
[7]: /fr/observability_pipelines/configuration/update_existing_pipelines/
[8]: /fr/observability_pipelines/configuration/set_up_pipelines/
[9]: /fr/observability_pipelines/guide/upgrade_worker/
[10]: /fr/observability_pipelines/guide/environment_variables/
[11]: /fr/observability_pipelines/monitoring_and_troubleshooting/
[12]: https://github.com/DataDog/pup/blob/main/docs/COMMANDS.md