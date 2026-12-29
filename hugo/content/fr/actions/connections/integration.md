---
aliases:
- /fr/actions/connections/aws_integration/
- /fr/actions/connections/integration_connections/
description: Utilisez les identifiants des intégrations Datadog existantes pour authentifier
  les actions dans les workflows et les applications.
disable_toc: false
further_reading:
- link: /actions/connections/
  tag: Documentation
  text: En savoir plus sur les identifiants de connexion
- link: /actions/execution_policies/
  tag: Documentation
  text: Contrôler l'accès aux actions avec Execution Policies
title: Connexions d'intégration
---
## Présentation {#overview}

Les connexions d'intégration permettent à Datadog Workflow Automation, aux Actions et à [Bits Guardrails][11] (pour les actions de remédiation prises en charge) d'utiliser des identifiants déjà configurés dans une intégration Datadog, sans créer de connexion distincte. Selon l'intégration, Datadog contrôle les autorisations d'exécution des actions soit via [Execution Policies][1] (pour AWS et Azure), soit via l'autorisation {{< ui >}}Executor{{< /ui >}} sur l'instance d'intégration (pour ServiceNow).

## Cas d'utilisation pris en charge {#supported-use-cases}

Les connexions d'intégration sont prises en charge pour :

- **ServiceNow** : Utilisez les identifiants d'une instance d'intégration ServiceNow existante pour exécuter des actions ServiceNow. Les autorisations sont contrôlées par l'autorisation {{< ui >}}Executor{{< /ui >}} sur l'instance d'intégration. Consultez la section [Configuration](#configuration).
- **AWS** : utilisez les identifiants d'un compte d'intégration AWS existant pour exécuter des actions AWS (lecture et écriture), autorisées via [Execution Policies][1]. Consultez la section [Connexions d'intégration AWS et Azure](#aws-and-azure-integration-connections).
- **Azure** : utilisez les identifiants d'un enregistrement d'application Azure existant pour exécuter des actions Azure (lecture et écriture), autorisées via [Execution Policies][1]. Consultez la section [Connexions d'intégration AWS et Azure](#aws-and-azure-integration-connections).

Pour d'autres intégrations ou opérations, [créez une connexion][2].

## Configuration {#configuration}

Le processus de configuration dépend de la manière dont l'intégration autorise les actions :

- **ServiceNow** : accordez l'autorisation {{< ui >}}Executor{{< /ui >}} sur l'instance d'intégration, comme décrit ci-dessous.
- **AWS** et **Azure** : créez une {{< ui >}}Allow{{< /ui >}} [Execution Policy][1] pour le compte AWS ou l'enregistrement d'application Azure cible. Consultez la section [Connexions d'intégration AWS et Azure](#aws-and-azure-integration-connections).

Avant de commencer, confirmez que l'intégration est active et que vous disposez de l'autorisation de gérer son accès.

### 1. Configurer les autorisations d'intégration ServiceNow {#1-configure-servicenow-integration-permissions}

Pour configurer l'autorisation {{< ui >}}Executor{{< /ui >}} pour une instance d'intégration ServiceNow :

1. Dans Datadog, accédez à [**Integrations**][3].
1. Cliquez sur l'intégration {{< ui >}}ServiceNow{{< /ui >}}.
1. Sélectionnez l'instance ServiceNow que vous souhaitez utiliser pour exécuter des actions.
1. Cliquez sur {{< ui >}}Set Permissions{{< /ui >}}.
    - Si vous voyez un bouton {{< ui >}}Request Edit Access{{< /ui >}} au lieu d'un bouton {{< ui >}}Set Permissions{{< /ui >}}, demandez à l'administrateur de votre organisation Datadog de vous ajouter en tant qu'Éditeur pour l'instance.
1. Sélectionnez un utilisateur, une équipe ou une organisation et cliquez sur {{< ui >}}Add{{< /ui >}}.
1. Sous {{< ui >}}People with access{{< /ui >}}, sélectionnez l'autorisation {{< ui >}}Executor{{< /ui >}}.
1. Cliquez sur {{< ui >}}Save{{< /ui >}}.

### 2. Ajouter l'intégration ServiceNow à une action {#2-add-the-servicenow-integration-to-an-action}

1. Dans [Workflow Automation][4], cliquez sur le workflow que vous souhaitez modifier.
1. Ajoutez une action ServiceNow.
1. Dans le volet de configuration, cliquez sur le menu déroulant {{< ui >}}Connection{{< /ui >}} et faites défiler jusqu'à {{< ui >}}Existing ServiceNow Integrations{{< /ui >}}.
1. Sélectionnez l'instance ServiceNow que vous avez configurée à l'étape précédente.
1. Cliquez sur {{< ui >}}Save{{< /ui >}}.

<a id="aws-integration-connections"></a>
<a id="azure-integration-connections"></a>

## Connexions d'intégration AWS et Azure {#aws-and-azure-integration-connections}

Les connexions d'intégration AWS et Azure utilisent les identifiants d'une intégration Datadog AWS ou Azure existante pour exécuter des actions de lecture et d'écriture dans les workflows et l'Action Catalog :

- **AWS** : Endosse le rôle IAM par défaut de l'intégration AWS de Datadog.
- **Azure** : S'authentifie auprès d'un enregistrement d'application configuré dans l'intégration Azure de Datadog.

Datadog autorise les actions de connexion d'intégration AWS et Azure via [Execution Policies][1], plutôt que via des autorisations au niveau de l'intégration. Les autorisations de consultation et de modification au niveau de l'intégration (telles que l'accès {{< ui >}}Viewer{{< /ui >}} et {{< ui >}}Editor{{< /ui >}} sur le compte AWS ou la configuration Azure, ou les autorisations RBAC de configuration AWS et Azure) contrôlent uniquement qui peut consulter ou modifier la configuration de l'intégration, et non qui peut exécuter des actions.

<a id="aws-requirements"></a>

### Prérequis {#requirements}

Pour exécuter une action avec une connexion d'intégration AWS ou Azure, Datadog et le fournisseur cloud doivent tous deux autoriser l'opération. Les Execution Policies n'accordent pas les autorisations cloud manquantes, et les autorisations cloud ne contournent pas l'autorisation Datadog. Respectez les exigences relatives à Execution Policy ainsi que les exigences d'authentification et d'autorisation de votre fournisseur cloud :

- **Autorisation par Execution Policy** : une {{< ui >}}Allow{{< /ui >}} [Execution Policy][1] accorde à l'utilisateur ou à l'identité du workflow qui exécute l'action (accès {{< ui >}}Resolver{{< /ui >}} ou {{< ui >}}Editor{{< /ui >}}) l'autorisation d'exécuter l'action sur le compte AWS et la région cibles, ou sur l'enregistrement d'application et l'abonnement Azure, sans politique {{< ui >}}Deny{{< /ui >}} correspondante.
- **Authentification et autorisations AWS** :
    - L'intégration AWS de Datadog est active pour le compte AWS cible et configurée avec la [délégation de rôle][5]. Les intégrations AWS configurées avec des clés d'accès IAM ne sont pas prises en charge. Si vous n'avez pas configuré l'intégration AWS, consultez la [documentation sur l'intégration AWS][6].
    - Le rôle IAM par défaut de l'intégration AWS dispose des autorisations IAM AWS requises pour l'action (par exemple, `ecs:ListClusters` ou `ec2:RebootInstances`). AWS applique indépendamment ces autorisations IAM lors de l'exécution de l'action.
- **Authentification et autorisations Azure** :
    - L'intégration Datadog Azure est active avec un enregistrement d'application dans **Public Azure**. Azure Government et les autres clouds souverains Azure ne sont pas pris en charge. Si vous n'avez pas configuré l'intégration Azure, consultez la [documentation sur l'intégration Azure][9].
    - L'enregistrement d'application dispose des rôles RBAC Azure et des autorisations Microsoft Entra ID requis pour l'action. Azure applique indépendamment ces rôles et autorisations lors de l'exécution de l'action.

### Utiliser une connexion d'intégration AWS ou Azure dans un workflow {#use-an-aws-or-azure-integration-connection-in-a-workflow}

Avant d'ajouter une connexion d'intégration AWS ou Azure à un workflow, créez une {{< ui >}}Allow{{< /ui >}} Execution Policy à partir de [**Actions > Execution Policies** pour AWS][7] ou [**Actions > Execution Policies** pour Azure][10]. Vous pouvez également ouvrir [**Integrations**][3], sélectionner {{< ui >}}Amazon Web Services{{< /ui >}} ou {{< ui >}}Azure{{< /ui >}}, sélectionner le compte AWS ou l'enregistrement d'application Azure, puis cliquer sur {{< ui >}}Execution Policies{{< /ui >}}. Consultez la section [Créer une Execution Policy][8] de la page Execution Policies.

Seul le propriétaire du workflow peut activer Execution Policies pour un workflow.

1. Dans [Workflow Automation][4], cliquez sur le workflow que vous souhaitez modifier.
1. Si Execution Policies est désactivé pour le workflow, cliquez sur l'icône d'engrenage ({{< ui >}}Settings{{< /ui >}}), cliquez sur {{< ui >}}Edit permissions{{< /ui >}}, activez {{< ui >}}Enable actions to run using Execution Policies{{< /ui >}}, puis cliquez sur {{< ui >}}Save{{< /ui >}}.
1. Ajoutez une action AWS ou Azure (par exemple, {{< ui >}}List ECS Clusters{{< /ui >}} ou {{< ui >}}List VMs for subscription{{< /ui >}}).
1. Dans le volet de configuration, cliquez sur le menu déroulant {{< ui >}}Connection{{< /ui >}} et faites défiler jusqu'à {{< ui >}}Existing AWS Integrations{{< /ui >}} ou {{< ui >}}Existing Azure Integrations{{< /ui >}}.
1. Sélectionnez le compte AWS ou l'enregistrement d'application Azure que vous souhaitez cibler.
1. Cliquez sur {{< ui >}}Save{{< /ui >}}.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/actions/execution_policies/
[2]: /fr/actions/connections/#create-a-connection
[3]: https://app.datadoghq.com/integrations
[4]: https://app.datadoghq.com/workflow
[5]: /fr/integrations/guide/aws-manual-setup/?tab=roledelegation
[6]: /fr/integrations/amazon_web_services/
[7]: https://app.datadoghq.com/actions/execution-policies?integration=aws
[8]: /fr/actions/execution_policies/#create-an-execution-policy
[9]: /fr/integrations/azure/
[10]: https://app.datadoghq.com/actions/execution-policies?integration=azure
[11]: /fr/bits_ai/bits_remediation/guardrails/