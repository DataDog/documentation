---
description: Créez des compétences réutilisables qui fournissent à Bits AI et aux
  agents IA externes des connaissances et des instructions propres au domaine de l'organisation.
further_reading:
- link: /bits_ai/bits_chat/
  tag: Documentation
  text: Bits Chat
- link: /actions/agents/
  tag: Documentation
  text: Bits Agent Builder
- link: /mcp_server/
  tag: Documentation
  text: Datadog MCP Server
title: Bibliothèque de compétences
---
## Présentation {#overview}

Utilisez la bibliothèque de compétences pour définir des connaissances du domaine et des instructions réutilisables pour les agents IA. Les compétences donnent aux agents un contexte spécifique à la tâche sans que vous ayez à répéter les mêmes informations dans chaque invite.

Par exemple, créez une compétence qui décrit le processus de réponse aux incidents d'une organisation, les conventions de propriété de service ou les exigences pour résumer une enquête.

Les compétences fonctionnent avec [Bits Chat][1], [Bits Agent Builder][2], l'application Datadog pour Slack et des agents externes tels que Claude Code, Codex et Cursor qui se connectent via le [Datadog MCP Server][3].

## Créer une compétence {#create-a-skill}

Créez une compétence directement dans la bibliothèque de compétences, ou demandez à Bits Chat d'en créer une pour vous.

### Créer une compétence dans la bibliothèque de compétences {#create-a-skill-in-the-skills-library}

1. Ouvrez la [{{< ui >}}Skills Library{{< /ui >}}][4] dans Datadog.
2. Créez une compétence ou importez un fichier `SKILL.md` existant.
3. Saisissez un nom et un ID de compétence. L'ID de compétence est la commande à barre oblique qui appelle la compétence. Par exemple, une compétence avec l'ID `my-skill` est appelée avec `/my-skill`. Vous ne pouvez pas modifier l'ID de compétence après avoir créé la compétence.
4. Ajoutez les connaissances du domaine et les instructions que l'agent doit suivre.
5. Sélectionnez la visibilité de la compétence :
    - **Private** : Gardez la compétence privée.
    - **Shared** : Partagez la compétence avec tout le monde dans votre organisation Datadog.
6. Enregistrez la compétence.

Utilisez des instructions ciblées et donnez à la compétence un nom descriptif. Un nom clair rend la compétence plus facile à découvrir et à invoquer avec une commande slash.

### Créer une compétence avec Bits Chat {#create-a-skill-with-bits-chat}

Demandez à Bits Chat de créer une compétence :

```text
Create a new Skills Library skill
```

Pour créer une compétence à partir du contexte d'une conversation Bits Chat existante, saisissez :

```text
Turn this conversation into a skill
```

Vous pouvez également créer une compétence à partir d'un fil de discussion Slack existant. Dans le fil de discussion, saisissez :

```text
@Datadog turn this conversation into a skill
```

## Modifier une compétence {#edit-a-skill}

Vous pouvez modifier les compétences partagées et les compétences privées que vous avez créées. La modification nécessite l'autorisation MCP Write. Pour plus de détails, consultez la section [Autorisations](#permissions).

1. Ouvrez la [{{< ui >}}Skills Library{{< /ui >}}][4] dans Datadog.
2. Sélectionnez la compétence, puis ouvrez sa page de détails.
3. Mettez à jour le nom, la description, les tags ou les instructions de la compétence.
4. Cliquez sur {{< ui >}}Save Changes{{< /ui >}}.

Le créateur d'une compétence peut également modifier sa visibilité entre **Private** et **Shared** sur la page de détails.

L'ID d'une compétence ne peut pas être modifié après la création de la compétence, afin que les références à la compétence et à sa commande à barre oblique continuent de fonctionner. Pour utiliser un ID différent, [clonez la compétence](#clone-a-skill) ou créez-en une nouvelle.

Bits Chat peut mettre à jour les compétences privées que vous avez créées. Pour modifier une compétence partagée, utilisez la Skills Library.

## Cloner une compétence {#clone-a-skill}

Clonez une compétence pour en créer une copie privée. Par exemple, clonez une compétence pour lui donner un ID de compétence différent, ou pour personnaliser une compétence partagée sans modifier l'originale.

1. Ouvrez la [{{< ui >}}Skills Library{{< /ui >}}][4] dans Datadog.
2. Sélectionnez la compétence, puis ouvrez sa page de détails.
3. Cliquez sur l'icône d'engrenage, puis sélectionnez {{< ui >}}Clone{{< /ui >}}.
4. Saisissez un nom et un ID de compétence pour la copie. Par défaut, la copie utilise le nom original avec `(copy)` ajouté et l'ID de compétence original avec `-copy` ajouté.
5. Cliquez sur {{< ui >}}Clone{{< /ui >}}.

La copie s'ouvre en tant que compétence privée que vous avez créée. Pour la partager avec votre organisation, définissez sa visibilité sur **Shared**.

## Autorisations {#permissions}

Pour utiliser la Skills Library, votre rôle doit disposer des autorisations suivantes :

| Action | Autorisations requises |
|--------|----------------------|
| Afficher les compétences | **MCP Read** |
| Créer, modifier, cloner ou supprimer des compétences | **MCP Read** et **MCP Write** |
| Modifier **Enable for you** | **MCP Read** |
| Modifier **Enable for your organization** | **MCP Read** et soit **Bits Settings Org Write**, soit **Org Management** |

Les utilisateurs disposant du {{< ui >}}Datadog Standard Role{{< /ui >}} ont **MCP Read** et **MCP Write** par défaut, y compris l'autorisation de modifier **Enable for you**. Les utilisateurs disposant du {{< ui >}}Datadog Admin Role{{< /ui >}} peuvent également modifier **Enable for your organization**. Pour les rôles personnalisés, [mettez à jour le rôle][5] afin d'ajouter les autorisations requises.

La visibilité d'une compétence contrôle également qui peut y accéder :

Les compétences dont la visibilité est définie sur - **Private** ne sont visibles que par leur créateur. Seul le créateur peut les modifier ou les supprimer.
Les compétences dont la visibilité est définie sur - **Shared** sont visibles par tout le monde dans l'organisation. Tout utilisateur disposant des autorisations requises peut les modifier ou les supprimer.
- Seul le créateur d'une compétence peut modifier sa visibilité.

## Configurer les paramètres de compétence {#configure-skill-settings}

Ouvrez le [{{< ui >}}Skills Library{{< /ui >}}][4] et sélectionnez une compétence. Utilisez les paramètres de disponibilité pour contrôler quels produits peuvent la découvrir :

| Paramètre | Produits |
|---------|----------|
| **Enable for you** | Rend la compétence disponible pour vous dans Bits Chat, l'application Datadog pour Slack et les agents externes que vous connectez via le Datadog MCP Server. Les compétences que vous créez sont activées pour vous par défaut. Les autres compétences sont désactivées jusqu'à ce que vous les activiez. |
| **Enable for your organization** | Rend une compétence partagée disponible dans les investigations de Bits AI SRE et dans Bits Code, ainsi que pour les agents externes qui s'authentifient auprès de Datadog avec un compte de service. Les compétences partagées sont désactivées pour l'organisation par défaut. |

Les paramètres personnels et d'organisation sont indépendants. La modification d'un paramètre ne modifie pas l'autre. Les compétences privées ne disposent que du paramètre **Enable for you**.

## Utiliser une compétence dans Bits Chat {#use-a-skill-in-bits-chat}

Pour rendre une compétence disponible dans Bits Chat :

1. Ouvrez le [{{< ui >}}Skills Library{{< /ui >}}][4] et sélectionnez la compétence.
2. Activez {{< ui >}}Enable for you{{< /ui >}}.

Une fois que vous avez activé une compétence, Bits Chat l'utilise automatiquement lorsqu'elle est pertinente pour une requête.

Invoquez explicitement une compétence en saisissant sa commande slash dans la conversation :

```text
/my-skill
```

Vous pouvez inclure un contexte supplémentaire dans le même message ou poursuivre la conversation après avoir invoqué la compétence.

## Utiliser une compétence dans Bits Agent Builder {#use-a-skill-in-bits-agent-builder}

Dans la configuration de l'agent, sélectionnez chaque compétence dont l'agent a besoin. L'agent charge automatiquement les compétences sélectionnées.

La sélection d'une compétence dans la configuration d'un agent la rend disponible pour cet agent, indépendamment de votre paramètre **Enable for you**.

Pour invoquer explicitement une compétence au cours d'une conversation, saisissez sa commande slash :

```text
/my-skill
```

Pour plus d'informations sur la création et le test d'agents, consultez [Bits Agent Builder][2].

## Utiliser une compétence dans Slack {#use-a-skill-in-slack}

Avant d'appeler une compétence dans Slack, activez **Enable for you** sur la page de détails de la compétence.

Après avoir connecté l'application Datadog pour Slack, mentionnez `@Datadog` et ajoutez la commande slash de la compétence :

```text
@Datadog /my-skill
```

Ajoutez tous les détails spécifiques à la tâche après la commande.

## Utiliser des compétences avec un agent externe {#use-skills-with-an-external-agent}

Les agents IA externes qui se connectent via le Datadog MCP Server peuvent découvrir et charger des compétences depuis la bibliothèque de compétences.

Le Datadog MCP Server fournit les outils suivants :

- `list_datadog_skills()` : Liste les compétences disponibles pour l'agent.
- `load_datadog_skill()` : Charge une compétence sélectionnée dans le contexte de l'agent.

Un workflow typique d'agent externe est :

1. Connectez l'agent au Datadog MCP Server.
2. Découvrez les compétences disponibles avec `list_datadog_skills()` ou MCP Resources.
3. Chargez la compétence nécessaire pour la tâche avec `load_datadog_skill()`.
4. Demandez à l'agent d'effectuer la tâche en utilisant les instructions et les connaissances chargées.

Pour les instructions de connexion, consultez la documentation [Datadog MCP Server][3].

## Disponibilité {#availability}

La bibliothèque de compétences est disponible dans Bits Chat, Bits Agent Builder, Slack et les agents externes qui se connectent via le Datadog MCP Server.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/bits_ai/bits_chat/
[2]: /fr/actions/agents/
[3]: /fr/mcp_server/
[4]: https://app.datadoghq.com/actions/skills
[5]: /fr/account_management/rbac/?tab=datadogapplication#update-a-role