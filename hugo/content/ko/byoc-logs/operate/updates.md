---
description: Datadog이 로그용 BYOC 업데이트의 버전을 관리하고 게시하는 방법과 배포를 권장하는 방법을 알아보세요.
disable_toc: false
further_reading:
- link: /byoc-logs/release_notes/
  tag: 설명서
  text: 로그용 BYOC 릴리스 노트
- link: /observability_pipelines/guide/upgrade_worker/
  tag: 설명서
  text: Observability Pipelines Worker 업그레이드
- link: /byoc-logs/install/
  tag: 설명서
  text: 로그용 BYOC 설치 또는 업그레이드
title: 로그용 BYOC 릴리스 및 업데이트
---
로그용 BYOC(Bring Your Own Cloud)에는 고객이 배포하는 두 가지 구성 요소가 포함됩니다.

- `datadog/cloudprem` Helm 차트를 통해 배포되는 BYOC 엔진
- Observability Pipelines Worker(OPW)

구성 요소는 독립적으로 버전이 지정됩니다. 각 BYOC 릴리스는 검증된 버전 쌍으로, 각 구성 요소의 한 버전과 해당 Helm 차트로 구성됩니다. Datadog은 이 버전 쌍을 배포할 것을 권장하며, 다른 조합은 BYOC 릴리스로 검증되지 않았습니다.

## 릴리스 주기 {#release-cadence}

Datadog은 매달 최소 하나의 BYOC 엔진 릴리스를 게시합니다. 릴리스는 더 자주 발생할 수 있으며, 패치 릴리스는 필요에 따라 게시됩니다. 각 엔진 릴리스에는 해당 Helm 차트와 릴리스 노트가 포함됩니다.

BYOC 릴리스는 엔진이 변경되거나 Datadog이 검증된 쌍에 OPW 업데이트를 추가할 때 게시됩니다. 릴리스 간에 한 구성 요소는 변경되지 않은 상태로 유지될 수 있습니다.

## 버전 관리 {#versioning}

각 구성 요소는 `MAJOR.MINOR.PATCH` 버전 번호를 사용합니다. 버전 번호는 업데이트의 예상 영향을 전달합니다.

| 릴리스 유형 | 예상 영향 |
|--------------|-----------------|
| **메이저** | 호환성이 깨지는 변경 사항이나 필수 마이그레이션이 포함됩니다. 릴리스 노트에서 업그레이드 경로를 제공합니다. |
| **마이너** | 하위 호환이 가능한 기능이나 개선 사항이 추가됩니다. |
| **패치** | 하위 호환이 가능한 수정 사항, 보안 업데이트 또는 점진적 개선 사항이 추가됩니다. |

마이너 및 패치 업데이트는 하위 호환성을 유지하도록 설계되었습니다. Datadog은 수정 사항이 이전 릴리스로 백포트된다는 것을 보장하지 않습니다. 최신 메이저 버전을 유지하고 최소 매월 마이너 및 패치 업데이트를 적용하세요.

## 릴리스 공지 {#release-communication}

각 BYOC 릴리스 공지에는 다음 내용이 포함됩니다.

- 릴리스 날짜, 릴리스 유형 및 권장 업데이트 일정
- 변경 사항, 수정 사항, 알려진 문제 및 릴리스별 업그레이드 지침

릴리스 공지에서는 다음 형식으로 버전 쌍을 식별합니다.

| 구성 요소 | 버전 |
|-----------|---------|
| BYOC 엔진 | `<ENGINE_VERSION>` (`datadog/cloudprem` Helm 차트 `<ENGINE_CHART_VERSION>`) |
| OPW | `<OPW_VERSION>` (`datadog/observability-pipelines-worker` Helm 차트 `<OPW_CHART_VERSION>`) |

릴리스 공지에 나열된 정확한 버전을 사용하세요. 구성 요소 또는 차트 버전은 모든 릴리스에서 변경되지 않을 수 있습니다.

## 운영 환경 동결 {#production-freezes}

업데이트 배포 시기를 직접 제어할 수 있으며 운영 환경 동결 기간 동안 버전을 고정할 수 있습니다. 정기 업데이트는 승인된 변경 작업 시간대까지 미룰 수 있습니다. 중요한 보안 문제, 안정성 위험 또는 심각한 결함이 있는 경우 Datadog은 동결 기간 중에 업데이트를 적용할 것을 권장할 수 있습니다. 릴리스 공지에는 긴급성과 필요한 조치가 명시됩니다.

## 업데이트 계획 {#plan-an-update}

1. 검증된 버전 쌍을 사용합니다. 대상 버전과 건너뛰는 모든 버전의 릴리스 노트에서 알려진 문제, 필요한 중간 버전, 롤백 제한 사항을 검토합니다.
2. 사전 프로덕션 환경에서 대표적인 로그 트래픽, 처리 규칙, 수집, 쿼리, 통합 및 모니터링을 테스트합니다. 업데이트 전에 백업 및 복구 절차를 확인합니다.
3. 릴리스별 지침을 따르고 단계적으로 배포합니다. 구성 요소 상태, 오류 및 처리 백로그를 모니터링합니다. 서로 다른 버전을 필요 이상으로 오래 혼용하지 않습니다.
4. 릴리스 노트에서 지원되는 것으로 확인된 경우에만 롤백합니다. 그렇지 않은 경우 [Datadog 지원팀][1]에 문의합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/help/