---
description: 향상된 Lambda 메트릭, 트레이스 및 로그로 Serverless 애플리케이션을 모니터링하여 성능 및 오류 문제를 해결하세요.
further_reading:
- link: agent/
  tag: 설명서
  text: Datadog Agent
- link: https://dtdg.co/fe
  tag: 기반 활성화
  text: 대화형 세션에 참여해 Serverless Monitoring 더 알아보기
title: AWS Lambda Serverless Monitoring 시작
---
## 개요 {#overview}

_Serverless_는 개발자가 인프라를 직접 관리하는 대신 클라우드 공급자를 사용하여 애플리케이션과 서비스를 구축하고 실행하는 모델입니다. Datadog [Serverless Monitoring][1]은 Serverless 인프라에서 메트릭, 로그 및 트레이스를 수집하여 애플리케이션의 상태와 성능을 모니터링할 수 있도록 합니다.

이 가이드는 익숙한 프로그래밍 언어와 코드형 인프라(IaC) 도구를 사용하여 시작할 수 있는 Serverless [샘플 앱][2]을 사용합니다. 이 앱에는 Serverless Monitoring이 사전 구성되어 있습니다. 이 가이드에 따라 샘플 앱의 문제를 해결하는 방법과 Serverless Monitoring이 제공할 수 있는 가시성의 종류를 확인하세요.

### 샘플 앱 배포 {#deploy-the-sample-app}

1. [샘플 앱][3] 리포지토리를 로컬 머신에 복제하세요.
2. 원하는 런타임과 IaC 도구를 선택하고 링크를 따라 특정 배포 지침을 확인하세요.
3. [Datadog API 키][4] 및 [Datadog 사이트][5]를 찾으세요 ({{< region-param key="dd_site" code="true" >}}). 다음 단계에서 필요합니다.
4. 런타임 및 IaC별 지침에 따라 샘플 애플리케이션을 배포하세요.
5. 배포가 완료되면 리포지토리 루트에 있는 Postman 컬렉션을 사용하거나 [부하 테스트][6]를 실행할 수 있습니다.

[Serverless View에서 샘플 앱 함수를 확인][7]할 수 있습니다.

{{< img src="getting_started/serverless/serverless_view_2024_2.png" alt="Serverless Monitoring: Serverless View, 탐색기 페이지" style="width:80%;">}}

## Serverless View {#serverless-view}

Serverless View는 AWS 환경의 모든 Serverless 리소스에서 수집된 텔레메트리를 표시합니다. 이 페이지를 애플리케이션 모니터링, 디버깅 및 최적화를 위한 시작점으로 사용할 수 있습니다.

Serverless View는 `SERVICE_NAME`별로 리소스를 그룹화합니다. 함수를 최소 한 번 이상 호출했다면, 각 개별 백엔드 서비스에 대한 별도의 서비스 그룹이 표시됩니다.

{{< img src="getting_started/serverless/functions_view_2.png" alt="두 함수의 근접 촬영" style="width:80%;">}}

### Serverless Insights {#serverless-insights}
Serverless View에서 가장 오른쪽 열의 제목은 {{< ui >}}Insights{{< /ui >}}입니다. Datadog은 [높은 오류][8] 및 [높은 지속 시간][9]과 같이 Serverless 애플리케이션의 잠재적인 문제를 자동으로 강조 표시하며, 이러한 문제는 {{< ui >}}Insights{{< /ui >}} 열에 나타납니다.

Serverless 샘플 애플리케이션의 경우, Datadog이 [콜드 스타트][10]를 감지했을 가능성이 높습니다. 콜드 스타트는 Serverless 애플리케이션에 트래픽이 갑자기 증가할 때 발생합니다. 이는 함수가 이전에 비교적 일정한 수의 요청을 받다가 갑자기 더 많은 요청을 받기 시작했거나, 이 경우와 같이 함수가 이전에 비활성 상태였다가 처음으로 호출되었을 때 발생할 수 있습니다.

## 오류 조사 {#investigate-errors}

샘플 애플리케이션은 주기적으로 오류를 생성하며 응답 속도가 느립니다. 이로 인해 제품 가격 책정 서비스에서 Lambda 시간 초과가 발생합니다.

{{< img src="getting_started/serverless/dd_serverless_view_error_2.png" alt="두 함수의 근접 촬영" style="width:80%;">}}

`product-pricing-service` 아래의 두 서비스 모두에 오류가 있음을 확인하세요. 상단의 {{< ui >}}Issues & Insights{{< /ui >}} 섹션에서도 서비스 중 하나에 시간 초과 문제가 있음을 식별합니다.

{{< img src="getting_started/serverless/insights_and_issues.png" alt="Serverless View의 인사이트 및 이슈 보기" style="width:80%;">}}

## 함수 세부 정보 {#function-details}
함수를 클릭하여 호출 및 최근 배포에 관한 자세한 내용을 확인하세요.

{{< img src="getting_started/serverless/details_error_2.png" alt="두 함수의 근접 촬영" style="width:80%;">}}

위에 표시된 세부 정보 뷰에는 세 개의 그래프가 포함되어 있습니다. 이 그래프를 설정하여 사용 가능한 모든 메트릭을 표시할 수 있으며, 기본적으로 세 가지 [향상된 Lambda 메트릭][11]인 호출, 오류, 지속 시간을 보여줍니다. 

Datadog은 짧은 대기 시간, 몇 초 단위의 세분화, 콜드 스타트 및 맞춤 태그에 대한 자세한 메타데이터를 통해 향상된 Lambda 메트릭을 즉시 생성합니다. 기본 [향상된 Lambda 메트릭 대시보드][12]를 볼 수도 있습니다.


### 호출 {#invocations}
{{< ui >}}Invocations{{< /ui >}} 탭에는 함수의 최신 호출이 표시됩니다. 

각 호출은 트레이스와 연결되어 있습니다. {{< ui >}}Open Trace{{< /ui >}}를 클릭하여 각 호출에 대한 트레이스를 확인하세요.

{{< img src="getting_started/serverless/dd_flame_graph_2.png" alt="두 함수의 근접 촬영" style="width:80%;">}}

{{< ui >}}Flame Chart{{< /ui >}} 탭에는 이 호출이 지속되는 동안 발생한 상황이 정확히 표시되며, 여기에는 전체 실행 시간 중 가장 높은 비율을 차지한 서비스가 포함됩니다. 플레임 차트에는 요청이 APIGateway에서 `create-product-function`를 거쳐 이동하는 경로가 표시됩니다. 

축소하면 모든 다운스트림 서비스를 통과하는 전체 엔드 투 엔드 트레이스도 볼 수 있습니다.

{{< img src="getting_started/serverless/trace_map_2.png" alt="두 함수의 근접 촬영" style="width:80%;">}}

{{< ui >}}Trace Map{{< /ui >}} 탭은 서비스의 흐름과 서비스 간의 연결 방식을 시각화합니다.

오류가 포함된 트레이스를 보고 있는 경우, 상세 트레이스 보기의 하단에 세부 정보가 표시됩니다.

```
Error: Failure generating prices
  at PricingService.calculate (/var/task/index.js:94382:13)
  at ProductUpdatedEventHandler.handle (/var/task/index.js:95826:51)
  at handler (/var/task/index.js:95854:34)
```

그 아래에서 Lambda 요청 및 응답 페이로드를 검사할 수도 있습니다. Datadog은 모든 Lambda 호출에 대한 이벤트 페이로드를 수집합니다.

### 로그 {#logs}

Serverless 샘플 앱은 기본적으로 로그가 활성화되어 있습니다. 각 함수의 로그는 해당 {{< ui >}}Logs{{< /ui >}} 탭에서 확인할 수 있습니다. 

{{< img src="getting_started/serverless/dd_logs_view_2.png" alt="두 함수의 근접 촬영" style="width:80%;">}}

이 로그를 필터링하여 오류만 보거나 [Log Explorer][13]에서 볼 수 있습니다.


[1]: /ko/serverless
[2]: https://github.com/DataDog/serverless-sample-app
[3]: https://github.com/DataDog/serverless-sample-app?tab=readme-ov-file#implementations
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: https://docs.datadoghq.com/ko/getting_started/site
[6]: https://github.com/DataDog/serverless-sample-app/tree/main?tab=readme-ov-file#load-tests
[7]: https://app.datadoghq.com/functions?cloud=aws&text_search=product
[8]: https://docs.datadoghq.com/ko/serverless/guide/insights/#high-errors
[9]: https://docs.datadoghq.com/ko/serverless/guide/insights/#high-duration
[10]: https://docs.datadoghq.com/ko/serverless/guide/insights/#cold-starts
[11]: https://docs.datadoghq.com/ko/serverless/enhanced_lambda_metrics
[12]: https://app.datadoghq.com/screen/integration/30306?_gl=1*19700i3*_ga*OTk0Mjg4Njg4LjE2NDIwOTM2OTY.*_ga_KN80RDFSQK*MTY0OTI3NzAyMC4xNTAuMS4xNjQ5MjgzMjI1LjA.
[13]: https://docs.datadoghq.com/ko/logs/explorer/