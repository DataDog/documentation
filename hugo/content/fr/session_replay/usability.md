---
algolia:
  tags:
  - usability
  - usability issue detection
  - ux friction
  - detect issues
aliases:
- /fr/product_analytics/usability/
description: Détectez les frictions dans les sessions des utilisateurs réels et obtenez
  une liste classée des problèmes d'utilisabilité, chacun étayé par les relectures
  de session qui l'illustrent.
disable_toc: false
further_reading:
- link: /session_replay/
  tag: Documentation
  text: Session Replay
- link: /product_analytics/charts/funnel_analysis/
  tag: Documentation
  text: Analyse d'entonnoirs
- link: /account_management/rbac/permissions/
  tag: Documentation
  text: Autorisations de contrôle d'accès basé sur les rôles
title: Usability Issue Detection
---
{{< callout url="https://www.datadoghq.com/product-preview/usability-issue-detection/" header="Rejoignez la Preview !">}}
Usability Issue Detection est en Preview. Remplissez le formulaire pour demander l'accès.
{{< /callout >}}

## Présentation {#overview}

Usability Issue Detection examine les relectures de session que vous choisissez et repère les endroits où les utilisateurs rencontrent des frictions. Elle regroupe les résultats dans une liste classée de problèmes. Chaque problème inclut un niveau de gravité, une catégorie, des exemples de relectures de session illustrant le problème, ainsi qu'une analyse étape par étape des actions de l'utilisateur. Un problème reflète une friction rencontrée par l'utilisateur, telle que des tentatives répétées, un blocage, une attente ou l'abandon d'une tâche inachevée.

La détection des problèmes d'utilisabilité est disponible pour les clients de Session Replay qui utilisent Real User Monitoring (RUM) ou Product Analytics. Elle fonctionne avec les enregistrements de session sur navigateur et sur mobile.

Chaque problème détecté appartient à l'une des catégories suivantes :

Catégorie | Signification | Exemple
---|---|---
Broken action | Une action effectuée par l'utilisateur n'a eu aucun effet, a échoué ou a produit un résultat incorrect. | Un utilisateur clique sur **Add to cart**, mais le nombre d'articles dans le panier ne change pas et aucune erreur n'apparaît.
Blocked and disabled states | Un contrôle dont l'utilisateur avait besoin était indisponible, sans aucune indication sur la manière de l'activer. | Le bouton **Continue** sur un formulaire d'inscription reste désactivé, et rien sur la page n'indique quel champ est manquant.
Missing feedback | L'utilisateur ne pouvait pas savoir ce qui s'était passé, pourquoi, ni quoi faire ensuite. | Un utilisateur enregistre son profil, ne voit aucune confirmation et clique sur **Save** trois fois de plus.
Waiting and responsiveness | Un délai ou un ralentissement dans l'interface a perturbé l'utilisateur. | Les résultats de recherche mettent plusieurs secondes à s'afficher sans indicateur de chargement, ce qui pousse l'utilisateur à soumettre à nouveau la recherche.
Discoverability and affordance | L'utilisateur n'a pas pu trouver une commande ou déterminer ce qui était cliquable. | Un utilisateur clique à plusieurs reprises sur l'image d'un produit en attendant un agrandissement, mais l'image n'est pas interactive.
Workflow inefficiency | Terminer une tâche nécessitait des étapes évitables ou obligeait l'utilisateur à refaire un travail déjà accompli. | Revenir en arrière pour modifier l'adresse de livraison efface les détails de paiement que l'utilisateur avait déjà saisis.
Navigation | L'utilisateur a atterri là où il ne le souhaitait pas ou a dû faire un détour pour reprendre sa tâche. | Un lien **Back** sur une page produit renvoie l'utilisateur à la page d'accueil au lieu de ses résultats de recherche.

Chaque problème a également un niveau de gravité :

- **Blocking** : L'utilisateur n'a pas pu terminer sa tâche.
- **Disruptive** : L'utilisateur a terminé sa tâche, mais avec un effort ou un délai important.
- **Minor** : L'utilisateur a remarqué la friction, mais cela a eu peu d'effet sur sa tâche.

## Prérequis {#prerequisites}

- **Session Replay** : Activez [Session Replay][1] pour votre application. Datadog analyse les relectures de session pour détecter les frictions.
- **RUM ou Product Analytics** : Activez soit [Real User Monitoring][2], soit [Product Analytics][3] pour la même application.
- **Autorisation** : Pour démarrer une analyse ou trier les problèmes, les utilisateurs ont besoin de l'autorisation `session_replay_analysis_write`. Cette autorisation est incluse dans les rôles Standard et Admin de Datadog. Les rôles personnalisés ne l'incluent pas par défaut. Les administrateurs peuvent l'accorder aux rôles personnalisés via le [contrôle d'accès basé sur les rôles][4].

## Démarrer une analyse {#start-an-analysis}

Vous pouvez démarrer une analyse à partir de quatre endroits. Chacun ouvre la boîte de dialogue {{< ui >}}Detect Usability Issues{{< /ui >}}. Si vous partez de filtres de recherche, d'une relecture ou d'un entonnoir, la boîte de dialogue présélectionne les sessions correspondantes. Vous pouvez ensuite confirmer le périmètre et lancer l'analyse.

### Depuis la recherche de Session Replay {#from-session-replay-search}

1. Accédez à [{{< ui >}}Session Replay{{< /ui >}} > {{< ui >}}Search Recordings{{< /ui >}}][5].
1. Filtrez la liste des relectures sur les sessions que vous souhaitez analyser. Vous pouvez filtrer par attributs de session, tels que le pays ou l'appareil, et par les actions des utilisateurs, comme visiter une vue puis cliquer sur un bouton.
1. Sélectionnez {{< ui >}}Detect issues{{< /ui >}}.

{{< img src="session_replay/usability/search-entry-point.png" alt="La page de recherche de Session Replay avec le bouton Detect issues mis en surbrillance sous les filtres de session." style="width:100%;" >}}

### Depuis la page Usability {#from-the-usability-page}

1. Accédez à [{{< ui >}}Session Replay{{< /ui >}} > {{< ui >}}Usability{{< /ui >}}][6].
1. Sélectionnez {{< ui >}}Detect Issues{{< /ui >}}.
1. Dans la boîte de dialogue, utilisez {{< ui >}}Start from{{< /ui >}} pour choisir les sessions à analyser. Vous pouvez partir des filtres appliqués sur la page Search Recordings, ou des sessions dans un entonnoir ou un lancement Product Analytics enregistré.
1. Si vous le souhaitez, modifiez les filtres pour affiner davantage les sessions.

{{< img src="session_replay/usability/usability-entry-point.png" alt="La page Usability avec le bouton Detect Issues mis en surbrillance." style="width:100%;" >}}

### Depuis une relecture {#from-a-replay}

1. Ouvrez une relecture de session.
1. Mettez la relecture en pause sur la vue que vous souhaitez analyser.
1. Sélectionnez {{< ui >}}Detect issues for this view{{< /ui >}}.

{{< img src="session_replay/usability/replay-entry-point.png" alt="Une relecture de session en pause avec le bouton Detect issues for this view mis en surbrillance sur le lecteur." style="width:100%;" >}}

### Depuis un entonnoir Product Analytics {#from-a-product-analytics-funnel}

1. Créez un [graphique en entonnoir][7].
1. Sélectionnez une étape dans le graphique en entonnoir pour ouvrir le panneau d'analyse de conversion.
1. Sous {{< ui >}}Usability issues{{< /ui >}}, sélectionnez {{< ui >}}Usability Analysis{{< /ui >}}.

La boîte de dialogue s'ouvre avec les étapes de l'entonnoir définies comme filtres de session.

{{< img src="session_replay/usability/funnel-entry-point.png" alt="Un graphique en entonnoir avec le panneau d'analyse de conversion ouvert et le bouton Usability Analysis mis en surbrillance sous Usability issues." style="width:100%;" >}}

## Choisir ce qu'il faut analyser {#choose-what-to-analyze}

La boîte de dialogue {{< ui >}}Detect Usability Issues{{< /ui >}} demande deux choses : quelles sessions analyser et quelle partie de chaque session examiner.

### Sessions {#sessions}

La boîte de dialogue affiche la plage horaire et le nombre de sessions correspondantes. Si la boîte de dialogue s'ouvre sur l'étape du périmètre de l'analyse, sélectionnez {{< ui >}}Edit filters{{< /ui >}} pour modifier les sessions. Les modifications de filtre s'appliquent uniquement à cette analyse et ne modifient pas la page depuis laquelle vous avez commencé.

- **Filter for sessions with attributes** : affinez les sessions par utilisateur, environnement, temps passé, nombre d'actions ou tout autre attribut de session.
- **Where users did** : choisissez les vues consultées et les actions effectuées par les utilisateurs, dans l'ordre. Par exemple, les utilisateurs qui ont consulté `/cart`, puis cliqué sur **Checkout**.
- **Also analyze dropped-off sessions** : inclut les sessions qui ont commencé la première étape mais n'ont pas terminé la dernière. Cette option s'applique lorsque vous choisissez plus d'une étape. Les utilisateurs qui rencontrent des difficultés partent souvent en cours de route, c'est pourquoi de nombreux problèmes apparaissent dans ces sessions.

Pour obtenir les meilleurs résultats, visez plus de 100 sessions correspondantes. Si trop peu de sessions correspondent, la boîte de dialogue affiche {{< ui >}}Too few to analyze{{< /ui >}}. Élargissez la période ou supprimez les filtres pour inclure plus de sessions.

Une fois les sessions définies, sélectionnez {{< ui >}}Next{{< /ui >}}.

{{< img src="session_replay/usability/edit-filters.png" alt="La boîte de dialogue Detect Usability Issues avec des filtres de session, deux étapes et l'option d'inclure les sessions abandonnées sélectionnée." style="width:100%;" >}}

### Périmètre de l'analyse {#analysis-scope}

Choisissez quelle partie de chaque session analyser. Un périmètre plus restreint permet d'examiner de plus près la partie du parcours qui vous intéresse et de trouver moins de problèmes sans rapport.

- **Find issues anywhere in the session** : analyse chaque vue de chaque session. Utilisez cette option pour détecter le plus large éventail de problèmes. C'est l'option par défaut lorsque vous n'avez pas sélectionné d'étapes.
- **Find issues after user visited** `<FIRST_STEP>` : analyse les vues que les utilisateurs traversent le plus souvent entre votre première et votre dernière étape. Pour les sessions abandonnées, elle analyse à partir de la première étape jusqu'à ce que l'utilisateur quitte ces vues. Cette option apparaît lorsque vous sélectionnez plus d'une étape, et est l'option par défaut dans ce cas.
- **Find issues on specific views** : analyse uniquement les vues que vous sélectionnez, comme la page de paiement.

{{< img src="session_replay/usability/analysis-scope.png" alt="L'étape Analysis scope de la boîte de dialogue Detect Usability Issues, avec trois options de périmètre et le bouton Analyze sessions." style="width:100%;" >}}

### Exécuter l'analyse {#run-the-analysis}

**Remarque** : Usability Issue Detection est gratuit pendant Preview. La facturation commence à la fin de Preview.

Sélectionnez {{< ui >}}Analyze sessions{{< /ui >}} pour commencer.

Une analyse s'exécute en arrière-plan et prend quelques minutes. Une fois l'analyse lancée, la page Usability s'ouvre avec un filtre sur votre analyse et une barre de progression. Les problèmes apparaissent au fur et à mesure que l'analyse les confirme, et vous pouvez quitter la page pendant qu'elle s'exécute.

## Voir les problèmes {#view-issues}

L'onglet {{< ui >}}Issues Found{{< /ui >}} de la page Usability répertorie les problèmes détectés. Chaque carte affiche le titre, la vue, la gravité et la catégorie du problème. Elle montre également combien de relectures contiennent le problème et combien ont expiré. Survolez une catégorie pour voir sa définition.

Les problèmes sont divisés en deux listes :

- **Needs triage** : problèmes que personne dans votre équipe n'a examinés.
- **Triaged** : problèmes marqués par votre équipe et problèmes dont toutes les relectures ont expiré. Utilisez le filtre {{< ui >}}Status{{< /ui >}} pour n'afficher qu'un seul statut de tri.

Utilisez les filtres pour restreindre la liste par gravité, nom de vue, catégorie de problème ou analyse. Le filtre {{< ui >}}Analysis{{< /ui >}} n'affiche que les problèmes d'une seule exécution. Triez par {{< ui >}}Most severe{{< /ui >}} pour voir les problèmes ayant le plus d'impact en premier.

{{< img src="session_replay/usability/issues-list.png" alt="L'onglet Issues Found, avec les listes Needs triage et Triaged et les boutons de tri d'une carte de problème mis en évidence." style="width:100%;" >}}

### Détails du problème {#issue-details}

Sélectionnez un problème pour ouvrir ses détails, qui incluent :

- **Identification du problème**
  - **Titre et description** : Un résumé de la friction et de son effet sur l'utilisateur.
  - **Catégorie** : l'une des catégories répertoriées dans la section [Overview](#overview).
  - **Nom de la vue** : La page ou la vue où le problème se produit.
- **Impact et priorité**
  - **Gravité** : Blocking, Disruptive ou Minor.
  - **Portée** : Le nombre d'utilisateurs affectés au cours des 30 derniers jours. Datadog masque ce champ lorsqu'il ne peut pas calculer la portée d'un problème.
- **Enquête**
  - **Exemple de session** : Une relecture de session qui montre le problème, avec le lecteur réglé au moment où il se produit.
  - **Liste des sessions et détail des étapes** : Sessions présentant le même problème, accompagnées d'un détail horodaté des actions de l'utilisateur. Sélectionnez une étape pour accéder à ce moment dans la relecture.
  - **Erreurs associées** : Une erreur liée, lorsqu'une erreur est associée au problème.

{{< img src="session_replay/usability/issue-details.png" alt="Panneau de détails d'un problème affichant la description, un exemple de relecture de session, la liste des sessions et le détail des étapes." style="width:100%;" >}}

## Trier les problèmes {#triage-issues}

Triez chaque problème afin que votre équipe puisse distinguer les nouvelles frictions des problèmes déjà traités. Sur une carte de problème ou dans les détails du problème, sélectionnez l'une des options suivantes :

- **Real issue** : le problème est réel et mérite d'être corrigé.
- **Won't fix** : le problème est réel, mais votre équipe ne prévoit pas de le corriger.
- **Not real** : le problème n'est pas réel ou ne nécessite aucune action. Datadog utilise ces commentaires pour améliorer la détection future.

Un problème trié passe de {{< ui >}}Needs triage{{< /ui >}} à {{< ui >}}Triaged{{< /ui >}}. Pour annuler une décision, sélectionnez {{< ui >}}Undo{{< /ui >}} sur le problème dans la liste {{< ui >}}Triaged{{< /ui >}}.

Si une analyse ultérieure détecte à nouveau un problème, Datadog ajoute les nouvelles sessions au problème existant au lieu d'en créer un doublon.

## Historique de l'analyse {#analysis-history}

L'onglet {{< ui >}}History{{< /ui >}} répertorie les exécutions d'analyse précédentes depuis chaque point d'entrée. Pour chaque exécution, il affiche le périmètre utilisé par l'analyse, le nombre de problèmes trouvés, le statut, l'auteur de l'exécution et la date à laquelle elle a été effectuée. Utilisez le filtre {{< ui >}}Status{{< /ui >}} pour restreindre la liste.

Depuis une exécution, vous pouvez :

- Sélectionnez {{< ui >}}View Issues{{< /ui >}} pour ouvrir l'onglet {{< ui >}}Issues Found{{< /ui >}} filtré sur cette analyse.
- Ouvrez le menu de l'exécution et sélectionnez {{< ui >}}Rerun Usability Analysis{{< /ui >}} pour l'exécuter à nouveau avec le même périmètre.
- Pour une exécution lancée depuis un tunnel, ouvrez le menu de l'exécution et sélectionnez {{< ui >}}View funnel{{< /ui >}}.

{{< img src="session_replay/usability/history.png" alt="L'onglet History répertorie les exécutions d'analyse, avec le bouton View Issues et le menu ouvert d'une exécution mis en surbrillance." style="width:100%;" >}}

## Rétention des données {#data-retention}

Datadog conserve les problèmes détectés pendant 15 mois.

Chaque problème est lié aux relectures de session qui le montrent. Les relectures de session ont une [période de rétention par défaut de 30 jours][8]. Une fois qu'une relecture expire, elle n'apparaît plus dans la liste des sessions du problème. Lorsque toutes les relectures d'un problème ont expiré, Datadog supprime le problème de {{< ui >}}Needs triage{{< /ui >}} et l'affiche dans {{< ui >}}Triaged{{< /ui >}} avec une étiquette {{< ui >}}Expired{{< /ui >}}. Si une analyse ultérieure détecte à nouveau le problème, il revient dans {{< ui >}}Needs triage{{< /ui >}} avec les nouvelles relectures.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/session_replay/
[2]: /fr/real_user_monitoring/
[3]: /fr/product_analytics/
[4]: /fr/account_management/rbac/permissions/
[5]: https://app.datadoghq.com/rum/replay/sessions/
[6]: https://app.datadoghq.com/rum/replay/usability
[7]: /fr/product_analytics/charts/funnel_analysis/
[8]: /fr/data_security/data_retention_periods/