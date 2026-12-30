---
description: Kubernetes Explorer에서 포드 삭제 또는 배포 롤백과 같은 Kubernetes 리소스에 대한 작업을 실행하세요.
further_reading:
- link: /containers/monitoring/kubernetes_explorer/
  tag: 설명서
  text: Kubernetes 탐색기
- link: /account_management/teams/
  tag: 설명서
  text: Datadog Teams
- link: https://www.datadoghq.com/blog/kubernetes-actions/
  tag: 블로그
  text: Datadog에서 Kubernetes Actions를 사용한 Kubernetes 워크로드 수정
site_support_id: kubernetes_actions
title: Kubernetes Actions
---
{{< callout url="https://www.datadoghq.com/product-preview/kubernetes-actions/" >}}
Kubernetes Actions는 현재 미리 보기 상태입니다. 가입하려면 <strong>Request Access</strong>를 클릭한 후 양식을 작성합니다.
{{< /callout >}}

Kubernetes Actions를 사용하면 [Kubernetes Explorer][4]에서 Kubernetes 리소스에 대한 작업을 실행할 수 있습니다. 이러한 작업을 사용하여 `kubectl`로 전환하지 않고 문제를 발견한 페이지에서 바로 문제를 해결하세요.

다음 작업을 실행할 수 있습니다.

- 포드 삭제
- 배포 재시작
- 배포 롤백
- ConfigMap의 전체 매니페스트 보기

클러스터의 Datadog Cluster Agent가 각 작업을 실행합니다. Datadog은 두 가지 전달 채널, 즉 각 작업을 서명된 작업으로 수신하는 Cluster Agent의 [Private Action Runner][2]와 [Remote Configuration][3]을 통해 Cluster Agent에 작업을 전달합니다.

Kubernetes Actions는 다음 보호된 네임스페이스의 리소스에 대해서는 작업을 실행하지 않습니다.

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

## 전제 조건 {#prerequisites}

- Datadog Cluster Agent 7.84.0 이상.
- Datadog은 Datadog Helm 차트(`datadog/datadog`) 3.265.0 이상 또는 Datadog Operator 1.32.0 이상을 사용할 것을 권장합니다. Helm 차트 3.228.0 이상 또는 Operator 1.29.0 이상을 사용할 수 있지만, 추가 구성이 필요합니다.
- [Remote Configuration][3] 활성화. Remote Configuration은 Helm 차트와 Operator에서 기본적으로 활성화되어 있습니다. Remote Configuration이 비활성화된 상태에서 Kubernetes Actions를 활성화하면 Cluster Agent가 시작되지 않습니다.
- Cluster Agent 리더 선출 활성화. 리더 선출은 Helm 차트와 Operator에서 기본적으로 활성화되어 있습니다.
- 노드에서 실행 중인 Datadog Agent. Agent가 포드를 Datadog에 보고합니다. Agent가 없으면 Datadog이 포드를 찾을 수 없어 포드에 대한 작업이 실패합니다.
- [Kubernetes Explorer][4] 활성화됨. Datadog은 이를 사용하여 각 리소스와 해당 `team` 태그를 찾습니다. Kubernetes Explorer는 Helm 차트와 Operator에서 기본적으로 활성화되어 있습니다.
- Datadog [API 키][5]. Agent가 사용하는 API 키를 사용하세요. 애플리케이션 키는 필요하지 않습니다.

## 사용자에게 Kubernetes Actions 액세스 권한 부여 {#give-users-access-to-kubernetes-actions}

### Kubernetes Actions 권한이 있는 역할 생성 {#create-a-role-with-the-kubernetes-actions-permissions}

Kubernetes Actions는 다음 권한을 사용합니다.

- **Kubernetes Actions Read**: 작업 및 작업 기록 보기.
- **Kubernetes Actions Write**: 작업 실행.

작업을 실행하려면 사용자에게 두 권한이 모두 필요하며, 리소스를 소유한 팀의 구성원이어야 합니다. [리소스에 팀 태그 지정](#tag-your-resources-with-a-team) 섹션을 참조하세요.

사용자에게 필요한 권한이나 팀 멤버십이 없으면 Kubernetes Explorer에서 작업을 사용할 수 없습니다. 작업 위로 마우스를 가져가면 필요한 권한을 확인할 수 있습니다.

Datadog 관리형 역할에는 Kubernetes Actions Write가 포함되어 있지 않습니다. 사용자에게 이 권한을 부여하려면 {{< ui >}}Kubernetes Actions Read{{< /ui >}} 및 {{< ui >}}Kubernetes Actions Write{{< /ui >}} 권한이 있는 [사용자 지정 역할][6]을 만드세요. 그런 다음 작업을 실행하는 각 사용자에게 [역할을 할당][7]하세요. 사용자는 기존 역할을 유지하며, 새 역할이 권한을 추가합니다.

### 리소스에 팀 태그 지정 {#tag-your-resources-with-a-team}

사용자는 자신의 [Datadog 팀][8] 중 하나에 속한 리소스에서만 작업을 실행할 수 있습니다. 작업이 실행되기 전에 Datadog은 대상 리소스의 `team` 태그를 읽고 사용자가 해당 팀의 구성원인지 확인합니다. 리소스에 `team` 태그가 없거나 사용자가 팀 구성원이 아닌 경우 Datadog은 작업을 거부합니다.

리소스를 팀에 할당하려면 팀의 표시 이름이 아닌 팀 핸들로 설정된 `team` 레이블을 추가하세요. 예를 들어, 표시 이름이 `My Team`이고 핸들이 `my-team`인 팀의 경우 `team: my-team`을 사용하세요. Cluster Agent는 레이블에서 `team` 태그를 추가합니다.

| 작업 | `team` 레이블이 필요한 리소스 |
| --- | --- |
| 포드 삭제 | 해당 포드. 모든 포드에 레이블이 적용되도록 배포의 포드 템플릿에 레이블을 추가하세요. |
| 배포 다시 시작 또는 롤백 | 해당 배포. |
| ConfigMap의 전체 매니페스트 보기 | 해당 ConfigMap. |

예를 들어, 다음 매니페스트를 사용하면 `my-team` 팀 구성원이 `my-app` 배포를 다시 시작 및 롤백하고 해당 포드를 삭제할 수 있습니다.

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

리소스를 팀에 할당할 때는 다음 규칙을 따르세요.

- **둘 이상의 팀에 주석 사용**: 레이블 값에는 쉼표를 포함할 수 없습니다. 리소스를 둘 이상의 팀에 할당하려면 레이블 대신 쉼표로 구분된 핸들 목록이 포함된 `team` 주석을 사용하세요(예: `team: "my-team,other-team"`).
- **새 레이블 적용 대기**: Datadog은 지난 15분 동안 수신한 리소스 데이터를 사용합니다. 새 레이블이 적용되는 데 몇 분 정도 걸릴 수 있습니다.
- **올바른 조직의 팀에 사용자 추가**: 팀 멤버십은 하나의 Datadog 조직에 적용됩니다. 사용자는 작업을 실행하는 조직의 팀 멤버여야 합니다.

## Cluster Agent에서 Kubernetes Actions 활성화 {#enable-kubernetes-actions-on-the-cluster-agent}

배포 방법 및 버전에 대한 지침을 따르세요. 각 예시에서 `7.84.6`을 실행 중인 Cluster Agent 버전(7.84.0 이상)으로 바꿉니다.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

### Datadog Operator 1.32.0 이상 {#datadog-operator-1320-or-later}

1. Datadog Operator를 1.32.0 이상으로 업그레이드합니다.

   ```bash
   helm repo update
   helm upgrade --install datadog-operator datadog/datadog-operator \
     --namespace <NAMESPACE>
   ```

1. `DatadogAgent` 매니페스트(예: `datadog-agent.yaml`)에서 `features.kubernetesActions`를 활성화하고 Cluster Agent 이미지 태그를 설정합니다.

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

   `spec.features.remoteConfiguration.enabled: false`을 설정하지 마세요.

1. 매니페스트를 적용합니다.

   ```bash
   kubectl apply -f datadog-agent.yaml
   ```

이 Operator 버전은 Cluster Agent에 작업에 필요한 모든 Kubernetes 권한을 부여합니다.

### Datadog Operator 1.29.0 ~ 1.31.x {#datadog-operator-1290-to-131x}

이 Operator 버전은 `DatadogAgent` 리소스의 주석을 통해서만 Private Action Runner 전달 채널을 활성화합니다.

1. `DatadogAgent` 매니페스트에 주석을 추가하고 `features.kubernetesActions`을 활성화한 다음 Cluster Agent 이미지 태그를 설정합니다.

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

   `self_enroll` 및 `identity_secret_name`을 포함해 `private-action-runner-configdata` 주석을 정확하게 복사합니다. 두 줄 중 하나라도 누락되면 Cluster Agent가 자격 증명을 저장할 수 없어 작업이 실행되지 않습니다. `features.kubernetesActions.enabled: true`에서 이를 허용하므로 `actions_allowlist`에 Kubernetes Actions를 추가할 필요가 없습니다.

   `spec.features.remoteConfiguration.enabled: false`을 설정하지 마세요.

1. 매니페스트를 적용합니다.

   ```bash
   kubectl apply -f datadog-agent.yaml
   ```

1. 사용자가 배포를 롤백할 수 있도록 하려면 [롤백 권한 부여](#grant-the-rollback-permission-earlier-versions-only) 섹션의 단계를 따르세요. 이 Operator 버전은 Cluster Agent에 롤백에 필요한 ReplicaSet 읽기 권한을 부여하지 않습니다.

{{% /tab %}}
{{% tab "Helm" %}}

### Helm 차트 3.265.0 이상 {#helm-chart-32650-or-later}

1. 다음 내용을 `values.yaml` 파일에 추가합니다.

   ```yaml
   datadog:
     kubernetesActions:
       enabled: true

   clusterAgent:
     enabled: true
     image:
       tag: 7.84.6
   ```

   `values.yaml` 파일의 다른 설정은 유지하세요. `datadog.leaderElection: false`와 `remoteConfiguration.enabled: false`는 설정하지 마세요.

1. 릴리스를 업그레이드합니다.

   ```bash
   helm repo update
   helm upgrade --install <RELEASE_NAME> datadog/datadog \
     --version <CHART_VERSION> \
     --namespace <NAMESPACE> \
     -f values.yaml
   ```

이 차트 버전은 Cluster Agent에 작업에 필요한 모든 Kubernetes 권한을 부여합니다.

### Helm 차트 3.228.0 ~ 3.264.x {#helm-chart-32280-to-3264x}

1. 다음 내용을 `values.yaml` 파일에 추가합니다. 여기서 `clusterAgent.privateActionRunner.enabled` 설정은 Private Action Runner 전달 채널을 활성화합니다.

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

   `values.yaml` 파일의 다른 설정은 유지하세요. `datadog.leaderElection: false`와 `remoteConfiguration.enabled: false`는 설정하지 마세요.

1. 현재 차트 버전으로 릴리스를 업그레이드합니다.

   ```bash
   helm repo update
   helm upgrade --install <RELEASE_NAME> datadog/datadog \
     --version <CHART_VERSION> \
     --namespace <NAMESPACE> \
     -f values.yaml
   ```

1. 사용자가 배포를 롤백할 수 있도록 하려면 [롤백 권한 부여](#grant-the-rollback-permission-earlier-versions-only) 섹션의 단계를 따르세요. 이 차트 버전은 Cluster Agent에 롤백에 필요한 ReplicaSet 읽기 권한을 부여하지 않습니다.

{{% /tab %}}
{{< /tabs >}}

### 롤백 권한 부여(이전 버전만 해당) {#grant-the-rollback-permission-earlier-versions-only}

Helm 차트 3.228.0 ~ 3.264.x 또는 Operator 1.29.0 ~ 1.31.x를 사용하는 경우에만 이 단계를 완료하세요. 이 버전에서는 Cluster Agent가 파드를 삭제하고 배포를 다시 시작할 수 있습니다. 배포를 롤백하려면 Cluster Agent에 ReplicaSet 읽기 권한도 필요합니다. Helm 차트 3.265.0 이상 및 Operator 1.32.0 이상은 이 권한을 부여하므로 이 단계는 필요하지 않습니다.

1. Cluster Agent 서비스 계정의 이름을 찾습니다.

   ```bash
   kubectl -n <NAMESPACE> get deploy -l app.kubernetes.io/component=cluster-agent \
     -o jsonpath='{.items[0].spec.template.spec.serviceAccountName}'
   ```

   Helm의 경우 이름은 일반적으로 `datadog-cluster-agent`이며, 릴리스 이름에 `datadog`가 포함되지 않은 경우에는 `<RELEASE_NAME>-datadog-cluster-agent`입니다. Operator의 경우 이름은 `<DATADOGAGENT_NAME>-cluster-agent`이며, 예시는 `datadog-cluster-agent`입니다.

1. `datadog-kubernetes-actions-extra.yaml`이라는 파일을 만들고 다음 내용을 입력한 후 `<SERVICE_ACCOUNT>` 및 `<NAMESPACE>`를 실제 값으로 바꿉니다.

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

1. 파일을 적용합니다.

   ```bash
   kubectl apply -f datadog-kubernetes-actions-extra.yaml
   ```

### 이전 버전에 대한 구성 제거 {#remove-configuration-for-earlier-versions}

Helm 차트 3.228.0~3.264.x 및 Operator 1.29.0~1.31.x에는 이후 버전에서 필요하지 않은 설정이 필요합니다. Helm 차트 3.265.0 이상 또는 Operator 1.32.0 이상으로 업그레이드한 후 다음 단계를 완료합니다.

1. 새 버전에 대한 지침에 맞게 `values.yaml` 파일 또는 `DatadogAgent` 매니페스트를 업데이트합니다.
1. 새 버전에서 필요하지 않은 구성을 제거합니다.
   - **Helm**: Kubernetes Actions에 대해서만 `clusterAgent.privateActionRunner.enabled: true`를 추가한 경우 이를 제거합니다. `datadog.kubernetesActions.enabled: true`은 Private Action Runner를 활성화합니다.
   - **Operator**: `cluster-agent.datadoghq.com/private-action-runner-enabled` 및 `cluster-agent.datadoghq.com/private-action-runner-configdata` 주석을 제거합니다.
1. 새 버전에서 더 이상 필요하지 않은 롤백 ClusterRole 및 ClusterRoleBinding을 삭제합니다.

   ```bash
   kubectl delete clusterrolebinding datadog-kubernetes-actions-extra
   kubectl delete clusterrole datadog-kubernetes-actions-extra
   ```

Cluster Agent는 `datadog-private-action-runner-identity` 보안 비밀을 유지하므로 다시 등록할 필요가 없습니다.

## 선택적 구성 {#optional-configuration}

### Remote Configuration 전달 채널 비활성화 {#disable-the-remote-configuration-delivery-channel}

Remote Configuration을 통한 작업 전송을 중지할 수 있습니다. 그러면 작업은 Private Action Runner만 사용합니다. Remote Configuration은 Cluster Agent에 대해 활성화된 상태로 유지됩니다.

이 옵션을 사용하려면 Cluster Agent 7.86.0 이상, Helm 차트 3.265.0 이상 또는 Operator 1.32.0 이상이 필요합니다. Cluster Agent 7.84.x 및 7.85.x에서 Remote Configuration은 항상 두 번째 전달 채널이며 비활성화할 수 없습니다.

- **Helm**: `datadog.kubernetesActions.communication.remoteConfiguration.enabled: false`를 설정합니다.
- **Operator**: `spec.features.kubernetesActions.communication.remoteConfiguration.enabled: false`을 설정합니다.

### ConfigMap 매니페스트를 볼 수 있는 권한 부여 {#grant-permission-to-view-configmap-manifests}

사용자가 ConfigMap의 전체 매니페스트를 볼 수 있게 하려면 Cluster Agent가 ConfigMap을 읽을 수 있어야 합니다. 이 권한을 부여하면 Cluster Agent가 클러스터 내의 모든 ConfigMap에 대한 읽기 액세스 권한을 갖게 됩니다. 사용자가 ConfigMap 키와 값을 확인해야 하는 경우에만 이 단계를 완료합니다.

1. Cluster Agent 서비스 계정의 이름을 찾습니다.

   ```bash
   kubectl -n <NAMESPACE> get deploy -l app.kubernetes.io/component=cluster-agent \
     -o jsonpath='{.items[0].spec.template.spec.serviceAccountName}'
   ```

1. `<SERVICE_ACCOUNT>` 및 `<NAMESPACE>`를 실제 값으로 바꾸고 다음 내용으로 `datadog-kubernetes-actions-configmaps.yaml`라는 파일을 만듭니다.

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

1. 파일을 적용합니다.

   ```bash
   kubectl apply -f datadog-kubernetes-actions-configmaps.yaml
   ```

## 설정 검증 {#verify-the-setup}

1. Cluster Agent가 버전 7.84.0 이상으로 재시작되어 실행 중인지 확인합니다.

   ```bash
   kubectl -n <NAMESPACE> get pods -l app.kubernetes.io/component=cluster-agent \
     -o jsonpath='{range .items[*]}{.metadata.name}{"  "}{.spec.containers[0].image}{"  "}{.status.phase}{"\n"}{end}'
   ```

1. Cluster Agent가 Datadog에 등록되었는지 확인합니다. 자격 증명 시크릿은 Cluster Agent가 시작된 후 1-2분 뒤에 나타납니다.

   ```bash
   kubectl -n <NAMESPACE> get secret datadog-private-action-runner-identity
   ```

1. Kubernetes Actions가 활성화되었는지 확인합니다.

   ```bash
   kubectl -n <NAMESPACE> logs -l app.kubernetes.io/component=cluster-agent --tail=-1 | grep -i kubeactions
   ```

   출력에 `Starting kubeactions component`가 포함됩니다.

1. (선택 사항) Datadog에서 [{{< ui >}}Private Action Runners{{< /ui >}}][9]로 이동하여 클러스터를 찾습니다. 러너 이름은 `<CLUSTER_NAME>-<DATE><TIME>` 형식을 따르며, 예시는 `prod-us1-20261026132607`입니다.

1. 테스트 액션을 실행합니다. [Kubernetes Explorer][1]에서 팀 중 하나의 `team` 레이블이 있는 일회용 포드를 삭제합니다.

   액션 상태는 일반적으로 몇 초 내에 **Pending**에서 **Received**를 거쳐 **Completed**로 변경됩니다. 그러면 Kubernetes가 대체 포드를 생성합니다.

## 액션 실행 {#run-an-action}

1. [Kubernetes Explorer][1]에서 리소스를 클릭하여 사이드 패널을 엽니다.
1. 실행하려는 액션을 클릭합니다.
1. 액션 상태를 확인합니다. **Pending**에서 **Received**, **Completed** 순으로 변경됩니다.

### ConfigMap의 전체 매니페스트 보기 {#view-the-full-manifest-of-a-configmap}

Datadog에 민감한 데이터를 저장할 위험을 제한하기 위해 Agent는 ConfigMap 메타데이터만 수집합니다. Agent는 ConfigMap을 Datadog으로 보내기 전에 클러스터에 있는 해당 ConfigMap에서 `data`, `binaryData`, `managedFields` 필드를 제거합니다. ConfigMap의 키와 값을 보려면 Cluster Agent에 전체 매니페스트를 요청하세요. Cluster Agent에는 ConfigMap을 읽을 수 있는 권한이 필요합니다. [ConfigMap 매니페스트 보기 권한 부여](#grant-permission-to-view-configmap-manifests) 섹션을 참조하세요.

전체 매니페스트를 보는 것은 별도의 Kubernetes 작업입니다. 다른 작업과 동일한 권한 및 팀 확인을 사용합니다.

ConfigMap의 전체 매니페스트 보기:

1. [Kubernetes Explorer][1]에서 ConfigMap을 클릭하여 사이드 패널을 엽니다.
1. {{< ui >}}YAML{{< /ui >}} 탭을 클릭합니다.
1. {{< ui >}}View Full Manifest{{< /ui >}}을 클릭합니다.

{{< ui >}}View Full Manifest{{< /ui >}}을 사용할 수 없는 경우, 마우스를 올려 필요한 권한을 확인하세요.

## 문제 해결 {#troubleshooting}

| 문제 | 원인 | 해결 방법 |
| --- | --- | --- |
| Kubernetes Explorer에서 작업을 사용할 수 없습니다. | 사용자에게 필요한 권한이 없거나 리소스를 소유한 팀의 구성원이 아닙니다. | 작업에 마우스를 올리면 필요한 권한을 확인할 수 있습니다. [Kubernetes Actions 권한으로 역할 만들기](#create-a-role-with-the-kubernetes-actions-permissions) 섹션을 참조하세요. |
| Kubernetes Actions 권한이 역할 편집기에 나타나지 않습니다. | 조직에 Kubernetes Actions가 활성화되어 있지 않습니다. | [미리 보기 신청하기][10]. |
| 작업이 `permission denied: failed to retrieve resource team tag: no pod found matching query` 또는 `no deployment found` 오류로 실패합니다. | Datadog이 리소스를 수신하지 못했습니다. 해당 노드에서 Datadog Agent가 실행 중이 아니거나 리소스가 새로 생성되었습니다. | 각 노드에서 Datadog Agent가 실행 중인지 확인하세요. 몇 분 정도 기다린 후 작업을 다시 실행하세요. |
| 작업이 `permission denied: resource has no team tags` 오류로 실패합니다. | 리소스에 `team` 레이블이 없습니다. | `team` 레이블을 추가하고 몇 분 정도 기다리세요. [리소스에 팀 태그를 지정하기](#tag-your-resources-with-a-team) 섹션을 참조하세요. |
| 작업이 `permission denied: user is not a member of team(s)` 오류로 실패합니다. | 사용자가 리소스의 팀 구성원이 아닙니다. | 작업을 실행하는 조직의 팀에 사용자를 추가하거나 리소스의 `team` 레이블을 수정하세요. |
| Cluster Agent가 `remote config is a required dependency for kubeactions`와 함께 다시 시작됩니다. | Remote Configuration이 비활성화되었습니다. | Remote Configuration을 활성화하세요. |
| `datadog-private-action-runner-identity` 시크릿이 나타나지 않습니다. | 리더 선출이 비활성화되었거나, Cluster Agent 버전이 7.84.0보다 낮거나, Operator `private-action-runner-configdata` 주석이 불완전합니다. | [필수 구성 요소](#prerequisites) 섹션의 요구 사항을 확인하세요. Operator 1.29.0~1.31.x의 경우 주석을 정확하게 복사하세요. |
| Cluster Agent 로그에 Kubernetes Actions가 언급되지 않습니다. | Cluster Agent 버전이 7.84.0보다 낮습니다. | Cluster Agent를 업그레이드하세요. |
| 작업이 **Pending** 상태로 유지됩니다. | Cluster Agent가 등록되지 않았습니다. | [설정 확인](#verify-the-setup) 섹션의 1단계와 2단계를 완료하세요. |
| 롤백이 `forbidden` 때문에 실패합니다. | Cluster Agent가 ReplicaSet을 읽을 수 없습니다. | Helm 차트 또는 Operator를 업그레이드하거나 [롤백 권한 부여](#grant-the-rollback-permission-earlier-versions-only) 섹션의 단계를 따르세요. |
| ConfigMap의 전체 매니페스트를 보는 작업이 `forbidden` 때문에 실패합니다. | Cluster Agent가 ConfigMap을 읽을 수 없습니다. | [ConfigMap 매니페스트 보기 권한 부여](#grant-permission-to-view-configmap-manifests) 섹션의 단계를 따르세요. |
| Datadog이 `kube-system` 같은 네임스페이스의 작업을 거부합니다. | Kubernetes Actions는 보호된 네임스페이스의 리소스에 대해서는 작업을 실행하지 않습니다. | 이는 예상된 동작입니다. |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/orchestration/overview
[2]: /ko/actions/private_actions/
[3]: /ko/remote_configuration/
[4]: /ko/containers/monitoring/kubernetes_explorer/
[5]: /ko/account_management/api-app-keys/#api-keys
[6]: /ko/account_management/rbac/?tab=datadogapplication#custom-roles
[7]: /ko/account_management/users/
[8]: /ko/account_management/teams/
[9]: https://app.datadoghq.com/actions/private-action-runners
[10]: https://www.datadoghq.com/product-preview/kubernetes-actions/