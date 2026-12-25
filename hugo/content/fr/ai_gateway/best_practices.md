---
customclass: ai-gateway-best-practices
description: Planifiez, configurez et exploitez AI Gateway avec des recommandations
  pour l'identité, le routage, l'accès, les contrôles des dépenses, les agents de
  codage, l'observabilité et la capture de données.
further_reading:
- link: /ai_gateway/getting_started/
  tag: Documentation
  text: Démarrer avec AI Gateway
- link: /ai_gateway/troubleshooting/
  tag: Documentation
  text: Dépannage d'AI Gateway
title: Bonnes pratiques pour Datadog AI Gateway
---
Utilisez ces bonnes pratiques opérationnelles pour planifier, configurer et exploiter AI Gateway pour les développeurs, les applications et les agents. Avant de commencer, respectez les [prérequis d'AI Gateway][1].

## Planifier avant la connexion {#plan-before-you-connect}

- **Attribuez à chaque appelant la bonne identité.** Utilisez des identités personnelles pour les développeurs et un compte de service distinct pour chaque charge de travail gérée indépendamment. Les [jetons d'accès personnels (PAT)][2] expirent dans un délai d'un an ; les [jetons d'accès de service (SAT)][3] peuvent avoir une date d'expiration ou aucune expiration. Pour une utilisation interactive, privilégiez un assistant d'identification OAuth approuvé qui actualise automatiquement les jetons d'accès. Renouvelez les PAT et les SAT via un processus pris en charge avant leur expiration, conformément à votre planning de renouvellement et en cas de changement de propriétaire.

- **Définissez un schéma de tags.** Les requêtes peuvent comporter des en-têtes `x-dd-tag-<KEY>`, sur lesquels il est possible de filtrer les budgets, les limites de débit et les vues des dépenses. Choisissez quelques clés spécifiques à l'application avant le déploiement, telles que `project`, `ai_agent` et une clé de centre de coûts FinOps. Maintenez une faible cardinalité des valeurs et une casse cohérente. Évitez `env`, `ml_app` et les clés préfixées par `gateway.` pour les budgets, car ceux-ci ne peuvent pas importer l'utilisation historique associée à ces tags.

- **Définissez votre stratégie d'accès par défaut.** Les [Org defaults][4] définissent les fournisseurs, les modèles et les règles de routage que tous les principaux de l'organisation disposant de l'autorisation **AI Gateway Usage** peuvent appeler. Limitez ces paramètres par défaut aux ressources approuvées pour tout le monde et accordez un accès supplémentaire de manière sélective via des politiques d'accès. L'ajout d'une ressource à une autre politique ne supprime pas l'accès accordé par Org defaults. Testez les modifications avec les appelants concernés et les paramètres des requêtes.

<div class="alert alert-tip">

**Gérer la passerelle en tant que code** Utilisez une automatisation approuvée, telle que [Terraform][5], pour versionner et examiner les modifications de configuration. Restreignez les autorisations de modification de l'AI Gateway au compte de service de l'automatisation et ne lui accordez que les autorisations dont il a besoin. En production, donnez aux utilisateurs humains un accès en lecture seule à l'interface utilisateur de l'AI Gateway et appliquez les modifications de configuration via du code.

</div>

## Connecter les fournisseurs {#connect-providers}

- **Choisissez des slugs de fournisseur permanents.** Le slug fait partie de chaque ID de modèle direct (`<PROVIDER_SLUG>/<MODEL_ID>`). Vous ne pouvez pas modifier le slug, le type de fournisseur ou le compte d'intégration après la création. Utilisez des noms courts et stables tels que `anthropic-prod` ou `bedrock-us`, et demandez aux clients d'appeler les règles de routage afin qu'ils ne dépendent pas des slugs de fournisseur. La liaison du compte d'intégration est immuable, mais vous pouvez faire pivoter les informations d'identification stockées dans ce compte.

- **Utilisez des noms et des tags de fournisseur informatifs.** Identifiez le compte, le projet ou le compte de service derrière chaque fournisseur. Utilisez, lorsque cela est possible, des noms et des tags descriptifs pour les comptes d'intégration, comme dans l'intégration OpenAI, afin de rendre la destination reconnaissable.

- **Créez un fournisseur par compte et par objectif.** Séparez la production du développement, des évaluations et du codage. Donnez à une équipe ayant son propre contrat son propre fournisseur. Vous pouvez ensuite définir un budget et une limite de débit pour chaque fournisseur, faire pivoter ses identifiants et l'utiliser comme solution de secours, indépendamment des autres fournisseurs.

- **Centralisez les informations d'identification des fournisseurs associés à des comptes d'intégration.** Stockez les identifiants du fournisseur dans les comptes d'intégration Datadog afin que les appelants s'authentifient avec un identifiant Datadog sans détenir la clé du fournisseur. Cela centralise la rotation et réduit la distribution des identifiants. Les fournisseurs d'abonnement utilisent une configuration différente : les appelants conservent leur connexion au fournisseur, comme décrit dans [Agents de codage](#coding-agents).

- **Personnalisez la tarification si nécessaire.** AI Gateway calcule les coûts à partir de l'utilisation des jetons et des prix effectifs configurés pour les modèles. Pour les tarifs négociés, définissez le multiplicateur de coût du fournisseur (`0.8` signifie 80 % du prix automatique) ou des prix personnalisés par modèle, qui contournent le multiplicateur. Définissez un prix pour chaque modèle couvert par un budget : les budgets en mode **Block** rejettent les modèles sans prix défini avec `budget_pricing_unavailable`.

- **Supprimez les références avant de supprimer un fournisseur.** Mettez à jour les règles de routage, les budgets, les limites de débit et les politiques d'accès qui font référence au fournisseur avant de le supprimer. Utilisez des règles de routage au lieu d'identifiants de modèle codés en dur pour réduire les modifications côté client.

<div class="alert alert-warning">

**Examiner les conditions du fournisseur et l'accès à la configuration** Votre organisation est responsable de l'examen des conditions de traitement des données des fournisseurs que vous configurez. Sélectionnez des fournisseurs qui répondent aux exigences de votre organisation en matière de traitement des données et de conformité. Datadog recommande d'appliquer le même examen à chaque destination de secours avant de l'ajouter à une règle de routage.

L'URL de base d'un fournisseur personnalisé se trouve sur son compte d'intégration. Toute personne pouvant modifier ce compte peut changer l'endroit où la clé du fournisseur et les invites utilisateur sont envoyées. Restreignez la gestion des intégrations et surveillez les modifications de l'URL de base ainsi que les nouveaux comptes d'intégration.

</div>

Pour obtenir des instructions de configuration, consultez [Connecter les fournisseurs][6].

## Authentification {#authentication}

- **N'accordez que les autorisations dont les appelants ont besoin.** Le principal appelant et les portées de l'identifiant doivent tous deux autoriser **AI Gateway Usage** (`ai_gateway_usage`). Si AI Guard évalue les requêtes, les deux doivent également autoriser **AI Guard Evaluate** (`ai_guard_evaluate`). Accordez **AI Gateway Config Read** (`ai_gateway_config_read`) là où la visibilité de la configuration est nécessaire, et réservez **AI Gateway Config Write** (`ai_gateway_config_write`) aux administrateurs de passerelle et à l'automatisation approuvée.

- **Examinez le rôle Standard avant d'activer l'accès par défaut.** Le rôle Datadog Standard inclut **AI Gateway Usage**. Les utilisateurs dotés de ce rôle peuvent interroger les modèles inclus dans la politique d'accès par défaut lorsque leurs identifiants autorisent également cette utilisation.

- **Attribuez à chaque charge de travail son propre compte de service.** Utilisez un compte de service distinct avec les autorisations minimales nécessaires pour chaque application ou agent géré indépendamment. Cela confère aux dépenses, aux budgets et aux limites de débit une identité claire et vous permet de révoquer une charge de travail sans affecter les autres. Pour une couverture AI Guard spécifique à la charge de travail, attachez une politique à la règle de routage de la charge de travail. Utilisez une association par défaut au niveau de l'organisation pour une couverture plus large.

- **Ne laissez pas les jetons dans le code, les dépôts et les logs.** Stockez-les dans un gestionnaire de secrets ou un assistant d'identification. Pour les agents de codage, distribuez l'URL de la passerelle via des paramètres gérés ou de dépôt et récupérez le jeton au moment de l'exécution.

Pour les options d'identification et les en-têtes de requête, consultez [Authentifier les requêtes][7].

## Routage {#routing}

- **Donnez aux clients des alias stables.** Créez une règle de routage pour chaque classe de travail, telle que `coding-fast`, `coding-balanced` et `coding-capable`, et demandez aux clients d'envoyer `router/<RULE_SLUG>` comme modèle. Les dépréciations de modèles, les changements de prix et les problèmes de disponibilité nécessitent alors une modification de règle plutôt qu'un changement dans chaque client. Les slugs de règle ne peuvent pas être modifiés après leur création ; nommez donc les règles en fonction de leur objectif plutôt que du modèle.

- **Accordez l'accès lors de la création de la règle.** Le choix d'accès par défaut, **Decide later**, n'accorde l'accès à personne. Les appels renvoient `no_permitted_target` (HTTP `403`) jusqu'à ce qu'une politique d'accès inclue la règle. Choisissez les équipes ou les comptes de service lors de la création.

- **Classez les replis du plus compatible au moins compatible.** Placez d'abord le même modèle chez un autre fournisseur, par exemple Claude via Anthropic, puis Amazon Bedrock ou Vertex AI. Poursuivez avec un modèle de la même famille, puis avec un modèle d'une autre famille. Les replis inter-familles peuvent dépendre de la traduction d'API et modifier le style de sortie, l'appel d'outils et les fonctionnalités spécifiques au fournisseur. Décidez à l'avance si un coût plus élevé, une latence plus longue ou une qualité moindre des résultats pour la tâche est acceptable pendant une panne.

- **Testez chaque repli avec des requêtes représentatives.** Vérifiez la prise en charge des outils, de la sortie structurée, des images, des paramètres de raisonnement et de la longueur du contexte avant de dépendre de la chaîne.

- **Sachez ce qui déclenche un repli.** Une règle tente la destination suivante lorsque la destination actuelle renvoie une erreur HTTP `401`, `402`, `403`, `408`, `429` ou une erreur `5xx`. Les autres erreurs `4xx` sont renvoyées à l'appelant. Les budgets et les limites de débit sont vérifiés par destination : une limite appliquée à un modèle peut rediriger le trafic, tandis qu'une limite correspondant à chaque destination renvoie une erreur HTTP `402` ou `429`. Le repli ne se produit qu'avant le début d'une réponse. Les sessions avec état ont des restrictions supplémentaires, décrites ci-dessous.

- **Utilisez des stratégies prenant en compte la session pour préserver le cache d'invites.** Les étapes Weighted et Smart choisissent une destination par session, et l'épinglage de session envoie les tours ultérieurs à la destination qui a servi la session. Les signaux de session incluent `x-session-id`, l'ID de session d'un agent de codage ou une [empreinte d'invite][22]. Envoyez un ID de session explicite lorsque cela est possible ; les requêtes qui poursuivent l'historique stocké du fournisseur pourraient ne pas avoir d'empreinte.

- **Testez les nouveaux modèles avec des répartitions pondérées.** Les pondérations divisent les sessions plutôt que les requêtes. Démarrez un modèle à 5 % à 10 % des sessions et comparez la qualité, la latence et le coût avant d'augmenter sa part. La modification des pondérations ne déplace pas les sessions épinglées, de sorte que les nouvelles sessions reçoivent le changement. Dans Agent Observability, utilisez les balises fournies par la passerelle pour comparer les modèles. Exécutez des évaluations LLM-as-a-judge avec les mêmes critères spécifiques à la tâche pour les deux modèles, puis comparez les scores de qualité ainsi que la latence et le coût. Utilisez un jeu de données d'évaluation approuvé ou une capture de contenu révisée. Les étendues de passerelle contenant uniquement des métadonnées ne contiennent pas le texte de conversation nécessaire aux évaluations basées sur le contenu.

<div class="alert alert-info">

**Les sessions avec état restent avec leur destination.** Lorsque l'épinglage de session est activé et que l'enregistrement de la session peut être lu, les requêtes qui maintiennent un état lié au fournisseur restent sur la destination épinglée. Si cette destination échoue ou si une limite de budget ou de débit la bloque, AI Gateway renvoie l'erreur au lieu d'effectuer un repli. Les utilisateurs peuvent attendre la réinitialisation d'une limite de débit, demander un ajustement de limite ou démarrer une nouvelle session pouvant sélectionner une autre destination. Si AI Gateway ne peut pas lire l'enregistrement d'épinglage, le routage ordinaire peut reprendre. Voir [Épinglage de session][8].

</div>

Pour plus de détails sur la configuration du routage et le repli, voir [Routage des requêtes][9].

## Autorisations de modèle {#model-permissions}

- **Appliquez les modifications de politique par défaut avec précaution.** Limitez les valeurs par défaut de l'organisation aux ressources approuvées pour tout le monde et accordez un accès supplémentaire de manière sélective via des politiques d'accès.

- **Testez les modifications d'accès en tant que principal concerné.** Un appel direct `<PROVIDER_SLUG>/<MODEL_ID>` et un appel `router/<RULE_SLUG>` peuvent utiliser des politiques effectives différentes. Après une modification, envoyez les deux types de requête en tant qu'utilisateur non administrateur ou compte de service. Attendez-vous à `no_permitted_target` (HTTP `403`) uniquement là où vous aviez l'intention de refuser l'accès.

- **Exposez les règles de routage lorsque cela est possible.** L'accès à une règle permet aux appelants d'atteindre ses cibles directes via la règle sans autorisation par modèle. Vous pouvez modifier les modèles derrière une règle sans changer les politiques d'accès. Une règle qui achemine vers une autre règle nécessite un accès aux deux règles.

- **Examinez les modifications des règles de routage comme celles des politiques.** L'accès suit les cibles d'une règle, donc modifier une cible change ce que les exécuteurs de la règle peuvent atteindre. Appliquez aux modifications de cible le même examen qu'aux modifications de politique.

- **Plafonnez les paramètres coûteux dans la politique.** Les politiques peuvent interdire le mode rapide et définir un niveau de raisonnement maximal. Utilisez-les pour bloquer les combinaisons les plus coûteuses, comme le niveau de raisonnement le plus élevé sur votre plus grand modèle, au lieu de vous fier aux paramètres par défaut de chaque client.

- **Couvrez chaque chemin d'accès à un modèle.** Les modèles sont identifiés par fournisseur et par modèle ; ainsi, Claude via Anthropic et Claude via Amazon Bedrock sont des ressources distinctes. Encadrez chaque paire fournisseur-modèle activée. Restreindre l'un ne modifie pas les autorisations pour le même modèle via Vertex AI.

Pour la configuration de la politique, consultez [Control Model Access][10].

## Définissez des budgets {#set-budgets}

- **Créez un budget à l'échelle de l'organisation comme filet de sécurité.** Créez un budget mensuel dont le périmètre est défini sur **Everything** avant d'ajouter des budgets plus restreints. Il comptabilise toutes les dépenses correspondantes, y compris le trafic également couvert par des budgets plus restreints, et prend en compte le trafic que ces budgets ne couvrent pas. Utilisez **Untracked** sur la page des budgets pour trouver les dépenses non couvertes.

- **Commencez en mode Alert-only.** Le trafic se poursuit pendant que le moniteur du budget envoie des alertes au seuil d'avertissement et à la limite. Alerter les développeurs lorsqu'ils dépassent les seuils configurés peut aider à réduire les dépenses de codage. Voir [comment Datadog optimise l'utilisation de l'IA][11].

- **Passez en mode Block avec des seuils basés sur l'utilisation observée.** Après une période représentative en mode **Alert-only**, examinez l'utilisation avant de choisir une limite. Choisissez des limites à partir des dépenses observées pour des charges de travail et des périodes comptables comparables, avec une marge pour les pics attendus. En mode **Block**, les clients reçoivent une réponse HTTP `402` lorsque les budgets correspondants bloquent toutes les destinations.

- **Comptabilisez l'utilisation existante lors de l'ajout d'un budget en cours de période.** Sélectionnez **Track existing usage for current period** et vérifiez la dépense initiale après l'enregistrement. Sinon, le compteur commence à zéro et la première fenêtre peut autoriser plus de dépenses que prévu.

- **Ajoutez un budget quotidien en complément du budget mensuel.** Les fenêtres budgétaires suivent les jours, semaines ou mois civils en UTC. Ajoutez un budget quotidien sur le même périmètre pour réduire le risque de dépenser l'allocation mensuelle en une seule journée.

- **Utilisez des replis moins coûteux lorsque les sessions peuvent changer de destination.** Associez un budget **Block** sur un modèle ou un fournisseur coûteux à une règle de routage contenant un repli moins coûteux. Définissez le périmètre du budget de manière à ce qu'il ne bloque pas non plus cette destination. Les nouvelles sessions et les requêtes sans épinglage avec état peuvent effectuer un repli lorsque la destination coûteuse atteint sa limite. Les sessions avec état épinglées existantes reçoivent l'erreur de budget et nécessitent un ajustement de limite ou une nouvelle session. Maintenez un budget global couvrant toutes les destinations.

- **Envoyez des alertes aux personnes qui peuvent agir.** Le moniteur de chaque budget avertit son créateur par défaut. Ajoutez le canal de notification ou l'identifiant d'astreinte de l'équipe propriétaire. Définissez un seuil d'avertissement, tel que 80 %, qui laisse le temps d'agir avant l'arrêt brutal.

- **Sélectionnez une équipe pour l'attribution et les limites.** Sans `x-ai-gateway-team`, les requêtes des utilisateurs peuvent être comptabilisées par rapport aux budgets et aux limites de débit correspondants pour chaque équipe à laquelle l'utilisateur appartient directement. Envoyez le slug d'une équipe autorisée dans l'en-tête pour sélectionner cette équipe. Les contrôles utilisateur et organisation correspondants s'appliquent toujours.

- **Publiez un processus pour demander un ajustement de limite.** Décidez qui peut augmenter les limites et comment les utilisateurs demandent des changements. Vous pouvez augmenter une allocation ou réinitialiser les dépenses pour la période active sans modifier les périodes futures.

- **Considérez les dépenses en dollars comme une estimation.** AI Gateway calcule les dépenses à partir du nombre de jetons et des prix au fur et à mesure que les requêtes se terminent. Les totaux peuvent différer des factures et les requêtes simultanées peuvent dépasser une limite. Laissez une marge de manœuvre, effectuez un rapprochement mensuel avec votre facture ou Cloud Cost Management, et utilisez les plafonds de dépenses appliqués par le fournisseur, lorsqu'ils sont disponibles, comme filet de sécurité supplémentaire.

<div class="alert alert-warning">

**Utilisez des dimensions fiables pour les contrôles imposés.** Les appelants définissent leurs propres tags de requête et peuvent les modifier. Basez les limites imposées sur les utilisateurs, les équipes, les comptes de service, les modèles ou les fournisseurs, et utilisez les budgets par tag pour l'attribution et les plafonds coopératifs. Basez également les dérogations aux paramètres de capture de données sur des dimensions fiables. Si vous utilisez des tags pour ces contrôles, imposez la propriété des clés pertinentes en dehors des paramètres contrôlés par l'appelant.

</div>

<div class="alert alert-info">

**Les allocations de modèle s'appliquent à chaque compteur.** Attribuez à chaque utilisateur ou modèle un compteur distinct, tel que 100 $ par mois chacun, sans créer de budgets séparés. Le montant s'applique par compteur : 100 $ pour 50 utilisateurs permettent jusqu'à 5 000 $. Les requêtes sans dimension de répartition ne correspondent pas au modèle ; conservez donc un budget à l'échelle de l'organisation.

</div>

Pour les portées budgétaires, les modèles et les ajustements de période active, consultez [Définir des budgets][12].

## Limites de débit {#rate-limits}

- **Commencez en mode Alert.** Les nouvelles règles sont par défaut en mode **Alert**, qui comptabilise les requêtes qui seraient limitées sans les rejeter. Examinez l'activité **Would limit** sur une période représentative, puis passez en mode **Enforce**, qui renvoie HTTP `429` avec `gateway_rate_limit` lorsqu'aucune solution de repli n'est disponible.

- **Dimensionnez les limites à partir du trafic observé.** Basez chaque limite sur le trafic qu'elle couvre et prévoyez une marge pour les pics. Les modifications s'appliquent en quelques secondes, donc resserrez les limites progressivement.

- **Laissez une marge en dessous des quotas du fournisseur.** Dimensionnez les limites de la passerelle par rapport aux quotas du fournisseur partagés par le compte sous-jacent, y compris le trafic en dehors de la passerelle. Des limites de passerelle plus basses peuvent réduire la limitation imposée par le fournisseur, mais les différences de comptabilisation et les requêtes simultanées empêchent de l'éviter entièrement.

- **Accordez aux utilisateurs et agents intensifs des allocations indépendantes.** Une règle d'équipe mutualisée partage son allocation entre le trafic d'équipe correspondant. Utilisez un modèle avec des compteurs par utilisateur lorsque chaque membre a besoin d'une allocation indépendante.

- **Utilisez des limites propres à une cible pour rediriger le trafic excédentaire vers un second fournisseur.** Dans une règle de routage, une limite appliquée à une seule cible peut entraîner le basculement des requêtes vers la cible suivante. Une limite à l'échelle de l'organisation s'applique à toutes les cibles. Les sessions épinglées avec état conservent leur destination, comme décrit dans [Routing](#routing).

- **Comprenez comment les limites sont comptabilisées.** Les limites par minute utilisent une fenêtre glissante de 60 secondes, et les requêtes sont comptabilisées pour chaque règle correspondante. Les jetons sont comptabilisés lorsqu'une réponse est terminée, de sorte que les requêtes simultanées peuvent dépasser une limite de jetons avant que l'application ne soit effective. La correspondance d'équipe suit le comportement de sélection décrit dans [Set budgets](#set-budgets). Une organisation peut avoir jusqu'à 100 règles actives.

- **Utilisez les limites de débit pour le rythme et les budgets pour les totaux.** Les limites de débit restreignent les boucles incontrôlées sur une fenêtre glissante, tandis que les budgets limitent les dépenses sur une journée, une semaine ou un mois. Utilisez les deux pour les charges de travail qui nécessitent un contrôle du trafic et des dépenses totales.

<div class="alert alert-warning">

**Les contrôles des dépenses peuvent échouer en mode ouvert.** Si AI Gateway ne peut pas vérifier un budget ou une limite de débit, il peut autoriser la requête à se poursuivre. La sélection explicite d'équipe et les vérifications de politique d'accès échouent en mode fermé. La recherche automatique d'appartenance à une équipe peut échouer en mode ouvert, autorisant les requêtes sans attribution à une équipe ni application des budgets et limites de débit d'équipe correspondants. Les autres contrôles de correspondance sont toujours vérifiés. Considérez les budgets et les limites de débit de la passerelle comme des garde-fous opérationnels, et utilisez les plafonds de dépenses appliqués côté fournisseur, lorsqu'ils sont disponibles, comme filet de sécurité supplémentaire.

</div>

Pour la configuration des règles et les en-têtes de réponse, consultez [Définir les limites de débit][13].

<!-- vale Datadog.headings = NO -->
## Agents de codage {#coding-agents}
<!-- vale Datadog.headings = YES -->

- **Distribuez les paramètres de manière centralisée.** Diffusez l'URL de base, les en-têtes et l'assistant d'identification via des paramètres gérés ou un outil de gestion des appareils mobiles (MDM), tel que Jamf ou Intune. La gestion centralisée vous permet de mettre à jour ou de restaurer la configuration pour l'ensemble des développeurs.

- **Distribuez l'URL et récupérez les informations d'identification au moment de l'exécution.** Gardez les jetons hors des paramètres d'agent partagés, y compris le `.claude/settings.json` d'un projet. Pour le trafic financé par l'organisation, utilisez un assistant d'identification approuvé, tel que `apiKeyHelper` de Claude Code, pour récupérer les informations d'identification au moment de l'exécution. Le trafic d'abonnement nécessite la configuration de connexion séparée décrite ci-dessous.

- **Envoyez les en-têtes de routage depuis la configuration.** Définissez `x-ai-gateway-provider` ou un modèle `router/<RULE_SLUG>`. Lors de la sélection d'une équipe, définissez également `x-ai-gateway-team`. Utilisez les paramètres d'en-tête du client, tels que `ANTHROPIC_CUSTOM_HEADERS` pour Claude Code ou `http_headers` pour Codex, afin que les requêtes soient acheminées sans que les utilisateurs aient à saisir un préfixe de fournisseur.

- **Autorisez les modèles que l'agent de codage appelle en arrière-plan.** Claude Code utilise un petit modèle de classe Haiku pour les tâches d'arrière-plan telles que les titres de session, et les sous-agents peuvent utiliser un modèle différent de celui sélectionné par l'utilisateur. Accordez l'accès à ces modèles ou configurez les paramètres de modèle du client, tels que `ANTHROPIC_DEFAULT_HAIKU_MODEL`, pour utiliser un modèle approuvé.

- **Ne montrez aux utilisateurs que les modèles qu'ils peuvent appeler.** Utilisez les paramètres de liste de modèles du client pour afficher les modèles approuvés pour chaque utilisateur ou équipe. Vérifiez le format de catalogue du client : une réponse de liste de modèles AI Gateway n'est pas un catalogue de modèles Codex. Consultez [Configurer Codex][14].

- **Préservez le cache d'invite et contrôlez le coût de la session.** Évitez les changements de routage et les solutions de secours qui déplacent une session entre les fournisseurs. Limitez l'effort de raisonnement et désactivez le mode rapide dans les politiques d'accès pour les groupes qui n'en ont pas besoin.

- **Testez chaque interface client avant le déploiement.** Certaines fonctionnalités nécessitent une identité de fournisseur directe et peuvent cesser de fonctionner ou contourner la passerelle lorsqu'un client utilise des identifiants de passerelle. Pour Claude Code, Remote Control et la dictée vocale ne sont pas disponibles avec un identifiant de passerelle, et les sessions Slack et cloud n'utilisent pas la passerelle. Inventoriez les applications de bureau, les systèmes d'exploitation, les sessions à distance et les autres fonctionnalités que les développeurs utilisent, puis vérifiez que chacune achemine le trafic comme prévu.

- **Préservez la connexion au fournisseur pour les fournisseurs accessibles sur abonnement.** Conservez l'identifiant d'abonnement au fournisseur de l'utilisateur dans `Authorization` et envoyez le PAT Datadog dans `dd-application-key`. Suivez la [configuration de l'abonnement pour votre agent de codage][15] afin que les deux identifiants soient fournis et que le rafraîchissement du jeton du fournisseur continue de fonctionner. Les assistants de gestion des identifiants pour l'utilisation facturée via l'API peuvent remplacer la connexion au fournisseur ; n'appliquez pas cette configuration au trafic lié aux abonnements.

- **Conservez un profil de fournisseur direct temporaire pendant la migration.** Donnez aux développeurs un moyen d'utiliser le fournisseur directement tout en passant à la passerelle. Demandez-leur de signaler chaque utilisation, puis supprimez ce chemin lorsque vous bloquez la sortie directe.

<div class="alert alert-info">

**Utilisez des limites de requêtes et de jetons pour le trafic d'abonnement.** Le trafic d'abonnement est exclu des budgets en dollars de la passerelle. Utilisez des limites de requêtes et de jetons avec attribution, confirmez que les fournisseurs d'abonnement sont activés pour votre organisation et vérifiez les quotas et les conditions de facturation du plan du fournisseur.

</div>

Pour la configuration du client, consultez [Connecter des applications][16].

<!-- vale Datadog.headings = NO -->
## Applications et agents {#applications-and-agents}
<!-- vale Datadog.headings = YES -->

- **Nommez le fournisseur ou la règle à chaque appel.** Envoyez `<PROVIDER_SLUG>/<MODEL_ID>` ou `router/<RULE_SLUG>` comme modèle, ou définissez `x-ai-gateway-provider`. Un nom de modèle seul, sans sélection de fournisseur, entraîne une erreur `model_not_found`.

- **Taguez chaque requête avec son application.** Envoyez `x-dd-tag-ml_app: <APPLICATION_NAME>` afin que les spans de la passerelle utilisent le nom de l'application dans Agent Observability au lieu de la valeur par défaut `datadog-ai-gateway`. Ajoutez les autres tags de votre schéma en même temps. Un nom d'application Agent Observability propagé peut également remplacer la valeur par défaut ; un `x-dd-tag-ml_app` explicite est prioritaire.

- **Choisissez où l'instrumentation LLM s'exécute.** Si l'application instrumente déjà les appels LLM, décidez si vous souhaitez conserver à la fois les spans du client et de la passerelle. Pour éviter une instrumentation LLM en double, désactivez l'instrumentation client qui se chevauche pour les appels routés par la passerelle tout en préservant le traçage de l'application. Si vous conservez les deux, propagez le contexte de trace Datadog pour connecter les spans dans une seule trace. La propagation corrèle les spans ; elle ne les déduplique pas. Configurez les rapports d'utilisation et de coût pour éviter de compter un appel deux fois.

- **Traitez les requêtes de longue durée en streaming.** Les appels sans streaming sont soumis aux délais d'expiration de la passerelle et de l'infrastructure. Définissez les délais d'expiration du client pour l'opération complète, y compris les nouvelles tentatives et le basculement vers une solution de secours.

- **Gérez les flux interrompus.** Des événements réseau ou d'infrastructure peuvent interrompre les longs flux. Faites en sorte que les appelants réessayent les requêtes interrompues le cas échéant, et maintenez le travail idempotent dans la mesure du possible.

- **Enregistrez le code d'erreur de la passerelle et l'ID de règle.** Enregistrez `X-Ai-Gateway-Error-Code` et, pour les limites de fréquence, `X-Ai-Gateway-Ratelimit-Id`. Ces informations permettent d'identifier les défaillances de la passerelle et la règle qui a limité une requête. Les erreurs générées par la passerelle avant le début de la réponse incluent l'en-tête error-code, à l'exception des échecs d'authentification. Les réponses d'erreur du fournisseur transmises sans modification n'incluent pas cet en-tête. Les échecs de streaming peuvent arriver sous forme d'événements d'erreur à l'intérieur d'une réponse HTTP `200`. Inspectez les erreurs de flux et les événements de fin ainsi que le statut et les en-têtes HTTP.

- **Utilisez Bits Chat pour faciliter le dépannage.** Posez des questions sur la télémétrie Datadog à laquelle vous pouvez accéder. Incluez la règle de routage, le modèle ou le fournisseur, la plage horaire et le code d'erreur de la passerelle. Suivez les liens vers les données sous-jacentes pour vérifier les résultats.

Pour la corrélation et les diagnostics, consultez [Observer l'activité d'AI Gateway][17] et [Codes d'erreur d'AI Gateway][18].

## Capture de données, sécurité et conformité {#data-capture-security-and-compliance}

<div class="alert alert-warning">

**Restreignez l'accès au contenu capturé.** Les paramètres de capture de données contrôlent ce qu'AI Gateway enregistre ; ils ne restreignent pas qui peut le lire. Les utilisateurs ayant accès aux traces d'Agent Observability peuvent lire les invites et les réponses capturées, sauf si une restriction Data Access Control correspondante s'applique. Configurez et vérifiez les restrictions d'accès pour ces spans avant d'activer Full capture pour les charges de travail sensibles.

</div>

- **Utilisez par défaut Metadata only et restreignez les modifications de capture.** Définissez la capture de données par défaut de l'organisation sur **Metadata only**, puis activez **Full capture** pour les charges de travail examinées avec des filtres par utilisateur, équipe explicitement sélectionnée, modèle, fournisseur ou tag personnalisé. Chaque filtre sélectionné doit correspondre. Lorsque plusieurs remplacements correspondent, **Metadata only** l'emporte. Restreignez `ai_gateway_config_write` et l'autorisation **Edit** de chaque remplacement aux propriétaires approuvés. Pour la capture complète, utilisez [Data Access Control][19] afin de restreindre la visibilité des spans capturés.

- **Utilisez Audit Trail pour examiner les modifications de configuration.** Les détails des événements varient selon l'opération ; ne supposez pas que chaque événement inclut des valeurs complètes avant et après. Utilisez les spans de passerelle dans Agent Observability pour enquêter sur les appels d'inférence individuels. Distinguez l'identité de l'appelant authentifié des noms d'application et des tags personnalisés fournis par l'appelant.

Pour les paramètres de capture et les autorisations, consultez [Security et capture des données][20]. Pour l'audit de configuration, consultez [Audit Trail][21].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/ai_gateway/getting_started/#prerequisites
[2]: /fr/account_management/personal-access-tokens/
[3]: /fr/account_management/service-access-tokens/
[4]: /fr/ai_gateway/access_control/#default-policy
[5]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/ai_gateway_routing_rule
[6]: /fr/ai_gateway/providers/
[7]: /fr/ai_gateway/applications/#authenticate-requests
[8]: /fr/ai_gateway/routing/#session-pinning
[9]: /fr/ai_gateway/routing/
[10]: /fr/ai_gateway/access_control/
[11]: https://www.datadoghq.com/blog/how-datadog-saves-money-by-optimizing-ai-usage/#creating-automated-ai-cost-alerts-and-spending-guardrails-with-datadog
[12]: /fr/ai_gateway/spend_controls/#set-budgets
[13]: /fr/ai_gateway/spend_controls/#set-rate-limits
[14]: /fr/ai_gateway/applications/#configure-codex
[15]: /fr/ai_gateway/providers/#use-subscription-providers
[16]: /fr/ai_gateway/applications/
[17]: /fr/ai_gateway/observability/
[18]: /fr/ai_gateway/troubleshooting/#error-codes
[19]: /fr/ai_gateway/security/#restrict-who-can-view-captured-content
[20]: /fr/ai_gateway/security/#configure-data-capture
[21]: /fr/account_management/audit_trail/
[22]: /fr/ai_gateway/routing/#prompt-fingerprints