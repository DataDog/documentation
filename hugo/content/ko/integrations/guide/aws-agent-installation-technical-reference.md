---
description: AWS 통합을 통해 Datadog이 Amazon EC2 인스턴스, AWS Lambda 함수, Amazon EKS 클러스터를
  계측하는 방법(생성되는 리소스, 계측 메커니즘, 보안 모델, Datadog이 계측을 유지하는 방식)을 알아보세요.
further_reading:
- link: https://docs.datadoghq.com/integrations/guide/aws-agent-installation/
  tag: 설명서
  text: AWS 통합을 통해 Datadog 계측 설치
- link: https://docs.datadoghq.com/integrations/amazon_web_services/
  tag: 설명서
  text: AWS 통합
- link: https://docs.datadoghq.com/agent/fleet_automation/
  tag: 설명서
  text: Fleet Automation
- link: https://docs.datadoghq.com/account_management/workload_identity_federation/
  tag: 설명서
  text: 워크로드 ID 페더레이션
title: AWS 통합을 통한 Datadog 계측의 작동 방식
---
이 페이지에서는 AWS 통합을 통해 Datadog이 AWS 워크로드를 계측하고 유지 관리하는 방법을 설명합니다. 설정 지침과 Datadog에서 필요한 권한은 [AWS 통합을 통한 Datadog 계측 설치][1]를 참조하세요.

이 페이지는 Amazon EC2 인스턴스, AWS Lambda 함수 및 Amazon EKS 클러스터를 다룹니다.

Datadog은 Lambda 함수를 위한 [원격 계측][4]도 제공합니다. 원격 계측은 Datadog에서 변경하는 대신 사용자 계정에 계측 함수를 배포합니다. 두 방식에 대한 비교는 설정 가이드의 [AWS 통합과 원격 계측 중 선택][6]을 참조하세요.

## Datadog이 생성하는 AWS 리소스 {#aws-resources-that-datadog-creates}

### CloudFormation 스택에서 한 번 생성 {#created-once-by-the-cloudformation-stack}

CloudFormation 템플릿을 실행하면 단일 스택 내에서 다음 리소스를 한 번 생성합니다.

| 리소스 | 이름 | 목적 |
|---|---|---|
| EventBridge 연결 | `datadog-agent-resource-update-intake-connection` | Datadog으로 이벤트를 전송할 수 있도록 Datadog API 및 애플리케이션 키를 보관합니다. |
| EventBridge API 목적지 | `datadog-agent-resource-update-intake-destination` | 리소스 변경 이벤트를 Datadog으로 전송합니다. |
| EventBridge 규칙 | `datadog-agent-resource-update-rule-ec2` | 대상 인스턴스에 변경 사항 발생 시 Datadog에 알립니다. EC2 워크로드 선택 시 생성 |
| EventBridge 규칙 | `datadog-agent-resource-update-rule-lambda` | 대상 함수에 변경 사항 발생 시 Datadog에 알립니다. Lambda 워크로드 선택 시 생성 |
| EventBridge 규칙 | `datadog-agent-resource-update-rule-eks` | 클러스터가 변경될 때 Datadog에 알립니다. EKS 워크로드 선택 시 생성 |
| IAM 역할 | 자동 명명 | EventBridge가 `datadog-agent-resource-update-intake-destination` API 목적지로 이벤트를 전송하도록 합니다. |
| IAM 역할 | `datadog-eventbridge-cross-region-role` | 다른 리전에서 기본 리전으로 이벤트를 전달하도록 합니다. |

또한 이 스택은 선택한 워크로드에 대한 IAM 권한을 AWS 통합 역할에 연결합니다. Lambda 워크로드만 선택하는 경우, 스택은 EC2 또는 EKS 권한을 부여하지 않습니다.

EKS를 선택하면 스택은 다음도 생성합니다:

| 리소스 | 이름 | 목적 |
|---|---|---|
| AWS Marketplace 구독 Lambda 함수 및 IAM 실행 역할 | 자동 명명됨 | Datadog Operator EKS 애드온에 대한 일회성 계정 수준 계약을 수락합니다 |
| IAM 권한 경계 | `datadog-instrumenter-eks-ascp-boundary` 하위 `/datadog/instrumenter-boundaries/` | 클러스터별 자격 증명 동기화 역할에 사용 가능한 권한을 제한합니다 |

### EC2 인스턴스에 필요할 때 생성 {#created-as-needed-for-ec2-instances}

| 리소스 | 이름 | 목적 |
|---|---|---|
| Systems Manager 문서 | `datadog-ec2-instrumenter` | 설치 및 제거 스크립트입니다. 계정당 하나의 문서가 있습니다. |
| Secrets Manager 시크릿 | `/datadog/ec2-instrumenter/<ACCOUNT_ID>/<INSTANCE_ID>` | 인스턴스에서 직접 가져올 수 있도록 Datadog API 키를 보관합니다. 기본 AWS 관리형 키로 암호화됩니다. |
| IAM 역할 및 인스턴스 프로필 | `datadog-ssm-<INSTANCE_ID>` 및 `datadog-ssm-profile-<INSTANCE_ID>` | 인스턴스 프로필이 없는 경우에만 IAM 경로 `/datadog-ec2-instrumenter/` 아래에 생성되므로 이를 식별할 수 있습니다. Systems Manager가 인스턴스에 접근할 수 있도록 AWS 관리형 `AmazonSSMManagedInstanceCore` 정책을 적용합니다. |
| 인라인 IAM 정책 | `datadog-ec2-instrumenter-secrets` | 인스턴스의 역할에 추가되었습니다. `/datadog/ec2-instrumenter/` 아래의 시크릿에 대한 읽기 권한만 부여합니다. |
| 다른 리전의 EventBridge 규칙 | 기본 리전 리소스와 동일한 이름 | 변경 이벤트를 기본 리전으로 전달합니다. |

Datadog은 S3 버킷, 이벤트 버스, 로그 그룹, SSM 파라미터를 생성하지 않으며 인스턴스에 태그를 지정하지 않습니다.

### Lambda 함수에 추가 리소스가 생성되지 않음 {#no-additional-resources-created-for-lambda-functions}

CloudFormation 스택이 생성하는 Lambda EventBridge 규칙 외에, Datadog은 Lambda 계측을 위해 어떠한 AWS 리소스도 생성하지 않습니다. 다른 유일한 변경 사항은 규칙이 적용되는 함수의 구성에 대한 것입니다. Datadog은 Lambda를 위한 시크릿, IAM 역할 또는 SSM 문서를 생성하지 않으며, 함수에 태그를 지정하지 않습니다.

### EKS 클러스터에 대해 필요에 따라 생성됨 {#created-as-needed-for-eks-clusters}

Datadog은 계측 중에 다음 AWS 리소스를 생성합니다:

| 리소스 | 이름 | 목적 |
|---|---|---|
| EKS 애드온 | `datadog_operator` | Datadog Operator를 실행하며, 클러스터 내부에서 Agent 리소스를 생성하고 유지 관리합니다 |
| EKS 애드온 | `aws-secrets-store-csi-driver-provider` 및 `eks-pod-identity-agent` | AWS Secrets Manager의 Datadog 자격 증명을 클러스터로 동기화합니다. Datadog은 이러한 애드온이 없을 때만 생성합니다 |
| Secrets Manager 보안 암호 | `/datadog/eks-instrumenter/<ACCOUNT_ID>/<CLUSTER_NAME>` | 클러스터용 Datadog API 키를 보관합니다 |
| Secrets Manager 보안 암호 | `/datadog/eks-instrumenter/<ACCOUNT_ID>/<CLUSTER_NAME>/service-access-token` | 클러스터별 Datadog Service Access Token을 보관합니다 |
| IAM 역할 및 인라인 정책 | `dd-eks-ascp-sync-<CLUSTER_NAME>-<HASH>` 및 `dd-eks-instrumenter-ascp-sync-policy` | 자격 증명 동기화 서비스 계정이 두 개의 클러스터별 보안 암호만 읽을 수 있도록 허용합니다 |
| EKS Pod Identity 연결 | `datadog-agent/datadog-ascp-sync` | 자격 증명 동기화 서비스 계정을 해당 범위의 IAM 역할과 연결합니다 |

Datadog은 Datadog 조직에서 **Datadog EKS Instrumenter** 서비스 계정을 생성하거나 재사용하고, **Remote Configuration Read** 권한만 있는 클러스터별 Service Access Token을 생성합니다. 이 워크플로는 Datadog 애플리케이션 키를 생성하지 않습니다.

Datadog Operator 애드온과 해당 자격 증명 동기화 구성 요소는 클러스터 내부에서 다음 Kubernetes 리소스를 관리합니다:

| 리소스 | 이름 | 목적 |
|---|---|---|
| Kubernetes Secret | `datadog-agent/datadog-managed-secret` | API 키와 Service Access Token을 클러스터 내부에서 사용할 수 있게 합니다 |
| `DatadogAgent` 사용자 지정 리소스 | `datadog-agent/datadog-agent` | Datadog Operator가 유지 관리하는 Agent 구성을 정의합니다 |

## 계측 작동 방식 {#how-instrumentation-works}

계측 규칙을 저장하면 Datadog은 정의한 쿼리를 계정에 적용하여 대상 리소스를 결정한 다음, 각 리소스에 대해 다음 단계를 실행합니다. 전제 조건(지원되는 플랫폼 및 런타임 포함)은 설정 가이드의 [전제 조건][2]을 참조하세요.

### Amazon EC2의 경우 {#on-amazon-ec2}

1. Datadog은 각 대상 인스턴스가 실행 중인지, 지원되는 플랫폼에 있는지, AWS Systems Manager를 통해 연결 가능한지 확인합니다.
2. 인스턴스에 IAM 인스턴스 프로필이 없는 경우, Datadog은 Systems Manager가 인스턴스에 접근할 수 있도록 프로필을 생성합니다. 인스턴스에 이미 프로필이 있는 경우, Datadog은 기존 역할에 SSM 정책과 범위가 지정된 시크릿 읽기 정책을 추가합니다.
3. Datadog은 Agent가 이미 설치되어 있는지 확인합니다. Datadog이 설치하지 않은 Agent가 있는 경우, Datadog은 작업을 중단하고 해당 인스턴스를 그대로 둡니다.
4. Datadog은 `ssm:SendCommand`을 호출하여 한 번에 하나씩 인스턴스에서 `datadog-ec2-instrumenter` 문서를 실행합니다.
5. 인스턴스에서 해당 문서는 인스턴스 자체 IAM 역할을 통해 Secrets Manager에서 API 키를 가져옵니다. 그런 다음 로그 수집 및 APM 호스트 계측이 활성화된 상태로 Datadog의 표준 Agent 설치 프로그램(Linux의 경우 `install_script_agent7.sh`, Windows의 경우 표준 MSI)을 실행합니다.

Datadog은 인스턴스를 재부팅하거나 다시 시작하지 않습니다. Datadog이 관리하는 유일한 서비스는 Datadog Agent 자체이며, 이는 설치 시 시작되고 제거 시 중지됩니다. 사용자의 애플리케이션 및 기타 서비스에 영향을 주지 않습니다.

### AWS Lambda의 경우 {#on-aws-lambda}

Lambda 계측은 전적으로 Datadog에서 실행됩니다. Datadog은 함수를 계측하기 위해 계측 함수와 같은 컴퓨팅 리소스를 사용자 계정에 배포하지 않습니다.

1. Datadog은 함수의 현재 구성 및 태그를 읽고 [Lambda 전제 조건][3]을 충족하는지 확인합니다.
2. Datadog은 함수가 이미 계측되었는지 확인합니다. Datadog은 Datadog 레이어, Datadog 핸들러 또는 Datadog이 적용하지 않은 Datadog 환경 변수가 포함된 함수는 건너뜁니다. 또한 Datadog은 [원격 계측][4]으로 관리되는 함수를 건너뛰고 두 가지 이유 중 무엇이 적용되는지 보고합니다.
3.Datadog은 계측 규칙에 지정된 계층 버전을 사용하여 함수의 런타임, 아키텍처, 리전 및 AWS 파티션을 기반으로 일치하는 계층을 식별합니다.
4. Datadog은 원하는 전체 구성을 계산하고 실제로 변경하기 전에 변경할 내용을 정확히 기록합니다.
5. Datadog은 함수의 실행 역할이 Datadog 조직으로 텔레메트리를 보낼 수 있도록 권한을 부여합니다. [Lambda 텔레메트리 인증 방법](#how-lambda-telemetry-is-authenticated) 섹션을 참조하세요.
6. Datadog은 `lambda:UpdateFunctionConfiguration`을 한 번 호출하여 전체 레이어 목록과 환경 맵을 제출합니다. Datadog은 AWS가 성공을 보고한 후에만 변경 사항을 적용된 것으로 표시합니다.

Lambda 업데이트는 교체 방식 작업입니다. 즉, 제출된 레이어 목록과 환경 맵이 새로운 구성이 됩니다. 따라서 Datadog은 기존 상태에 추가하는 대신 원하는 전체 상태를 계산하므로 기존 레이어와 환경 변수가 보존됩니다. 업데이트에는 함수의 수정 ID가 포함되므로 Datadog의 읽기 및 쓰기 작업 사이에 계정에서 변경이 발생하면 변경 사항을 덮어쓰는 대신 업데이트가 실패합니다.

#### Datadog이 함수에서 변경하는 사항 {#what-datadog-changes-on-a-function}

| 변경 | 적용 대상 |
|---|---|
| Datadog 확장 프로그램 레이어(`Datadog-Extension` 또는 `Datadog-Extension-ARM`)를 추가합니다. | 지원되는 모든 런타임 |
| 해당 Datadog 트레이싱 레이어를 추가합니다. | Node.js, Python, Ruby, Java 및 .NET |
| `DD_SITE` 및 `DD_ORG_UUID` | 를 설정합니다. |지원되는 모든 런타임
| 계측 규칙의 APM 및 Logs 토글에 맞춰 `DD_TRACE_ENABLED` 및 `DD_SERVERLESS_LOGS_ENABLED`를 `true` 또는 `false`로 설정하고 기존 값을 덮어씁니다. | 지원되는 모든 런타임 |
| 핸들러를 Datadog 핸들러로 리디렉션하고 원본을 `DD_LAMBDA_HANDLER` | 에 이동합니다. |Node.js 및 Python
| `AWS_LAMBDA_EXEC_WRAPPER`를 `/opt/datadog_wrapper` | 로 설정합니다. |Java 및 .NET

계측 규칙은 `DD_TRACE_ENABLED` 및 `DD_SERVERLESS_LOGS_ENABLED`보다 우선합니다. 대상 함수에서 이 중 하나가 변경되면 Datadog은 계측 규칙과 일치하도록 다시 설정합니다. 제거 시 Datadog은 각 변수의 원래 값을 복원하거나 계측 전에 함수가 설정하지 않은 경우 해당 변수를 제거합니다.

Datadog은 함수 코드, 메모리 크기, 시간 초과, VPC 구성, 동시성 또는 기타 함수 설정을 변경하지 않습니다.

### On Amazon EKS {#on-amazon-eks}

1. Datadog은 클러스터가 적격하며 AWS 통합 역할에 필요한 권한이 있는지 확인합니다.
2. Datadog은 Service Access Token을 프로비저닝하고 AWS Secrets Store CSI Driver Provider 및 EKS Pod Identity Agent 애드온을 설치하거나 재사용합니다. 또한 Datadog은 자격 증명 동기화에 사용되는 클러스터별 보안 암호, IAM 역할 및 Pod Identity 연결을 준비합니다.
3. Datadog은 `datadog-agent` 네임스페이스에 Datadog Operator EKS 애드온을 생성합니다. 자격 증명 동기화를 통해 `datadog-managed-secret` Kubernetes Secret에서 API 키와 Service Access Token을 사용할 수 있게 됩니다.
4. Datadog은 Agent 설치를 요청하도록 애드온 구성을 업데이트합니다. Operator는 클러스터 내부에 `DatadogAgent` 리소스와 그 종속 리소스를 생성합니다.
5. Operator는 요청된 수명 주기 작업의 결과를 Datadog에 보고합니다. Datadog은 계측을 활성으로 표시하기 전에 애드온 구성에서 해당 결과를 확인합니다.

### Datadog에서 제외하는 리소스 {#resources-that-datadog-excludes}

EC2에서 Datadog은 다음을 제외합니다.

- 실행되지 않는 인스턴스
- EKS worker 노드
- ECS 컨테이너 인스턴스
- Datadog에서 설치하지 않은 Agent가 있는 인스턴스

Lambda에서 Datadog은 다음을 제외합니다.

- 컨테이너 이미지 함수 및 지원되지 않는 런타임이나 아키텍처의 함수
- 상용 `aws` 파티션 외부의 함수
- Lambda@Edge 복제본 및 해당 복제본이 복제하는 함수
- 사용자 또는 원격 계측에 의해 이미 계측된 함수
- `AWS_LAMBDA_EXEC_WRAPPER`를 Datadog이 아닌 래퍼로 이미 설정한 함수
- Datadog 레이어를 추가하면 AWS의 5개 레이어 제한을 초과하는 함수

EKS에서 Datadog은 다음을 제외합니다:

- 상용 `aws` 파티션 외부의 클러스터
- 1.27 이전 버전의 Kubernetes를 실행하는 클러스터
- EKS Fargate 프로필이 있는 클러스터
- Datadog이 설치하지 않은 `datadog_operator` 애드온이 있는 클러스터

선택한 클러스터가 `CREATING`, `PENDING` 또는 `UPDATING` 상태인 경우, Datadog은 계측을 연기하고 이후 조정 시 재시도하도록 예약합니다. 지원되는 노드 구성 및 기타 클러스터 요구 사항은 설정 가이드의 [필수 구성 요소][2]를 참조하세요.

## 보안, 감사, 변경 제어 {#security-auditing-and-change-control}

### Datadog이 액세스 권한을 획득하는 방식 {#how-datadog-gets-access}

Datadog은 AWS 통합과 동일한 교차 계정 IAM 역할을 사용하며, 이는 외부 ID로 인증됩니다. Datadog은 수명이 짧은 임시 자격 증명을 받고, 각 작업 유형(EC2 읽기, IAM 관리, 명령 전송, 함수 업데이트)은 하나의 광범위한 세션이 아닌 범위가 별도로 지정된 자격 증명 세션을 사용합니다. Datadog은 장기 지속형 AWS 키를 저장하지 않습니다.

EKS의 경우, 추가 권한을 통해 Datadog은 클러스터를 검사하고 계측에 사용되는 EKS 애드온, 보안 암호, IAM 역할 및 Pod Identity 연결을 관리할 수 있습니다. Datadog은 Kubernetes API가 아닌 AWS API를 사용하며, Kubernetes 자격 증명을 요구하거나 저장하지 않습니다. Operator는 클러스터 내부에서 관리형 리소스를 생성하고 제거합니다.

### Datadog의 작업 감사 {#auditing-datadogs-actions}

Datadog의 AWS API 호출은 AWS CloudTrail에 나타납니다. EC2용으로 생성된 리소스는 이름으로 식별할 수 있으며, 리소스에는 `datadog-` 접두사가 붙고, 보안 암호는 `/datadog/ec2-instrumenter/` 아래에 저장되며, IAM 역할은 변경 불가능한 경로 `/datadog-ec2-instrumenter/`를 사용합니다. IAM 경로는 생성 후 편집이 불가능하므로 경로를 몰래 변경할 수 없습니다. 인스턴스 내 명령 결과는 Systems Manager Run Command 기록에 나타납니다. Lambda 구성 변경 사항은 AWS 통합 역할에 귀속된 `UpdateFunctionConfiguration` 이벤트로 나타납니다.

EKS 애드온 변경 사항은 사용자의 AWS 통합 역할에 귀속된 `CreateAddon`, `UpdateAddon`, `DeleteAddon` 이벤트로 나타납니다. Pod Identity 연결 변경 사항은 `CreatePodIdentityAssociation` 및 `DeletePodIdentityAssociation` 이벤트로 나타납니다. EKS 리소스는 이름과 태그로 식별할 수 있으며, 보안 암호에는 `/datadog/eks-instrumenter/` 접두사가 붙고, 자격 증명 동기화 역할에는 `dd-eks-ascp-sync-` 접두사가 붙으며, Datadog Operator 애드온에는 계측 및 클러스터를 식별하는 태그가 포함됩니다.

### EC2의 API 키 처리 방식 {#how-the-api-key-is-handled-on-ec2}

API 키는 사용자의 Secrets Manager에 저장되며 저장 시 암호화됩니다. 시크릿의 Amazon Resource Name(ARN)만 SSM 명령으로 전달되며, 키 자체는 명령 파라미터나 CloudTrail에 나타나지 않습니다. 인스턴스는 자체 IAM 역할을 통해 단일 경로로 제한된 시크릿을 읽습니다. Datadog은 내부적으로 키 자체가 아닌 키에 대한 참조 값만 저장합니다.

### Lambda 텔레메트리 인증 방식 {#how-lambda-telemetry-is-authenticated}

Lambda 계측은 사용자 계정에 Datadog 자격 증명을 저장하지 않습니다. Datadog 확장 프로그램은 Datadog이 함수에 설정한 `DD_ORG_UUID` 및 `DD_SITE` 값을 사용하여 [워크로드 ID 페더레이션][5]을 통해 함수의 AWS 실행 ID로 인증합니다. Datadog API 키, 시크릿 ARN 또는 KMS 암호화 키는 함수의 구성에 기록되지 않습니다.

해당 인증이 성공하려면 Datadog은 함수의 실행 역할이 사용자의 Datadog 조직으로 텔레메트리를 보낼 수 있도록 권한을 부여합니다. Datadog은 함수를 업데이트하기 전에 이 권한 부여를 설정하며, 더 넓은 패턴이 아닌 실행 역할과 정확히 일치하도록 합니다.

단일 실행 역할이 여러 함수에서 공유되는 경우가 많기 때문에 Datadog은 이러한 권한 부여를 생성하지만 제거 시에는 삭제하지 않습니다. 공유 역할에 대한 권한 부여를 제거하면 해당 역할에 여전히 의존하는 다른 함수가 중단될 수 있습니다.

### EKS에서 API 키 및 Service Access Token의 처리 방식 {#how-the-api-key-and-service-access-token-are-handled-on-eks}

API 키와 클러스터별 Service Access Token은 별도의 AWS Secrets Manager 보안 암호에 저장되며, 저장 시 암호화됩니다. Datadog은 **Remote Configuration Read** 권한만으로 토큰을 생성합니다. EKS 애드온 구성에는 자격 증명 값이 아닌 보안 암호 식별자만 포함됩니다.

자격 증명 동기화 서비스 계정은 EKS Pod Identity를 통해 전용 IAM 역할을 수임합니다. 해당 인라인 정책은 해당 클러스터의 보안 암호 2개에 대한 읽기 권한만 부여합니다. AWS Secrets Store CSI 드라이버 공급자는 해당 값을 `datadog-agent/datadog-managed-secret`로 동기화합니다. Operator는 Datadog 애플리케이션 키 대신 Service Access Token을 사용합니다.

Datadog은 소유권 메타데이터가 클러스터와 일치할 때 기존 토큰 보안 암호를 재사용합니다. 토큰이 취소된 경우 Datadog은 대체 토큰을 생성하고 보안 암호를 업데이트합니다. 제거하는 동안 Datadog은 토큰을 취소하고 소유권 메타데이터를 확인한 후 Datadog 소유의 AWS 보안 암호 2개를 모두 삭제합니다. AWS 통합 역할이 보안 암호를 삭제할 수 없거나 소유권 메타데이터가 클러스터와 일치하지 않는 경우 Datadog은 보안 암호를 보존합니다.

### 계측 변경 권한 {#who-can-change-instrumentation}

- **AWS**: 사용자의 자체 IAM 정책에 따라 액세스를 관리합니다. 교차 계정 권한을 제거하면 Datadog 작업이 즉시 중지됩니다.
- **Datadog**: 계측 규칙을 확인하려면 **Hosts Read** 권한이 필요합니다. 규칙을 생성, 편집, 삭제하려면 **Agent Install** 권한이 필요합니다. 규칙 변경에는 속도 제한이 적용됩니다.

### 안전 장치{#guardrails}

- Datadog은 설치하지 않은 계측은 절대 제거하지 않습니다.
- Datadog은 계측한 리소스를 추적하므로 자체 작업만 정리합니다.
- EC2에서 일부 리전을 나열할 수 없는 경우, Datadog은 계측이 대량으로 제거될 위험을 피하기 위해 정리를 건너뜁니다.
- Lambda에서 Datadog은 계측하기 전에 기록한 구성에서 함수를 복원하므로, 제거 시 Datadog이 수행한 변경 사항이 정확히 되돌려집니다.
- 실패의 영향 범위는 개별 리소스로 제한됩니다. 하나의 리소스가 실패해도 이미 계측된 리소스에는 영향을 주지 않습니다.

EKS의 경우 다음 가드레일도 적용됩니다.

- Datadog은 기존 Datadog Operator 애드온을 대체하거나 채택하지 않습니다.
- Datadog은 호환되는 AWS Secrets Store CSI Driver Provider 및 EKS Pod Identity Agent 애드온을 수정하지 않고 재사용하며, 제거 시에도 설치된 상태로 둡니다.
- Datadog은 `datadog-ascp-sync` 서비스 계정에 대한 기존 Pod Identity 연결을 대체하지 않습니다. Datadog이 이전에 생성한 연결과 일치하는 경우에만 재사용합니다.
- Datadog은 기록된 계측과 일치하는 Datadog Operator 애드온, IAM 역할 및 Pod Identity 연결만 제거합니다.

## Datadog이 계측을 유지하는 방법 {#how-datadog-maintains-instrumentation}

### 지속적 조정 {#continuous-reconciliation}

Datadog은 적용 대상 리소스에 대해 사용자가 정의한 상태를 지속적으로 유지합니다.

- Datadog은 정기적인 일정에 따라 적용 대상 리소스를 다시 확인하고 더 이상 존재하지 않는 리소스를 정리합니다. EC2 및 Lambda의 경우, 이러한 확인 작업은 누락된 계측을 복원하고 실패한 계측을 재시도합니다.
- 계정에서 전달된 변경 이벤트 덕분에 Datadog은 다음 예약된 검사를 기다릴 필요 없이 몇 분 내에 대응할 수 있습니다. Datadog은 변경된 적용 대상 리소스와 쿼리 기반 규칙이 일치하는 새로 생성된 리소스 모두에 대응합니다.
  - **EC2**: 이벤트는 CloudFormation 스택의 EventBridge 규칙에서 발생합니다.
  - **Lambda**: `datadog-agent-resource-update-rule-lambda` 규칙은 함수 생성, 구성 업데이트, 태그 및 태그 해제 이벤트를 전달합니다.
  - **EKS**: `datadog-agent-resource-update-rule-eks` 규칙은 클러스터 생성 이벤트와 클러스터 구성, 버전 및 태그 변경 사항을 전달합니다.
- EC2의 경우, 이미 Agent가 있는 인스턴스는 불필요한 활동을 방지하기 위해 더 낮은 빈도로 다시 확인됩니다.
- Lambda의 경우, Datadog은 변경이 필요한 함수에 대해서만 계정의 Lambda API를 호출합니다. 함수가 이미 계측 규칙의 계층 버전 및 APM과 Logs 설정과 일치하는 플릿은 함수별 활동을 생성하지 않습니다.

EKS의 경우 Datadog은 정기적인 일정에 따라 클러스터를 조정하며, 완료되지 않은 계측을 재시도하고 더 이상 적용 대상이 아닌 클러스터에서 계측을 제거합니다. Datadog Operator는 적용 대상인 각 클러스터 내부의 Agent 리소스를 지속적으로 조정합니다. 설치가 완료된 후 Datadog은 수동으로 삭제된 Operator 애드온을 자동으로 다시 생성하지 않습니다.

### Lambda 함수가 새 레이어 버전을 가져오는 방법 {#how-lambda-functions-pick-up-new-layer-versions}

Datadog은 대상 함수의 계층을 계측 규칙에 설정된 버전과 비교합니다. 대상 함수의 계층이 수동으로 변경되면 Datadog은 이를 계측 규칙의 버전으로 다시 설정합니다. Datadog은 사용자를 대신하여 계측 규칙의 계층 버전을 업그레이드하지 않습니다. 대상 함수는 사용자가 계측 규칙을 편집하는 경우에만 새 계층 버전을 선택합니다. 버전을 설정할 위치에 대한 자세한 내용은 설정 가이드의 [Datadog 계측 설치][8]를 참조하세요.

진행 중인 Lambda 구성 업데이트는 그대로 두었다가 잠시 후 다시 시도하므로, Datadog이 이미 적용 중인 변경 사항과 충돌하지 않습니다.

### 규칙이 적용 범위를 결정하는 방법 {#how-a-rule-determines-coverage}

규칙은 일회성 선택이 아닙니다. Datadog은 시간이 지남에 따라 쿼리를 재평가하고 계정에서 전달된 변경 이벤트에 대응합니다. Datadog은 다음 중 어느 경우든 일치하는 리소스를 탐지하는 즉시 계측합니다.

- **규칙을 저장한 후 리소스가 생성된 경우** `RunInstances`, `CreateFunction`, `CreateCluster`을 포함한 리소스 생성 이벤트가 전달되므로, 새로 생성된 EC2 인스턴스, Lambda 함수 또는 EKS 클러스터가 조건에 부합하면 몇 분 내에 감지됩니다.
- **이미 존재하던 리소스가 규칙과 일치하기 시작했습니다.** 리소스에 태그를 지정하여 적용 범위에 포함하는 경우가 일반적이므로 EC2에서 발생하는 `CreateTags` 및 `DeleteTags`, Lambda 및 EKS에서 발생하는 `TagResource` 및 `UntagResource` 등의 태그 이벤트도 전달됩니다. 이는 `@Tags:datadog:true`와 같은 규칙을 먼저 작성한 다음 필요에 따라 리소스에 태그를 지정하여 범위에 포함시키는 방식을 지원합니다.

특정 리소스를 선택하여 만든 규칙은 해당 리소스를 지정하는 쿼리를 포함하므로 다른 리소스가 이 규칙과 일치할 수 없습니다.

고정 태그와 일치시키는 경우를 포함하여 쿼리 작성에 대한 지침은 설정 가이드의 [규칙이 리소스와 일치하는 방식 선택][7]을 참조하세요.

### 적용 범위 변경 시 조치 {#what-happens-when-coverage-changes}

Datadog은 규칙을 재평가하고 적용 대상 리소스를 이전 리소스 집합과 비교합니다. 더 이상 적용 대상이 아닌 리소스에서는 계측이 제거됩니다. 새로 적용 대상이 된 리소스가 계측됩니다. 규칙을 삭제하면 해당 규칙의 모든 적용 대상에서 계측이 제거됩니다.

<div class="alert alert-warning">
Datadog에서 규칙을 편집했거나 AWS에서 리소스의 태그 또는 구성을 변경하여 리소스가 더 이상 규칙과 일치하지 않으면 Datadog은 계측을 제거합니다. 다른 팀이 변경할 수 있는 태그를 기반으로 규칙을 작성할 때는 이 동작을 고려하세요.
</div>

### 종료, 중지 또는 삭제된 리소스 {#terminated-stopped-or-deleted-resources}

EC2에서 Datadog은 종료된 인스턴스를 탐지하고 해당 인스턴스에 대해 생성한 IAM 리소스를 정리합니다. Datadog은 중지된 인스턴스가 다시 시작될 때까지 그대로 둡니다. Lambda에서 삭제된 함수는 적용 범위에서 제외됩니다. EKS에서 클러스터가 삭제되면 적용 범위에서 제외됩니다. Datadog은 Service Access Token을 취소하고 클러스터와 연결된 Datadog 소유의 자격 증명 보안 비밀, Pod Identity 연결 및 범위가 지정된 IAM 역할을 정리합니다.

### 계측 실패 시 {#when-instrumentation-fails}

EC2 및 Lambda의 경우 Datadog은 시도 간 지연 시간을 늘려가며 자동으로 재시도합니다. 권한 누락이나 레이어 제한에 도달한 함수와 같이 사용자의 조치가 필요한 문제는 보고되며, 문제가 해결될 때까지 더 이상 재시도되지 않습니다.

EKS의 경우 Datadog은 이후 조정 과정에서 일시적인 오류와 완료되지 않은 작업을 재시도합니다. 보고된 권한, 자격 증명 소유권 또는 애드온 구성 문제를 해결하기 전까지는 계측을 진행할 수 없습니다.

권한이 누락된 경우 **AWS 통합 타일**과 Fleet 설치 페이지에서 문제로 표시됩니다.

<div class="alert alert-warning">
규칙을 기준으로 판단합니다. 적용 범위를 중지하려면 Datadog 구성 요소를 수동으로 삭제하는 대신 규칙을 업데이트하거나 삭제하세요.
</div>

## Datadog 계측 제거 {#remove-datadog-instrumentation}

계측을 제거하려면 규칙에서 리소스를 제거하거나, 규칙의 쿼리를 편집하거나, 규칙을 삭제하세요.

- **EC2**: Datadog은 Datadog Agent, Linux의 `/etc/datadog-agent` 및 `/opt/datadog-agent` 디렉터리(또는 Windows에서 MSI 제거 수행), 그리고 Datadog이 각 인스턴스에 대해 생성한 모든 IAM 역할이나 인스턴스 프로필을 제거합니다.
- **Lambda**: Datadog은 추가했던 레이어를 제거하고 함수가 이전에 가지고 있던 환경 변수와 핸들러를 복원합니다. Datadog은 먼저 원본 구성에 대한 기록과 함수의 현재 구성을 비교하므로, 직접 추가하지 않은 레이어나 변수는 제거하지 않습니다. 실행 역할에 대한 텔레메트리 권한은 다른 함수와 공유될 수 있으므로 그대로 유지됩니다.
- **EKS**: Datadog은 다음 순서로 정리 작업을 수행합니다.

  1. Datadog Operator는 생성한 `DatadogAgent` 사용자 지정 리소스와 그에 종속된 Kubernetes 리소스를 삭제합니다.
  1. Operator가 정리 작업이 완료되었다고 보고하면, Datadog은 설치한 `datadog_operator` EKS 애드온을 삭제합니다.
  1. Datadog은 설치에 사용된 Service Access Token을 취소한 다음, Datadog이 소유한 AWS Secrets Manager 보안 비밀을 삭제합니다.
  1. Datadog은 생성한 Pod Identity 연결 및 범위가 지정된 IAM 역할을 제거합니다.
  1. Datadog은 API 키 사본이 포함된 Datadog 소유의 AWS Secrets Manager 보안 비밀을 삭제합니다.

  AWS Secrets Store CSI Driver Provider 및 EKS Pod Identity Agent 애드온은 다른 워크로드와 함께 사용할 수 있도록 설치된 상태로 유지됩니다. Datadog은 각 자격 증명 보안 비밀을 삭제하기 전에 소유권 메타데이터를 확인하며, Datadog API 키 자체는 취소하지 않습니다. AWS 통합 역할이 보안 비밀을 삭제할 수 없거나 소유권 메타데이터가 클러스터와 일치하지 않는 경우 Datadog은 보안 비밀을 보존합니다.

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/ko/integrations/guide/aws-agent-installation/
[2]: https://docs.datadoghq.com/ko/integrations/guide/aws-agent-installation/#prerequisites
[3]: https://docs.datadoghq.com/ko/integrations/guide/aws-agent-installation/#aws-lambda-functions
[4]: https://docs.datadoghq.com/ko/serverless/aws_lambda/remote_instrumentation/
[5]: https://docs.datadoghq.com/ko/account_management/workload_identity_federation/
[6]: https://docs.datadoghq.com/ko/integrations/guide/aws-agent-installation/#choose-between-the-aws-integration-and-remote-instrumentation
[7]: https://docs.datadoghq.com/ko/integrations/guide/aws-agent-installation/#choose-how-your-rule-matches-resources
[8]: https://docs.datadoghq.com/ko/integrations/guide/aws-agent-installation/#install-datadog-instrumentation