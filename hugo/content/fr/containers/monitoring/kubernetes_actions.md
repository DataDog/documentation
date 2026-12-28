---
description: Exécutez des actions sur vos ressources Kubernetes, telles que la suppression
  d'un pod ou le retour à une version précédente d'un déploiement, depuis Kubernetes
  Explorer.
further_reading:
- link: /containers/monitoring/kubernetes_explorer/
  tag: Documentation
  text: Kubernetes Explorer
- link: /account_management/teams/
  tag: Documentation
  text: Datadog Teams
- link: https://www.datadoghq.com/blog/kubernetes-actions/
  tag: Blog
  text: Corriger les charges de travail Kubernetes dans Datadog avec Kubernetes Actions
site_support_id: kubernetes_actions
title: Kubernetes Actions
---
{{< callout url="https://www.datadoghq.com/product-preview/kubernetes-actions/" >}}
Kubernetes Actions est en Preview. Pour vous inscrire, cliquez sur <strong>Demander l'accès</strong> et remplissez le formulaire.
{{< /callout >}}

Kubernetes Actions vous permet d'exécuter des actions sur vos ressources Kubernetes depuis [Kubernetes Explorer][4]. Utilisez ces actions pour résoudre un problème depuis la même page où vous l'avez trouvé, sans passer à `kubectl`.

Vous pouvez exécuter les actions suivantes :

- Supprimer un pod
- Redémarrer un déploiement
- Revenir à une version précédente d'un déploiement
- Afficher le manifeste complet d'une ConfigMap

Le Datadog Cluster Agent dans votre cluster exécute chaque action. Datadog transmet les actions au Cluster Agent via deux canaux de distribution : le [Private Action Runner][2] du Cluster Agent, qui reçoit chaque action sous forme de tâche signée, et [Remote Configuration][3].

Kubernetes Actions n'exécute pas d'actions sur les ressources des espaces de noms protégés suivants :

- `kube-system`
- `kube-public`
- `kube-node-lease`
- `datadog`
- `datadog-agent`
- `cert-manager`
- `kyverno`
- `gatekeeper-system`
- `istio-system`
- `linkerd`

## Prérequis {#prerequisites}

- Datadog Cluster Agent 7.84.0 ou version ultérieure.
- Datadog recommande d'utiliser le chart Helm Datadog (`datadog/datadog`) 3.265.0 ou version ultérieure, ou le Datadog Operator 1.32.0 ou version ultérieure. Vous pouvez utiliser le chart Helm 3.228.0 ou version ultérieure, ou l'Operator 1.29.0 ou version ultérieure, mais ils nécessitent davantage de configuration.
- [Remote Configuration][3] activée. Remote Configuration est activée par défaut dans le chart Helm et l'Operator. Si vous activez Kubernetes Actions alors que Remote Configuration est désactivée, le Cluster Agent ne démarre pas.
- Élection du leader du Cluster Agent activée. L'élection du leader est activée par défaut dans le chart Helm et l'Operator.
- Le Datadog Agent qui s'exécute sur vos nœuds. L'Agent signale vos pods à Datadog. Sans l'Agent, les actions sur les pods échouent car Datadog ne peut pas trouver le pod.
- [Kubernetes Explorer][4] activé. Datadog l'utilise pour trouver chaque ressource et son tag `team`. Kubernetes Explorer est activé par défaut dans le chart Helm et l'Operator.
- Une [clé d'API][5] Datadog. Utilisez la clé d'API que votre Agent utilise. Vous n'avez pas besoin de clé d'application.

## Donner aux utilisateurs l'accès à Kubernetes Actions {#give-users-access-to-kubernetes-actions}

### Créer un rôle avec les autorisations Kubernetes Actions {#create-a-role-with-the-kubernetes-actions-permissions}

Kubernetes Actions utilise les autorisations suivantes :

- **Kubernetes Actions Read** : afficher les actions et leur historique.
- **Kubernetes Actions Write** : exécuter des actions.

Pour exécuter une action, un utilisateur doit disposer des deux autorisations et être membre de l'équipe qui possède la ressource. Consultez la section [Taguer vos ressources avec une équipe](#tag-your-resources-with-a-team).

Si un utilisateur ne dispose pas des autorisations requises ou n'est pas membre de l'équipe, l'action n'est pas disponible dans Kubernetes Explorer. Survolez l'action pour voir les autorisations qu'elle requiert.

Les rôles gérés par Datadog n'incluent pas Kubernetes Actions Write. Pour donner cette autorisation aux utilisateurs, créez un [rôle personnalisé][6] avec les autorisations {{< ui >}}Kubernetes Actions Read{{< /ui >}} et {{< ui >}}Kubernetes Actions Write{{< /ui >}}. Ensuite, [attribuez le rôle][7] à chaque utilisateur qui exécute des actions. Les utilisateurs conservent leurs rôles existants et le nouveau rôle ajoute des autorisations.

### Taguer vos ressources avec une équipe {#tag-your-resources-with-a-team}

Les utilisateurs ne peuvent exécuter des actions que sur des ressources appartenant à l'une de leurs [équipes Datadog][8]. Avant l'exécution d'une action, Datadog lit le tag `team` de la ressource cible et vérifie si l'utilisateur est membre de cette équipe. Si la ressource n'a pas de tag `team` ou si l'utilisateur n'est pas membre de l'équipe, Datadog rejette l'action.

Pour affecter une ressource à une équipe, ajoutez un label `team` défini sur l'identifiant de l'équipe, et non sur son nom d'affichage. Par exemple, pour une équipe dont le nom d'affichage est `My Team` et l'identifiant `my-team`, utilisez `team: my-team`. Le Cluster Agent ajoute le tag `team` à partir du label.

| Action | Ressource nécessitant le label `team` |
| --- | --- |
| Supprimer un pod | Le pod. Ajoutez le label au modèle de pod du déploiement afin que chaque pod le reçoive. |
| Redémarrer un déploiement ou revenir à une version précédente | Le déploiement. |
| Afficher le manifeste complet d'une ConfigMap | La ConfigMap. |

Par exemple, le manifeste suivant permet aux membres de l'équipe `my-team` de redémarrer le déploiement `my-app`, de revenir à une version précédente et de supprimer ses pods :

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-app
  labels:
    team: my-team          # Restart and roll back the deployment
spec:
  template:
    metadata:
      labels:
        app: my-app
        team: my-team      # Delete pods
```

Lorsque vous affectez des ressources à des équipes, respectez les règles suivantes :

- **Utiliser une annotation pour plusieurs équipes** : les valeurs des labels ne peuvent pas contenir de virgules. Pour affecter une ressource à plusieurs équipes, utilisez une annotation `team` avec une liste d'identifiants séparés par des virgules au lieu du label, par exemple `team: "my-team,other-team"`.
- **Attendre que les nouveaux labels prennent effet** : Datadog utilise les données de ressource reçues au cours des 15 dernières minutes. Un nouveau label peut mettre quelques minutes à prendre effet.
- **Ajouter les utilisateurs à l'équipe dans la bonne organisation** : l'appartenance à une équipe s'applique à une seule organisation Datadog. Les utilisateurs doivent être membres de l'équipe dans l'organisation où ils exécutent l'action.

## Activer Kubernetes Actions sur le Cluster Agent {#enable-kubernetes-actions-on-the-cluster-agent}

Suivez les instructions correspondant à votre méthode et version de déploiement. Dans chaque exemple, remplacez `7.84.6` par la version du Cluster Agent que vous exécutez (7.84.0 ou version ultérieure).

{{< tabs >}}
{{% tab "Datadog Operator" %}}

### Datadog Operator 1.32.0 ou version ultérieure {#datadog-operator-1320-or-later}

1. Mettez à niveau le Datadog Operator vers la version 1.32.0 ou ultérieure :

   ```bash
   helm repo update
   helm upgrade --install datadog-operator datadog/datadog-operator \
     --namespace <NAMESPACE>
   ```

1. Dans votre manifeste `DatadogAgent` (par exemple, `datadog-agent.yaml`), activez `features.kubernetesActions` et définissez le tag de l'image du Cluster Agent :

   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
     namespace: <NAMESPACE>
   spec:
     features:
       kubernetesActions:
         enabled: true
     override:
       clusterAgent:
         image:
           tag: 7.84.6
   ```

   Ne définissez pas `spec.features.remoteConfiguration.enabled: false`.

1. Appliquez le manifeste :

   ```bash
   kubectl apply -f datadog-agent.yaml
   ```

Cette version de l'Operator accorde au Cluster Agent toutes les autorisations Kubernetes dont les actions ont besoin.

### Datadog Operator de la version 1.29.0 à la version 1.31.x {#datadog-operator-1290-to-131x}

Ces versions de l'Operator activent le canal de distribution Private Action Runner uniquement via des annotations sur la ressource `DatadogAgent`.

1. Dans votre manifeste `DatadogAgent`, ajoutez les annotations, activez `features.kubernetesActions` et définissez le tag de l'image du Cluster Agent :

   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
     namespace: <NAMESPACE>
     annotations:
       cluster-agent.datadoghq.com/private-action-runner-enabled: "true"
       cluster-agent.datadoghq.com/private-action-runner-configdata: |
         private_action_runner:
           enabled: true
           self_enroll: true
           identity_secret_name: datadog-private-action-runner-identity
   spec:
     features:
       kubernetesActions:
         enabled: true
     override:
       clusterAgent:
         image:
           tag: 7.84.6
   ```

   Copiez l'annotation `private-action-runner-configdata` exactement, y compris `self_enroll` et `identity_secret_name`. Si l'une ou l'autre ligne est manquante, le Cluster Agent ne peut pas stocker ses identifiants et les actions ne s'exécutent pas. Vous n'avez pas besoin d'ajouter des actions Kubernetes à un `actions_allowlist`, car `features.kubernetesActions.enabled: true` les autorise.

   Ne définissez pas `spec.features.remoteConfiguration.enabled: false`.

1. Appliquez le manifeste :

   ```bash
   kubectl apply -f datadog-agent.yaml
   ```

1. Pour permettre aux utilisateurs de restaurer des déploiements, suivez les étapes de la section [Accorder l'autorisation de restauration](#grant-the-rollback-permission-earlier-versions-only). Ces versions de l'opérateur n'accordent pas au Cluster Agent l'autorisation de lire les ReplicaSets, nécessaire aux restaurations.

{{% /tab %}}
{{% tab "Helm" %}}

### Chart Helm 3.265.0 ou ultérieur {#helm-chart-32650-or-later}

1. Ajoutez ce qui suit à votre fichier `values.yaml` :

   ```yaml
   datadog:
     kubernetesActions:
       enabled: true

   clusterAgent:
     enabled: true
     image:
       tag: 7.84.6
   ```

   Conservez vos autres paramètres dans le fichier `values.yaml`. Ne définissez ni `datadog.leaderElection: false` ni `remoteConfiguration.enabled: false`.

1. Mettez à niveau la version déployée :

   ```bash
   helm repo update
   helm upgrade --install <RELEASE_NAME> datadog/datadog \
     --version <CHART_VERSION> \
     --namespace <NAMESPACE> \
     -f values.yaml
   ```

Cette version du chart Helm accorde au Cluster Agent toutes les autorisations Kubernetes nécessaires aux actions.

### Chart Helm de la version 3.228.0 à la version 3.264.x {#helm-chart-32280-to-3264x}

1. Ajoutez ce qui suit à votre fichier `values.yaml`, où `clusterAgent.privateActionRunner.enabled` active le canal de distribution Private Action Runner :

   ```yaml
   datadog:
     kubernetesActions:
       enabled: true

   clusterAgent:
     enabled: true
     image:
       tag: 7.84.6
     privateActionRunner:
       enabled: true
   ```

   Conservez vos autres paramètres dans le fichier `values.yaml`. Ne définissez ni `datadog.leaderElection: false` ni `remoteConfiguration.enabled: false`.

1. Mettez à niveau la version déployée avec votre version actuelle du chart Helm :

   ```bash
   helm repo update
   helm upgrade --install <RELEASE_NAME> datadog/datadog \
     --version <CHART_VERSION> \
     --namespace <NAMESPACE> \
     -f values.yaml
   ```

1. Pour permettre aux utilisateurs de restaurer des déploiements, suivez les étapes de la section [Accorder l'autorisation de restauration](#grant-the-rollback-permission-earlier-versions-only). Ces versions du chart Helm n'accordent pas au Cluster Agent l'autorisation de lire les ReplicaSets, nécessaire aux restaurations.

{{% /tab %}}
{{< /tabs >}}

### Accorder l'autorisation de restauration (versions antérieures uniquement) {#grant-the-rollback-permission-earlier-versions-only}

Effectuez ces étapes uniquement si vous utilisez le chart Helm de la version 3.228.0 à la version 3.264.x, ou l'opérateur de la version 1.29.0 à la version 1.31.x. Ces versions permettent au Cluster Agent de supprimer des pods et de redémarrer des déploiements. Pour restaurer des déploiements, le Cluster Agent doit également pouvoir lire les ReplicaSets. Le chart Helm 3.265.0 ou ultérieur et l'opérateur 1.32.0 ou ultérieur accordent cette autorisation, vous n'avez donc pas besoin de suivre ces étapes.

1. Recherchez le nom du compte de service du Cluster Agent :

   ```bash
   kubectl -n <NAMESPACE> get deploy -l app.kubernetes.io/component=cluster-agent \
     -o jsonpath='{.items[0].spec.template.spec.serviceAccountName}'
   ```

   Avec Helm, le nom est généralement `datadog-cluster-agent`, ou `<RELEASE_NAME>-datadog-cluster-agent` si votre nom de release ne contient pas `datadog`. Avec l'opérateur, le nom est `<DATADOGAGENT_NAME>-cluster-agent`, par exemple `datadog-cluster-agent`.

1. Créez un fichier nommé `datadog-kubernetes-actions-extra.yaml` avec le contenu suivant, en remplaçant `<SERVICE_ACCOUNT>` et `<NAMESPACE>` par vos valeurs :

   ```yaml
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRole
   metadata:
     name: datadog-kubernetes-actions-extra
   rules:
     - apiGroups: ["apps"]
       resources: ["replicasets"]
       verbs: ["get", "list"]
   ---
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRoleBinding
   metadata:
     name: datadog-kubernetes-actions-extra
   roleRef:
     apiGroup: rbac.authorization.k8s.io
     kind: ClusterRole
     name: datadog-kubernetes-actions-extra
   subjects:
     - kind: ServiceAccount
       name: <SERVICE_ACCOUNT>
       namespace: <NAMESPACE>
   ```

1. Appliquez le fichier :

   ```bash
   kubectl apply -f datadog-kubernetes-actions-extra.yaml
   ```

### Supprimer la configuration des versions antérieures {#remove-configuration-for-earlier-versions}

Le chart Helm 3.228.0 à 3.264.x et l'opérateur 1.29.0 à 1.31.x nécessitent des paramètres dont les versions ultérieures n'ont pas besoin. Une fois la mise à niveau vers le chart Helm 3.265.0 ou version ultérieure, ou vers l'opérateur 1.32.0 ou version ultérieure effectuée, suivez ces étapes :

1. Mettez à jour votre fichier `values.yaml` ou votre manifeste `DatadogAgent` pour qu'il corresponde aux instructions de votre nouvelle version.
1. Supprimez la configuration dont la nouvelle version n'a pas besoin :
   - **Helm** : si vous avez ajouté `clusterAgent.privateActionRunner.enabled: true` uniquement pour Kubernetes Actions, supprimez-le. `datadog.kubernetesActions.enabled: true` active le Private Action Runner.
   - **Operator** : Supprimez les annotations `cluster-agent.datadoghq.com/private-action-runner-enabled` et `cluster-agent.datadoghq.com/private-action-runner-configdata`.
1. Supprimez le ClusterRole et le ClusterRoleBinding de restauration, dont la nouvelle version n'a plus besoin :

   ```bash
   kubectl delete clusterrolebinding datadog-kubernetes-actions-extra
   kubectl delete clusterrole datadog-kubernetes-actions-extra
   ```

Le Cluster Agent conserve son secret `datadog-private-action-runner-identity`, il n'a donc pas besoin de s'inscrire à nouveau.

## Configuration facultative {#optional-configuration}

### Désactiver le canal de distribution de Remote Configuration {#disable-the-remote-configuration-delivery-channel}

Vous pouvez arrêter l'envoi d'actions via Remote Configuration. Les actions utilisent alors uniquement le Private Action Runner. Remote Configuration reste activée pour le Cluster Agent.

Cette option nécessite le Cluster Agent 7.86.0 ou version ultérieure, et le chart Helm 3.265.0 ou version ultérieure ou l'opérateur 1.32.0 ou version ultérieure. Dans le Cluster Agent 7.84.x et 7.85.x, Remote Configuration est toujours un second canal de distribution et vous ne pouvez pas le désactiver.

- **Helm** : Définissez `datadog.kubernetesActions.communication.remoteConfiguration.enabled: false`.
- **Operator** : Définissez `spec.features.kubernetesActions.communication.remoteConfiguration.enabled: false`.

### Accorder l'autorisation d'afficher les manifestes de ConfigMap {#grant-permission-to-view-configmap-manifests}

Pour permettre aux utilisateurs d'afficher le manifeste complet d'une ConfigMap, le Cluster Agent doit pouvoir lire les ConfigMaps. Cette autorisation donne au Cluster Agent un accès en lecture à toutes les ConfigMaps du cluster. Effectuez ces étapes uniquement si vos utilisateurs ont besoin de voir les clés et les valeurs des ConfigMaps.

1. Recherchez le nom du compte de service du Cluster Agent :

   ```bash
   kubectl -n <NAMESPACE> get deploy -l app.kubernetes.io/component=cluster-agent \
     -o jsonpath='{.items[0].spec.template.spec.serviceAccountName}'
   ```

1. Créez un fichier nommé `datadog-kubernetes-actions-configmaps.yaml` avec le contenu suivant, en remplaçant `<SERVICE_ACCOUNT>` et `<NAMESPACE>` par vos valeurs :

   ```yaml
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRole
   metadata:
     name: datadog-kubernetes-actions-configmaps
   rules:
     - apiGroups: [""]
       resources: ["configmaps"]
       verbs: ["get"]
   ---
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRoleBinding
   metadata:
     name: datadog-kubernetes-actions-configmaps
   roleRef:
     apiGroup: rbac.authorization.k8s.io
     kind: ClusterRole
     name: datadog-kubernetes-actions-configmaps
   subjects:
     - kind: ServiceAccount
       name: <SERVICE_ACCOUNT>
       namespace: <NAMESPACE>
   ```

1. Appliquez le fichier :

   ```bash
   kubectl apply -f datadog-kubernetes-actions-configmaps.yaml
   ```

## Vérifiez la configuration {#verify-the-setup}

1. Vérifiez que le Cluster Agent a redémarré avec la version 7.84.0 ou ultérieure et qu'il est en cours d'exécution :

   ```bash
   kubectl -n <NAMESPACE> get pods -l app.kubernetes.io/component=cluster-agent \
     -o jsonpath='{range .items[*]}{.metadata.name}{"  "}{.spec.containers[0].image}{"  "}{.status.phase}{"\n"}{end}'
   ```

1. Vérifiez que le Cluster Agent est inscrit auprès de Datadog. Le secret des identifiants apparaît 1 à 2 minutes après le démarrage du Cluster Agent :

   ```bash
   kubectl -n <NAMESPACE> get secret datadog-private-action-runner-identity
   ```

1. Vérifiez que Kubernetes Actions est activé :

   ```bash
   kubectl -n <NAMESPACE> logs -l app.kubernetes.io/component=cluster-agent --tail=-1 | grep -i kubeactions
   ```

   La sortie inclut `Starting kubeactions component`.

1. (Facultatif) Dans Datadog, accédez à [{{< ui >}}Private Action Runners{{< /ui >}}][9] et recherchez votre cluster. Son nom d'exécuteur suit le format `<CLUSTER_NAME>-<DATE><TIME>`, par exemple `prod-us1-20261026132607`.

1. Exécutez une action de test. Dans [Kubernetes Explorer][1], supprimez un pod jetable qui possède une étiquette `team` pour l'une de vos équipes.

   Le statut de l'action passe de **Pending** à **Received** puis à **Completed**, généralement en quelques secondes. Kubernetes crée ensuite un pod de remplacement.

## Exécuter une action {#run-an-action}

1. Dans [Kubernetes Explorer][1], cliquez sur une ressource pour ouvrir son panneau latéral.
1. Cliquez sur l'action que vous souhaitez exécuter.
1. Vérifiez le statut de l'action. Il passe de **Pending** à **Received** puis à **Completed**.

### Afficher le manifeste complet d'une ConfigMap {#view-the-full-manifest-of-a-configmap}

Pour limiter le risque de stockage de données sensibles dans Datadog, l'Agent collecte uniquement les métadonnées des ConfigMaps. L'Agent supprime les champs `data`, `binaryData` et `managedFields` dans votre cluster avant d'envoyer la ConfigMap à Datadog. Pour voir les clés et les valeurs d'une ConfigMap, demandez le manifeste complet au Cluster Agent. Le Cluster Agent a besoin d'une autorisation pour lire les ConfigMaps. Consultez la section [Accorder l'autorisation d'afficher les manifestes de ConfigMap](#grant-permission-to-view-configmap-manifests).

L'affichage du manifeste complet est une action Kubernetes distincte. Elle utilise les mêmes autorisations et contrôles d'appartenance à l'équipe que les autres actions.

Pour afficher le manifeste complet d'une ConfigMap :

1. Dans [Kubernetes Explorer][1], cliquez sur une ConfigMap pour ouvrir son panneau latéral.
1. Cliquez sur l'onglet {{< ui >}}YAML{{< /ui >}}.
1. Cliquez sur {{< ui >}}View Full Manifest{{< /ui >}}.

Si {{< ui >}}View Full Manifest{{< /ui >}} n'est pas disponible, survolez-le pour voir les autorisations dont vous avez besoin.

## Dépannage {#troubleshooting}

| Problème | Cause | Solution |
| --- | --- | --- |
| Une action n'est pas disponible dans Kubernetes Explorer. | L'utilisateur ne dispose pas des autorisations requises ou n'est pas membre de l'équipe propriétaire de la ressource. | Survolez l'action pour voir les autorisations qu'elle requiert. Consultez la section [Créer un rôle avec les autorisations Kubernetes Actions](#create-a-role-with-the-kubernetes-actions-permissions). |
| Les autorisations Kubernetes Actions n'apparaissent pas dans l'éditeur de rôle. | Kubernetes Actions n'est pas activé pour votre organisation. | [Inscrivez-vous à la préversion][10]. |
| Une action échoue avec `permission denied: failed to retrieve resource team tag: no pod found matching query` ou `no deployment found`. | Datadog n'a pas reçu la ressource. Le Datadog Agent ne s'exécute pas sur ce nœud, ou la ressource est nouvelle. | Vérifiez que le Datadog Agent s'exécute sur chaque nœud. Attendez quelques minutes et réexécutez l'action. |
| Une action échoue avec `permission denied: resource has no team tags`. | La ressource n'a pas d'étiquette `team`. | Ajoutez une étiquette `team` et attendez quelques minutes. Consultez la section [Taguer vos ressources avec une équipe](#tag-your-resources-with-a-team). |
| Une action échoue avec `permission denied: user is not a member of team(s)`. | L'utilisateur n'est pas membre de l'équipe sur la ressource. | Ajoutez l'utilisateur à l'équipe dans l'organisation où il exécute l'action, ou corrigez l'étiquette `team` sur la ressource. |
| Le Cluster Agent redémarre avec `remote config is a required dependency for kubeactions`. | Remote Configuration est désactivé. | Activez Remote Configuration. |
| Le secret `datadog-private-action-runner-identity` n'apparaît pas. | L'élection du leader est désactivée, le Cluster Agent est antérieur à la version 7.84.0, ou l'annotation `private-action-runner-configdata` de l'Operator est incomplète. | Vérifiez les exigences dans la section [Prérequis](#prerequisites). Pour les versions 1.29.0 à 1.31.x de l'Operator, copiez l'annotation exactement. |
| Les logs du Cluster Agent ne mentionnent pas Kubernetes Actions. | Le Cluster Agent est antérieur à la version 7.84.0. | Mettez à niveau le Cluster Agent. |
| Les actions restent au statut **Pending**. | Le Cluster Agent n'est pas inscrit. | Effectuez les étapes 1 et 2 de la section [Vérifier la configuration](#verify-the-setup). |
| Une restauration échoue avec `forbidden`. | Le Cluster Agent ne peut pas lire les ReplicaSets. | Mettez à niveau le chart Helm ou l'Operator, ou suivez les étapes de la section [Accorder l'autorisation de restauration](#grant-the-rollback-permission-earlier-versions-only). |
| La visualisation du manifeste complet d'un ConfigMap échoue avec `forbidden`. | Le Cluster Agent ne peut pas lire les ConfigMaps. | Suivez les étapes de la section [Accorder l'autorisation de visualiser les manifestes ConfigMap](#grant-permission-to-view-configmap-manifests). |
| Datadog rejette une action dans un espace de noms tel que `kube-system`. | Kubernetes Actions n'exécute pas d'actions sur les ressources dans les espaces de noms protégés. | Ce comportement est attendu. |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/orchestration/overview
[2]: /fr/actions/private_actions/
[3]: /fr/remote_configuration/
[4]: /fr/containers/monitoring/kubernetes_explorer/
[5]: /fr/account_management/api-app-keys/#api-keys
[6]: /fr/account_management/rbac/?tab=datadogapplication#custom-roles
[7]: /fr/account_management/users/
[8]: /fr/account_management/teams/
[9]: https://app.datadoghq.com/actions/private-action-runners
[10]: https://www.datadoghq.com/product-preview/kubernetes-actions/