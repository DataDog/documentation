---
further_reading:
- link: /tracing/guide/alert_anomalies_p99_database/
  tag: 3분
  text: 데이터베이스 서비스의 비정상적인 p99 지연 시간에 대한 경보 설정
- link: /tracing/guide/week_over_week_p50_comparison/
  tag: 2분
  text: 서비스의 지연 시간을 지난주와 비교
- link: /tracing/guide/apm_dashboard/
  tag: 4분
  text: APM 메트릭 추적 및 상관관계 분석을 위한 Dashboard 생성
- link: /tracing/guide/
  tag: ''
  text: 모든 가이드
title: 웹 서비스의 가장 느린 엔드포인트에서 가장 느린 트레이스를 디버깅합니다.
---
_완료까지 3분 소요_

{{< img src="tracing/guide/slowest_request_daily/slowest_trace_1_cropped.mp4" video="true" alt="가장 느린 트레이스를 식별하고 해당 호스트 메트릭 찾기" style="width:90%;">}}

Datadog APM을 사용하면 엔드포인트 성능을 조사하고, 느린 요청을 식별하며, 지연 시간 문제의 근본 원인을 조사할 수 있습니다. 이 예제는 전자상거래 결제 엔드포인트에서 하루 중 가장 느린 [트레이스][1]가 높은 CPU 사용량으로 인해 어떻게 느려지는지 보여줍니다.

1. **[Catalog][2]를 엽니다**.

    이 페이지에는 Datadog으로 데이터를 전송하는 모든 서비스 목록이 포함되어 있습니다. 키워드를 검색하고 `env-tag`별로 필터링하며 시간 범위를 설정할 수 있습니다.

2. **관련된 활성 웹 서비스를 검색하고 서비스 페이지를 엽니다**.

    `web-store` 서비스는 기술 스택의 기본 서버이며 타사 서비스에 대한 대부분의 호출을 제어하기 때문에 이 예제에서 사용됩니다.

    {{< img src="tracing/guide/slowest_request_daily/slowest_trace_2_cropped.png" alt="가장 느린 트레이스를 식별하고 그 원인인 병목 현상 찾기" style="width:90%;">}}

    In addition to throughput, latency, and error rate information, the service details page contains a list of Resources (major operations like API endpoints, SQL queries, and web requests) identified for the service.

3. **리소스 표를 p99 지연 시간순으로 정렬하고** 가장 느린 리소스를 클릭합니다.
    **참고**: p99 지연 시간 열이 보이지 않으면 톱니바퀴 아이콘 {{< ui >}}Change Columns{{< /ui >}}을 클릭하고 `p99` 스위치를 켭니다.

    [Resource][4] 페이지에는 처리량, 지연 시간, 오류율과 같은 이 리소스에 대한 상위 수준 메트릭과 리소스에서 각 다운스트림 서비스에 소요된 시간에 대한 분석 정보가 포함되어 있습니다. 또한 이 리소스를 통과하는 특정 [트레이스][1]와 이러한 트레이스를 구성하는 [스팬][5]의 집계 보기가 포함되어 있습니다.

     {{< img src="tracing/guide/slowest_request_daily/slowest_trace_3_cropped.png" alt="가장 느린 트레이스를 식별하고 그 원인인 병목 현상 찾기" style="width:90%;">}}

4. 시간 필터를 `1d One Day`로 설정합니다. Traces 표로 스크롤하여 **지속 시간별로 정렬**한 다음, 표에서 맨 위에 있는 트레이스 위로 마우스를 가져가 {{< ui >}}View Trace{{< /ui >}}을 클릭합니다.

    이것은 플레임 차트와 관련 정보입니다. 여기에서 트레이스의 각 단계별 지속 시간과 오류 여부를 확인할 수 있습니다. 이는 느린 구성 요소와 오류가 발생하기 쉬운 구성 요소를 식별하는 데 유용합니다. 플레임 차트는 자연스럽게 확대, 축소, 스크롤 및 탐색할 수 있습니다. 플레임 차트 아래에서 관련 메타데이터, 로그 및 호스트 정보를 볼 수 있습니다.

    플레임 차트는 스택에서 오류가 발생하거나 지연되는 정확한 부분을 식별하는 훌륭한 방법입니다. 오류는 빨간색으로 강조 표시되며 지속 시간은 스팬의 가로 길이로 표시되므로, 긴 스팬이 가장 느린 스팬을 의미합니다. [Trace View 가이드][6]에서 플레임 차트 사용에 대해 자세히 알아보세요.

    플레임 차트 아래에서 모든 태그([사용자 지정 태그][7] 포함)를 확인할 수 있습니다. 여기에서 관련 로그([로그를 트레이스에 연결][8]한 경우)를 확인하고 CPU 및 메모리 사용량과 같은 호스트 수준 정보를 볼 수 있습니다.

    {{< img src="tracing/guide/slowest_request_daily/slowest_trace_4_cropped.png" alt="가장 느린 트레이스를 식별하고 그 원인인 병목 현상 찾기" style="width:90%;">}}

5. {{< ui >}}Host{{< /ui >}} 탭을 클릭하고 요청이 처리되는 동안 기본 호스트의 CPU 및 메모리 성능을 확인합니다.
6. {{< ui >}}Open Host Dashboard{{< /ui >}}을 클릭하여 호스트에 대한 모든 관련 데이터를 확인합니다.

Datadog APM은 인프라 메트릭 및 로그와 같은 다른 Datadog 메트릭 및 정보와 원활하게 통합됩니다. 플레임 차트를 사용하면 이 정보뿐만 아니라 트레이스와 함께 전송 중인 모든 [사용자 지정 메타데이터][7]도 확인할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/glossary/#trace
[2]: https://app.datadoghq.com/services
[3]: /ko/tracing/glossary/#services
[4]: /ko/tracing/glossary/#resources
[5]: /ko/tracing/glossary/#spans
[6]: /ko/tracing/trace_explorer/trace_view/?tab=spanmetadata
[7]: /ko/tracing/guide/adding_metadata_to_spans/
[8]: /ko/tracing/other_telemetry/connect_logs_and_traces/