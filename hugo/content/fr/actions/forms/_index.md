---
description: Créez des formulaires pour recueillir des entrées, analyser les réponses
  et déclencher des automatisations.
further_reading:
- link: https://www.datadoghq.com/blog/datadog-forms
  tag: Blog
  text: Transformez les retours en actions au sein de votre organisation d'ingénierie
    avec Datadog Forms
- link: https://www.datadoghq.com/blog/datadog-forms-sheets-developer-feedback/
  tag: Blog
  text: Transformez les retours d'expérience des développeurs en informations opérationnelles
    avec Datadog Forms et Sheets
title: Forms
---
## Présentation {#overview}

Les formulaires Datadog vous permettent de recueillir des entrées, d'analyser les réponses et de déclencher des automatisations dans Datadog. Les formulaires et leurs réponses peuvent être partagés au sein de votre organisation, vous permettant de recueillir et d'analyser des données avec votre équipe.

Quelques façons d'utiliser les formulaires :
- Créez la structure des services à partir de modèles prédéfinis.
- Sondez les retours d'expérience des ingénieurs dans un portail développeur interne (IDP).
- Créez des demandes de service et des [éléments de travail][1] pour les équipes de sécurité, de plateforme ou IT directement à partir des réponses aux formulaires des employés.

## Créer un formulaire {#create-a-form}

Sur la page [Forms][2], cliquez sur {{< ui >}}New Form{{< /ui >}}. La page **Build a form with Bits Chat** s'ouvre avec un champ de saisie.

1. Décrivez le formulaire que vous souhaitez créer. Pour utiliser l'un des exemples de prompts qui défilent dans le champ, appuyez sur **Tab**. Pour utiliser l'un des prompts suggérés listés sous le champ, cliquez dessus. Soumettez ensuite votre prompt.
1. Votre formulaire s'ouvre directement dans l'éditeur de formulaire avec [Bits Chat][3], où vous pouvez continuer à décrire les modifications pour affiner le formulaire.
1. Cliquez sur {{< ui >}}Publish{{< /ui >}} ou {{< ui >}}Publish Changes{{< /ui >}} pour rendre le formulaire disponible aux répondants.

Vous pouvez également demander à Bits Chat de créer un formulaire depuis n'importe où dans Datadog. Ou utilisez un assistant de codage IA connecté au Datadog MCP Server. Consultez [Créer et gérer des formulaires avec MCP](#create-and-manage-forms-with-mcp).

Pour démarrer un formulaire d'une autre manière, sous **Get started in other ways**, sélectionnez l'une des options suivantes. Chacune vous dirige directement vers l'éditeur de formulaire, où vous pouvez nommer votre formulaire et ajouter ou modifier des composants.

{{< tabs >}}
{{% tab "Blueprint" %}}
Les blueprints sont des formulaires de démarrage pour des cas d'utilisation courants, préchargés avec des exemples de questions. Certains blueprints incluent une automatisation préconfigurée. Les blueprints disponibles incluent Developer Experience Survey, IDP Feedback, Work Management Service Request, Report an Incident, Bug Report, On-Call Escalation, Post-Incident Review, et plus encore.

1. Sélectionnez {{< ui >}}View Blueprints{{< /ui >}} et parcourez les modèles disponibles.
1. Sélectionnez un modèle. L'éditeur de formulaire s'ouvre avec les champs du modèle et, si elle est incluse, son automatisation.
1. Pour personnaliser davantage votre formulaire, consultez [Form components][4].
1. Cliquez sur {{< ui >}}Publish{{< /ui >}} ou {{< ui >}}Publish Changes{{< /ui >}} pour rendre le formulaire disponible aux répondants.


[4]: /fr/actions/forms/components/
{{% /tab %}}

{{% tab "Importation" %}}
Vous pouvez importer un formulaire existant à partir d'un fichier PDF ou JSON.

1. Sélectionnez {{< ui >}}Import a form{{< /ui >}}. Une boîte de dialogue d'importation s'ouvre.
1. Choisissez une source et suivez les instructions. L'éditeur de formulaire s'ouvre avec les champs importés.
1. Pour personnaliser davantage votre formulaire, consultez [Form components][4].
1. Cliquez sur {{< ui >}}Publish{{< /ui >}} ou {{< ui >}}Publish Changes{{< /ui >}} pour rendre le formulaire disponible aux répondants.


[4]: /fr/actions/forms/components/
{{% /tab %}}

{{% tab "Partir de zéro" %}}
1. Sélectionnez {{< ui >}}Start from scratch{{< /ui >}}. Un formulaire vide s'ouvre dans l'éditeur de formulaire.
1. Pour ajouter un composant, cliquez sur {{< ui >}}Add Component{{< /ui >}}, ou dans le panneau {{< ui >}}Fields{{< /ui >}}, cliquez sur l'icône plus **+**. Consultez [Form components][4] pour obtenir la liste complète des types de composants et leurs options.
1. Cliquez sur {{< ui >}}Publish{{< /ui >}} ou {{< ui >}}Publish Changes{{< /ui >}} pour rendre le formulaire disponible aux répondants.

[4]: /fr/actions/forms/components/
{{% /tab %}}
{{< /tabs >}}

Pour prévisualiser ou partager votre formulaire :
1. Cliquez sur {{< ui >}}Preview{{< /ui >}} pour afficher le formulaire tel qu'il apparaît aux répondants.
1. Cliquez sur {{< ui >}}Share{{< /ui >}} pour copier le lien du formulaire ou configurer les options de partage.

## Personnaliser les pages de début et de fin {#customize-start-and-end-pages}

Les formulaires peuvent inclure une page de début affichée avant la première question, et une page de fin affichée après qu'un répondant a soumis le formulaire. Personnalisez le titre et le message sur les deux pages. Par défaut, les formulaires n'incluent pas de page de début, et la page de fin affiche un message de confirmation générique.

Pour ajouter ou personnaliser une page de début ou de fin :
1. Depuis la page [Forms][2], cliquez sur un formulaire pour l'ouvrir dans l'éditeur.
1. Dans le panneau {{< ui >}}Pages{{< /ui >}}, cliquez sur {{< ui >}}Start Page{{< /ui >}} ou {{< ui >}}End Page{{< /ui >}}. Si aucune page de début n'existe, cliquez sur l'icône plus **+** pour en ajouter une.
1. Modifiez le titre et le message.
1. Cliquez sur {{< ui >}}Publish{{< /ui >}} ou {{< ui >}}Publish Changes{{< /ui >}} pour appliquer vos modifications.

## Form settings {#form-settings}

Depuis la page [Forms][2], cliquez sur un formulaire pour l'ouvrir dans l'éditeur. Dans l'en-tête de l'éditeur, cliquez sur l'icône en forme de roue dentée <i class="icon-cog-2"></i> pour accéder aux paramètres suivants :

| Setting | Description |
|---------|-------------|
| Accepting Responses | Définissez le formulaire comme actif ou inactif. Lorsqu'il est inactif, le formulaire n'accepte pas de nouvelles réponses. Vous pouvez également définir une date de fin pour fermer automatiquement le formulaire à une date précise. Uniquement disponible pour les formulaires publiés. |
| Anonymous Responses | Lorsque cette option est activée, les adresses e-mail des répondants ne sont pas enregistrées. |
| Manage Permissions | Configurez qui peut afficher et modifier le formulaire, et qui peut consulter les réponses soumises. Consultez [Manage access](#manage-access). |
| Clone Form | Créez une copie du formulaire. |
| Import Form | Importez des champs depuis un fichier PDF ou JSON dans le formulaire actuel. |
| Export Form (JSON) | Téléchargez le formulaire sous forme de fichier JSON. |

Pour plus d'informations sur la gestion des réponses, consultez [Réponses aux formulaires][5].

## Partager un formulaire {#share-a-form}

Pour configurer le partage d'un formulaire :
1. Depuis la page [Forms][2], cliquez sur un formulaire.
1. Cliquez sur {{< ui >}}Share{{< /ui >}}.

Les options de partage suivantes sont disponibles :

{{% collapse-content title="Partager au sein de Datadog" level="h3" expanded=false %}}
Partagez le formulaire avec des utilisateurs ou des équipes de votre organisation Datadog.

Ajoutez des utilisateurs individuels ou des équipes en tant que destinataires. Activez {{< ui >}}Notify added teammates{{< /ui >}} pour envoyer une notification et ajoutez éventuellement un message personnalisé. Les équipes sont notifiées dans leur canal Slack configuré ou par e-mail ; les utilisateurs individuels sont notifiés par e-mail.

Sous {{< ui >}}Add to Dashboard{{< /ui >}}, utilisez le menu déroulant pour ajouter le formulaire à un dashboard existant ou pour créer un dashboard.

Activez le commutateur {{< ui >}}Add to IDP Self-Service Actions{{< /ui >}} pour afficher le formulaire dans le catalogue [Self-Service Actions][6]. Il s'agit d'un emplacement central où les équipes de plateforme et d'infrastructure publient des outils que le reste de l'organisation peut découvrir et utiliser.
{{% /collapse-content %}}

{{% collapse-content title="Partager avec des utilisateurs externes" level="h3" expanded=false %}}
Partagez le formulaire avec des utilisateurs en dehors de votre organisation Datadog. Vous pouvez configurer une date d'expiration d'accès pour chaque option de partage et créer plusieurs configurations de partage avec des paramètres et des dates d'expiration différents.

Les options suivantes sont disponibles :

- **Individus spécifiques** : Ajoutez des destinataires par adresse e-mail individuelle. Par exemple, `alice@example.com` et `bob@example.com`.
- **Domaine d'entreprise** : Partagez avec toute personne disposant d'un domaine e-mail spécifique. Par exemple, `*@yourcompany.com`.
- **Anyone with a link** : générez un lien que n'importe qui peut utiliser pour accéder au formulaire après avoir vérifié son adresse e-mail.
{{% /collapse-content %}}

{{% collapse-content title="Partager dans Slack" level="h3" expanded=false %}}
Publiez un formulaire dans un canal Slack afin que votre équipe puisse y répondre sans quitter Slack.

Pour partager un formulaire dans Slack :
1. Invitez l'application Datadog dans le canal Slack. Pour les étapes de configuration, consultez l'[intégration Slack][7].
1. Dans le canal, exécutez `/dd` et sélectionnez {{< ui >}}Share a Form{{< /ui >}}.
1. Recherchez le formulaire par son nom, puis sélectionnez-le.
1. Cliquez sur {{< ui >}}Send to Channel{{< /ui >}}.

Vous pouvez également coller un lien de formulaire, tel que `https://app.datadoghq.com/forms/<FORM_ID>`, dans un canal incluant l'application Datadog. Datadog affiche un aperçu du lien sous forme de carte de formulaire.

Datadog publie une carte avec le titre et la description du formulaire. Les répondants cliquent sur {{< ui >}}Fill Out{{< /ui >}} pour remplir le formulaire dans une fenêtre modale Slack, ou sur {{< ui >}}Open in Datadog{{< /ui >}} pour le remplir dans le navigateur.

{{< img src="/actions/forms/slack_form_link.png" alt="Un aperçu d'un lien de formulaire dans Slack, affichant le titre du formulaire, le type de réponse et les boutons Fill Out et Open in Datadog" style="width:90%;" >}}

**Remarque** : le partage d'un formulaire n'est pas pris en charge dans les messages directs.

#### Formulaires devant être remplis dans Datadog {#forms-that-must-be-completed-in-datadog}

Tous les champs ne peuvent pas être affichés dans une fenêtre modale Slack. Les éléments suivants ne sont pas disponibles dans Slack :

- Composants de classement
- Listes déroulantes utilisant des [options dynamiques][8]
- [Champs conditionnels][9]
- Composants de cases à cocher avec un nombre minimal ou maximal de sélections

Si seuls des champs facultatifs sont affectés, le formulaire peut toujours être rempli dans Slack et Datadog avertit que `Some fields aren't available in Slack and won't appear in the fill-out modal.` ces champs n'apparaissent pas dans la modale.

Si un champ **obligatoire** est affecté, ou si le formulaire est trop volumineux pour une modale Slack, le formulaire ne peut pas être rempli dans Slack. Datadog vous demande de confirmer avec {{< ui >}}Share Anyway{{< /ui >}}, puis publie la carte avec uniquement {{< ui >}}Open in Datadog{{< /ui >}}.

Les formulaires qui n'acceptent plus de réponses ne peuvent pas être partagés.
{{% /collapse-content %}}

Pour suspendre ou supprimer le partage externe, cliquez sur {{< ui >}}Share{{< /ui >}}, puis cliquez sur {{< ui >}}Edit{{< /ui >}} et sélectionnez {{< ui >}}Pause Sharing{{< /ui >}} ou {{< ui >}}Delete Sharing{{< /ui >}}.

Pour préremplir des champs dans un lien partagé afin que les répondants commencent avec certaines réponses déjà saisies, consultez [Préremplir les champs d'un formulaire][10].

## Ajouter un formulaire à un dashboard {#add-a-form-to-a-dashboard}

Pour ajouter un formulaire à un dashboard depuis l'éditeur de formulaire :
1. Depuis la page [Forms][2], cliquez sur un formulaire pour l'ouvrir dans l'éditeur.
1. Cliquez sur la liste déroulante {{< ui >}}Share{{< /ui >}} et sélectionnez {{< ui >}}Share within Datadog{{< /ui >}}.
1. Sous {{< ui >}}Add to Dashboard{{< /ui >}}, sélectionnez un dashboard existant ou créez-en un, puis cliquez sur {{< ui >}}Add{{< /ui >}}.

Vous pouvez également ajouter un formulaire à un dashboard directement depuis le dashboard :
1. Accédez à un [dashboard][11].
1. Cliquez sur **Add Widgets** pour ouvrir le panneau latéral.
1. Cliquez sur l'onglet **Apps**.
1. Sélectionnez **Form Widget**.
1. Sélectionnez votre formulaire, puis cliquez sur {{< ui >}}Save{{< /ui >}}.

## Add automation {#add-automation}

Après avoir créé un formulaire, vous pouvez ajouter une [action][12] ou un [modèle de workflow][13] qui se déclenche automatiquement lorsqu'un formulaire est soumis.
1. Depuis la page [Forms][2], cliquez sur un formulaire.
1. En haut du formulaire, sélectionnez {{< ui >}}Automation{{< /ui >}}.
1. Choisissez une action ou un blueprint.
1. L'action ou le modèle s'ouvre dans un canevas de workflow, où vous pouvez [le modifier][14].
1. Cliquez sur {{< ui >}}Create{{< /ui >}}.

**Remarque** : les automatisations déclenchées par des formulaires apparaissent sous [Workflow Automation][15].

## Créer et gérer des formulaires avec MCP {#create-and-manage-forms-with-mcp}

Connectez un agent IA externe au [Datadog MCP Server][16] pour créer, mettre à jour, publier et lire des formulaires ainsi que leurs réponses. Activez l'ensemble d'outils `forms` (ou `all`) lorsque vous vous [connectez au MCP Server][17]. Vous pouvez également demander à [Bits Chat][18] de créer un formulaire depuis n'importe où dans Datadog. Pour obtenir la liste des outils disponibles, consultez [Forms][19] dans la référence des outils du Datadog MCP Server.

## Manage access {#manage-access}

Par défaut, seul le créateur d'un formulaire peut y accéder. Pour modifier les autorisations sur un formulaire :
1. Depuis la page [Forms][2], cliquez sur un formulaire pour l'ouvrir dans l'éditeur.
1. Dans l'en-tête de l'éditeur, cliquez sur l'icône d'engrenage <i class="icon-cog-2"></i>.
1. Cliquez sur {{< ui >}}Manage Permissions{{< /ui >}}. Une fenêtre modale s'ouvre avec deux sections :
   - **Form Access** : Contrôle qui peut consulter et modifier le formulaire.
   - **Response Access** : Contrôle qui peut consulter les réponses soumises. Cette section n'est accessible qu'après que le formulaire ait reçu sa première soumission.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/incident_response/work_management/
[2]: https://app.datadoghq.com/forms
[3]: /fr/bits_ai/bits_chat/
[4]: /fr/actions/forms/components/
[5]: /fr/actions/forms/responses/
[6]: /fr/internal_developer_portal/self_service_actions/
[7]: /fr/integrations/slack/
[8]: /fr/actions/forms/components/#dynamic-dropdown-options
[9]: /fr/actions/forms/components/#conditional-fields
[10]: /fr/actions/forms/guide/prefill/
[11]: /fr/dashboards/
[12]: https://app.datadoghq.com/actions/action-catalog/
[13]: https://app.datadoghq.com/workflow/blueprints
[14]: /fr/actions/workflows/build/#build-a-workflow-with-the-workflow-builder
[15]: https://app.datadoghq.com/workflow
[16]: /fr/mcp_server/
[17]: /fr/mcp_server/setup/#toolsets
[18]: /fr/bits_ai/bits_chat/
[19]: /fr/mcp_server/tools/#forms