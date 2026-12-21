---
description: 업로드한 이미지(평면도나 공정 다이어그램 등) 위에 실시간 Datadog 데이터를 배치하여 각 엔티티의 상태를 해당 위치에
  표시하세요.
further_reading:
- link: /dashboards/guide/graphing_json/
  tag: 설명서
  text: JSON을 사용하여 대시보드 구축하기
- link: /dashboards/widgets/geomap/
  tag: 설명서
  text: Geomap 위젯
- link: /dashboards/querying/
  tag: 설명서
  text: 쿼리
- link: /dashboards/guide/context-links/
  tag: 설명서
  text: 컨텍스트 링크
- link: /notebooks/
  tag: 설명서
  text: Notebooks
title: 이미지 맵 위젯
widget_type: image_map
---
이미지 맵 위젯은 평면도, 랙 다이어그램, 공장 레이아웃, 공정 다이어그램 등 업로드한 이미지 위에 실시간 Datadog 데이터를 배치합니다. 이미지의 각 지점은 장치, 생산 영역, 비즈니스 프로세스의 단계와 같은 하나의 엔티티를 나타냅니다. 지점의 색상은 해당 엔티티의 상태를 보여줍니다. 이미지 맵 위젯을 사용하여 다음을 수행합니다.
- 사무실 평면도에서 액세스 포인트, 스위치, 방화벽과 같은 네트워크 장치가 있는 위치별로 상태를 모니터링합니다.
- 공장 현장에서 주의가 필요한 기계나 생산 영역을 확인합니다.
- 비즈니스 프로세스나 애플리케이션 흐름의 각 단계 상태를 추적합니다.
- 관제 센터나 TV 대시보드에 전체 시스템 상태를 표시합니다.

{{< img src="dashboards/widgets/image_map/image_map_overview.mp4" alt="평면도에 상태를 나타내는 색상 지점이 표시된 이미지 맵 위젯" video=true >}}

## 설정 {#setup}

이미지 맵 위젯을 설정하려면 이미지와 데이터를 구성한 다음 이미지 위에 지점을 배치하세요.

### 구성 {#configuration}

1. 이미지를 업로드합니다. 지원되는 형식은 PNG, JPEG(`.jpg` 또는 `.jpeg`), GIF입니다.
2. 그래프로 표시할 데이터를 선택합니다. 쿼리 결과의 각 그룹은 이미지 위에 배치할 수 있는 하나의 지점이 됩니다.

   | 데이터 소스 | 참고 사항 |
   | ----------- | ----- |
   | Agent Observability | 각 애플리케이션의 오류 수나 지연 시간 등 LLM 애플리케이션 및 에이전트의 데이터를 플롯합니다. 쿼리를 구성하려면 [Agent Observability 문서][3]를 참조하세요. |
   | APM 메트릭 | 각 서비스 또는 리소스에 대한 요청 수, 오류율, 지연 시간과 같은 트레이스 메트릭을 플롯합니다. 쿼리를 구성하려면 [APM 메트릭 설명서][1]를 참조하세요. |
   | APM 스팬 | 각 서비스의 오류 수나 지속 시간과 같이 인덱싱된 스팬에서 계산된 값을 플롯합니다. 스팬 쿼리를 구성하려면 [Trace Explorer 쿼리 구문 설명서][2]를 참조하세요. |
   | Audit Trail | 각 사용자 또는 리소스의 작업 수와 같은 Audit Trail 이벤트의 활동을 플롯합니다. 쿼리를 구성하려면 [로그 검색 설명서][4]를 참조하세요. |
   | CI Pipelines | 각 파이프라인의 실패 횟수 또는 소요 시간과 같은 CI 파이프라인 결과를 플롯합니다. 쿼리를 구성하려면 [CI Visibility 검색 구문 설명서][5]를 참조하세요. |
   | CI 테스트 | 각 테스트 서비스의 실패 횟수 또는 소요 시간과 같은 테스트 결과를 플롯합니다. 쿼리를 구성하려면 [Test Optimization 검색 구문 설명서][6]를 참조하세요. |
   | 데이터베이스 쿼리 | 각 데이터베이스 호스트의 지연 시간 또는 실행 횟수와 같은 Database Monitoring의 쿼리 성능을 플롯합니다. 쿼리를 구성하려면 [Database Monitoring 설명서][7]를 참조하세요. |
   | 이벤트 | 각 소스 또는 태그에 대한 배포 또는 경고와 같은 Datadog 이벤트를 플롯합니다. 이벤트 쿼리를 구성하려면 [이벤트 검색 설명서][8]를 참조하세요. |
   | 로그 | 각 호스트에 대한 오류 로그 수와 같은 로그 수 또는 로그 속성 값을 플롯합니다. 로그 이벤트 쿼리를 구성하려면 [로그 검색 설명서][4]를 참조하세요. |
   | 메트릭 | 각 호스트 또는 장치에 대한 CPU 또는 메모리 사용량과 같은 모든 메트릭을 플롯합니다. 메트릭 쿼리를 구성하려면 [쿼리 설명서][9]를 참조하세요. |
   | NetFlow | 각 장치 또는 인터페이스에 대한 트래픽 볼륨과 같은 네트워크 흐름 데이터를 플롯합니다. 쿼리를 구성하려면 [NetFlow Monitoring 설명서][10]를 참조하세요. |
   | Product Analytics | 페이지 또는 기능별 세션이나 작업과 같은 사용자 활동을 플롯합니다. 쿼리를 구성하려면 [Product Analytics 문서][11]를 참조하세요. |
   | RUM | 뷰 또는 국가별 세션, 오류, 로드 시간과 같은 브라우저 및 모바일 사용자 데이터를 플롯합니다. RUM 쿼리를 구성하려면 [RUM 문서][12]를 참조하세요. |
   | Synthetic Runs | 테스트 또는 위치별 통과율이나 응답 시간과 같은 Synthetic 테스트 결과를 플롯합니다. 쿼리를 구성하려면 [Synthetic Monitoring 결과 문서][13]를 참조하세요. |

   **참고**: 각 지점에 대해 둘 이상의 값을 표시하려면 동일한 그룹화 기준을 사용하여 쿼리를 더 추가하세요. 수식을 사용하여 쿼리를 결합할 수 있습니다.
3. {{< ui >}}Select the column used to color elements{{< /ui >}}에서 각 지점의 색상과 표시된 값을 설정하는 쿼리나 수식을 선택합니다. 표시된 숫자형 쿼리나 수식은 모두 선택할 수 있습니다. 기본적으로 위젯은 첫 번째 열을 사용합니다. 선택한 열을 제거하거나 숨기면 위젯은 첫 번째로 표시되는 숫자 열을 사용합니다.
4. 이미지 위에 각 지점을 배치합니다. [이미지 위에 지점 배치](#place-points-on-the-image) 섹션을 참조하세요.
5. (선택 사항) {{< ui >}}Visual formatting rules{{< /ui >}}에서 규칙을 추가하여 값에 따라 지점의 색상을 지정합니다.
6. 위젯의 제목을 입력합니다.

### 이미지 위에 지점 배치 {#place-points-on-the-image}

쿼리를 정의하면 편집기에 각 결과 그룹에 대한 행이 하나씩 나열됩니다. 각 행은 이미지 위에 배치할 수 있는 지점입니다. 목록은 행을 다음 탭으로 분류합니다.

- {{< ui >}}All Available Data{{< /ui >}}: 쿼리가 반환하는 모든 행입니다.
- {{< ui >}}Placed{{< /ui >}}: 이미지에 있는 행입니다.
- {{< ui >}}Not Placed{{< /ui >}}: 아직 이미지에 없는 행입니다. 이 행들은 위젯에 나타나지 않습니다.
- {{< ui >}}Unresolved{{< /ui >}}: 쿼리 결과와 일치하지 않는 배치된 지점입니다. 이 탭은 미해결 지점이 하나 이상 있을 때 나타납니다. [미해결 지점 처리](#handle-unresolved-points)를 참조하세요.

이미지에 지점을 배치하는 방법은 다음과 같습니다.

1. 배치하려는 행을 찾습니다. 목록을 검색할 수 있으며, {{< ui >}}Unresolved{{< /ui >}} 탭을 제외한 모든 탭에서 행을 드래그할 수 있습니다.
2. 평면도에서 장치가 있는 위치처럼 이미지에서 엔티티가 있는 위치로 행을 드래그합니다.
3. 표시하려는 각 지점에 대해 반복합니다.

지점을 이동하려면 이미지의 새 위치로 드래그합니다. 배치된 지점과 미해결 지점 모두 이동할 수 있습니다.

### 지점 제거 {#remove-points}

지점을 제거하려면 다음 중 하나를 수행합니다.

- 이미지에서 지점을 클릭한 다음 {{< ui >}}Remove{{< /ui >}}를 클릭합니다. 지점을 선택하고 <kbd>Delete</kbd> 또는 <kbd>Backspace</kbd> 키를 누를 수도 있습니다.
- 지점 목록에서 해당 지점의 행에 마우스를 올린 다음 {{< ui >}}Remove{{< /ui >}}을 클릭합니다. 지점을 두 번 이상 배치한 경우 {{< ui >}}Remove N{{< /ui >}}을 클릭하여 모든 배치를 제거합니다.

{{< ui >}}Placed{{< /ui >}} 또는 {{< ui >}}Unresolved{{< /ui >}} 탭의 모든 포인트를 제거하려면 {{< ui >}}Remove all{{< /ui >}}을 클릭합니다.

### 미해결 포인트 처리 {#handle-unresolved-points}

배치된 각 포인트는 해당 결과 그룹의 태그와 함께 저장됩니다. 해당 태그 모두와 일치하는 쿼리 결과가 없으면 포인트가 미해결 상태가 됩니다. 다음과 같은 경우에 발생할 수 있습니다.

- 쿼리를 편집하거나 태그 값의 이름을 변경하는 경우.
- 호스트가 보고를 중단하는 경우.
- 선택한 시간 범위에 해당 그룹에 대한 데이터가 없는 경우.
- 그룹 기준을 변경하는 경우. 포인트는 전체 태그 세트와 일치하므로 그룹 기준을 변경하면 기존의 모든 포인트가 미해결 상태가 됩니다.

미해결 포인트는 위젯에 회색으로 표시되며, 저장된 위치에 값 없이 유지됩니다. 일치하는 결과가 반환되면 포인트는 동일한 위치에서 색상과 값을 되찾고 {{< ui >}}Placed{{< /ui >}} 탭으로 다시 이동합니다.

미해결 포인트를 처리하는 방법은 원인에 따라 다릅니다.

- **일시적인 공백 또는 실수로 인한 편집**: 포인트를 그대로 두거나 쿼리 변경을 취소하세요. 포인트가 자동으로 복구됩니다. 미해결 포인트를 제거하면 저장된 위치가 영구적으로 삭제됩니다.
- **태그 값의 이름 변경과 같은 영구적인 변경**: 새 태그 값이 {{< ui >}}Not Placed{{< /ui >}} 탭에 별도의 포인트로 나타나며, 기존 포인트를 새 포인트로 다시 매핑할 수 없습니다. 새 포인트를 배치한 다음 미해결 포인트를 [제거](#remove-points)하세요. 변경 사항이 많은 포인트나 위젯에 영향을 주는 경우, 대신 [위젯 JSON](#widget-json)에서 각 포인트의 `row_tags`를 업데이트하세요.

## 서식 옵션 {#formatting-options}

다음 옵션을 사용하여 위젯에서 포인트가 표시되는 방식을 사용자 지정하세요.

### 시각적 서식 규칙 {#visual-formatting-rules}

조건부 규칙을 사용하여 Image Map 위젯의 포인트 색상을 사용자 지정하세요. 예를 들어, 상태를 표시하기 위해 포인트를 녹색, 노란색 또는 빨간색으로 바꾸는 임계값을 정의하세요. 규칙은 {{< ui >}}Select the column used to color elements{{< /ui >}} 아래에서 선택한 열을 평가합니다.

### 포인트 레이블 {#point-labels}

배치된 각 포인트는 레이블과 해당 색상을 결정하는 값을 표시합니다. 레이블은 첫 번째 그룹 기준 값만 사용합니다. 포인트 위에 마우스를 올리면 모든 그룹 기준 값을 볼 수 있습니다.

## 위젯 JSON {#widget-json}

Image Map 위젯의 JSON을 편집하여 편집기에서 사용할 수 없는 설정을 변경하거나 여러 포인트를 한 번에 업데이트할 수 있습니다.

### 위젯 필드 {#widget-fields}

다음 필드는 전체 위젯에 적용됩니다.

<table>
  <thead>
    <tr>
      <th style="width:35%">필드</th>
      <th style="width:65%">설명</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>background_url</code></td>
      <td>포인트가 배치되는 이미지의 URL입니다.</td>
    </tr>
    <tr>
      <td><code>background_url_dark_theme</code></td>
      <td>(선택 사항) 대신 표시할 이미지의 URL <code>background_url</code> Datadog이 다크 테마를 사용할 때.</td>
    </tr>
  </tbody>
</table>

### 포인트 필드 {#point-fields}

배치된 각 포인트는 다음 필드가 포함된 `requests[].elements[]`의 항목입니다.

<table>
  <thead>
    <tr>
      <th style="width:20%">필드</th>
      <th style="width:80%">설명</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>type</code></td>
      <td>포인트의 모양입니다. 지원되는 유일한 값은 다음과 같습니다. <code>circle</code>).</td>
    </tr>
    <tr>
      <td><code>cx</code>, <code>cy</code></td>
      <td>원본 이미지의 픽셀 단위로 나타낸 포인트 중심의 위치입니다.</td>
    </tr>
    <tr>
      <td><code>r</code></td>
      <td>원본 이미지의 픽셀 단위로 나타낸 포인트의 반지름입니다. 반지름은 표시된 이미지에 따라 크기가 조정됩니다. 편집기에는 반지름에 대한 설정이 없습니다.</td>
    </tr>
    <tr>
      <td><code>row_tags</code></td>
      <td>포인트가 나타내는 결과 그룹의 태그로, 태그 키를 값 목록에 매핑한 형태입니다. 태그 값의 이름이 변경된 후와 같이 포인트를 다른 그룹으로 다시 매핑하려면 이 필드를 편집하세요.</td>
    </tr>
  </tbody>
</table>

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/metrics/
[2]: /ko/tracing/trace_explorer/query_syntax/
[3]: /ko/llm_observability/
[4]: /ko/logs/explorer/search_syntax/
[5]: /ko/continuous_integration/explorer/search_syntax/
[6]: /ko/tests/explorer/search_syntax/
[7]: /ko/database_monitoring/
[8]: /ko/events/explorer/searching/
[9]: /ko/dashboards/querying/
[10]: /ko/network_monitoring/netflow/
[11]: /ko/product_analytics/
[12]: /ko/real_user_monitoring/explorer/search_syntax/
[13]: /ko/synthetics/explore/results_explorer/