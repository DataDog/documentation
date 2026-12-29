---
aliases:
- /fr/feature_flags/history
description: Suivez et gérez l'historique de vos indicateurs de fonctionnalité
further_reading:
- link: /getting_started/feature_flags/
  tag: Documentation
  text: Prise en main de Feature Flags
- link: /feature_flags/
  tag: Documentation
  text: En savoir plus sur Feature Flags
- link: /change_tracking/change_types/feature_flags/
  tag: Documentation
  text: Suivre les modifications de Feature Flags
title: Historique des Feature Flags
---
## Présentation {#overview}

L'historique des indicateurs vous permet de suivre les modifications et de conserver une piste d'audit de vos indicateurs de fonctionnalité Datadog au fil du temps. Savoir qui a modifié quoi peut être utile pour la gouvernance et le dépannage de comportements inattendus dans votre application. Vous pouvez consulter l'historique d'indicateurs individuels ou accéder à une vue globale de toutes les modifications d'indicateurs dans votre organisation.

## Historique d'un indicateur individuel {#individual-flag-history}

Lorsque vous consultez un indicateur de fonctionnalité individuel, la section {{< ui >}}Version history{{< /ui >}} de la barre latérale affiche toutes les modifications apportées à cet indicateur spécifique. 

- Sélectionnez un onglet d'environnement pour afficher les modifications dans un environnement particulier.
- Sélectionnez {{< ui >}}View diff{{< /ui >}} pour afficher une vue comparative d'une modification spécifique.

{{< img src="/feature_flags/flag_history-2.png" alt="Panneau d'historique pour un indicateur de fonctionnalité unique" style="width:100%;" >}}

## Historique global des indicateurs {#global-flag-history}

Accédez à {{< ui >}}Feature Flags{{< /ui >}} > [{{< ui >}}Global Flag History{{< /ui >}}][1] pour afficher toutes les modifications d'indicateurs de votre organisation dans une vue unique.

- Utilisez le filtre {{< ui >}}Environment{{< /ui >}} pour afficher les modifications dans un environnement particulier ou dans tous les environnements.
- Utilisez le filtre {{< ui >}}Feature Flag{{< /ui >}} pour afficher les modifications d'un indicateur spécifique.
- Utilisez le filtre de plage de dates pour restreindre les résultats à une période spécifique.
- Sélectionnez {{< ui >}}See Changes{{< /ui >}} pour afficher une vue comparative d'une modification spécifique.

{{< img src="/feature_flags/flag_history_global-2.png" alt="Vue de l'historique global des indicateurs" style="width:100%;" >}}

## Consulter les modifications d'indicateurs parallèlement aux performances des services {#view-flag-changes-alongside-service-performance}

Lorsque le ciblage, le déploiement ou le statut d'un indicateur change dans un environnement, Datadog envoie un événement à [Change Tracking][2]. Ces événements apparaissent sur les chronologies Change Tracking des services concernés. Utilisez-les pour vérifier si une modification d'indicateur correspond à un pic d'erreurs ou de latence. Consultez [Suivre les modifications des Feature Flags][3].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/feature-flags/global-history
[2]: /fr/change_tracking/
[3]: /fr/change_tracking/change_types/feature_flags/