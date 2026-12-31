---
description: Exigez des approbations avant que les modifications des indicateurs de
  fonctionnalité ne soient appliquées dans les environnements de production.
further_reading:
- link: /feature_flags/concepts/scheduled_rollouts
  tag: Documentation
  text: Déploiements planifiés
- link: /feature_flags/concepts/permissions
  tag: Documentation
  text: Autorisations et Access Control
- link: /feature_flags/concepts/environments
  tag: Documentation
  text: Environnements
title: Approbations des Feature Flags
---
## Présentation {#overview}

Les approbations vous aident à contrôler quelles modifications sont apportées aux indicateurs de fonctionnalité et par qui. En plus du [contrôle d'accès granulaire][1], vous pouvez exiger des approbations pour les modifications apportées à certains indicateurs ou environnements de production avant que ces modifications ne prennent effet.

## Exiger des approbations sur un environnement {#require-approvals-on-an-environment}

1. Accédez à [**Feature Flags > Settings > Environments**][2].
2. Sélectionnez l'environnement que vous souhaitez configurer.
3. S'il ne s'agit pas déjà d'un environnement de production, marquez-le comme [environnement de production][3].
4. Activez l'option pour exiger des approbations.

{{< img src="feature_flags/concepts/environment-approvals.png" alt="Boîte de dialogue Edit Environment avec les options Mark as production environment et Require feature flag approval." style="width:65%;" >}}

Une fois les approbations activées, les modifications ultérieures ayant un impact sur le comportement de l'application dans cet environnement nécessitent une approbation avant de pouvoir être appliquées. Les modifications doivent être approuvées par un autre utilisateur disposant d'un accès en écriture sur l'indicateur. Si l'environnement dispose d'[autorisations d'environnement][6], l'approbateur doit également disposer d'un accès Éditeur à l'environnement. Voici quelques exemples de workflows disponibles :

- Activation ou désactivation d'un indicateur
- Modification des règles de ciblage
- Archivage d'un indicateur

## Exiger des approbations sur un indicateur de fonctionnalité {#require-approvals-on-a-feature-flag}

### Nouvel indicateur {#new-flag}

Lors de la création d'un indicateur, activez **Require approval on changes to this flag for all production environments** pour exiger une approbation pour cet indicateur dans chaque environnement de production.

{{< img src="feature_flags/concepts/configure-flag-approvals-on-creation-2.png" alt="Flux de création d'un indicateur de fonctionnalité montrant Approvals and notifications avec l'option Require approval on changes to this flag for all production environments activée." style="width:100%;" >}}

### Indicateur existant {#existing-flag}

<div class="alert alert-info">
L'activation des approbations pour un indicateur existant nécessite <strong>Feature Flag Config Write</strong> et un accès Contributor ou Editor à l'indicateur. La désactivation des approbations nécessite également <strong>Feature Flag Approvals Override</strong>. Cette autorisation permet également à un utilisateur autorisé de passer outre le workflow d'approbation. Pour plus d'informations, consultez <a href="#override-approvals">Passer outre les approbations</a>.
</div>

1. Accédez à la page des détails de votre indicateur.
2. Ouvrez **Settings > Approvals**.
3. Activez **Require approval on changes to this flag for all production environments**.

## Workflow d'approbation {#approval-workflow}

### Soumettre les modifications pour examen {#submit-changes-for-review}

Lorsque vous effectuez une modification nécessitant une approbation, une fenêtre modale **Submit Changes For Review** s'affiche. La fenêtre modale vous invite à :

- Saisir une description de la modification
- Sélectionner un canal de notification (par exemple, Slack ou Microsoft Teams) pour la demande d'approbation

Pour modifier une modification en attente après sa soumission, supprimez-la et soumettez-en une nouvelle.

### Approuver, rejeter ou appliquer {#approve-reject-or-apply}

Les approbateurs voient un diff, une description de la modification et l'environnement concerné. Depuis la demande d'approbation, ils peuvent :

- **Reject** la suggestion de modification
- **Approve** la suggestion de modification sans l'appliquer
- **Approve & apply** la modification en une seule étape

L'approbation d'une suggestion de modification ne l'applique pas. La modification approuvée reste visible sur l'indicateur, et vous pouvez l'appliquer à tout moment après l'approbation.

Si la modification inclut une [heure de début de déploiement planifiée](/feature_flags/concepts/scheduled_rollouts/) qui est déjà passée au moment où un réviseur intervient, le déploiement ne démarre pas automatiquement. Le réviseur voit une bannière d'avertissement, et l'approbation de la modification ouvre une fenêtre modale de confirmation avec les options **Cancel** et **Start Now** au lieu d'approuver immédiatement.

{{< img src="feature_flags/concepts/scheduled-rollouts-approval.png" alt="Fenêtre modale de confirmation pour approuver un déploiement dont l'heure de début est passée" style="width:70%;" >}}

### Appliquer les modifications approuvées {#apply-approved-changes}

Une fois une modification approuvée, appliquez-la lorsque vous êtes prêt à ce qu'elle prenne effet dans l'environnement concerné. Vous n'avez pas besoin de soumettre à nouveau la modification pour examen.

### Passer outre les approbations {#override-approvals}

L'autorisation d'organisation **Feature Flag Approvals Override** sert à deux fins :

- **Indicateurs existants :** Nécessaire pour désactiver les approbations pour un indicateur, en plus de **Feature Flag Config Write** et d'un [accès Contributor ou Editor][1].
- **Contournement du workflow :** Permet aux détenteurs de contourner le workflow d'approbation là où cette option est disponible, afin que les modifications puissent être effectuées sans les étapes habituelles d'examen et d'approbation.

Considérez cette autorisation comme hautement sensible : attribuez-la uniquement aux personnes susceptibles de devoir modifier les exigences d'approbation ou de faire des exceptions à la gouvernance. Les autorisations d'organisation sont accordées via les [rôles Datadog][4]. Pour les autorisations liées aux Feature Flags, consultez [Autorisations et Access Control][1].

## Approbations d'expérimentation {#experiment-approvals}

Les Experiments qui utilisent les Feature Flags de Datadog suivent les exigences d'approbation de l'indicateur et de son environnement. Demandez l'approbation pour lancer une expérience, augmenter le trafic, déployer une variante gagnante ou annuler. Soumettre ou approuver une demande sans l'appliquer laisse le trafic inchangé. Consultez [Experiment Approvals][5] pour connaître les configurations, les autorisations et les instructions prises en charge.

Configurez les exigences d'approbation des indicateurs avant de lier une expérience. Une expérience liée empêche toute modification du paramètre d'approbation de l'indicateur.

## Rechercher les indicateurs avec des approbations en attente {#find-flags-with-pending-approvals}

Sur la page de recherche des Feature Flags, activez le filtre **Pending Approvals** pour afficher les indicateurs dont les modifications sont en attente d'approbation.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/feature_flags/concepts/permissions
[2]: https://app.datadoghq.com/feature-flags/settings/environments
[3]: /fr/feature_flags/concepts/environments/#production-environments
[4]: /fr/account_management/rbac/
[5]: /fr/experiments/approvals/
[6]: /fr/feature_flags/concepts/permissions/#environment-permissions