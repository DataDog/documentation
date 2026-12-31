---
description: 타사 SIEM의 탐지 규칙을 Cloud SIEM 탐지 규칙으로 변환합니다.
further_reading:
- link: /security/cloud_siem/detect_and_monitor/custom_detection_rules/
  tag: 설명서
  text: 사용자 지정 탐지 규칙 생성
- link: /mcp_server/tools/#security
  tag: 설명서
  text: Datadog MCP Server 보안 도구
title: 탐지 규칙을 Datadog으로 마이그레이션
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">탐지 규칙 마이그레이션은 다음에서 사용할 수 없습니다. {{< region-param key="dd_site_name" >}} 사이트에서 지원되지 않습니다.</div>
{{< /site-region >}}

{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
탐지 규칙 마이그레이션은 미리 보기 상태입니다. 기능, 동작 및 지원되는 소스는 변경될 수 있습니다.
{{< /callout >}}

## 개요 {#overview}

탐지 규칙 마이그레이션은 무차별 대입 로그인이나 권한 상승과 같은 보안 위협을 탐지하는 타사 SIEM 규칙의 탐지 로직을 Cloud SIEM 탐지 규칙으로 변환합니다. Splunk 및 자연어를 지원합니다.

Datadog은 AI를 사용하여 소스 규칙과 조직에서 전송하는 로그로부터 제안된 탐지 규칙을 생성합니다. Datadog은 사용자가 제안을 게시하거나 저장하기 전까지는 규칙을 생성하지 않으며, 규칙을 활성화한 후에만 보안 신호가 생성됩니다.

이 페이지의 모든 메서드는 동일한 AI 에이전트를 사용하므로, 규칙을 단독으로 변환하든 대량으로 마이그레이션하든 동일한 변환 결과가 생성됩니다.

오류율에 대한 Splunk 알림, 로그 검색 또는 대시보드와 같은 운영 콘텐츠를 마이그레이션하려면 대신 [Migration Tools][4]를 사용하세요.
이 도구는 알림을 Datadog 모니터로 전환하고 쿼리를 결정론적으로 변환합니다.

## 전제 조건 {#prerequisites}

<div class="alert alert-warning">마이그레이션하기 전에 소스 규칙이 쿼리하는 로그를 Datadog으로 전송하세요. <a href="/security/cloud_siem/ingest_and_enrich/">수집 및 보강</a>을 참조하세요. Datadog은 이러한 로그를 사용하여 각 소스 규칙의 필드와 쿼리를 Cloud SIEM에 매핑합니다. <strong>로그가 없으면 변환 정확도가 떨어집니다.</strong></div>

- 조직에서 [Cloud SIEM][5]이 활성화되어 있습니다.
- 귀하에게는 다음 [권한][6]이 있습니다:

| 권한                                                                    | 다음에 필요                                                                                      |
|-------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------|
| {{< ui >}}Security Rules Read{{< /ui >}} (`security_monitoring_rules_read`)   | 마이그레이션, 제안 및 해당 상태를 확인합니다.                                                  |
| {{< ui >}}Security Rules Write{{< /ui >}} (`security_monitoring_rules_write`) | 마이그레이션 생성, 업데이트, 시작, 취소 및 삭제, 규칙 게시, 단일 규칙 변환을 수행합니다. |

### 단일 규칙 변환 {#translate-a-single-rule}

| 방법                                                        | 사용 사례                                                                                                                                       |
|---------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------|
| [규칙 편집기 UI](#translate-a-single-rule-in-the-rule-editor) | Cloud SIEM 규칙 편집기에서 Bits Security Assistant와 채팅합니다. 소스 규칙을 붙여넣거나 설명한 다음, 요구 사항에 맞을 때까지 초안을 다듬습니다. |
| [MCP Server 도구][1]                                          | `propose_datadog_security_detection_rule` 도구를 사용하여 AI 에이전트로부터 단일 규칙을 변환합니다. 규칙을 생성하지 않고 규칙 제안안을 반환합니다. |
| [규칙 제안 API][2]                                        | API 호출을 통해 단일 규칙을 변환합니다. 규칙을 생성하지 않고 규칙 제안안을 반환합니다.                                                         |                                  |

### 규칙 편집기에서 단일 규칙 변환 {#translate-a-single-rule-in-the-rule-editor}

1. [규칙 편집기][7]를 엽니다.
2. 규칙 편집기 상단의 {{< ui >}}What do you want to detect?{{< /ui >}}에 소스 규칙을 붙여넣고 원하는 내용을 설명한 다음 Enter 키를 누릅니다. Bits Security Assistant가 오른쪽 사이드 패널에서 열립니다.

   예를 들어, 다음 프롬프트는 규칙의 임계값과 시간 범위를 변경합니다.

   ```text
   Convert this Splunk rule, but alert when a user logs in from 3+ IPs in 10 minutes instead of 2+ IPs in 5 minutes:

   `cloudtrail` eventName=ConsoleLogin
   | bin span=5m _time
   | stats dc(src) as distinct_ip_count values(src) as src by _time, user_name
   | where distinct_ip_count>1
   ```

3. 채팅에서 초안을 수정하거나 규칙을 직접 편집하여 다듬습니다. 쿼리, 조건, 설명과 같은 설정을 조정하고 일치하는 로그를 미리 봅니다. 채팅과 규칙 편집기는 동기화된 상태를 유지합니다. 각 설정에 대한 자세한 내용은 [사용자 지정 규칙 생성][10]을 참조하세요.
4. 규칙 편집기 상단의 {{< ui >}}Enabled{{< /ui >}} 토글 설정을 확인한 다음 규칙을 저장합니다. 활성화된 규칙은 저장하는 즉시 신호 생성을 시작합니다.

{{< img src="security/cloud_siem/migrate_detection_rules/rule_editor_chat.png" alt="Bits Security Assistant 채팅이 열려 있는 Cloud SIEM 규칙 편집기 채팅에는 프롬프트로 붙여넣은 Splunk 규칙과 어시스턴트의 설명이 표시되며, 편집기에는 생성된 쿼리와 조건이 표시됩니다." style="width:100%;" >}}

## 규칙 일괄 마이그레이션 {#migrate-rules-in-bulk}

| 방법                                                       | 사용 사례                                                                                              |
|--------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| [일괄 마이그레이션 UI](#bulk-migrate-detection-rules-in-the-ui) | 타사 SIEM 규칙의 CSV 내보내기 파일을 업로드한 다음 각 규칙에 대한 제안을 검토하고 게시합니다. |
| [일괄 마이그레이션 API][3]                                     | UI 대신 API 호출을 사용하여 동일한 일괄 마이그레이션을 실행합니다.       

### UI에서 탐지 규칙 일괄 마이그레이션 {#bulk-migrate-detection-rules-in-the-ui}

소스 플랫폼에서 규칙을 내보내 Datadog에 업로드합니다. Datadog은 각 규칙에 대한 탐지 규칙 제안을 생성하며, 이를 Cloud SIEM에 게시하기 전에 검토합니다.

### Splunk에서 마이그레이션 {#migrate-from-splunk}

1. [Detection Rules][8]로 이동하여 {{< ui >}}New Rule{{< /ui >}} 옆의 화살표를 클릭한 다음 {{< ui >}}Migrate from Splunk{{< /ui >}}을 클릭합니다.
2. 내보내기 쿼리를 복사하여 Splunk에서 실행하고 결과를 CSV 파일로 내보냅니다.
3. 하나 이상의 CSV 파일을 업로드합니다.
4. 마이그레이션 이름을 지정하고 마이그레이션하지 않을 규칙의 선택을 취소합니다.
5. {{< ui >}}Start Migration{{< /ui >}}를 클릭합니다. 대규모 마이그레이션은 완료하는 데 몇 시간이 걸릴 수 있습니다.
6. [제안을 검토하고 게시](#review-and-publish-proposals)한 다음 [게시된 규칙을 활성화][11]합니다. 게시된 규칙은 비활성화 상태로 시작되므로 활성화하기 전까지는 신호를 생성하지 않습니다.

## 제안 검토 및 게시 {#review-and-publish-proposals}

[Migrations][9] 페이지에서 마이그레이션을 열어 진행 상황을 확인합니다. Datadog이 변환을 마치는 대로 제안이 표시되므로 마이그레이션이 완료되기 전에 검토를 시작할 수 있습니다. 탭은 상태별로 제안을 그룹화합니다.

{{< ui >}}Ready to publish{{< /ui >}}
: Datadog이 규칙을 변환했습니다. 제안을 열어 소스 규칙과 제안된 탐지 규칙을 비교한 다음 게시합니다. 여러 제안을 선택하여 한 번에 게시할 수도 있습니다.

{{< ui >}}Needs review{{< /ui >}}
: Datadog이 규칙을 변환하지 못했습니다. 제안을 열어 변환에 실패한 이유를 확인한 다음 해당 설명을 바탕으로 [규칙 편집기][7]에서 규칙을 수동으로 변환합니다.

{{< ui >}}In progress{{< /ui >}}
: Datadog이 여전히 규칙을 변환 중입니다.

게시된 규칙은 비활성화된 상태로 시작되므로 [활성화][11]하기 전까지는 신호를 생성하지 않습니다.

## 변환 제한 사항 {#translation-limitations}

제안은 AI가 생성하며 소스 규칙과 동일한 활동을 감지하지 못할 수도 있습니다. 각 규칙을 활성화하기 전에 검토하세요. 일반적인 누락 사항:

누락된 로그 소스
: Datadog이 소스 규칙이 쿼리하는 로그를 수신하지 못하면 실제 데이터에 대해 제안을 확인할 수 없으므로 제안의 정확도가 떨어집니다.

다른 필드 이름
: 소스 필드가 Datadog 속성과 일대일로 매핑되는 경우는 드뭅니다. 제안된 쿼리가 로그에 포함된 속성을 사용하는지 확인하세요.

지원되지 않는 로직
: 탐지 규칙 마이그레이션은 `lookup` 테이블이나 Splunk의 `calculated_risk_score`과 같은 일부 소스 규칙 로직을 지원하지 않습니다. 이를 사용하는 규칙은 변환되지 않아 {{< ui >}}Needs review{{< /ui >}}에 표시되거나, 제안에서 해당 로직을 근사적으로 구현합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/mcp_server/tools/#propose_datadog_security_detection_rule
[2]: /ko/api/latest/security-monitoring/start-a-rule-proposal/
[3]: /ko/api/latest/security-monitoring/start-a-batch-migration/
[4]: /ko/logs/migration/migration_tools/
[5]: /ko/security/cloud_siem/
[6]: /ko/account_management/rbac/permissions/#cloud-security-platform
[7]: https://app.datadoghq.com/security/siem/rules/new
[8]: https://app.datadoghq.com/security/siem/rules
[9]: https://app.datadoghq.com/security/siem/detections/migrations
[10]: /ko/security/cloud_siem/detect_and_monitor/custom_detection_rules/create_rule/
[11]: /ko/security/detection_rules/#enable-or-disable-rules