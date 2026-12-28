---
description: Configurez et exécutez des actions d'infrastructure depuis Bits Investigation.
site_support_id: bits_remediation
title: Actions d'infrastructure
---
Lors d'une investigation, Bits peut recommander et entreprendre des actions sur votre infrastructure, comme revenir à une version précédente d'un déploiement Kubernetes ou redémarrer une instance EC2. Une action d'infrastructure peut résoudre une cause racine liée à l'infrastructure ou réduire l'impact d'un problème pendant que vous travaillez sur une solution à long terme. Pour permettre à Bits d'exécuter une action recommandée, cliquez sur {{< ui >}}Approve{{< /ui >}} dans l'investigation ou dans une notification Slack.

Bits ne peut exécuter une action d'infrastructure que lorsqu'un [guardrail][9] couvre l'action et la ressource qu'elle cible. Les guardrails définissent les actions que Bits peut entreprendre, où ces actions s'appliquent et qui doit les approuver.

## Infrastructure prise en charge {#supported-infrastructure}

Les actions sont disponibles pour l'infrastructure suivante :
- **Kubernetes** : actions sur les déploiements, StatefulSets, DaemonSets, Jobs, CronJobs, pods, ConfigMaps et PersistentVolumeClaims. Les actions sont exécutées via un [Private Action Runner][1] dans votre cluster.
- **AWS** : actions sur les fonctions AWS Lambda, les instances Amazon EC2 et les services Amazon ECS. Les actions sont exécutées via votre [intégration Datadog AWS][2].

Suivez ces étapes pour activer les actions d'infrastructure avant de lancer une investigation, afin que Bits puisse exécuter les actions de remédiation qu'il propose.

## Actions Kubernetes {#kubernetes-actions}

Pour l'infrastructure Kubernetes, Bits exécute les actions via un [Private Action Runner][3] sans propriétaire dans le Datadog Cluster Agent.

### Prérequis {#requirements}

- Le Datadog Agent et le Cluster Agent sont installés sur votre cluster avec la [dernière version][11] du Datadog Operator, ou le chart Helm Datadog 3.265.0 ou une version ultérieure. Le Cluster Agent doit être en version 7.84.0 ou ultérieure.
- Remote Configuration doit être activé pour votre organisation dans {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Remote Configuration{{< /ui >}}.
- La clé d'API utilisée par l'Agent dispose des fonctionnalités {{< ui >}}Remote Configuration{{< /ui >}} et {{< ui >}}Private Action Runner{{< /ui >}} activées. Activez-les dans [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}API Keys{{< /ui >}}][4].
- Pour configurer un Private Action Runner, vous devez disposer du rôle Datadog Admin.

### Activer les actions Kubernetes {#enable-kubernetes-actions}

Pour configurer des actions pour Kubernetes :

1. Mettez à jour les paramètres de votre configuration Datadog Cluster Agent pour activer à la fois un [Private Action Runner][3] et les actions Kubernetes :

   - Enregistrez l'exécuteur sans propriétaire (`api_key_only_enrollment`). Le Private Action Runner doit être sans propriétaire, car les guardrails autorisent les actions via les [Execution Policies][5], qui n'autorisent les actions privées que sur les exécuteurs sans propriétaire.
   - Activez les actions Kubernetes (`kubernetesActions`), ce qui donne au Cluster Agent l'autorisation de supprimer des pods, ainsi que de mettre à l'échelle, redémarrer, appliquer des correctifs aux déploiements et revenir à leurs versions précédentes.
   - Ajoutez les actions que vous souhaitez que Bits exécute à la `actions_allowlist`. La liste d'autorisation contrôle les actions que l'exécuteur peut exécuter. Bits peut recommander l'une des [actions Kubernetes prises en charge](#supported-kubernetes-actions), mais ne peut exécuter que celles figurant dans cette liste d'autorisation.

   {{< tabs >}}
   {{% tab "Datadog Operator" %}}

   1. Ajoutez ce qui suit à votre manifeste `DatadogAgent` (par exemple, `datadog-agent.yaml`) :

      ```yaml
      apiVersion: datadoghq.com/v2alpha1
      kind: DatadogAgent
      metadata:
        name: datadog
        annotations:
          cluster-agent.datadoghq.com/private-action-runner-enabled: "true"
          cluster-agent.datadoghq.com/private-action-runner-configdata: |
            private_action_runner:
              enabled: true
              api_key_only_enrollment: true
              actions_allowlist:
                # Deployments
                - "com.datadoghq.kubernetes.apps.scaleDeployment"
                - "com.datadoghq.kubernetes.apps.scaleDeploymentVertically"
                - "com.datadoghq.kubernetes.apps.rollbackDeployment"
                - "com.datadoghq.kubernetes.apps.restartDeployment"
                - "com.datadoghq.kubernetes.apps.patchDeployment"
                # StatefulSets and DaemonSets
                - "com.datadoghq.kubernetes.apps.patchStatefulSet"
                - "com.datadoghq.kubernetes.apps.patchDaemonSet"
                # Jobs and CronJobs
                - "com.datadoghq.kubernetes.batch.patchCronJob"
                - "com.datadoghq.kubernetes.batch.deleteJob"
                # Pods, ConfigMaps, and PersistentVolumeClaims
                - "com.datadoghq.kubernetes.core.deletePod"
                - "com.datadoghq.kubernetes.core.patchConfigMap"
                - "com.datadoghq.kubernetes.core.patchPersistentVolumeClaim"
      spec:
        features:
          remoteConfiguration:
            enabled: true
          kubernetesActions:
            enabled: true
      ```

   1. Appliquez le manifeste :

      ```bash
      kubectl apply -f datadog-agent.yaml
      ```

   {{% /tab %}}
   {{% tab "Helm" %}}

   1. Ajoutez ce qui suit à votre `values.yaml` :

      ```yaml
      remoteConfiguration:
        enabled: true
      datadog:
        kubernetesActions:
          enabled: true
      clusterAgent:
        enabled: true
        privateActionRunner:
          enabled: true
          apiKeyOnlyEnrollment: true
          actionsAllowlist:
            # Deployments
            - "com.datadoghq.kubernetes.apps.scaleDeployment"
            - "com.datadoghq.kubernetes.apps.scaleDeploymentVertically"
            - "com.datadoghq.kubernetes.apps.rollbackDeployment"
            - "com.datadoghq.kubernetes.apps.restartDeployment"
            - "com.datadoghq.kubernetes.apps.patchDeployment"
            # StatefulSets and DaemonSets
            - "com.datadoghq.kubernetes.apps.patchStatefulSet"
            - "com.datadoghq.kubernetes.apps.patchDaemonSet"
            # Jobs and CronJobs
            - "com.datadoghq.kubernetes.batch.patchCronJob"
            - "com.datadoghq.kubernetes.batch.deleteJob"
            # Pods, ConfigMaps, and PersistentVolumeClaims
            - "com.datadoghq.kubernetes.core.deletePod"
            - "com.datadoghq.kubernetes.core.patchConfigMap"
            - "com.datadoghq.kubernetes.core.patchPersistentVolumeClaim"
      ```

   1. Mettez à niveau la version :

      ```bash
      helm upgrade <RELEASE_NAME> datadog/datadog -f values.yaml
      ```

   {{% /tab %}}
   {{< /tabs >}}

1. Accédez à [{{< ui >}}Automation{{< /ui >}} > {{< ui >}}Action Catalog{{< /ui >}} > {{< ui >}}Private Action Runners{{< /ui >}}][6] et vérifiez que l'exécuteur apparaît comme **Active**. Son créateur doit être une clé d'API, et non un utilisateur.

1. Kubernetes Actions n'accorde pas les autorisations nécessaires pour les actions StatefulSet, DaemonSet, CronJob, Job, ConfigMap et PersistentVolumeClaim. Pour permettre à Bits d'exécuter ces actions, accordez des autorisations supplémentaires au compte de service du Cluster Agent. Tout d'abord, recherchez le compte de service dans l'espace de noms où vous avez installé l'Agent :

   ```bash
   kubectl get serviceaccounts -n <DATADOG_NAMESPACE> | grep cluster-agent
   ```

   Par défaut, il est nommé `<DATADOGAGENT_NAME>-cluster-agent` pour le Datadog Operator (par exemple, `datadog-cluster-agent`), ou `<RELEASE_NAME>-cluster-agent` pour Helm.

1. Créez un fichier nommé `bits-remediation-rbac.yaml` avec le contenu suivant. Remplacez `<CLUSTER_AGENT_SERVICE_ACCOUNT>` et `<DATADOG_NAMESPACE>` par vos valeurs.

   ```yaml
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRole
   metadata:
     name: datadog-bits-remediation-actions
   rules:
     # Roll back deployments
     - apiGroups: ["apps"]
       resources: ["replicasets"]
       verbs: ["get", "list"]
     # Patch StatefulSets and DaemonSets
     - apiGroups: ["apps"]
       resources: ["statefulsets", "daemonsets"]
       verbs: ["get", "patch"]
     # Patch CronJobs
     - apiGroups: ["batch"]
       resources: ["cronjobs"]
       verbs: ["get", "patch"]
     # Delete Jobs
     - apiGroups: ["batch"]
       resources: ["jobs"]
       verbs: ["get", "delete"]
     # Patch ConfigMaps and PersistentVolumeClaims
     - apiGroups: [""]
       resources: ["configmaps", "persistentvolumeclaims"]
       verbs: ["get", "patch"]
   ---
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRoleBinding
   metadata:
     name: datadog-bits-remediation-actions
   roleRef:
     apiGroup: rbac.authorization.k8s.io
     kind: ClusterRole
     name: datadog-bits-remediation-actions
   subjects:
     - kind: ServiceAccount
       name: <CLUSTER_AGENT_SERVICE_ACCOUNT>
       namespace: <DATADOG_NAMESPACE>
   ```

1. Appliquez le fichier :

   ```bash
   kubectl apply -f bits-remediation-rbac.yaml
   ```

1. [Créez un guardrail][8] pour les actions que vous souhaitez que Bits exécute, en limitant sa portée aux ressources sur lesquelles Bits doit les exécuter.

### Actions Kubernetes prises en charge {#supported-kubernetes-actions}

Le tableau suivant répertorie les actions Kubernetes prises en charge par Bits. Vous autorisez les actions en les ajoutant à la liste d'autorisation dans la configuration du Datadog Agent. Pour plus d'informations sur l'ajout d'actions à la liste d'autorisation, consultez la section [Activer les actions Kubernetes](#enable-kubernetes-actions).

| ID de l'action                                                  | Description                                                  |
| ---------------------------------------------------------- | ------------------------------------------------------------ |
| `com.datadoghq.kubernetes.apps.scaleDeployment`            | Modifier le nombre de réplicas d'un déploiement                     |
| `com.datadoghq.kubernetes.apps.scaleDeploymentVertically`  | Modifier les demandes ou les limites de CPU et de mémoire d'un déploiement |
| `com.datadoghq.kubernetes.apps.rollbackDeployment`         | Revenir à une révision précédente d'un déploiement                |
| `com.datadoghq.kubernetes.apps.restartDeployment`          | Redémarrer les pods dans un déploiement                             |
| `com.datadoghq.kubernetes.apps.patchDeployment`            | Appliquer un correctif à un déploiement                                           |
| `com.datadoghq.kubernetes.apps.patchStatefulSet`           | Appliquer un correctif à un StatefulSet                                          |
| `com.datadoghq.kubernetes.apps.patchDaemonSet`             | Appliquer un correctif à un DaemonSet                                            |
| `com.datadoghq.kubernetes.batch.patchCronJob`              | Appliquer un correctif à un CronJob                                              |
| `com.datadoghq.kubernetes.batch.deleteJob`                 | Supprimer un job                                                 |
| `com.datadoghq.kubernetes.core.deletePod`                  | Supprimer un pod                                                 |
| `com.datadoghq.kubernetes.core.patchConfigMap`             | Appliquer un correctif à un ConfigMap                                            |
| `com.datadoghq.kubernetes.core.patchPersistentVolumeClaim` | Appliquer un correctif à un PersistentVolumeClaim                                |

## Actions AWS {#aws-actions}

{{< callout url="https://www.datadoghq.com/product-preview/bits-autonomous-operations-preview-capabilities" >}}
  Les actions AWS sont en Preview. Cliquez sur <strong>Request Access</strong> pour rejoindre le programme de version préliminaire.
{{< /callout >}}

Bits exécute les actions AWS via votre intégration Datadog AWS. Cela signifie que vous n'avez pas besoin d'un Private Action Runner ou d'une connexion distincte pour celles-ci.

### Activer les actions AWS {#enable-aws-actions}

Pour configurer des actions pour AWS :

1. Configurez l'[intégration Datadog AWS][2] pour chaque compte sur lequel Bits peut effectuer une action. Dans Datadog, accédez à {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Amazon Web Services{{< /ui >}} et confirmez que le compte apparaît comme connecté.

1. Pour permettre à Bits d'exécuter une action, ajoutez l'autorisation IAM de cette action au rôle.

   Datadog exécute les actions AWS en assumant le rôle IAM que vous avez créé dans votre compte AWS lors de la configuration de l'intégration AWS. Par défaut, ce rôle peut uniquement lire les données.

   Le tableau suivant répertorie l'autorisation IAM requise par chaque action :

   | Ressource   | Action                        | Autorisation IAM requise              |
   | ---------- | ----------------------------- | ------------------------------------ |
   | AWS Lambda | Appeler la fonction Lambda        | `lambda:InvokeFunction`              |
   | AWS Lambda | Définir la concurrence de la fonction      | `lambda:PutFunctionConcurrency`      |
   | AWS Lambda | Mettre à jour la configuration de la fonction | `lambda:UpdateFunctionConfiguration` |
   | Amazon EC2 | Redémarrer l'instance EC2           | `ec2:RebootInstances`                |
   | Amazon EC2 | Démarrer l'instance EC2            | `ec2:StartInstances`                 |
   | Amazon EC2 | Arrêter l'instance EC2             | `ec2:StopInstances`                  |
   | Amazon ECS | Mettre à jour le service ECS            | `ecs:UpdateService`                  |

1. Ajoutez une stratégie en ligne au rôle d'intégration Datadog qui autorise les actions que vous souhaitez que Bits exécute. Si vous configurez l'intégration avec CloudFormation, le rôle est nommé `DatadogIntegrationRole` par défaut. Pour obtenir des instructions, consultez [Ajout et suppression d'autorisations d'identité IAM][7] dans la documentation AWS.

1. [Créez un garde-fou][8] pour les actions que vous souhaitez que Bits exécute, en le limitant aux ressources sur lesquelles vous souhaitez que Bits les exécute.

## Exécuter une action {#run-an-action}

Lorsqu'une investigation recommande une action d'infrastructure :

1. Dans l'investigation, sous {{< ui >}}Next Steps{{< /ui >}}, examinez l'action proposée, sa cible et les valeurs de ses paramètres.
1. Cliquez sur {{< ui >}}Approve{{< /ui >}} dans l'investigation ou dans la demande d'approbation Slack. Seuls les approbateurs désignés dans le garde-fou peuvent donner leur approbation. Dans Slack, le message est mis à jour directement pour indiquer qui a approuvé l'action et l'état de son exécution.
1. Une fois l'action exécutée, cliquez sur {{< ui >}}Verify Resolution{{< /ui >}} pour [confirmer que le problème est résolu][10].

[1]: /fr/actions/private_actions/
[2]: /fr/integrations/amazon_web_services/
[3]: /fr/actions/private_actions/set_up_agent_based/
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: /fr/actions/execution_policies/
[6]: https://app.datadoghq.com/actions/private-action-runners
[7]: https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_manage-attach-detach.html
[8]: /fr/bits_ai/bits_remediation/guardrails/#create-a-guardrail
[9]: /fr/bits_ai/bits_remediation/guardrails/
[10]: /fr/bits_ai/bits_remediation/#validate-that-issues-are-resolved
[11]: https://github.com/DataDog/datadog-operator/releases