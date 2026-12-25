---
description: Créez un indicateur de fonctionnalité à partir des variantes, des règles
  de ciblage et des paramètres d'un flag existant.
further_reading:
- link: /feature_flags/concepts/targeting_rules/
  tag: Documentation
  text: Règles de ciblage et filtres
- link: /feature_flags/concepts/permissions/
  tag: Documentation
  text: Autorisations et Access Control
- link: /feature_flags/concepts/flag_history/
  tag: Documentation
  text: Historique des Feature Flags
title: Clonage de Feature Flags
---
Clonez un indicateur de fonctionnalité pour réutiliser sa configuration pour une autre fonctionnalité. Par exemple, utilisez un flag existant comme modèle pour les variantes et les règles de ciblage dans vos environnements.

## Autorisations {#permissions}

Pour cloner un flag dans Datadog, vous avez besoin des [autorisations au niveau de l'organisation][1] suivantes :

- **Feature Flag Config Read**
- **Feature Flag Config Write**
- **Feature Flag Environment Config Read**

Vous devez également être autorisé à consulter le flag source.

Le clone copie les [contrôles d'accès granulaires][4] du flag source, y compris les accès accordés aux utilisateurs, aux comptes de service, aux rôles et aux équipes. Datadog ajoute la personne qui crée le clone en tant qu'**Editor** sur le clone. Si le flag source ne comporte aucune restriction d'accès granulaire, le clone n'en comporte aucune.

## Cloner un flag {#clone-a-flag}

1. Ouvrez la [liste des Feature Flags][2].
2. Ouvrez le menu d'actions du flag et sélectionnez **Clone**.

   {{< img src="feature_flags/concepts/clone-flag-from-overview.png" alt="Vue d'ensemble des Feature Flags avec le menu d'actions d'un flag ouvert et l'option Clone mise en surbrillance." style="width:100%;" >}}

   Sinon, ouvrez la page de détails du flag, cliquez sur les points de suspension (**...**) à côté de **Implementation** et sélectionnez **Clone**.

   {{< img src="feature_flags/concepts/clone-flag-from-details.png" alt="Page de détails de l'indicateur de fonctionnalité avec le menu d'actions ouvert à côté de Implementation et l'option Clone mise en surbrillance." style="width:100%;" >}}

3. Saisissez un nom pour le clone. Datadog génère une clé de flag à partir du nom. Pour personnaliser la clé, cliquez sur l'icône en forme de crayon à côté de celle-ci et confirmez votre modification. La clé ne doit pas appartenir à un flag actif et elle ne peut pas être modifiée après sa création. Pour réutiliser la clé d'un flag archivé, confirmez lorsque vous y êtes invité.
4. Examinez les variantes, les règles de ciblage et la variante par défaut pour chaque environnement. Seuls le nom et la clé sont modifiables dans cette boîte de dialogue.
5. Cliquez sur **Clone flag**.

Datadog ouvre la page des détails du flag cloné. Le clone démarre désactivé dans chaque environnement. Examinez sa configuration avant de l'activer. Son [historique des versions][3] identifie le flag source par sa clé.

## Configuration copiée {#copied-configuration}

Le clone copie la configuration suivante du flag source :

| Configuration | Paramètres copiés |
|---------------|-----------------|
| Variantes | Type de variante, noms, clés, valeurs et schéma JSON, s'ils sont définis. |
| Paramètres du flag | Description, tags, canal de distribution du SDK, durée de vie temporaire ou permanente et paramètre d'approbation. |
| Paramètres d'environnement | Règles de ciblage dans l'ordre d'évaluation, variantes par défaut et remplacements de variantes pour chaque environnement. |
| Déploiements | Configurations de déploiement progressif et canary, y compris les étapes de déploiement et les métriques de garde-fou. |
| Notifications | Canaux de notification. |
| Autorisations | Contrôles d'accès granulaires pour les utilisateurs, les comptes de service, les rôles et les équipes. La personne qui crée le clone reçoit également un accès **Editor**. |

Les remplacements de variantes copiés prévalent sur les règles de ciblage et les variantes par défaut, comme c'est le cas sur le flag source.

## Déploiements, planifications et expérimentations {#rollouts-schedules-and-experiments}

- **Les déploiements progressifs et les canaris** sont copiés sans leur progression ni leurs heures de début planifiées. Démarrez-les depuis la page de détails du flag cloné.
- **Les règles de ciblage planifiées** perdent leurs heures de début planifiées et prennent effet lorsque vous activez le clone dans leur environnement.
- **Les expérimentations A/B et leurs règles de groupe témoin** ne sont pas copiées.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/feature_flags/concepts/permissions/#organization-level-permissions
[2]: https://app.datadoghq.com/feature-flags
[3]: /fr/feature_flags/concepts/flag_history/
[4]: /fr/feature_flags/concepts/permissions/#granular-access-on-individual-flags