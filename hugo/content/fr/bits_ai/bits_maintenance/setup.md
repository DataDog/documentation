---
description: Configurez Bits Maintenance en vérifiant les connexions de votre organisation
  et en inscrivant vos clusters Kubernetes.
further_reading:
- link: /bits_ai/bits_maintenance/
  tag: Documentation
  text: Bits Maintenance
- link: /bits_ai/bits_maintenance/campaigns_plans/
  tag: Documentation
  text: Campagnes et plans Bits Maintenance
- link: /bits_ai/bits_maintenance/instructions_memories/
  tag: Documentation
  text: Instructions de mise à niveau et mémoires Bits Maintenance
- link: /actions/private_actions/
  tag: Documentation
  text: Private Actions
- link: /containers/monitoring/
  tag: Documentation
  text: Container Monitoring
title: Configurer Bits Maintenance
---
{{< callout url="https://www.datadoghq.com/product-preview/bits-maintenance/" btn_hidden="false" header="Rejoignez la Preview !" >}}
Bits Maintenance est en version préliminaire. Utilisez ce formulaire pour demander l'accès.
{{< /callout >}}

Pour configurer [Bits Maintenance][1], vérifiez les connexions de votre organisation et inscrivez vos clusters. Vous pouvez également définir des instructions de mise à niveau spécifiques, créer un profil opérationnel et configurer un ordre de déploiement pour contrôler le déroulement des mises à niveau. Pour des fonctionnalités supplémentaires, consultez [Configuration avancée](#advanced-configuration-optional).

## Prérequis {#prerequisites}

Avant de commencer la configuration de Bits Maintenance, assurez-vous que les prérequis suivants sont remplis :

- Vous avez activé [Container Monitoring][2].
- Sur chaque cluster que vous souhaitez inscrire à Bits Maintenance :
    - Le Datadog Agent est installé.
    - [Kubernetes Explorer][6] est activé.

## Étape 1 : vérifier les connexions de configuration de l'organisation {#step-1-verify-organization-setup-connections}

1. Accédez à {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Organization Setup{{< /ui >}}.
1. Vérifiez que les connexions [{{< ui >}}Source code integration{{< /ui>}}][7] et [{{< ui >}}Bits Code{{< /ui>}}][8] sont correctement configurées.

## Étape 2 : inscrire les clusters {#step-2-enroll-clusters}

Pour utiliser Bits Maintenance, vous devez inscrire les clusters que vous avez déjà intégrés dans Datadog.

Pour inscrire des clusters :
1. Accédez à {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui>}} > {{< ui >}}Cluster Enrollment{{< /ui>}}.
1. Dans la liste des clusters, cochez la case en regard de chaque cluster que vous souhaitez inscrire.
1. Cliquez sur {{< ui >}}Enroll Selected{{< /ui>}}.

Une fois que vous avez inscrit un cluster, Bits Maintenance l'analyse pour identifier les installations de projets logiciels pris en charge. Bits analyse régulièrement vos clusters inscrits pour connaître leur inventaire logiciel. Vous pouvez également déclencher manuellement une nouvelle analyse.

## Étape 3 (recommandée) : créer des instructions de mise à niveau {#step-3-recommended-create-upgrade-instructions}

Les instructions de mise à niveau permettent à Bits Maintenance de s'adapter aux méthodes de travail de votre organisation. Suivez les étapes décrites dans [Ajouter des instructions de mise à niveau][15] sur la page Instructions de mise à niveau et mémoires.

## Étape 4 (recommandée) : créer un profil opérationnel {#step-4-recommended-create-an-operational-profile}

Un profil opérationnel détermine si Bits Maintenance peut exécuter un [plan][3] sans votre approbation. Sans profil opérationnel défini, vous devez approuver chaque plan avant que Bits puisse l'exécuter.

Pour créer un profil opérationnel :
1. Accédez à {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui>}} > {{< ui >}}Operational Profile{{< /ui>}}.
1. Cliquez sur {{< ui >}}Configure Profile{{< /ui>}}.
1. Remplissez le formulaire, notamment en configurant {{< ui >}}Labels{{< /ui>}} et {{< ui >}}Rules{{< /ui>}}.
1. Cliquez sur {{< ui >}}Save Changes{{< /ui>}}.

## Étape 5 (facultatif) : Créer un ordre de déploiement {#step-5-optional-create-a-rollout-order}

Un ordre de déploiement définit la séquence dans laquelle une [campagne de projet][4] déploie les mises à niveau sur vos clusters. Vous pouvez définir un ordre de déploiement par défaut.

Pour créer un ordre de déploiement :
1. Accédez à {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui>}} > {{< ui >}}Rollout Order{{< /ui>}}.
1. Cliquez sur {{< ui >}}Create New Rollout Order{{< /ui>}}.
1. Dans le champ {{< ui >}}Name{{< /ui>}}, saisissez un nom pour l'ordre de déploiement.
1. Dans le champ {{< ui >}}Group by tag{{< /ui>}}, sélectionnez un tag de cluster.
    - Les valeurs de tag correspondantes s'affichent automatiquement.
1. Faites glisser les valeurs pour définir l'ordre de déploiement souhaité pour les clusters.
    - Le {{< ui >}}Cluster assignment preview{{< /ui>}} affiche la séquence dans laquelle les clusters sont déployés en utilisant cet ordre de déploiement.
1. Cliquez sur {{< ui >}}Save Rollout Order{{< /ui>}}.

Après avoir créé un ordre de déploiement, vous pouvez le sélectionner lors de la [configuration d'une campagne de projet][5]. Vous pouvez également créer un ordre de déploiement lors de la configuration de la campagne.

## Configuration avancée (facultatif) {#advanced-configuration-optional}

Bits Maintenance fonctionne sans Private Action Runner (PAR). Configurez un PAR si vous souhaitez que Bits Maintenance lise les ressources personnalisées de vos clusters, ce qui l'aide à détecter les problèmes de compatibilité et les changements cassants dans les définitions de ressources personnalisées (CRD) lors des mises à niveau.

Pour configurer un PAR pour Bits Maintenance, effectuez les sections suivantes dans l'ordre.

### Activer Remote Configuration {#enable-remote-configuration}

Activez [{{< ui >}}Remote Configuration{{< /ui>}}][9] pour votre organisation.

### Activer le PAR sur la clé d'API de l'Agent {#enable-par-on-the-agents-api-key}

Pour un nouveau PAR, utilisez [l'inscription sans propriétaire][10]. Activez la fonctionnalité **Private Action Runner** sur la clé d'API de l'Agent.

### Configurer les autorisations de l'Agent {#configure-agent-permissions}

Le PAR nécessite des autorisations en lecture seule pour accéder aux objets personnalisés et aux CRD de vos clusters.

Configurez le runner dans le Cluster Agent en utilisant les instructions [Helm][11] ou [Datadog Operator][12]. Ajoutez les actions suivantes à la liste d'autorisation du runner. Conservez toutes les actions que vous utilisez déjà.

- **Helm** : dans `values.yaml`, modifiez `clusterAgent.privateActionRunner.actionsAllowlist`.
- **Datadog Operator** : dans le manifeste `DatadogAgent`, modifiez `private_action_runner.actions_allowlist` dans l'annotation `cluster-agent.datadoghq.com/private-action-runner-configdata`.

```yaml
- com.datadoghq.kubernetes.apiextensions.getCustomResourceDefinition
- com.datadoghq.kubernetes.apiextensions.listCustomResourceDefinition
- com.datadoghq.kubernetes.customresources.getCustomObject
- com.datadoghq.kubernetes.customresources.listCustomObject
- com.datadoghq.kubernetes.customresources.getClusterCustomObject
- com.datadoghq.kubernetes.customresources.listClusterCustomObject
```

[Appliquez la configuration mise à jour][13] à chaque cluster où vous utilisez le runner.

### Modifier un PAR existant ayant un propriétaire {#modify-an-existing-owned-par}

Si vous disposez d'un runner existant ayant un propriétaire, donnez à Bits Maintenance l'accès à la connexion du cluster. Les runners sans propriétaire utilisent plutôt les [Execution Policies][14], vous pouvez donc ignorer cette section.

Pour chaque cluster que vous souhaitez inscrire à Bits Maintenance :

1. Accédez à {{< ui >}}Actions{{< /ui>}} > {{< ui >}}Actions Catalog{{< /ui>}} > {{< ui >}}Connections{{< /ui>}}.
1. Survolez la ligne du cluster, puis cliquez sur {{< ui >}}Edit{{< /ui>}}.
1. Dans {{< ui >}}Access{{< /ui>}}, cliquez sur {{< ui >}}Edit Access{{< /ui>}}.
1. Sous {{< ui >}}Organization Access{{< /ui>}}, ajoutez l'organisation Datadog actuelle en tant que {{< ui >}}Editor{{< /ui>}}.
1. Cliquez sur {{< ui >}}Save{{< /ui>}}.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/bits_ai/bits_maintenance/
[2]: /fr/containers/monitoring/
[3]: /fr/bits_ai/bits_maintenance/campaigns_plans/#plans
[4]: /fr/bits_ai/bits_maintenance/campaigns_plans/#project-campaigns-vs-cluster-campaigns
[5]: /fr/bits_ai/bits_maintenance/campaigns_plans/#create-a-campaign
[6]: /fr/containers/monitoring/kubernetes_explorer/#enable-kubernetes-explorer
[7]: /fr/source_code/source-code-management/
[8]: /fr/bits_ai/bits_code/setup/
[9]: /fr/remote_configuration/#enable-remote-configuration
[10]: /fr/actions/private_actions/enroll_runner/#ownerless-runners
[11]: /fr/actions/private_actions/set_up_agent_based/?tab=kuberneteshelm#manual-installation
[12]: /fr/actions/private_actions/set_up_agent_based/?tab=kubernetesoperator#manual-installation
[13]: /fr/actions/private_actions/set_up_agent_based/#change-the-allowlist
[14]: /fr/actions/execution_policies/
[15]: /fr/bits_ai/bits_maintenance/instructions_memories/#add-upgrade-instructions