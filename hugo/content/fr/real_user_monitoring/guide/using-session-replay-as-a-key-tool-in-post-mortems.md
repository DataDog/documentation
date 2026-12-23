---
description: Tirez parti de Session Replay pour l'analyse post-mortem afin de reproduire
  visuellement les erreurs et de documenter efficacement les enquêtes sur les incidents.
further_reading:
- link: https://www.datadoghq.com/blog/analyze-user-experience-frustration-signals-with-rum/
  tag: blog
  text: Détecter les difficultés des utilisateurs avec Datadog Frustration Signals
- link: https://docs.datadoghq.com/notebooks/
  tag: Documentation
  text: Notebooks
title: Utiliser Session Replay comme outil clé dans les post-mortems
---
## Présentation {#overview}

Session Replay comble le fossé entre l'analyse utilisateur et la reproduction visuelle des erreurs. Ce guide présente un exemple de la manière dont les développeurs peuvent tirer parti de Session Replay comme aide visuelle pour documenter les post-mortems.

## Utiliser RUM pour identifier l'étendue d'un problème utilisateur {#use-rum-to-identify-how-widespread-a-user-issue-is}

Dans cet exemple, nous avons remarqué qu'un grand nombre d'utilisateurs se plaignaient de rencontrer un problème en cliquant sur le bouton {{< ui >}}Checkout{{< /ui >}}. Après avoir examiné le [dashboard des signaux de frustration RUM][1], nous avons confirmé dans RUM Explorer que ce type d'erreur s'était produit près de 3 000 fois en une seule semaine :

{{< img src="real_user_monitoring/guide/using-session-replay-in-post-mortems/identify-widespread-user-issue-1.png" alt="Utiliser RUM pour déterminer combien de fois un type d'erreur s'est produit en une semaine" style="width:100%;">}}

## Regarder le problème utilisateur dans un Session Replay {#watch-the-user-issue-in-a-session-replay}
Après avoir ouvert une session à partir de la requête ci-dessus, nous pouvons regarder un Session Replay pour voir cette erreur se produire et observer ce que les utilisateurs ont fait avant et après :

{{< img src="real_user_monitoring/guide/using-session-replay-in-post-mortems/watch-user-issue.png" alt="Examiner l'expérience de l'utilisateur face au problème dans un Session Replay" style="width:100%;">}}

## Partager dans un notebook {#share-to-a-notebook}
Pour garantir que les autres membres de l'équipe enquêtant sur ce problème puissent voir ce contexte, nous pouvons partager ce Session Replay particulier dans un notebook via le bouton de partage :

{{< img src="real_user_monitoring/guide/using-session-replay-in-post-mortems/share-to-notebook.png" alt="Partager la vidéo Session Replay en l'enregistrant dans un notebook de post-mortem" style="width:60%;">}}

En envoyant le Session Replay dans un notebook, nous pouvons ajouter des commentaires, analyser d'autres données de télémétrie de cet incident et documenter notre post-mortem.

**Remarque** : un modèle pour les notebooks de post-mortem est disponible [ici][2].

## Documenter le post-mortem {#documenting-the-post-mortem}
Après avoir partagé l'enregistrement dans un notebook, nous pouvons commencer à documenter l'enquête.

{{< img src="real_user_monitoring/guide/using-session-replay-in-post-mortems/document-the-post-mortem.png" alt="Dans Notebooks, ajoutez du contexte sur le comportement visible dans l'enregistrement, incluez des graphiques appropriés ou taguez les parties prenantes dans un commentaire" style="width:100%;">}}

Nous pouvons ajouter du contexte sur le comportement visible dans l'enregistrement et intégrer des graphiques appropriés pour représenter au mieux le problème, comme le nombre total d'utilisateurs affectés.

De plus, en ajoutant un commentaire dans Notebooks, nous pouvons taguer les parties prenantes qui devraient y jeter un œil. Dans ce cas, nous avons tagué le chef de produit responsable de cette fonctionnalité pour confirmer qu'un correctif a été ajouté au backlog.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/blog/analyze-user-experience-frustration-signals-with-rum/
[2]: https://app.datadoghq.com/notebook/template/7/postmortem-ir-xxxx-outage-name