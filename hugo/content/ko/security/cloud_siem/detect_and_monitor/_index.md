---
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/detection-as-code-cloud-siem/
  tag: 블로그
  text: Datadog Cloud SIEM을 사용하여 코드형 탐지를 구축, 테스트 및 확장하기
- link: https://www.datadoghq.com/blog/cloud-siem-mitre-attack-map/
  tag: 블로그
  text: Datadog Cloud SIEM MITRE ATT&CK 맵을 사용하여 탐지 적용 범위 강화를 위한 격차 식별하기
- link: https://www.datadoghq.com/blog/building-security-coverage-for-cloud-environments/
  tag: 블로그
  text: 클라우드 환경에 충분한 보안 적용 범위 구축하기
- link: https://www.datadoghq.com/blog/writing-datadog-security-detection-rules/
  tag: 블로그
  text: Datadog Cloud SIEM으로 사용자 지정 탐지 규칙을 생성하기 위한 모범 사례
- link: https://learn.datadoghq.com/courses/cloud-siem-detect-investigate-threats
  tag: 학습 센터
  text: Cloud SIEM을 사용한 위협 탐지 및 조사
- link: https://learn.datadoghq.com/courses/cloud-siem-custom-rules
  tag: 학습 센터
  text: 사용자 지정 Cloud SIEM 탐지 규칙 작성
title: 탐지 및 모니터링
---
## 개요 {#overview}

Datadog 텔레메트리를 모니터링하고 [기본 제공 탐지 규칙](#out-of-the-box-detection-rules)을 사용하거나 [사용자 지정 규칙을 생성하여](#custom-detection-rules) 위협을 탐지하세요. 위협이 탐지되면 보안 신호가 생성됩니다. 또한 [억제](#suppressions)를 추가하여 탐지 규칙을 세부 조정하고 특정 조건에서는 보안 신호가 생성되지 않도록 할 수 있습니다. 이렇게 하면 생성되는 보안 신호의 정확성과 관련성을 높일 수 있습니다.

{{< img src="security/security_monitoring/detection_rules/detection_rule_side_panel.png" alt="신호가 발생하는 조건을 보여주는 탐지 규칙의 사이드 패널" style="width:100%;" >}}

## 탐지 규칙 {#detection-rules}

### 기본 제공 탐지 규칙 {#out-of-the-box-detection-rules}

Cloud SIEM은 광범위한 [OOTB 탐지 규칙][1] 목록을 제공합니다. Cloud SIEM 콘텐츠 팩을 활성화하고 구성하면 OOTB 탐지 규칙이 자동으로 로그, Audit Trail 이벤트 및 Event Management의 이벤트를 분석하기 시작합니다.

OOTB 탐지 규칙을 편집하고 다음 작업을 수행할 수 있습니다.

- 규칙 이름 변경
- 쿼리 확장. 원본 쿼리는 편집할 수 없지만 사용자 지정 쿼리를 추가할 수는 있습니다.
- {{< ui >}}Set conditions{{< /ui >}} 섹션에서 중증도 설정 변경
- 플레이북 수정

#### 규칙 상태 평가 {#assess-rule-health}

{{< callout url="#" btn_hidden="true" header="미리 보기">}}
규칙 상태 인사이트는 미리 보기로 제공되고 있습니다.
{{< /callout >}}

시간이 지남에 따라 비즈니스 요구 사항이 변경되면 규칙의 효과가 떨어질 수 있습니다. 규칙의 로직 드리프트를 모니터링하는 것은 본질적으로 어렵습니다. 규칙이 신호를 거의 생성하지 않는 것은 의도된 결과일 수도 있고 포착해야 할 문제를 놓치고 있기 때문일 수도 있습니다.

[탐지 규칙 탐색기][8]에서 **Health Status** 패싯을 사용하거나 `healthStatus:needs_attention`을 검색하여 Cloud SIEM이 잠재적인 문제를 감지한 규칙을 필터링할 수 있습니다.

탐지 규칙 탐색기와 해당 탐색기에서 기본 제공 규칙을 클릭할 때 나타나는 측면 패널에서 규칙 상태에 대한 정보를 볼 수 있습니다.
- {{< ui >}}Health Insights{{< /ui >}}: 규칙의 일부인 필드가 Cloud SIEM이 수집하는 로그에 제대로 나타나는지 여부에 대한 정보를 제공합니다. Datadog은 지원되는 규칙을 {{< ui >}}Monitoring{{< /ui >}} 또는 {{< ui >}}Needs attention{{< /ui >}}으로 분류합니다.
- {{< ui >}}Signal activity{{< /ui >}}: 지난 30일 동안 규칙이 생성한 신호 수를 나타내는 그래프입니다.

규칙 측면 패널에서 규칙에 참조된 개별 필드에 대한 자세한 정보를 볼 수 있습니다. 각 범위(쿼리의 `source` 또는 `service`)에 대해 다음 정보를 확인할 수 있습니다.
- {{< ui >}}Field{{< /ui >}}: Datadog에서 평가한 필드입니다.
- {{< ui >}}Presence rate{{< /ui >}}: 지난 24시간 동안 해당 범위에서 수집된 로그 중 해당 필드가 포함된 로그의 비율입니다.
- {{< ui >}}Log count change{{< /ui >}}: 지난 24시간 동안 로그에 해당 필드가 나타난 횟수와 지난 29일 동안의 평균 횟수를 비교한 값입니다. 해당 필드가 나타나는 빈도가 증가하거나 감소하는지 여부 또는 그대로 유지되는지 여부를 나타냅니다.
- {{< ui >}}Status{{< /ui >}}: 필드에 대한 Datadog의 평가를 나타냅니다. 값은 다음과 같습니다.
  - {{< ui >}}Monitoring{{< /ui >}}: Datadog에서 아직 필드에 대한 정보를 수집 중이며 조치가 필요한 문제는 발견되지 않았습니다.
  - {{< ui >}}All zero{{< /ui >}}: 지난 30일 동안 모든 값이 0이었습니다. 이는 탐지가 활성화된 적이 없거나 규칙 생성 후 비활성화되었음을 나타낼 수 있습니다.
  - {{< ui >}}Trailing silence{{< /ui >}}: 이 필드는 30일의 조회 기간 초반에는 더 자주 나타났으나, 지난 연속 15영업일 동안에는 나타난 횟수가 현저히 적었습니다.
  - {{< ui >}}Drifting{{< /ui >}}: 3일 연속으로 로그에 해당 필드가 나타난 횟수가 이전 27일 동안의 일별 출현 횟수 중앙값의 5% 미만이었습니다. 이는 해당 필드에 대한 데이터가 존재했지만, 이후 데이터 양이 급격히 감소했음을 나타냅니다.

필드 상태가 {{< ui >}}Trailing silence{{< /ui >}} 또는 {{< ui >}}Drifting{{< /ui >}}인 경우, {{< ui >}}Health Insights{{< /ui >}}에 따라 Datadog에서는 규칙을 {{< ui >}}Needs attention{{< /ui >}}으로 표시하여 누락되거나 비정상적인 값이 문제를 나타내는지 조사할 수 있도록 합니다.

<div class="alert alert-info">필드 상태를 분석하는 서비스는 하루에 한 번 실행됩니다. 규칙을 편집하면 서비스가 다시 실행된 후 업데이트된 상태가 나타납니다.</div>

##### 규칙 상태 경보 조사 {#investigate-rule-health-alerts}

[탐지 규칙 탐색기][8]의 사이드 패널에서 특정 범위나 필드 옆의 {{< ui >}}View{{< /ui >}}를 클릭하여 Logs Explorer에서 해당 항목이 나타난 내역을 확인할 수 있습니다. 이 정보를 통해 범위나 필드가 변경되었는지, 또는 파이프라인 문제와 같이 다른 원인이 있는지 조사할 수 있습니다.

##### 규칙 상태 경보 뮤트 또는 뮤트 해제 {#mute-or-unmute-rule-health-alerts}

규칙과 관련된 경보를 뮤트하려면 다음 단계를 따르세요.
1. 규칙 사이드 패널의 {{< ui >}}Health Insights{{< /ui >}} 섹션에서 {{< ui >}}Mute Alerts{{< /ui >}}를 클릭합니다. Mute alerts 창이 열립니다.
1. 경보 뮤트 옵션으로 {{< ui >}}For 30 days{{< /ui >}} 또는 {{< ui >}}Until this rule is updated{{< /ui >}}를 선택합니다.
1. 필요시 경보를 음소거하는 이유를 설명하는 메모를 추가합니다.
1. {{< ui >}}Mute Alerts{{< /ui >}}를 클릭합니다.

규칙이 뮤트된 경우 {{< ui >}}Unmute Alerts{{< /ui >}}를 클릭하여 해당 규칙에 대한 경보를 다시 받을 수 있습니다.

### 사용자 지정 탐지 규칙 {#custom-detection-rules}

기본 제공(OOTB) 탐지 규칙은 대부분의 위협 시나리오를 다루지만 특정 사용 사례에 맞춰 사용자 지정 탐지 규칙을 생성할 수도 있습니다. 사용자 지정 탐지 규칙의 경우 로그 검색 구문을 사용하여 로그 쿼리를 작성하고 결합함으로써 모니터링하려는 개별 서비스, 계정 또는 이벤트를 대상으로 지정할 수 있습니다. 또한 IP 주소의 지리적 위치나 HTTP 요청의 상태 코드와 같은 정보로 해당 쿼리를 강화할 수 있습니다.

쿼리와 일치하는 로그에 대해 위협 여부와 보안 신호 생성 여부를 결정하는 조건을 설정하고 위협의 중증도를 지정할 수 있습니다. 보안 신호는 위협에 대한 세부 정보를 제공하며, 보안 정책 및 수정 단계와 같은 정보를 포함하는 사용자 지정 가능한 플레이북도 제공합니다.

자세한 내용은 [사용자 지정 탐지 규칙][2]을 참조하세요.

### 탐지 규칙을 Datadog으로 마이그레이션 {#migrate-detection-rules-to-datadog}

Splunk와 같은 타사 SIEM의 탐지 규칙을 Cloud SIEM 탐지 규칙으로 변환합니다. 규칙 편집기에서 단일 규칙을 변환하거나 규칙을 일괄 마이그레이션하고 게시하기 전에 각 규칙에 대한 제안을 검토합니다.

자세한 내용은 [탐지 규칙을 Datadog으로 마이그레이션][9]을 참조하세요.

### 규칙 지원 중단 {#rule-deprecation}

높은 정확도의 보안 신호 품질을 유지하기 위해 모든 기본 제공 탐지 규칙을 정기적으로 감사합니다. 지원이 중단된 규칙은 개선된 규칙으로 대체됩니다.

규칙 지원 중단 프로세스는 다음과 같습니다.

1. 규칙에 지원 중단 날짜가 포함된 경고가 표시됩니다. UI에서 경고는 다음 위치에 표시됩니다.
    - 신호 사이드 패널의 {{< ui >}}Rule Details{{< /ui >}} > {{< ui >}}Playbook{{< /ui >}} 섹션
    - 해당 특정 규칙에 대한 [규칙 편집기][3]
2. 규칙에 대한 지원이 중단된 후에도 보존 기간 동안 계속 제공되다가 삭제됩니다. 이 기간 동안 UI에서 [규칙 복제][3]를 통해 규칙을 재활성화할 수 있습니다. 보존 기간은 [Cloud SIEM 제품][6]에 따라 다릅니다.
    - 독립형
      - 12개월(365일, 사용량 측정 단위: GB)
      - 15개월(450일, 이벤트 백만 건 단위로 사용량 측정)
    - Flex Logs 및 Legacy 포함 애드온: 15개월

    기가바이트 기반 사용량이 도입되기 전에 독립형을 채택한 조직의 보존 기간은 15개월입니다.
3. 규칙이 삭제된 후에는 더 이상 복제하여 다시 활성화할 수 없습니다.

## 억제 {#suppressions}

보안 신호는 인프라에 대한 잠재적 위협을 알리지만 오탐이 발생할 수도 있습니다. 예를 들어, 애플리케이션 부하 테스트로 인해 요청이 갑자기 급증하면 많은 보안 신호가 발생할 수 있습니다. 이러한 시나리오에서 오탐을 줄이려면 탐지 규칙에 억제 쿼리를 정의하여 보안 신호가 생성되지 않도록 할 수 있습니다. 또한 억제 규칙을 생성하여 여러 탐지 규칙에 걸쳐 일반적인 억제 조건을 설정할 수 있습니다.

자세한 내용은 [억제][4]를 참조하세요.

## 동적 중증도 {#dynamic-severity}

보안 신호가 영향을 미치는 자산에 따라 중증도를 조정할 수 있습니다. 중증도 수준을 사용자 지정하고, 사용자 지정 태그를 적용하며, 변경 사항을 특정 규칙에만 적용할 수 있습니다.

자세한 내용은 [동적 중증도][7]를 참조하세요.

## MITRE ATT&CK 맵 {#mitre-attck-map}

탐지 규칙을 설정한 후 Cloud SIEM [MITRE ATT&CK Map][5]을 사용하여 MITRE ATT&CK 프레임워크에 따라 규칙을 탐색하고 시각화하여 공격자 기법을 파악하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/security/default_rules/#cat-cloud-siem-log-detection
[2]: /ko/security/cloud_siem/detect_and_monitor/custom_detection_rules
[3]: /ko/security/detection_rules/#clone-a-rule
[4]: /ko/security/cloud_siem/detect_and_monitor/suppressions
[5]: /ko/security/cloud_siem/detection_rules/mitre_attack_map/
[6]: /ko/security/cloud_siem/guide/determine-cloud-siem-product/
[7]: /ko/security/cloud_siem/detect_and_monitor/dynamic_severity
[8]: https://app.datadoghq.com/security/siem/rules
[9]: /ko/security/cloud_siem/detect_and_monitor/migrate_detection_rules/