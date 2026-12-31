---
aliases:
- /ko/security/cloud_security_management/guide/frontier_group/ownership_agent
further_reading:
- link: /security/cloud_security_management/review_remediate/ownership_preferences
  tag: 설명서
  text: 소유권 기본 설정
- link: /security/cloud_security_management/guide/frontier_group
  tag: 설명서
  text: Cloud Security 프런티어 그룹
- link: /security/cloud_security_management/misconfigurations
  tag: 설명서
  text: Cloud Security Misconfigurations
title: Ownership Agent
---
## 개요 {#overview}

Ownership Agent는 보안 문제점이 발견된 클라우드 리소스를 분석하고 각 리소스의 책임자를 추론합니다. 모든 리소스에 대해 제안된 소유자(팀, 서비스 또는 개인)와 신뢰도 점수, 간단한 설명, 사용된 증거 신호 목록을 생성합니다.

소유권 제안은 잘못된 구성이나 발견된 보안 문제점을 볼 때 Cloud Security 측면 패널에 나타납니다. 각 제안을 올바른 팀/서비스/개인으로 편집할 수 있으며, 이는 향후 추론 결과를 추가로 개선합니다.

## 데이터 소스 {#data-sources}

Ownership Agent는 여러 데이터 소스를 읽고 이를 순위가 지정된 증거 세트로 결합합니다. 우선순위에 따라 데이터 소스를 평가하며, 더 강력하고 명시적인 신호가 더 약하거나 추론된 신호보다 우선합니다.

| 우선순위 | 신호                         | 설명                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| -------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1        | **소유자 태그**                 | `owner`, `dd-team` 또는 `team`와 같은 키가 있는 클라우드 리소스 태그입니다. 명시적 소유권 태그가 가장 강력한 신호입니다.                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 2        | **소유권 기본 설정**      | [Ownership Agent 설정 페이지](https://app.datadoghq.com/security/configuration/csm/ownership-agent)에서 정의한 태그 매핑, 제외 항목 및 사용자 지정 지침입니다. 이는 조직 수준의 재정의로 작동합니다. Datadog은 직접 태그와 함께 소유권 기본 설정을 평가합니다. 자세한 내용은 [소유권 기본 설정 구성](/security/cloud_security_management/review_remediate/ownership_preferences/)에서 확인하세요. |
| 3        | **Software Catalog**           | 리소스의 서비스, 애플리케이션 또는 구성 요소 태그와 일치하는 Datadog Software Catalog의 팀 소유권 데이터입니다.                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 4        | **클라우드 감사 로그**           | 클라우드 공급자 감사 로그(예: AWS CloudTrail)에서 추출한 리소스를 생성한 사용자 또는 주체의 ID입니다. 자동화 계정 및 CI 주체는 필터링됩니다.                                                                                                                                                                                                                                                                                                                                                                                   |
| 5        | **컨테이너 및 호스트 카탈로그** | 이미지 레이블과 호스트 주석을 포함한 컨테이너 이미지 및 호스트 가상 머신의 레지스트리와 호스트 메타데이터입니다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 6        | **명명 패턴**            | 알려진 팀 명명 규칙과 일치하는 리소스 이름, 서비스 식별자 또는 태그 값에서 소유권을 추론하는 휴리스틱입니다.                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

## 지원되는 리소스 유형 {#supported-resource-types}

Ownership Agent는 다음 리소스 유형을 처리합니다.

- **AWS**: `aws_cloudformation_stack`, `aws_cloudfront_distribution`, `aws_cognito_user_pool`, `aws_dynamodb`, `aws_ec2_instance`, `aws_ec2_settings`, `aws_ecr_repository`, `aws_ecs_cluster`, `aws_ecs_service`, `aws_elbv2_load_balancer`, `aws_iam_account`, `aws_iam_policy`, `aws_iam_role`, `aws_iam_role_inline_policy`, `aws_iam_user`, `aws_lambda_function`, `aws_rds_cluster`, `aws_rds_instance`, `aws_s3_bucket`, `aws_secretsmanager_secret`, `aws_security_group`, `aws_subnet`, `aws_vpc`
- **Azure**: `azure_virtual_machine_instance`
- **GCP**: `gcp_compute_instance`
- **AWS, Azure, GCP**: `host`, `host_image`
- **컨테이너 레지스트리** (Docker, ECR 등): `image`

## 소유권 검토 및 수정 {#review-and-correct-ownership}

### 제안 보기 {#view-a-suggestion}

[Misconfigurations Explorer](https://app.datadoghq.com/security/compliance) 또는 Vulnerabilities Explorer에서 탐지 항목을 열면 측면 패널의 **Ownership** 아래에 제안된 소유자가 표시됩니다. 각 제안에는 다음이 포함됩니다.

- 제안된 소유자 핸들 및 유형(팀, 사용자 또는 서비스)
- 신뢰도 점수(높음, 중간 또는 낮음)
- Agent가 해당 소유자를 선택한 이유를 설명하는 한두 문장
- 결과에 기여한 증거 신호

### 제안 편집 {#edit-suggestion}

제안된 소유자 옆에 있는 edit owner 연필 아이콘을 클릭하면 탐지 항목의 소유자를 올바른 소유자로 변경할 수 있습니다.

### 피드백 {#feedback}

신뢰도 점수 위로 마우스를 가져간 후 "싫어요"를 클릭하면 설명이 부정확하거나 불완전함을 명시하는 등 더 자세한 피드백을 제공할 수 있습니다.

| 작업          | 수행 작업                                                                           |
| --------------- | -------------------------------------------------------------------------------------- |
| **좋아요**   | 제안이 정확하다고 표시합니다. 긍정적인 신호는 향후 조정을 위해 기록됩니다.   |
| **싫어요** | 제안이 부정확하다고 표시합니다. 부정적인 신호는 향후 조정을 위해 기록됩니다. |
| **세부 정보 추가** | 수정 사항은 향후 조정을 위해 기록됩니다.                                          |

### 평가에 미치는 영향 {#impact-on-evaluation}

수정 및 피드백은 Agent를 조정하는 데 필수적입니다. 또한 향후 해당 리소스에 대한 Ownership Agent의 동작 방식에도 영향을 미칩니다.

## 자동 팀 할당 {#automatic-team-assignment}

기본적으로 신뢰도가 높은 소유권 추론은 Cloud Security 탐지 항목의 `team` 태그에 적용됩니다. 추론된 소유자는 [Datadog MCP 서버](/mcp_server/) 및 자동 알림 라우팅을 포함한 다른 Datadog 기능에서 사용할 수 있게 됩니다.

신뢰도 임계값을 조정하거나 자동 팀 할당을 끄려면 [소유권 설정 페이지](https://app.datadoghq.com/security/configuration/csm/ownership-agent)를 사용하세요.

## 탐색기에서 소유권 쿼리 {#query-ownership-in-the-explorer}

다음 패싯을 사용하여 [Misconfigurations Explorer](https://app.datadoghq.com/security/compliance) 또는 Vulnerabilities Explorer에서 추론된 소유자별로 탐지 항목을 필터링할 수 있습니다.

| 패싯                     | 설명                                     | 예시                                               |
| ------------------------- | ----------------------------------------------- | ----------------------------------------------------- |
| `Ownership > Owner`       | 제안되거나 유지된 소유자 핸들         | `@_dd.ownership.inference.owner_handle:team-platform` |
| `Ownership > Owner type`  | 소유자 유형: `team`, `service`, 또는 `user` | `@_dd.ownership.inference.owner_type:team`            |
| `Ownership > Confidence`  | 숫자 신뢰도 점수(0~1):<br>&bull; 높음: &ge;0.85<br>&bull; 중간: &ge;0.60 및 &lt;0.85<br>&bull; 낮음: &lt;0.60 | `@_dd.ownership.inference.confidence:>=0.85`          |
| `Ownership > Explanation` | 추론에 대한 설명               | `@_dd.ownership.inference.explanation:*tag*`          |

**쿼리 예시**

특정 팀이 소유한 모든 탐지 항목을 찾으려면 다음과 같이 합니다.

```
@_dd.ownership.inference.owner_handle:team-platform
```

신뢰도가 높은 제안을 찾으려면 다음과 같이 합니다.

```
@_dd.ownership.inference.confidence:>=0.85
```

특정 사용자에게 귀속된 탐지 항목을 찾으려면 다음과 같이 합니다.

```
@_dd.ownership.inference.owner_type:user
```

소유권 패싯은 리소스 유형, 클라우드 계정 또는 규칙 심각도와 같은 다른 모든 탐색기 필터와 결합할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}