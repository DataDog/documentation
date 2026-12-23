---
aliases:
- /fr/bits_ai/bits_ai_dev_agent/automations/
description: Créez des automatisations Bits Code qui exécutent des sessions selon
  un planning ou en réponse à des signaux Datadog.
disable_toc: false
further_reading:
- link: /bits_ai/bits_code/
  tag: Documentation
  text: Bits Code
title: Automations
---
## Présentation {#overview}
Créez une automatisation qui permet à Bits Code de démarrer une [session][1] lorsqu'un déclencheur est activé, comme un nouveau résultat Code Security ou un planning récurrent. Bits Code fournit les résultats sous forme de pull request, de merge request ou de notification Slack. Ces sessions consomment des [crédits IA][8], que vous créiez l'automatisation à partir d'une invite personnalisée ou d'un modèle fourni par Datadog. Les interactions de suivi dans ces sessions consomment également des crédits IA.

{{< img src="bits_ai/dev_agent/automations/list.png" alt="Sous le titre « Automate with Bits », un tableau avec des colonnes telles que Name, Author et Last Run comporte quatre lignes." style="width:100%;" >}}

Avec les automatisations Bits Code, vous pouvez :

- Générer des correctifs de code selon un planning, sans démarrer chaque session manuellement
- Faire en sorte que Bits Code réponde aux signaux d'autres produits Datadog, tels qu'une nouvelle recommandation APM, un test instable ou une découverte Code Security
- Acheminer les modifications de code résultantes directement vers une pull request ou une merge request, ou notifier une équipe sur Slack

## Prérequis {#prerequisites}
Pour configurer une automatisation Bits Code, chacune des conditions suivantes doit être remplie :
- Vous disposez de [l'autorisation `Bits Code Write` (`bits_dev_write`)][6] dans Datadog.
- Vous avez terminé la [configuration][2] de Bits Code.
- Si vous prévoyez que vos automatisations [génèrent des notifications Slack](#slack-message-output), vous avez configuré l'[intégration Slack][4].

## Créer une automatisation {#create-an-automation}
Vous pouvez [créer une automatisation personnalisée](#create-a-custom-automation) ou [utiliser un modèle d'automatisation fourni par Datadog](#create-an-automation-from-a-template).

{{< img src="bits_ai/dev_agent/automations/custom_prompt_creation_form.png" alt="Sous le titre « Automate with Bits », un formulaire avec des champs tels que « Custom Prompt » et « Every week on » s'affiche." style="width:100%;" >}}

Par défaut, les automatisations nouvellement créées ont un statut {{< ui >}}Active{{< /ui >}} et apparaissent dans la liste {{< ui >}}My Automations{{< /ui >}}.

### Créer une automatisation personnalisée {#create-a-custom-automation}
Pour créer une automatisation Bits Code personnalisée :
1. Dans Datadog, accédez à {{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Bits Code{{< /ui >}} > [{{< ui >}}Automations{{< /ui >}}][3].
1. Cliquez sur {{< ui >}}New Automation{{< /ui >}}.
1. Dans le champ {{< ui >}}Automation name{{< /ui >}}, saisissez un nom descriptif pour l'automatisation.
1. Dans la section {{< ui >}}Trigger{{< /ui >}}, configurez un [déclencheur](#triggers).
1. Dans la section {{< ui >}}Output{{< /ui >}}, configurez une ou plusieurs [sorties](#outputs).
1. Cliquez sur {{< ui >}}Create Automation{{< /ui >}} ou {{< ui >}}Create & run now{{< /ui >}}.

### Créer une automatisation à partir d'un modèle {#create-an-automation-from-a-template}
Trouvez les modèles d'automatisation fournis par Datadog dans la section {{< ui >}}Automation Templates{{< /ui >}}. Ces modèles peuvent notamment comprendre :

- {{< ui >}}Create PRs based on APM Recommendations{{< /ui >}} : génère des pull requests ou des merge requests à partir des recommandations APM pour un service spécifique.
- {{< ui >}}Fix frequent errors for a repo{{< /ui >}} : utilise le déclencheur [{{< ui >}}Custom Prompt{{< /ui >}}](#custom-prompt-trigger) pour demander à Bits Code d'analyser les logs des dernières 24 heures, de trouver l'erreur la plus fréquente et d'ouvrir une pull request ou une merge request avec un correctif.

Cliquez sur une vignette de modèle pour accéder au formulaire de création d'automatisation. Vous devez configurer une [sortie](#outputs) avant de créer l'automatisation.

## Déclencheurs {#triggers}
Un déclencheur définit quand une automatisation s'exécute et sur quoi Bits Code agit. Un déclencheur est composé d'un maximum de trois éléments : 

- [Résultat d'un produit](#product-finding-trigger) : un signal provenant de Datadog, tel qu'un problème Error Tracking
- [Invite personnalisée](#custom-prompt-trigger) : une instruction libre indiquant à Bits Code quoi faire sur un dépôt choisi
- [Planning](#schedule-trigger) : un intervalle récurrent, par exemple quotidien ou certains jours de la semaine

Cliquez sur {{< ui >}}Add Trigger{{< /ui >}} pour ajouter un composant. Vous pouvez combiner un résultat d'un produit avec un planning, une invite personnalisée avec un planning, ou utiliser un résultat d'un produit seul.

Pour limiter le nombre de sessions Bits Code que l'automatisation peut créer sur une période donnée (par exemple, `5 runs per Week`), cliquez sur {{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}Set max runs{{< /ui >}}. Une exécution d'automatisation peut produire plus d'une session. Utilisez ce paramètre pour contrôler le volume de pull requests, de merge requests ou de notifications Slack qu'une automatisation produit.

### Déclencheur basé sur les résultats d'un produit {#product-finding-trigger}
Un déclencheur basé sur les résultats d'un produit exécute l'automatisation en réponse à de nouveaux problèmes dans un autre produit Datadog (par exemple, Error Tracking ou Code Security). Vous pouvez utiliser un déclencheur basé sur les résultats d'un produit seul, ce qui exécute l'automatisation chaque fois qu'un nouveau résultat est détecté, ou avec un [planning](#schedule-trigger) et une fenêtre de rétrospection que vous définissez (dans le champ {{< ui >}}New findings within{{< /ui >}}).

<div class="alert alert-info">Bien qu'il soit courant d'utiliser un déclencheur basé sur les résultats d'un produit seul (pour remédier immédiatement aux nouveaux résultats), l'associer à un planning et à une fenêtre de rétrospection vous permet de surveiller les nouveaux résultats uniquement pendant certaines périodes. Par exemple, si vous déployez chaque semaine le mercredi, vous souhaiterez peut-être configurer un déclencheur de recommandations APM pour qu'il s'exécute chaque jeudi, en examinant les 24 dernières heures.</div>

Lors de la configuration d'un déclencheur basé sur les résultats d'un produit, vous pouvez configurer des filtres supplémentaires, qui varient selon le produit. Par exemple :
  - {{< ui >}}Flaky Tests{{< /ui >}} prend en charge le filtrage par {{< ui >}}Repository{{< /ui >}}, {{< ui >}}Branch{{< /ui >}} (par défaut, la branche par défaut du dépôt) et {{< ui >}}Status{{< /ui >}}.
  - {{< ui >}}Code Security (SAST){{< /ui >}} prend en charge le filtrage par {{< ui >}}Repository{{< /ui >}}, {{< ui >}}Severity{{< /ui >}} et {{< ui >}}Rule to remediate{{< /ui >}}, ainsi qu'un interrupteur permettant de {{< ui >}}Filter out findings identified as false positives by Bits AI{{< /ui >}}.

<div class="alert alert-warning">Chaque résultat qui déclenche une automatisation doit avoir sa propre session, ainsi qu'une pull request ou une merge request associée. Plusieurs résultats ne peuvent pas être corrigés en une seule session.</div>

### Déclencheur d'invite personnalisée {#custom-prompt-trigger}
Une invite personnalisée indique à Bits Code quoi faire à chaque exécution de l'automatisation, sous forme de texte libre, sur un dépôt choisi. Utilisez une invite personnalisée pour les tâches de maintenance récurrentes qui ne sont pas liées à un signal Datadog spécifique, comme la mise à jour des dépendances ou l'actualisation de la documentation.

### Déclencheur de planning {#schedule-trigger}
Un déclencheur de planning contrôle le moment où une automatisation s'exécute. Il peut être utilisé en combinaison avec un [résultat de produit](#product-finding-trigger) ou une [invite personnalisée](#custom-prompt-trigger). Lors de la définition d'un planning, vous pouvez choisir parmi :
  - {{< ui >}}Every…{{< /ui >}} : Choisissez un intervalle prédéfini (par exemple, `Every day at 09:00 am`).
  - {{< ui >}}Custom Schedule{{< /ui >}} : Choisissez des jours spécifiques de la semaine et une heure de la journée (par exemple, `Mo, We, Fr at 03:00 pm`).

## Sorties {#outputs}
Une sortie définit ce que Bits Code fait après la fin d'une [session][1]. Une automatisation peut avoir une ou plusieurs sorties, notamment [l'ouverture d'une pull request ou d'une merge request](#pull-or-merge-request-output) et [la génération d'une notification Slack](#slack-message-output).

### Sortie de pull request ou de merge request {#pull-or-merge-request-output}
Vous pouvez configurer votre automatisation pour :
- {{< ui >}}Create a PR or MR{{< /ui >}} : Ouvrir une pull request ou une merge request avec les modifications proposées
- {{< ui >}}Draft a PR or MR{{< /ui >}} : Ouvrir une pull request ou une merge request en brouillon avec les modifications proposées

Les administrateurs Datadog peuvent configurer l'auteur des pull requests ou des merge requests via le paramètre {{< ui >}}Create pull and merge requests as Bits Code{{< /ui >}} dans les [paramètres de Bits Code][7]. Lorsque ce paramètre est activé, l'identité d'intégration Bits Code pour le fournisseur de contrôle de code source (par exemple, le compte `datadog[bot]` GitHub App) est l'auteur. Lorsqu'il est désactivé, le compte de gestion du code source connecté du créateur de la session est l'auteur.

### Sortie de message Slack {#slack-message-output}
Vous pouvez configurer votre automatisation pour envoyer un message Slack résumant la [session][1] et les modifications de code. Si vous utilisez une sortie de pull request ou de demande de fusion en plus d'une sortie Slack, Bits Code inclut un lien vers la pull request ou la demande de fusion dans le message Slack.

Lorsque vous ajoutez une sortie de message Slack, par défaut, Bits Code envoie le message au canal configuré pour le service concerné dans [Catalog][5]. Vous pouvez définir un canal Slack de secours, qui est utilisé lorsqu'aucun canal n'est défini dans Catalog.

## Accès à Confluence {#confluence-access}
Vous pouvez ajouter un outil Confluence à une automatisation pour que Bits Code puisse travailler avec les pages Confluence pendant ses sessions. Ajoutez l'outil Confluence à l'automatisation, puis ouvrez sa configuration. La configuration inclut une option {{< ui >}}Read/Search all Confluence pages{{< /ui >}} et une section {{< ui >}}Edit{{< /ui >}} qui contrôle l'accès en écriture.

Avant que Bits Code puisse écrire dans Confluence, un administrateur Datadog doit sélectionner un compte Confluence dans la section {{< ui >}}Integrations{{< /ui >}} des [paramètres de Bits Code][7]. Ce compte doit également être connecté et activé pour Bits AI dans l'[intégration Confluence][9]. Tant qu'aucun compte n'est sélectionné, vous ne pouvez pas activer les commutateurs d'accès en écriture. Les automatisations écrivent dans Confluence avec les autorisations de ce compte, et non avec votre propre identité Confluence.

Dans la section {{< ui >}}Edit{{< /ui >}}, utilisez le champ {{< ui >}}Space{{< /ui >}} pour sélectionner un ou plusieurs espaces Confluence, ou {{< ui >}}Any space{{< /ui >}}. La simple sélection d'un espace n'accorde pas l'accès en écriture. Activez le commutateur pour chaque opération que vous souhaitez autoriser. Les deux commutateurs sont désactivés par défaut, y compris lorsque vous sélectionnez {{< ui >}}Any space{{< /ui >}}.
- {{< ui >}}Create pages{{< /ui >}} : Publiez une nouvelle page dans un espace autorisé, sous une page existante dans le même espace ou, si aucune page parente n'est spécifiée, à la racine de l'espace.
- {{< ui >}}Update pages{{< /ui >}} : Remplacez le titre et le corps d'une page existante dans un espace autorisé. Pour ce faire, Bits Code lit le contenu complet de la page ; l'activation de ce commutateur permet donc à Bits Code de lire le contenu complet des pages dans les espaces autorisés.

Lors de la mise à jour d'une page, Bits Code peut également la déplacer sous une autre page dans le même espace. Si aucune nouvelle page parente n'est spécifiée, la page conserve sa page parente actuelle. Bits Code ne peut pas déplacer une page vers un espace différent ou sous elle-même. Comme Bits Code ne modifie pas les restrictions explicites d'une page, le déplacement d'une page peut modifier les autorisations dont elle hérite. Bits Code ne peut pas supprimer de pages ni modifier les autorisations des pages.

Les titres des pages sont limités à 255 octets et le corps des pages est limité à 256 KiB. Les opérations de création et de mise à jour partagent une limite de débit de 30 opérations par heure et par organisation par défaut. Si quelqu'un d'autre modifie une page après que Bits Code l'a lue, la mise à jour de Bits Code échoue au lieu d'écraser ses modifications.

## Gérer les automatisations {#manage-automations}
Sur [{{< ui >}}Automations{{< /ui >}}][3], affichez les automatisations que vous avez créées sous l'onglet {{< ui >}}My Automations{{< /ui >}}. Passez à {{< ui >}}All{{< /ui >}} pour voir les automatisations créées par n'importe quel membre de votre organisation.

Vous pouvez suspendre ou reprendre n'importe quelle automatisation, mais vous ne pouvez modifier ou supprimer que celles que vous avez créées.

## Pour aller plus loin {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/bits_ai/bits_code/#sessions
[2]: /fr/bits_ai/bits_code/setup/
[3]: https://app.datadoghq.com/code/automations
[4]: /fr/integrations/slack/
[5]: /fr/internal_developer_portal/catalog/
[6]: /fr/account_management/rbac/permissions/#bits-ai
[7]: https://app.datadoghq.com/code/settings
[8]: /fr/account_management/billing/ai_credits/
[9]: /fr/integrations/confluence/