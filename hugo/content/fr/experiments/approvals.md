---
description: Exiger une validation avant de démarrer une expérience, d'augmenter le
  trafic, de déployer une variante gagnante ou d'annuler. Configurez les autorisations
  des demandeurs et des réviseurs.
further_reading:
- link: /experiments/plan_and_launch_experiments/
  tag: Documentation
  text: Planifier et lancer des expériences
- link: /feature_flags/concepts/approvals/
  tag: Documentation
  text: Approbations de Feature Flags
- link: /feature_flags/concepts/permissions/
  tag: Documentation
  text: Autorisations et Access Control pour les Feature Flags
title: Approbations des expériences
---
## Présentation {#overview}

Utilisez les approbations d'expérience pour exiger une validation avant de démarrer une expérience, d'augmenter le trafic, de déployer une variante gagnante ou d'annuler. Les expériences qui utilisent des Feature Flags de Datadog suivent les exigences d'approbation définies pour leur flag et leur environnement. L'interface utilisateur appelle également une demande d'approbation une *suggestion*.

<div class="alert alert-info">Soumettre une demande ou l'approuver sans l'appliquer ne modifie pas le trafic. L'application de la demande effectue l'action avec les paramètres examinés.</div>

## Prérequis {#prerequisites}

- Utilisez une expérience A/B standard avec **Datadog Feature Flags**. Pour la configuration, consultez [Plan and Launch Experiments][4].
- [Exiger des approbations][1] sur le flag pour les environnements de production, ou sur l'environnement de l'expérience. Si l'un ou l'autre paramètre est activé, l'expérience nécessite une approbation. La désactivation d'un paramètre ne désactive pas l'autre. Configurez les approbations de flag avant de lier une expérience, car une expérience liée empêche toute modification de ce paramètre.
- Donnez aux demandeurs et aux réviseurs les autorisations listées dans la section [Permissions][5]. Les Notifications ne donnent pas accès.

## Configurations prises en charge {#supported-configurations}

- Les approbations d'expérience ne sont pas prises en charge pour les déploiements canary, les bandits ou les expériences avec une randomisation gérée en externe.
- Les demandes de démarrage nécessitent des démarrages immédiats et un trafic fixe, sans étapes progressives ou en pause, sans actions de garde-fou automatisées ni actions de conservation des données APM.
- Les augmentations de trafic et les déploiements de gagnants nécessitent un trafic actif et fixe. Le flag doit être activé sans variante forcée, et l'expérience ne peut pas utiliser d'actions de garde-fou automatisées ni d'actions de conservation des données APM. Les demandes de déploiement de la variante gagnante ne peuvent pas prévoir d'arrêt planifié du trafic. Une durée d'analyse planifiée est prise en charge.
- Les augmentations de trafic ne peuvent pas modifier le ciblage ou la répartition relative des variantes. Les diminutions de trafic et les modifications arbitraires apportées aux expériences en cours ne sont pas prises en charge.
- L'annulation prend également en charge les configurations de trafic progressives et en pause.

Les métriques secondaires qui évaluent la santé de l'expérience sont prises en charge. Elles sont distinctes des actions de garde-fou automatisées.

## Soumettre une demande {#submit-a-request}

1. Ouvrez l'expérience et choisissez une action :

   | Action | Par où commencer | Effet lors de l'application |
   |---|---|---|
   | Démarrer | [Créez un brouillon][4], configurez-le et cliquez sur {{< ui >}}Preview Experiment Setup{{< /ui >}}. | Démarre l'expérience pour la durée configurée. |
   | Augmenter le trafic | Modifiez l'exposition au trafic dans les paramètres de ciblage et de randomisation. | Augmente l'exposition tout en préservant le ciblage et la répartition relative des variantes. |
   | Déployer un gagnant | Ouvrez {{< ui >}}Propose Decision for Approval{{< /ui >}} et choisissez la variante gagnante. | Met fin à l'expérience et sert la variante gagnante selon les règles de ciblage et l'exposition au trafic vérifiées, sans nécessairement l'appliquer à tout le trafic. |
   | Annuler | Ouvrez {{< ui >}}Propose Decision for Approval{{< /ui >}} et sélectionnez {{< ui >}}Cancel experiment due to a bug or configuration issue{{< /ui >}}. | Supprime la règle de ciblage de l'expérience et la marque comme annulée. Les autres règles du flag et la variante par défaut déterminent quelle variante est servie. |

2. Examinez les paramètres proposés et leur effet sur le flag. Pour une demande de démarrage, vérifiez également la durée et toute modification apportée à l'activation du flag ou aux substitutions de variantes. Une substitution de variante impose une seule variante.
3. Décrivez la modification, sélectionnez au moins un destinataire de notification et cliquez sur {{< ui >}}Submit for Review{{< /ui >}}.

Après avoir soumis la demande, son statut est **Pending**. Une demande de démarrage laisse l'expérience à l'état de brouillon. Les autres demandes laissent l'expérience en cours inchangée.

## Examiner et appliquer {#review-and-apply}

1. Ouvrez la demande depuis sa notification, la page de l'expérience ou celle du flag.
2. Examinez le demandeur, la description, l'environnement et les modifications proposées.
3. Sélectionnez {{< ui >}}Approve{{< /ui >}} pour approuver sans appliquer, {{< ui >}}Approve & Apply{{< /ui >}} pour effectuer les deux actions, ou {{< ui >}}Reject{{< /ui >}} pour rejeter la demande.
4. Pour appliquer une demande approuvée, sélectionnez {{< ui >}}Apply Changes{{< /ui >}} ou, pour une demande de démarrage, {{< ui >}}Start Experiment{{< /ui >}}.

Les demandeurs ne peuvent pas approuver leurs propres demandes à moins de disposer de **Feature Flag Approvals Override**. Avec cette autorisation, sélectionnez {{< ui >}}Override & Apply{{< /ui >}} pour continuer sans l'approbation d'un autre réviseur. La dérogation nécessite toujours l'accès à l'expérience et au flag et ne peut pas appliquer de modifications non prises en charge ou contradictoires.

Après avoir appliqué la demande, vérifiez que le statut de l'expérience et les paramètres de trafic correspondent aux paramètres examinés. Pour une demande de démarrage, la durée configurée commence lorsque vous l'appliquez.

Par exemple, considérez une expérience qui expose 20 % du trafic correspondant à ses règles de ciblage, réparti équitablement entre deux variantes. Une demande d'augmentation de l'exposition à 40 % maintient l'exposition à 20 %, même après qu'un réviseur a sélectionné {{< ui >}}Approve{{< /ui >}}. L'application de la demande approuvée porte l'exposition à 40 % et maintient la répartition 50/50 des variantes.

### Statuts des demandes {#request-statuses}

| Statut | Signification | Trafic modifié par cette demande ? |
|---|---|---|
| Pending | En attente d'examen. | Non |
| Approved | Approuvée mais en attente d'application. | Non |
| Applied | L'action examinée a pris effet. | Oui, comme décrit dans la section [Soumettre une demande](#submit-a-request). |
| Rejected | Un réviseur a refusé la demande. | Non |
| Withdrawn | Une demande en attente a été supprimée à l'aide de {{< ui >}}Delete suggestion{{< /ui >}} sur la page de l'expérience ou de {{< ui >}}Discard{{< /ui >}} dans la barre latérale d'examen. | Non |
| Discarded | Une demande approuvée a été supprimée à l'aide de {{< ui >}}Discard{{< /ui >}} dans la barre latérale d'examen avant d'être appliquée. | Non |

Pour modifier une demande en attente ou approuvée, sélectionnez {{< ui >}}Discard{{< /ui >}} ou {{< ui >}}Delete suggestion{{< /ui >}}, puis soumettez une nouvelle demande. L'abandon supprime la demande, pas l'expérience. Les demandes en attente et approuvées bloquent les modifications contradictoires jusqu'à ce que quelqu'un les applique ou les supprime. Les réviseurs peuvent également rejeter les demandes en attente. Vous ne pouvez pas abandonner une demande appliquée.

## Autorisations {#permissions}

Les utilisateurs ont besoin à la fois des [autorisations d'organisation][2] et d'un accès à l'expérience et à l'indicateur de fonctionnalité.

Le workflow nécessite ces autorisations d'organisation de base, ainsi qu'un accès en lecture à la fois à l'expérience et au flag :

- `product_analytics_experiments_read`
- `feature_flag_config_read`
- `feature_flag_environment_config_read`
- `feature_flag_config_write`

Chaque action nécessite également l'accès indiqué dans le tableau suivant. Configurez l'accès aux flags sous [{{< ui >}}Settings{{< /ui >}} > {{< ui >}}Permissions{{< /ui >}}][3] et l'accès aux expériences sous {{< ui >}}Experiment actions{{< /ui >}} > {{< ui >}}Permissions{{< /ui >}}.

| Action | Autorisation d'organisation supplémentaire | Accès aux expériences | Accès aux indicateurs de fonctionnalité |
|---|---|---|---|
| Soumettre une demande ou appliquer une demande approuvée | `product_analytics_experiments_write` | Éditeur | Contributeur ou Éditeur |
| Approuver la demande d'un autre utilisateur sans l'appliquer ou la rejeter | Aucun | Lecteur | Éditeur |
| Approuver et appliquer la demande d'un autre utilisateur | `product_analytics_experiments_write` | Éditeur | Éditeur |
| Abandonner votre propre demande en attente ou approuvée | None | Viewer | Contributor ou Editor |
| Abandonner la demande en attente ou approuvée d'un autre utilisateur | None | Viewer | Editor |
| Passer outre et appliquer votre propre demande | `product_analytics_experiments_write` et `feature_flag_approvals_override` | Editor | Contributor ou Editor |

`feature_flag_approvals_override` permet également d'approuver ou de rejeter une demande sans disposer de l'accès Editor aux indicateurs. Cela ne remplace pas les autorisations de base ni les autorisations nécessaires pour appliquer une modification d'expérience.

La configuration des exigences d'approbation sur un environnement nécessite `feature_flag_environment_config_write`.

### Autoriser la soumission mais pas l'approbation {#allow-submission-but-not-approval}

Accordez les autorisations de base, `product_analytics_experiments_write`, l'accès **Editor** aux expériences et l'accès **Contributor** à un indicateur restreint. N'accordez pas l'accès **Editor** aux indicateurs ni `feature_flag_approvals_override` par l'intermédiaire d'un rôle, d'une équipe ou d'une attribution directe.

Un utilisateur avec cette configuration peut soumettre des demandes et appliquer des demandes approuvées, mais ne peut pas les approuver ni les rejeter. Un indicateur sans restriction n'applique pas cette séparation.

## Dépannage {#troubleshooting}

- **Les paramètres d'approbation ne peuvent pas être modifiés** : une expérience liée empêche les modifications au niveau de l'indicateur. Les demandes en attente ou les expériences actives avec du trafic approuvé peuvent bloquer les modifications d'environnement. Résolvez les demandes ou terminez ou annulez les expériences concernées via leur workflow d'approbation avant de réessayer.
- **La demande est obsolète ou entre en conflit avec une autre** : actualisez la page et examinez l'expérience, l'indicateur et la demande à l'origine du conflit. Appliquez ou abandonnez une demande approuvée, ou rejetez ou abandonnez une demande en attente. Abandonnez et soumettez à nouveau une demande dont les paramètres examinés ne sont plus valides.
- **L'action d'un autre utilisateur n'est pas visible** : actualisez la page ou rouvrez la demande.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/feature_flags/concepts/approvals/
[2]: /fr/account_management/rbac/
[3]: /fr/feature_flags/concepts/permissions/#granular-access-on-individual-flags
[4]: /fr/experiments/plan_and_launch_experiments/
[5]: #permissions