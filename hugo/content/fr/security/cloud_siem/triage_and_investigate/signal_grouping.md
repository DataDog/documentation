---
description: Ajoutez des signaux associés à un dossier existant au lieu d'ouvrir un
  nouveau dossier pour chaque signal.
further_reading:
- link: /security/notifications/#cases
  tag: Documentation
  text: Créer des dossiers automatiquement avec les règles de notification
- link: /security/cloud_siem/triage_and_investigate/investigate_security_signals/
  tag: Documentation
  text: Enquêter sur les signaux de sécurité
- link: /incident_response/work_management/settings/
  tag: Documentation
  text: Paramètres de Case Management
private: true
title: Regrouper les signaux dans des dossiers
---
<div class="alert alert-info">Le regroupement de signaux est en préversion.</div>

## Présentation {#overview}

Lorsqu'une [règle de notification][1] envoie des signaux de sécurité à un projet de dossier, Datadog crée un dossier pour chaque signal. Si la même détection se déclenche plusieurs fois pour le même utilisateur ou la même adresse IP, vous obtenez des dossiers en double concernant la même activité.

Avec le regroupement de signaux, Datadog recherche d'abord les signaux associés qui sont déjà liés à un dossier. S'il en trouve un, il ajoute le nouveau signal à ce dossier au lieu d'en créer un nouveau.

Le regroupement de signaux comporte deux parties :

- **Les stratégies de regroupement** définissent quand deux signaux sont liés à la même activité. Vous configurez les stratégies de regroupement une fois pour votre organisation.
- **La création automatique de dossiers** utilise les stratégies de regroupement que vous avez configurées pour décider à quel dossier associer un nouveau signal.

Par exemple, une règle de détection regroupée par `@usr.id` se déclenche trois fois en une heure pour le même utilisateur. Sans regroupement, vous obtenez trois dossiers. Avec le regroupement, vous obtenez un dossier avec trois signaux qui y sont associés.

## Stratégies de regroupement {#grouping-strategies}

Une stratégie de regroupement définit quand des signaux sont liés à la même activité.

### Détection répétée {#repeated-detection}

Par défaut, Datadog fournit la stratégie de détection répétée, qui regroupe les signaux ayant tous en commun les éléments suivants :

- Règle de détection
- Version de la règle
- Valeurs de regroupement (par exemple, le même `@usr.id` ou `@network.client.ip`)

Datadog recherche des signaux associés dans une fenêtre temporelle, appelée fenêtre de rétrospection, avant le nouveau signal. Vous pouvez définir la fenêtre de rétrospection sur 1, 6, 24 ou 48 heures. La valeur par défaut est de 24 heures.

<div class="alert alert-info">
  <ul>
    <li>La détection répétée s'applique uniquement aux signaux de détection de logs Cloud SIEM qui ont des valeurs de regroupement. Les signaux sans valeurs de regroupement obtiennent toujours leur propre dossier.</li>
    <li>Une nouvelle version de règle compte comme une détection différente, car elle peut correspondre à des conditions différentes. Les signaux d'avant et d'après une modification de règle ne sont pas regroupés.</li>
  </ul>
</div>

## Activer le regroupement de signaux {#turn-on-signal-grouping}

### Autorisations {#permissions}

| Action                                                | Autorisations requises                       |
|-------------------------------------------------------|--------------------------------------------|
| Afficher les stratégies de regroupement                              | `Security Signals Read`                    |
| Modifier la configuration d'une stratégie de regroupement       | `Signal Grouping Strategies Write`         |
| Afficher les stratégies utilisées par la création automatique de dossiers   | `Cases Read` et `Security Signals Read`   |
| Sélectionner les stratégies utilisées par la création automatique de dossiers | `Cases Write` et `Security Signals Write` |

Consultez [Access Control basé sur les rôles][3] pour plus d'informations.

### Configurer une stratégie de regroupement {#configure-a-grouping-strategy}

1. Dans Datadog, accédez à {{< ui >}}Security{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Grouping Strategies{{< /ui >}}.
1. Ouvrez {{< ui >}}Repeated detection{{< /ui >}} et sélectionnez la fenêtre de rétrospection souhaitée.

### Sélectionner des stratégies pour la création automatique de dossiers {#select-strategies-for-automatic-case-creation}

1. Dans Datadog, accédez à la page [Security cases settings][2] de Cloud SIEM.
1. Sélectionnez les stratégies de regroupement utilisées par la création automatique de dossiers, puis cliquez sur {{< ui >}}Save{{< /ui >}}.

<div class="alert alert-info">
  <ul>
    <li>Si aucune stratégie de regroupement n'est sélectionnée, la création automatique de dossiers crée un dossier pour chaque signal.</li>
    <li>Les stratégies sélectionnées s'appliquent à tous les projets de dossier de votre organisation.</li>
    <li>Les modifications ne s'appliquent qu'aux nouveaux signaux. Les dossiers existants ne sont pas modifiés.</li>
  </ul>
</div>

## Comment Datadog choisit un dossier {#how-datadog-picks-a-case}

Lorsqu'un nouveau signal est envoyé à un projet de dossier, Datadog :

1. Exécute chaque stratégie de regroupement sélectionnée pour trouver les signaux associés.
1. Examine les dossiers de ces signaux associés et conserve ceux qui sont éligibles. Un dossier éligible :
   - se trouve dans le même projet de dossier,
   - a le statut {{< ui >}}Open{{< /ui >}} ou {{< ui >}}In Progress{{< /ui >}},
   - n'est pas archivé, supprimé ou fusionné dans un autre dossier.
1. Ajoute le nouveau signal au dossier éligible le plus récemment mis à jour. S'il n'y en a aucun, Datadog crée un nouveau dossier.

Datadog ajoute également les signaux associés qui ne sont pas encore dans un dossier éligible. Les signaux associés qui sont déjà dans un dossier éligible restent là où ils sont.

Datadog suit ces règles :

- Les dossiers fermés ne sont jamais rouverts. Si le seul dossier associé est fermé, Datadog crée un nouveau dossier.
- Si le nouveau signal est déjà dans un dossier {{< ui >}}Open{{< /ui >}} ou {{< ui >}}In Progress{{< /ui >}}, il reste dans ce dossier.
- Lorsqu'un dossier est plein, Datadog crée un nouveau dossier de débordement. Consultez [Limites](#limits).
- L'ajout d'un signal ne modifie pas le titre, la priorité ou le responsable du dossier.
- Les [Paramètres de rattachement des signaux][4] s'appliquent toujours aux signaux ajoutés à un dossier.

## Limites {#limits}

| Limite | Valeur |
| --- | --- |
| Fenêtre de rétrospection pour les détections répétées | 1, 6, 24 ou 48 heures. |
| Signaux associés par stratégie | Chaque stratégie conserve les 100 signaux associés les plus récents qu'elle trouve dans la fenêtre de rétrospection. |
| Signaux par dossier | Le regroupement de signaux ajoute jusqu'à 100 signaux à un dossier. Lorsqu'un dossier est plein, Datadog crée un nouveau dossier de débordement pour les signaux associés restants. |

La limite de signaux par dossier s'applique uniquement au regroupement de signaux. Vous pouvez toujours ajouter d'autres signaux au dossier par d'autres moyens.

## Comprendre pourquoi un signal a été regroupé {#see-why-a-signal-was-grouped}

Chaque dossier créé ou mis à jour par la création automatique de dossiers possède une entrée dans sa chronologie. L'entrée affiche le signal qui a déclenché la mise à jour, les stratégies de regroupement qui ont été exécutées et ce qu'elles ont trouvé, ainsi que le résultat. Si une stratégie a trouvé plus de signaux associés que sa limite, l'entrée l'indique.

Le résultat est l'un des suivants :

| Résultat | Signification |
| --- | --- |
| Aucune stratégie de regroupement sélectionnée | Datadog a créé un dossier pour le signal. |
| La stratégie ne s'applique pas | Il manque au signal une valeur nécessaire à la stratégie, telle que des valeurs de regroupement ou une version de règle. Datadog a créé un nouveau dossier. |
| Aucun signal associé trouvé | Aucun signal associé n'a été trouvé dans la fenêtre de rétrospection. Datadog a créé un nouveau dossier. |
| Nouveau dossier avec signaux associés | Des signaux associés ont été trouvés, mais aucun ne figurait dans un dossier éligible. Datadog a créé un nouveau dossier et les y a ajoutés. |
| Dossier existant mis à jour | Un signal associé se trouvait dans un dossier éligible. Datadog a ajouté le signal à ce dossier. |
| Le dossier précédent est plein | Le dossier éligible était plein. Datadog a créé un nouveau dossier de débordement pour les autres signaux associés trouvés. |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/security/notifications/rules/
[2]: https://app.datadoghq.com/security/configuration/siem/case-management
[3]: /fr/account_management/rbac/
[4]: /fr/security/cloud_siem/triage_and_investigate/investigate_security_signals/#manage-default-behavior-for-signals-and-security-cases