---
description: Utilisez Product Analytics et Session Replay ensemble pour identifier
  pourquoi les utilisateurs abandonnent vos tunnels de conversion et vérifier les
  correctifs.
further_reading:
- link: https://docs.datadoghq.com/real_user_monitoring/session_replay/
  tag: Documentation
  text: Session Replay
- link: https://docs.datadoghq.com/product_analytics/
  tag: Documentation
  text: Product Analytics
title: Diagnostiquer les abandons dans les tunnels avec Session Replay
---
## Présentation {#overview}

Les tunnels de conversion montrent où les utilisateurs abandonnent, mais pas toujours pourquoi. La cause profonde peut être un problème de mise en page, une superposition tierce ou un problème de rendu sur certains appareils. Ce sont des problèmes qui n'apparaissent pas dans les logs d'erreurs et qui sont difficiles à reproduire sans réunir exactement les mêmes conditions.

Ce guide présente un workflow pour diagnostiquer les abandons dans un tunnel en combinant [Product Analytics][1] avec [Session Replay][2]. Product Analytics permet de déterminer qui abandonne, tandis que Session Replay vous montre exactement ce qu'ils ont rencontré.

## Repérer la baisse dans Product Analytics {#spot-the-drop-in-product-analytics}

Dans cet exemple, un tunnel dans Product Analytics suit chaque étape d'une page de destination de campagne : page de destination, clic sur le CTA, achèvement du flux et conversion.

{{< img src="real_user_monitoring/session_replay/guides/spot-the-drop.png" alt="Un graphique de tunnel dans Product Analytics montrant le taux de conversion passant d'environ 60 % à 35 % sur une période de cinq jours à l'étape de la page de destination" style="width:100%;" >}}

Au cours des cinq derniers jours, la conversion de la page de destination à l'étape du CTA est passée d'environ 60 % à 35 %. Les étapes suivantes sont stables, ce qui isole le problème : les utilisateurs quittent la page de destination sans cliquer sur le bouton.

## Segmenter pour isoler les utilisateurs concernés {#segment-to-isolate-the-affected-population}

Segmentez le tunnel par type d'appareil et par région pour identifier une tendance.

{{< img src="real_user_monitoring/session_replay/guides/shopist-dropoffs.png" alt="Un graphique de tunnel segmenté par type d'appareil montrant une conversion stable sur ordinateur, parallèlement à une baisse significative chez les utilisateurs de mobiles et de tablettes à l'étape de la page de destination" style="width:100%;" >}}

La conversion sur ordinateur est inchangée. La baisse se concentre parmi les utilisateurs de mobiles et de tablettes dans une seule région de l'UE. Cela définit une cohorte bien délimitée, mais le tunnel seul ne peut pas expliquer ce que ces utilisateurs ont rencontré sur la page.

## Examiner les sessions concernées dans Session Replay {#watch-the-affected-sessions-in-session-replay}

Depuis le tunnel, accédez directement aux sessions de la cohorte concernée dans Session Replay. Avant de regarder des replays, vérifiez les sessions signalées par des clics morts et des clics de rage [signaux de frustration][3] — ils indiquent où des frictions peuvent se produire.

{{< img src="real_user_monitoring/session_replay/guides/affected-sessions.png" alt="Un enregistrement dans Session Replay sur un appareil mobile montrant la page de destination d'un détaillant de meubles où une bannière de consentement aux cookies recouvre le bouton d'appel à l'action principal" style="width:100%;" >}}

Dans cet exemple, le replay montre le bouton CTA caché sous une bannière de consentement aux cookies déclenchée par une réglementation régionale sur la confidentialité. L'utilisateur lit la page, ne ferme pas la bannière, ne voit aucune étape suivante claire et part. Quelques replays supplémentaires confirment cette tendance, et aucun ne révèle d'erreur ni de problème de performance. Il s'agit d'un problème purement visuel — invisible pour la télémétrie et impossible à reproduire sans réunir exactement les mêmes conditions liées à l'appareil et à la région.

Pour les sessions plus longues où la cause profonde n'est pas immédiatement claire, les résumés de replay générés par IA peuvent faire ressortir les points de friction clés sans avoir à regarder le replay complet.

## Partager les éléments de preuve et vérifier le correctif {#share-the-evidence-and-verify-the-fix}

Partagez un lien de replay horodaté au moment exact où la bannière recouvre le CTA. Cela fournit à l'équipe d'ingénierie un rapport concret et reproductible plutôt qu'un vague constat de baisse du taux de conversion.

Une fois le correctif déployé, surveillez le même tunnel pour confirmer que les taux de clics de la cohorte concernée reviennent à leur niveau de référence.

## Workflow reproductible pour diagnostiquer les tunnels {#repeatable-workflow-for-funnel-diagnosis}

Utilisez ce workflow chaque fois que les résultats d'un tunnel évoluent et que la cause n'est pas immédiatement claire :

1. Détectez la baisse dans Product Analytics et identifiez l'étape affectée.
2. Segmentez le tunnel par appareil, région, navigateur ou autres attributs pour identifier les utilisateurs concernés.
3. Regardez les sessions de la cohorte concernée dans Session Replay.
4. Identifiez la cause profonde à partir de ce que vous observez dans les sessions.
5. Partagez le replay avec l'équipe responsable du correctif, puis vérifiez le rétablissement dans le même tunnel.

Cette approche s'applique à différents types de tunnels :

- **Prise en main** : Les utilisateurs abandonnent à l'étape « connectez votre première intégration ». Les replays montrent qu'ils rencontrent une fenêtre modale présentant des autorisations qu'ils ne comprennent pas et ferment l'onglet au lieu d'accorder l'accès.
- **Paiement** : Le taux de finalisation chute sur un navigateur spécifique. Les replays révèlent que l'iframe d'un fournisseur de paiement ne se charge pas, laissant apparaître un formulaire vide sans message d'erreur.
- **Adoption de la fonctionnalité** : Une nouvelle fonctionnalité stagne après son lancement. Les replays montrent que les utilisateurs ouvrent la fonctionnalité, tombent sur un état vide sans indication et la referment immédiatement.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/product_analytics/
[2]: /fr/session_replay/
[3]: /fr/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=browser