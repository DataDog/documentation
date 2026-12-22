---
description: Bits Investigation에서 인프라 작업을 설정하고 실행합니다.
site_support_id: bits_remediation
title: 인프라 작업
---
조사 중에 Bits는 Kubernetes 배포 롤백이나 EC2 인스턴스 재부팅과 같은 인프라 작업을 권장하고 수행할 수 있습니다. 인프라 작업은 인프라 관련 근본 원인을 해결하거나 장기적인 수정 작업을 수행하는 동안 문제의 영향을 줄일 수 있습니다. Bits가 권장 작업을 실행하도록 하려면 조사 또는 Slack 알림에서 {{< ui >}}Approve{{< /ui >}} 클릭합니다.

Bits는 [가드레일][9]이 해당 작업과 대상 리소스를 포함하는 경우에만 인프라 작업을 실행할 수 있습니다. 가드레일은 Bits가 수행할 수 있는 작업, 해당 작업이 적용되는 위치, 작업을 승인해야 하는 사용자를 정의합니다.

## 지원되는 인프라 {#supported-infrastructure}

다음 인프라에서 작업을 사용할 수 있습니다.
- **Kubernetes**: 배포, StatefulSets, DaemonSets, Jobs, CronJobs, 포드, ConfigMaps 및 PersistentVolumeClaims에 대한 작업. 작업은 클러스터의 [Private Action Runner][1]를 통해 실행됩니다.
- **AWS**: AWS Lambda 함수, Amazon EC2 인스턴스 및 Amazon ECS 서비스에 대한 작업. 작업은 [Datadog AWS 통합][2]을 통해 실행됩니다.

Bits가 제안하는 수정 작업을 실행할 수 있도록 조사를 시작하기 전에 다음 단계를 완료하여 인프라 작업을 활성화합니다.

## Kubernetes 작업 {#kubernetes-actions}

Kubernetes 인프라의 경우, Bits는 Datadog Cluster Agent 내의 소유자 없는 [Private Action Runner][3]를 통해 작업을 실행합니다.

### 요구 사항 {#requirements}

- Datadog Agent 및 Cluster Agent가 [최신 버전][11]의 Datadog Operator 또는 Datadog Helm 차트 3.265.0 이상을 사용하여 클러스터에 설치되어 있습니다. Cluster Agent는 버전 7.84.0 이상이어야 합니다.
- 조직에서 {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Remote Configuration{{< /ui >}}의 Remote Configuration이 활성화되어 있어야 합니다.
- Agent가 사용하는 API 키에 {{< ui >}}Remote Configuration{{< /ui >}} 및 {{< ui >}}Private Action Runner{{< /ui >}} 기능이 활성화되어 있습니다. [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}API Keys{{< /ui >}}][4]에서 활성화합니다.
- Private Action Runner를 설정하려면 Datadog Admin 역할이 필요합니다.

### Kubernetes 작업 활성화 {#enable-kubernetes-actions}

Kubernetes용 작업을 설정하는 방법은 다음과 같습니다.

1. Datadog Cluster Agent 구성에서 설정을 업데이트하여 [Private Action Runner][3]와 Kubernetes 작업을 모두 활성화합니다.

   - 러너를 소유자 없이(`api_key_only_enrollment`) 등록합니다. 가드레일은 [실행 정책][5]을 통해 작업을 승인하며, 이 정책은 소유자가 없는 러너에서만 프라이빗 작업을 승인하므로 Private Action Runner는 소유자가 없어야 합니다.
   - Kubernetes 작업(`kubernetesActions`)을 활성화하여 Cluster Agent에 포드 삭제와 배포 확장, 재시작, 패치 및 롤백 권한을 부여합니다.
   - Bits가 실행할 작업을 `actions_allowlist`에 추가합니다. 허용 목록은 러너가 실행할 수 있는 작업을 제어합니다. Bits는 [지원되는 Kubernetes 작업](#supported-kubernetes-actions) 중 무엇이든 추천할 수 있지만, 이 허용 목록에 있는 작업만 실행할 수 있습니다.

   {{< tabs >}}
   {{% tab "Datadog Operator" %}}

   1. `DatadogAgent` 매니페스트에 다음 내용을 추가합니다(예: `datadog-agent.yaml`).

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

   1. 매니페스트를 적용합니다.

      ```bash
      kubectl apply -f datadog-agent.yaml
      ```

   {{% /tab %}}
   {{% tab "Helm" %}}

   1. 다음 내용을 `values.yaml`에 추가합니다.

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

   1. 릴리스를 업그레이드합니다.

      ```bash
      helm upgrade <RELEASE_NAME> datadog/datadog -f values.yaml
      ```

   {{% /tab %}}
   {{< /tabs >}}

1. [{{< ui >}}Automation{{< /ui >}} > {{< ui >}}Action Catalog{{< /ui >}} > {{< ui >}}Private Action Runners{{< /ui >}}][6]로 이동하여 러너가 **Active**로 표시되는지 확인합니다. 생성자는 사용자가 아닌 API 키여야 합니다.

1. Kubernetes Actions는 StatefulSet, DaemonSet, CronJob, Job, ConfigMap 및 PersistentVolumeClaim 작업에 필요한 권한을 부여하지 않습니다. Bits가 해당 작업을 실행할 수 있도록 하려면 Cluster Agent의 서비스 계정에 추가 권한을 부여합니다. 먼저 Agent를 설치한 네임스페이스에서 서비스 계정을 찾습니다.

   ```bash
   kubectl get serviceaccounts -n <DATADOG_NAMESPACE> | grep cluster-agent
   ```

   기본적으로 Datadog Operator의 경우 `<DATADOGAGENT_NAME>-cluster-agent`(예: `datadog-cluster-agent`)로, Helm의 경우 `<RELEASE_NAME>-cluster-agent`으로 명명됩니다.

1. 다음 내용을 사용하여 `bits-remediation-rbac.yaml`이라는 파일을 생성합니다. `<CLUSTER_AGENT_SERVICE_ACCOUNT>`과 `<DATADOG_NAMESPACE>`을 각각 해당하는 값으로 바꿉니다.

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

1. 파일을 적용합니다.

   ```bash
   kubectl apply -f bits-remediation-rbac.yaml
   ```

1. Bits가 실행할 작업에 대해 [가드레일을 생성][8]하고, 해당 작업을 실행할 리소스로 범위를 제한합니다.

### 지원되는 Kubernetes 작업 {#supported-kubernetes-actions}

다음 표에는 Bits가 지원하는 Kubernetes 작업이 나열되어 있습니다. Datadog Agent 구성의 허용 목록에 작업을 추가하여 허용합니다. 작업을 허용 목록에 추가하는 방법에 대한 자세한 내용은 [Kubernetes 작업 활성화](#enable-kubernetes-actions) 섹션을 참조하세요.

| 작업 ID                                                  | 설명                                                  |
| ---------------------------------------------------------- | ------------------------------------------------------------ |
| `com.datadoghq.kubernetes.apps.scaleDeployment`            | 배포의 복제본 수 변경                     |
| `com.datadoghq.kubernetes.apps.scaleDeploymentVertically`  | 배포의 CPU 및 메모리 요청 또는 제한 변경 |
| `com.datadoghq.kubernetes.apps.rollbackDeployment`         | 배포를 이전 리비전으로 롤백                |
| `com.datadoghq.kubernetes.apps.restartDeployment`          | 배포의 포드 재시작                             |
| `com.datadoghq.kubernetes.apps.patchDeployment`            | 배포 패치                                           |
| `com.datadoghq.kubernetes.apps.patchStatefulSet`           | StatefulSet 패치                                          |
| `com.datadoghq.kubernetes.apps.patchDaemonSet`             | Patch a DaemonSet                                            |
| `com.datadoghq.kubernetes.batch.patchCronJob`              | CronJob 패치                                              |
| `com.datadoghq.kubernetes.batch.deleteJob`                 | 작업 삭제                                                 |
| `com.datadoghq.kubernetes.core.deletePod`                  | 포드 삭제                                                 |
| `com.datadoghq.kubernetes.core.patchConfigMap`             | Patch a ConfigMap                                            |
| `com.datadoghq.kubernetes.core.patchPersistentVolumeClaim` | Patch a PersistentVolumeClaim                                |

## AWS 작업 {#aws-actions}

{{< callout url="https://www.datadoghq.com/product-preview/bits-autonomous-operations-preview-capabilities" >}}
  AWS 작업은 Preview 상태입니다. <strong>Request Access</strong>를 클릭하여 미리 보기 프로그램에 참여하세요.
{{< /callout >}}

Bits는 Datadog AWS 통합을 통해 AWS 작업을 실행합니다. 즉, 이를 위해 Private Action Runner나 별도의 연결이 필요하지 않습니다.

### AWS 작업 활성화 {#enable-aws-actions}

AWS 작업을 설정하는 방법은 다음과 같습니다.

1. Bits가 작업을 수행할 수 있는 각 계정에 대해 [Datadog AWS 통합][2]을 설정합니다. Datadog에서 {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Amazon Web Services{{< /ui >}}로 이동하여 계정이 연결된 것으로 표시되는지 확인합니다.

1. Bits가 작업을 실행할 수 있도록 해당 작업의 IAM 권한을 역할에 추가합니다.

   Datadog은 AWS 통합을 설정할 때 AWS 계정에서 생성한 IAM 역할을 수임하여 AWS 작업을 실행합니다. 기본적으로 이 역할은 데이터 읽기만 가능합니다.

   다음 표에는 각 작업에 필요한 IAM 권한이 나열되어 있습니다.

   | 리소스   | 작업                        | 필수 IAM 권한              |
   | ---------- | ----------------------------- | ------------------------------------ |
   | AWS Lambda | Lambda 함수 호출        | `lambda:InvokeFunction`              |
   | AWS Lambda | 함수 동시성 설정      | `lambda:PutFunctionConcurrency`      |
   | AWS Lambda | 함수 구성 업데이트 | `lambda:UpdateFunctionConfiguration` |
   | Amazon EC2 | Reboot EC2 instance           | `ec2:RebootInstances`                |
   | Amazon EC2 | Start EC2 instance            | `ec2:StartInstances`                 |
   | Amazon EC2 | Stop EC2 instance             | `ec2:StopInstances`                  |
   | Amazon ECS | ECS 서비스 업데이트            | `ecs:UpdateService`                  |

1. Bits가 실행할 작업을 허용하는 인라인 정책을 Datadog 통합 역할에 추가합니다. CloudFormation으로 통합을 설정하면 역할 이름은 기본적으로 `DatadogIntegrationRole`로 지정됩니다. 자세한 지침은 AWS 설명서의 [IAM 자격 증명 권한 추가 및 제거][7]를 참조하세요.

1. Bits가 실행할 작업에 대해 [가드레일을 생성][8]하고, 해당 작업을 실행할 리소스로 범위를 제한합니다.

## 액션 실행 {#run-an-action}

조사 결과 인프라 액션이 권장되는 경우:

1. 조사 내 {{< ui >}}Next Steps{{< /ui >}}에서 제안된 액션, 대상 및 매개변수 값을 검토합니다.
1. 조사 또는 Slack 승인 요청에서 {{< ui >}}Approve{{< /ui >}}을 클릭합니다. 가드레일에 지정된 승인자만 승인할 수 있습니다. Slack에서는 기존 메시지에 액션을 승인한 사람과 실행 상태가 표시되도록 업데이트됩니다.
1. 액션이 실행된 후 {{< ui >}}Verify Resolution{{< /ui >}}을 클릭하여 [문제가 해결되었는지 확인][10]합니다.

[1]: /ko/actions/private_actions/
[2]: /ko/integrations/amazon_web_services/
[3]: /ko/actions/private_actions/set_up_agent_based/
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: /ko/actions/execution_policies/
[6]: https://app.datadoghq.com/actions/private-action-runners
[7]: https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_manage-attach-detach.html
[8]: /ko/bits_ai/bits_remediation/guardrails/#create-a-guardrail
[9]: /ko/bits_ai/bits_remediation/guardrails/
[10]: /ko/bits_ai/bits_remediation/#validate-that-issues-are-resolved
[11]: https://github.com/DataDog/datadog-operator/releases