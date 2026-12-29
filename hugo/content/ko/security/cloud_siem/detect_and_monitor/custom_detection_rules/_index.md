---
aliases:
- /ko/security_platform/detection_rules/cloud_siem
- /ko/security_platform/detection_rules/security_monitoring
- /ko/security_platform/detection_rules/create_a_new_rule
- /ko/security_platform/cloud_siem/log_detection_rules/
- /ko/cloud_siem/detection_rules/security_monitoring/
- /ko/security/detection_rules/cloud_siem/
- /ko/security/detection_rules/security_monitoring
- /ko/security/detection_rules/create_a_new_rule
- /ko/security/cloud_siem/log_detection_rules/
- /ko/security/cloud_siem/detection_rules/
further_reading:
- link: /security/cloud_siem/detect_and_monitor/custom_detection_rules/create_rule/
  tag: 설명서
  text: 사용자 지정 탐지 규칙 생성
- link: /cloud_siem/default_rules/
  tag: 설명서
  text: 기본 Cloud SIEM 탐지 규칙 구성
- link: /cloud_siem/explorer/
  tag: 설명서
  text: Security Signals Explorer에 대해 알아보기
- link: https://www.datadoghq.com/blog/detect-unauthorized-third-parties-aws/
  tag: 블로그
  text: AWS 계정에서 승인되지 않은 제3자 탐지
- link: https://www.datadoghq.com/blog/anomaly-detection-rules-datadog/
  tag: 블로그
  text: 이상 탐지 규칙으로 보안 위협 탐지
- link: /security/notifications/variables/
  tag: 설명서
  text: 보안 알림 변수에 대해 자세히 알아보기
- link: https://www.datadoghq.com/blog/monitor-cloudflare-zero-trust/
  tag: 블로그
  text: Datadog Cloud SIEM으로 Cloudflare Zero Trust 모니터링
- link: https://www.datadoghq.com/blog/monitor-1password-datadog-cloud-siem/
  tag: 블로그
  text: Datadog Cloud SIEM으로 1Password 모니터링하기
- link: https://www.datadoghq.com/blog/content-anomaly-detection-cloud-siem/
  tag: 블로그
  text: Cloud SIEM의 콘텐츠 이상 감지를 사용하여 급증 및 새로운 값 이외의 이상 탐지
- link: https://learn.datadoghq.com/courses/cloud-siem-custom-rules
  tag: 학습 센터
  text: 사용자 지정 Cloud SIEM 탐지 규칙 작성
title: 사용자 지정 탐지 규칙
type: documentation
---
## 개요 {#overview}

기본 제공 탐지 규칙은 대부분의 위협 시나리오를 다룰 수 있도록 지원할 뿐만 아니라 특정 사용 사례에 맞춰 사용자 지정 탐지 규칙을 생성할 수도 있습니다. 생성할 수 있는 규칙 유형에 대한 정보와 규칙 생성 방법에 대한 지침은 [사용자 지정 규칙 생성][1]을 참조하세요.

## Reference Table을 기준으로 로그 필터링 {#filter-logs-based-on-reference-tables}

<div class="alert alert-warning">1,000,000행이 넘는 Reference Table은 이벤트 필터링에 사용할 수 없습니다. Reference Table 생성 및 관리 방법에 대한 자세한 내용은 <a href="https://docs.datadoghq.com/integrations/guide/reference-tables/">Reference Table로 사용자 지정 메타데이터 추가</a>를 참조하세요. </div>

Reference Table을 사용하면 메타데이터를 로그와 결합하여 애플리케이션 문제를 해결하는 데 필요한 더 많은 정보를 제공할 수 있습니다. 규칙에 대한 쿼리를 정의할 때 Reference Table을 기반으로 하는 쿼리 필터를 추가하여 조회 쿼리를 수행할 수 있습니다. 이 기능을 생성하고 관리하는 방법에 대한 자세한 내용은 [Reference Tables][2] 가이드를 참조하세요.

다음 예제에서는 제품 정보가 포함된 Reference Table을 사용하여 로그를 필터링하고 보강합니다.

{{< img src="/security/security_monitoring/detection_rules/filter-by-reference-table.png" alt="Reference Table 검색 옵션이 강조 표시된 로그 탐지 규칙 쿼리 편집기" style="width:100%;" >}}

## 단위 테스트 {#unit-testing}

단위 테스트를 사용하여 샘플 로그에 대해 규칙을 테스트하고 탐지 규칙이 예상대로 작동하는지 확인할 수 있습니다. 이는 아직 발생하지 않은 이벤트에 대한 탐지 규칙을 생성할 때 해당 이벤트에 대한 실제 로그가 없으므로 유용할 수 있습니다. 예: `login_attempt` 필드가 있는 로그가 있는데 이 중에서 `login_attempt:failed`인 로그를 탐지하려고 합니다. 하지만 `login_attempt:success`가 포함된 로그만 있는 상황입니다. 규칙을 테스트하려면 `login_attempt:success`인 로그를 복사하고 `login_attempt` 필드를 `failed`로 변경하여 샘플 로그를 만들 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/security/cloud_siem/detect_and_monitor/custom_detection_rules/create_rule/
[2]: /ko/integrations/guide/reference-tables/