---
description: OCSF 유효성 검사 메트릭과 결과 로그를 사용하여 보안 로그 매핑의 품질을 평가하고 개선하세요.
disable_toc: false
further_reading:
- link: /security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/
  tag: 설명서
  text: Cloud SIEM의 개방형 사이버 보안 스키마 프레임워크
- link: /security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/ocsf_processor/
  tag: 설명서
  text: OCSF 프로세서 구성
- link: /logs/log_configuration/pipelines/
  tag: 설명서
  text: 로그 처리 파이프라인
title: OCSF 로그 품질 모니터링
---
## 개요 {#overview}

Cloud SIEM은 OCSF에 매핑된 보안 로그 샘플을 각 로그에 선언된 스키마와 비교하여 유효성을 검사합니다. [Cloud SIEM - OCSF Log Quality 대시보드][3]를 사용하면 매핑 문제가 있는 소스를 식별하고 변경 후 로그 품질을 추적할 수 있습니다. 스키마 및 지원되는 파이프라인에 대한 배경 정보는 [Cloud SIEM의 개방형 사이버 보안 스키마 프레임워크][1]를 참조하세요.

## 유효성 검사 출력 구성 {#configure-validation-outputs}

1. **Security** > **Cloud SIEM** > **Settings** > [**OCSF Validation**][2]로 이동합니다.
1. **Enable OCSF validation outputs**를 켜서 조직에 유효성 검사 메트릭을 전송합니다. 이 설정은 기본적으로 켜져 있습니다.
1. 선택적으로 **Send detailed finding logs**를 켜서 샘플링된 레코드에서 발견된 각 유효성 검사 오류나 경고에 대한 로그를 수신합니다. 이 설정은 기본적으로 꺼져 있습니다.

결과 로그를 사용하려면 유효성 검사 출력을 활성화해야 합니다. 유효성 검사 출력을 끄면 메트릭과 결과 로그가 모두 중단됩니다. 변경 사항은 이후의 유효성 검사 결과에 영향을 미치며, 기존 메트릭과 로그는 보존 설정에 따라 계속 사용할 수 있습니다.

## OCSF 로그 품질 대시보드 탐색 {#explore-the-ocsf-log-quality-dashboard}

[Cloud SIEM - OCSF Log Quality 대시보드][3]를 열고 유효성 검사 결과가 포함된 시간 범위를 선택합니다. `source` 및 `ocsf_version` 필터를 사용하여 특정 로그 소스와 스키마 버전에 집중합니다. `error_type` 및 `warning_type` 필터를 사용하면 해당 분석 위젯에 표시되는 결과를 좁힐 수 있습니다. 대시보드의 수치와 백분율은 소스의 모든 로그가 아니라 샘플링된 로그를 나타냅니다.

{{< img src="security/security_monitoring/ocsf/validation_dashboard.png" alt="필터 및 유효성 검사 품질 위젯을 보여주는 Cloud SIEM OCSF 로그 품질 대시보드 상단" style="width:100%;" >}}

| 대시보드 섹션 | 표시 내용 | 사용 방법 |
| --- | --- | --- |
| 유효성 검사 품질 | - 샘플링된 로그, 유효한 로그 및 유효하지 않은 로그의 수<br />- 활성 OCSF 소스<br />- 유효성 검사 성공률(오류가 없는 샘플링된 로그의 백분율)<br />- 평균 필수 필드 커버리지(샘플링된 로그에 존재하는 필수 OCSF 필드의 평균 비율) | 성공률 추세를 수치 및 필드 커버리지와 비교하여 품질이 개선되고 있는지 확인합니다. |
| 속성 커버리지 | 시간에 따른 평균 필수 및 권장 필드 커버리지와 소스별 평균 및 최소 커버리지. 커버리지는 필드 값이 올바른지가 아니라 필드가 존재하는지를 측정합니다. | 필드가 누락된 소스를 찾고 해당 소스의 평균 커버리지를 관찰된 최저 커버리지와 비교합니다. |
| 실패한 로그 유효성 검사 그룹 | 유효하지 않은 샘플링된 로그가 가장 많은 소스와 반복되는 유효성 검사 오류 로그 패턴. 로그 패턴을 사용하려면 상세 결과 로그를 활성화해야 합니다. | 영향을 받는 소스를 식별하고 반복되는 실패를 조사합니다. |
| 오류 분석 | 유형 및 소스별 유효성 검사 오류 수(오류 유형별 추세 포함). 오류가 있는 로그는 유효하지 않으며, 하나의 로그에서 여러 오류가 발생할 수 있습니다. | 가장 일반적인 스키마 실패와 영향을 받는 소스를 찾습니다. 오류 수는 유효하지 않은 로그 수를 초과할 수 있습니다. |
| 경고 분석 | 유형 및 소스별 경고 수. 경고는 유효한 로그에서도 발생할 수 있으며, 하나의 로그에서 여러 경고가 발생할 수 있습니다. | 유효성 검사 오류를 해결한 후 잠재적인 품질 격차를 검토합니다. |

대시보드에 데이터가 없으면 선택한 시간 범위, 소스에 OCSF에 매핑된 로그가 있는지, 유효성 검사 출력이 활성화되어 있는지 확인하세요. 데이터가 없다고 해서 모든 로그가 유효한 것은 아닙니다.

### 실패한 소스 조사 {#investigate-a-failed-source}

1. [OCSF Log Quality 대시보드][3]에서 `source` 필터를 유효하지 않은 로그가 있거나 필드 커버리지가 낮은 소스로 설정합니다.
1. 대시보드의 **Error Analysis** 섹션에서 가장 빈번한 오류 유형을 찾습니다. 상세 결과 로그가 활성화된 경우, **Failed Log Validation Groups** 섹션에서 **Validation Error Log Patterns**를 검사하거나 Logs Explorer에서 `service:ocsf-runtime-validation` 및 소스를 검색합니다. 결과 로그에는 유효성 검사 메시지, 유형, OCSF 속성 경로 및 샘플링된 원본 로그에 대한 `log_url` 링크가 포함되어 있습니다.
1. 원본 로그를 열고 해당 `ocsf` 속성을 검사합니다. 영향을 받는 필드를 해당 로그의 클래스 및 버전에 대한 OCSF 스키마와 비교합니다. `log_url` 링크는 원본 로그를 가리키며, 이 로그는 여전히 사용 가능하고 액세스할 수 있어야 합니다.
1. [사용자 지정 OCSF 프로세서][5]와 같은 편집 가능한 소스 매핑을 수정하거나, 소스 데이터 및 관련 [통합 파이프라인][4]을 검토합니다. 그런 다음 이후 유효성 검사 실행 후 소스의 결과를 비교합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/
[2]: https://app.datadoghq.com/security/configuration/siem/ocsf
[3]: https://app.datadoghq.com/dash/integration/32530/cloud-siem---ocsf-log-quality
[4]: /ko/logs/log_configuration/pipelines/?tab=source#integration-pipelines
[5]: /ko/security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/ocsf_processor/