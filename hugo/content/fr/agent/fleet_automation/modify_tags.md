---
description: Ajoutez, supprimez et remplacez à distance des tags d'Agent à grande
  échelle avec Fleet Automation.
further_reading:
- link: /getting_started/tagging
  tag: Documentation
  text: Débuter avec les tags
title: Modifier les tags
---
[Fleet Automation][1] peut ajouter, supprimer et remplacer des [tags][2] sur vos Agents à distance. Sélectionnez les Agents cibles par host ou par tag, spécifiez vos modifications de tags et prévisualisez votre déploiement avant que Fleet Automation ne déploie la modification sur l'ensemble de votre parc.

## Prérequis {#prerequisites}

- Agent version 7.82 ou ultérieure. Pour mettre à niveau vos Agents, consultez [Mettre à niveau les Agents][4].
- VM Linux (installées avec le script d'installation ou Ansible Datadog Role) ou VM Windows.
- [Remote Configuration][3] activée pour votre organisation et pour la clé d'API utilisée par vos Agents. Les deux sont activées par défaut.

## Modifier les tags sur plusieurs Agents {#modify-tags-across-multiple-agents}

Modifiez les tags sur de nombreux Agents à la fois pour corriger et uniformiser l'étiquetage dans l'ensemble de votre parc, sans modifier manuellement la configuration de l'Agent sur chaque host.

Lorsqu'un déploiement comporte plusieurs règles de tag, Fleet Automation les applique dans l'ordre, de haut en bas. Une règle ultérieure peut agir sur le résultat d'une règle précédente. Par exemple, une règle {{< ui >}}Replace Tags{{< /ui >}} peut modifier un tag ajouté par {{< ui >}}Add Tags{{< /ui >}}, ou un tag modifié par une règle {{< ui >}}Replace Tags{{< /ui >}} précédente.

1. Dans Fleet Automation, ouvrez l'onglet [{{< ui >}}Configuration{{< /ui >}}][1] et choisissez {{< ui >}}Modify Tags{{< /ui >}}.
1. Définissez le périmètre de la configuration pour les Agents cibles. Filtrez par informations du host ou par tags pour cibler un groupe spécifique.
1. Choisissez les tags à ajouter, supprimer ou remplacer :

    - {{< ui >}}Add Tags{{< /ui >}} : Saisissez les tags à ajouter, tels que `managed_by:fleet`. Utilisez des espaces pour séparer plusieurs tags.
    - {{< ui >}}Remove Tags{{< /ui >}} : Saisissez les tags à supprimer. Au fur et à mesure que vous tapez, des suggestions de tags apparaissent dans la liste déroulante. Utilisez des espaces pour séparer plusieurs tags.
    - {{< ui >}}Replace Tags{{< /ui >}} : Spécifiez un tag existant dans le champ {{< ui >}}Old tag{{< /ui >}}, puis saisissez un {{< ui >}}New tag{{< /ui >}} pour le remplacer.

      Par défaut, l'ancien tag est mis en correspondance en tant que texte brut. Cliquez sur le bouton {{< ui >}}.*{{< /ui >}} pour utiliser des expressions régulières afin de faire correspondre les tags.

      Dans une expression régulière, utilisez `(...)` ou `(?<name>...)` pour définir des groupes de capture, et `${index}` ou `${name}` pour les référencer dans le champ {{< ui >}}New tag{{< /ui >}}. Par exemple, pour renommer les tags `team:` en `owner:` tout en conservant leurs valeurs, saisissez `team:(.*)` comme ancien tag et `owner:${1}` comme nouveau tag.

    {{< img src="agent/fleet_automation/fa_modify_tags.png" alt="L'étape Modify Tags dans Fleet Automation, avec un tag à ajouter et une règle d'expression régulière qui remplace env:p.* par env:prod." style="width:100%;" >}}

    <div class="alert alert-tip">To check how your changes affect a specific Agent, preview its configuration diff in the <strong>Configuration Summary</strong> panel.</div>

1. Examinez le plan de déploiement. Fleet Automation génère un diff de configuration pour chaque Agent concerné afin que vous puissiez vérifier les modifications exactes.
1. Cliquez sur {{< ui >}}Deploy Configuration{{< /ui >}} pour démarrer le déploiement. Suivez la progression depuis la [page Deployments][5].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/fleet/agent-management
[2]: /fr/getting_started/tagging/
[3]: /fr/agent/guide/setup_remote_config
[4]: /fr/agent/fleet_automation/upgrade_agents/
[5]: https://app.datadoghq.com/fleet/deployments