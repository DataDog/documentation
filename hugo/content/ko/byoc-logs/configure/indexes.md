---
aliases:
- /ko/cloudprem/configure/retention/
- /ko/cloudprem/configure/indexes/
description: BYOC for Logs 클러스터에서 사용자 지정 필터와 보존 정책을 적용해 여러 인덱스를 구성하는 방법을 알아보세요.
further_reading:
- link: /byoc-logs/configure/pipelines/
  tag: 설명서
  text: 처리 Pipelines 구성
- link: /byoc-logs/operate/search_logs/
  tag: 설명서
  text: 로그 검색
title: 인덱스
---
기본적으로 BYOC(Bring Your Own Cloud) for Logs 클러스터는 모든 로그를 단일 보존 정책이 적용된 단일 인덱스에 저장합니다. 여러 인덱스를 사용하면 필터 쿼리를 정의하고 각 인덱스에 다른 보존 기간을 할당하여 로그를 세분화할 수 있습니다. 예를 들어, 감사 로그는 1년 동안 보존하고 디버그 로그는 3일 동안만 보존할 수 있습니다.

BYOC 인덱스를 보고 관리하려면 Datadog의 [BYOC for Logs 페이지][1]로 이동하세요. 클러스터를 선택한 다음 {{< ui >}}View Indexes{{< /ui >}}을 클릭하여 인덱스 구성에 액세스하세요.

{{< img src="cloudprem/indexes/indexes_configuration.png" alt="필터와 보존 기간이 있는 세 개의 인덱스를 보여주는 BYOC 인덱스 구성 페이지" style="width:80%;">}}

## 인덱스 필터 {#indexes-filters}

로그가 수집되면 BYOC는 각 인덱스의 필터를 위에서 아래로 평가하고 로그를 **처음 일치하는 인덱스**로 라우팅합니다. 즉, 인덱스 순서가 중요합니다.

- 더 구체적인 필터를 가진 인덱스를 더 광범위한 필터를 가진 인덱스 위에 배치하세요. 예를 들어, `source:security env:production` 항목을 `source:security` 항목 위에 배치해야 합니다.
- `*` 필터가 있는 포괄적(catch-all) 인덱스를 맨 아래에 두면 로그가 누락되지 않습니다.
- 로그는 최대 하나의 인덱스와 일치합니다.

행을 드래그하거나 {{< ui >}}Move to{{< /ui >}} 작업을 사용하여 언제든지 인덱스 순서를 변경할 수 있습니다.

## 인덱스별 보존 기간 {#retention-per-index}

각 인덱스에는 고유한 보존 기간이 있으며, 이는 자동 삭제 전 로그가 저장되는 기간을 결정합니다.

<div class="alert alert-info">이전 BYOC 버전에서 업그레이드하는 경우, Datadog UI를 통해 구성된 인덱스 보존 기간이 Helm 차트 값에 설정된 전역 보존 기간보다 우선합니다.</div>

## 인덱스 전체 검색 {#searching-across-indexes}

BYOC에 저장된 로그를 쿼리하려면 [Log Explorer][2]에서 하나 이상의 BYOC 인덱스를 선택하세요. 특정 인덱스를 선택하여 검색 범위를 좁히거나, 클러스터 내 모든 인덱스를 선택하여 전체적으로 검색할 수 있습니다. 인덱스 구성 페이지에서 {{< ui >}}View in Log Explorer{{< /ui >}}을 사용하여 특정 인덱스의 필터링된 보기를 여세요.

더 자세한 정보는 [BYOC for Logs 검색][3]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/byoc-logs
[2]: /ko/logs/explorer/
[3]: /ko/byoc-logs/operate/search_logs