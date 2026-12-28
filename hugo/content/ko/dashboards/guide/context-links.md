---
description: 변수를 포함한 사용자 지정 가능한 컨텍스트 링크를 사용하여 대시보드 위젯을 Datadog 페이지 및 타사 애플리케이션에 연결합니다.
further_reading:
- link: https://www.datadoghq.com/blog/datadog-executive-dashboards
  tag: 블로그
  text: Datadog으로 효과적인 임원 대시보드 설계하기
- link: /dashboards/widgets
  tag: 설명서
  text: 대시보드 위젯 목록
- link: /metrics/units
  tag: 설명서
  text: 메트릭 단위
title: 컨텍스트 링크
---
## 개요 {#overview}

Dashboards는 여러 소스에서 데이터를 수집하고 이 데이터를 시각화하여 표시합니다. 

대시보드를 [모니터 알림][1]에 첨부하거나, 화면 보드로 사용하여 주요 기술 또는 비즈니스 지표를 관찰하거나, [런북][2]에서 참조하여 추가 컨텍스트를 제공할 수 있습니다. Dashboards를 사용하면 플랫폼의 현재 상태에 대한 스냅샷과 상호 작용을 볼 수 있으므로 문제를 선제적으로 파악하고 특수 페이지에서 더 깊이 분석할 수 있습니다.

아래 동영상은 사용자가 웹 애플리케이션용 개요 대시보드를 살펴보는 모습을 보여줍니다. 사용자는 기술 메트릭의 급증을 식별하고, 자세한 내용을 확인하기 위해 확대하며, 기본 호스트 대시보드에 액세스하여 가능한 근본 원인을 확인합니다.

{{< img src="dashboards/guide/context_links/overview.mp4" alt="대시보드 메트릭 그래프에서 시작하는 문제 해결 워크플로, 컨텍스트 링크를 사용하여 문제의 근본 원인 찾기" video="true" style="width:80%;" >}}

이 가이드는 대시보드의 **컨텍스트 링크**를 소개하며 다음 내용을 다룹니다:

1. [컨텍스트 링크의 작동 방식 및 정확한 요구 사항에 맞게 조정하는 방법](#introduction-to-context-links).
2. [컨텍스트 링크 구성의 예시 사용 사례](#example-use-cases).

## 컨텍스트 링크 소개 {#introduction-to-context-links}

컨텍스트 링크는 대시보드 위젯을 Datadog의 다른 페이지뿐만 아니라 워크플로에 통합한 타사 애플리케이션과 연결합니다.

대시보드에 대한 [편집 권한][3]이 있는 사용자는 링크 목록에서 액세스할 수 있는 링크를 구성할 수 있습니다.

### 기본 컨텍스트 링크 {#default-context-links}
 
 {{< img src="dashboards/guide/context_links/default-links.png" alt="기본 링크" style="width:75%;" >}}

기본적으로 위젯 메뉴에는 호스트, [트레이스][4], [로그][5]에 대한 링크와 위젯의 데이터 소스에 해당하는 링크가 표시됩니다. 예를 들어, 위젯이 [RUM 데이터][7]를 사용하는 경우 메뉴에 [**RUM Explorer**][6]로 연결되는 링크가 표시됩니다. 드롭다운 메뉴에서 추가 링크를 보려면 {{< ui >}}More Related Data Actions{{< /ui >}}을 클릭합니다. 

위젯에는 다음 페이지로 연결되는 링크가 포함되어 있습니다:

| 링크           | 설명                                                                           |
|----------------|---------------------------------------------------------------------------------------|
| {{< ui >}}Hosts{{< /ui >}}          | 시리즈가 둘 이상의 호스트로 구성된 경우 [호스트 맵][8]으로 연결됩니다. 시리즈가 하나의 호스트로 구성된 경우 [호스트 대시보드][9]로 연결됩니다.|
| {{< ui >}}Containers{{< /ui >}}     | [Live Container][10] 페이지로 연결됩니다.                                                |
| {{< ui >}}Processeses{{< /ui >}}    | [Live Process][11] 페이지로 연결됩니다.                                                 |
| {{< ui >}}APM Traces{{< /ui >}}     | [Trace Explorer][12]로 연결되는 기본 추적을 표시하는 측면 패널을 엽니다.|
| {{< ui >}}RUM Events{{< /ui >}}     | [RUM Explorer][13]로 연결됩니다.                                                      |
| {{< ui >}}Profiles{{< /ui >}}       | APM [Profile Explorer][14]로 연결됩니다.                                              |
| {{< ui >}}Logs{{< /ui >}}           | [Log Explorer][15]로 연결되는 기본 로그를 표시하는 측면 패널을 엽니다.    |

해당되는 경우 컨텍스트 링크는 다음을 포함합니다:

* **필터**는 위젯 필터와 템플릿 변수(있는 경우)를 결합하고, 그룹화 기준이 있는 쿼리의 경우 사용자가 클릭한 시리즈도 포함합니다. 
* **시간 범위**. 시계열 및 히트맵 위젯의 경우 시간 범위는 데이터 포인트의 시간 버킷에 해당합니다. 다른 위젯의 경우 시간 범위는 전체 위젯 시간 범위입니다.


### 컨텍스트 링크 사용자 지정 {#customize-context-links}

모든 [일반 위젯][16]에서 편집 모드로 들어가 {{< ui >}}Context Links{{< /ui >}} 섹션에 액세스합니다. 고유한 컨텍스트 링크를 생성하고, 기본 링크를 재정의하며, 링크를 승격하거나 숨길 수 있습니다.

{{< img src="dashboards/guide/context_links/edit-links.png" alt="링크 편집" style="width:75%;" >}}

사용자 지정 링크를 정의하거나 기본 링크를 재정의하려면 {{< ui >}}Label{{< /ui >}} 필드에 링크 이름을 지정하고 {{< ui >}}URL{{< /ui >}} 필드에 링크 경로를 지정합니다. {{< ui >}}\+ Add URL Parameter{{< /ui >}}을 클릭하여 키-값 도우미를 사용합니다.


#### 컨텍스트 링크 변수 {#context-links-variables}

{{< img src="dashboards/guide/context_links/custom-link.png" alt="URL에서 URL 매개변수의 키-값 쌍 설정" style="width:75%;" >}}

컨텍스트 링크에 사용할 수 있는 변수 유형은 다음과 같습니다:

* **시간 범위 변수** `{{timestamp_start}}` and `{{timestamp_end}}`. 이 변수들은 위젯의 시간 범위에 해당합니다. 
* **쿼리 변수** (`{{@MerchantTier}}` and `{{@MerchantTier.value}}`(위 예시에서). 이 변수는 그룹화된 쿼리가 있는 위젯을 위한 것이며, 사용자가 클릭한 특정 그룹을 식별합니다.
* **대시보드 템플릿 변수** (`{{$env}}` and `{{$env.value}}`(위 예시에서). 이 변수는 사용자가 클릭할 때 템플릿 변수에 사용 중인 현재 값을 식별합니다.
* **`{{tags}}`**, 위 모든 변수의 기본 조합입니다.

` 중 하나를 선택해야 할 때,{{something}}` and `{{something.value}}`:

* `{{something}}` returns the value prefixed by its key. For example, `env:prod`.
* `{{something.value}}` returns the raw value. For example, `prod`.
* [여러 변수를 구성하는 예시 사용 사례](#configure-multiple-variables)를 참조하세요.


이 예시에서 {{< ui >}}View in Acme{{< /ui >}}을 클릭하면 링크를 통해 `https://prod.acme.io/search?what=basic&when=1643021787564`에 연결됩니다.

{{< img src="dashboards/guide/context_links/view-in-acme.png" alt="Acme에 대한 컨텍스트 링크 예시" style="width:60%;" >}}

컨텍스트 링크:

* 다음 `을 대체합니다.{{env.value}}` with `prod`
* 다음 `을 대체합니다.{{@MerchantTier.value}}` with `basic`
* 그리고 다음 `을 대체합니다.{{timestamp_end}}` with `1643021787564`.


#### 복사 및 붙여넣기를 통한 컨텍스트 링크 구성 시작 {#bootstrap-context-link-with-copy-paste}

{{< img src="dashboards/guide/context_links/override-link.mp4" alt="부트스트랩 구성에 대한 복사 및 붙여넣기 링크" video="true" style="width:75%;" >}}

다양한 매개변수를 인코딩하는 복잡한 컨텍스트 링크의 경우, {{< ui >}}URL{{</ ui >}} 필드에 전체 URL을 복사하여 붙여넣고 거기서부터 변수를 수정하는 것이 더 편리할 수 있습니다.


#### URL 인코딩 {#url-encoding}

{{< img src="dashboards/guide/context_links/url-encoding.png" alt="URL 및 키-값 매개변수의 스크린샷" style="width:75%;" >}}

Datadog은 컨텍스트 링크에서 URL 인코딩을 처리합니다.

위 예시에서는 `status:error source:nginx {{@shopist.webstore.merchant.tier}}`. Here, `{{@shopist.webstore.merchant.tier}}` is interpreted as `@shopist.webstore.merchant.tier:basic`. The full query parameter is then translated into `&query=status%3Aerror%20source%3Anginx%20%40shopist.webstore.merchant.tier%3Abasic`.


## 예시 사용 사례 {#example-use-cases}

이 섹션에서는 컨텍스트 링크를 활용하여 대시보드를 워크플로에 통합하는 방법을 보여주는 예시를 다룹니다.

### 고객 지원 솔루션으로 연결되는 Dashboards 링크 {#dashboards-links-to-a-customer-support-solution}

다음 예시는 대시보드의 사용자에서 해당 Zendesk 사용자 페이지로 이동하는 링크를 만드는 방법을 설명합니다.

#### Context {#context}

Datadog을 사용하여 가맹점 웹사이트를 모니터링합니다. 고객 지원 팀은 [Frontend][17] 및 [Security][18] 팀이 설정한 대시보드를 사용하여 참여도가 가장 높은 고객이나 불편한 경험을 겪은 고객을 선제적으로 파악하고 필요하면 연락합니다.

이 문제 해결 워크플로를 가속화하기 위해 고객 지원 팀은 대시보드와 지원 솔루션(예: Zendesk) 간의 직접적인 연결을 원합니다.

#### 접근 방식 {#approach}

Datadog에서 플랫폼 전반의 로그인 사용자를 추적하는 기본 ID는 사용자 이메일이며, 이는 일부 대시보드 위젯에 나타나는 패싯입니다.

{{< img src="dashboards/guide/context_links/zendesk_query.png" alt="Zendesk 쿼리" style="width:90%;">}}

사용자를 검색하기 위한 일반적인 Zendesk 링크는 `https://acme.zendesk.com/agent/search/1?type=user&q=email%3Ashane%40doe.com`이며, 여기서 사용자 이메일은 검색 매개변수입니다.

URL에 변수를 추가하면 템플릿 링크가 `https://acme.zendesk.com/agent/search/1?type=user&q=email:{{@usr.email.value}}`.

{{< img src="dashboards/guide/context_links/zendesk_link.png" alt="Zendesk 사용자 페이지 컨텍스트 링크" style="width:80%;">}}

#### 결과 {#result}

고객 지원 팀의 대시보드 위젯에는 적절한 컨텍스트와 함께 고객 지원 플랫폼으로 이동할 수 있는 컨텍스트 링크가 포함되어 있습니다.

{{< img src="dashboards/guide/context_links/zendesk_interaction.png" alt="Zendesk 사용자 페이지 컨텍스트 링크" style="width:80%;">}}

{{< ui >}}Zendesk User Page{{< /ui >}} 링크를 클릭하면 Zendesk의 이 사용자 페이지로 이동합니다.

{{< img src="dashboards/guide/context_links/zendesk_result.png" alt="Zendesk 결과" style="width:80%;">}}

### AWS 콘솔로 연결되는 대시보드 링크 {#dashboard-links-to-the-aws-console}

다음 예제는 대시보드 위젯의 호스트에서 AWS 콘솔의 해당 Amazon EC2 인스턴스 페이지로 연결되는 링크를 만드는 방법을 설명합니다.

#### Context {#context-1}

귀하의 플랫폼은 [Amazon EC2][19] 인스턴스에서 호스팅되며, 플랫폼의 규모를 확장하거나 축소하는 절차는 대부분 수동으로 이루어집니다.

Datadog에서 인프라의 주요 상태 메트릭을 통합한 대시보드가 있습니다. 

이 운영 워크플로를 가속화하기 위해 이 대시보드와 [AWS Console][20] 간에 직접 연결하려고 합니다(예: `t2.micro`에서 `t2.large`으로 업그레이드).

#### 접근 방식 {#approach-1}

일반적인 Amazon EC2 인스턴스 요약 링크는 `https://eu-west-3.console.aws.amazon.com/ec2/v2/home?region=eu-west-3#InstanceDetails:instanceId=i-04b737b9f8bf94a94`이며, 여기에서 다음을 확인할 수 있습니다:

* `eu-west-3`: 하위 도메인 및 URL 매개변수로 표시되는 데이터 센터 리전입니다.
* `i-04b737b9f8bf94a94`: 해시 매개변수로 표시되는 호스트 ID입니다.

플랫폼이 하나의 리전에서만 실행되는 경우, 호스트 ID를 컨텍스트 링크 템플릿에 삽입하여 `https://eu-west-3.console.aws.amazon.com/ec2/v2/home?region=eu-west-3#InstanceDetails:instanceId={{host.value}}`.

플랫폼이 여러 리전에서 실행되는 경우, 위젯 구성은 다음 사항에 따라 달라집니다:

* 리전이 쿼리 집계의 일부인 경우(예: 아래 스크린샷), 템플릿 링크는 `https://{{region.value}}.console.aws.amazon.com/ec2/v2/home?region={{region.value}}#InstanceDetails:instanceId={{host.value}}`, where `{{region.value}}`는 **쿼리** 변수입니다.

{{< img src="dashboards/guide/context_links/ec2_query.png" alt="Amazon EC2 Query" style="width:90%;" >}}

* 리전이 쿼리 집계의 일부인 경우(예: 아래 스크린샷), 템플릿 링크는 `https://{{$region.value}}.console.aws.amazon.com/ec2/v2/home?region={{$region.value}}#InstanceDetails:instanceId={{host.value}}`, where `{{region.value}}`는 **템플릿** 변수입니다. 

{{< img src="dashboards/guide/context_links/ec2_query2.png" alt="Amazon EC2 Query" style="width:90%;" >}}

#### 결과 {#result-1}

대시보드 위젯에는 AWS Console의 해당 호스트로 이동하는 링크가 포함되어 있습니다.

{{< img src="dashboards/guide/context_links/ec2_interaction.png" alt="Amazon EC2 쿼리 컨텍스트 링크" style="width:90%;" >}}

{{< ui >}}Amazon EC2 Instance Summary{{< /ui >}} 링크를 클릭하면 AWS Console의 Amazon EC2 인스턴스 페이지로 이동합니다.

{{< img src="dashboards/guide/context_links/ec2_result.png" alt="Amazon EC2 쿼리 결과" style="width:70%;" >}}

### Datadog의 Saved Views 및 재매핑된 속성으로 연결되는 Dashboard 링크 {#dashboard-links-to-saved-views-and-remapped-attributes-in-datadog}

다음 예제는 대시보드 위젯의 RUM 이벤트에서 해당 로그로 연결되는 링크를 만드는 방법을 설명합니다.

#### Context {#context-2}

Datadog으로 기업 웹사이트를 모니터링합니다. [RUM][17]을 사용하여 사용자를 파악하고 [로그][21]를 사용하여 더 기술적인 관점에서 [API 게이트웨이를 모니터링][22]할 수 있습니다.

프론트엔드 엔지니어는 일반적으로 높은 수준의 RUM 인사이트가 포함된 대시보드를 사용합니다. API 게이트웨이 팀은 Log Explorer에서 [Saved View][23]를 유지 관리하며, 이는 프론트엔드 모니터링 팀이 자신과 관련된 정보를 모니터링할 때 활용하는 세밀하게 조정된 뷰입니다. 

{{< img src="dashboards/guide/context_links/logs-saved-view_result.jpg" alt="로그 Saved Views 결과" style="width:90%;" >}}

이 문제 해결 워크플로를 가속화하기 위해 프론트엔드 모니터링 팀은 대시보드의 현재 컨텍스트로 Saved View에 액세스하려고 합니다.

#### Saved Views에 대한 접근 방식 {#approach-to-saved-views}

[Saved Views][23]는 Log Explorer에서 기본 쿼리, 시각화 및 구성 옵션을 정의합니다. 일반적인 Saved View 링크는 `https://app.datadoghq.com/logs?saved_view=305130`이며, 내부적으로 Log Explorer URL을 인코딩합니다. 

Saved View의 단축 링크에 매개변수를 추가하여 결과 Log Explorer URL의 매개변수를 재정의할 수 있습니다.

예를 들어, `https://app.datadoghq.com/logs?saved_view=305130&query=@source:nginx @network.client.ip:123.123.12.1` 링크를 사용하면 Saved View를 먼저 연 것처럼 [Log Explorer][15]로 이동하지만 기본 쿼리 필터는 `@source:nginx @network.client.ip:123.123.12.1`로 대체됩니다.

#### 속성 재매핑에 대한 접근 방식 {#approach-to-remapping-attributes}

웹사이트 탐색이 익명인 경우 IP 주소를 프록시로 사용하여 사용자를 식별할 수 있습니다.

RUM 이벤트의 `@session.ip` 속성과 로그의 `@network.client.ip` 속성을 동일한 것으로 식별하려고 합니다. 두 속성은 일반적으로 의미가 다르기 때문에 이름도 다르지만, 이 인증 로그 컨텍스트에서는 두 속성을 동일한 것으로 식별할 수 있습니다.

이를 위해 `@network.client.ip`에 기반한 필터에 `@session.ip` 값을 삽입하고 적절한 필터를 구성합니다: `@network.client.ip:{{@session.ip.value}}`.

{{< img src="dashboards/guide/context_links/logs-saved-view_query.png" alt="Saved Views에 대한 검색 쿼리 예시" style="width:70%;">}}

세션 IP별 및 특정 국가별 인사이트를 표시하는 RUM 대시보드 위젯의 경우, 다음 링크 구성을 사용합니다.

{{< img src="dashboards/guide/context_links/logs-saved-view_link.png" alt="Saved Views에 대한 URL 구성 예시" style="width:70%;">}}

#### 결과 {#result-2}

API 게이트웨이 팀이 들어오는 로그의 최신 변경 사항을 반영하여 Saved View를 업데이트하면 컨텍스트 링크도 최신 상태로 유지됩니다. 

IP 주소를 다시 매핑하면 RUM 이벤트와 해당 로그를 연결하는 컨텍스트 링크가 생성됩니다.

### 여러 변수 구성 {#configure-multiple-variables}

다음 예시는 컨텍스트 링크 쿼리에서 여러 변수와 조건을 구성하는 방법을 설명합니다.

#### Context {#context-3}

특정 로그나 조건을 조사하려면 컨텍스트 링크를 추가합니다. 
- 동일한 컨텍스트를 가진 태그 값이 여러 개 있습니다(예: `env:production OR env:prod`). 
- 로그를 여러 조건으로 필터링하려고 합니다(예: `env:prod AND service:backend`).

#### 접근 방식 {#approach-2}

문제 해결을 원하는 템플릿 변수를 선택하면 컨텍스트 링크 구성이 해당 템플릿 변수를 가져와 쿼리에 삽입합니다. **참고**: 구문과 괄호로 묶는 방식이 쿼리에 영향을 미칩니다. 

예를 들어, `service:backend` AND (`env:production` OR `env:prod`)로 컨텍스트 링크를 구성하려면 다음 구성을 사용합니다.

```
service:backend (env:{{$env.value}})
```

#### 결과 {#result-3}

괄호는 `(env:를{{$env.value}})` to `(env:*)`로 변환하여 컨텍스트 링크 쿼리에 여러 변수를 입력할 수 있게 합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ko/monitors/notify/
[2]: /ko/notebooks/
[3]: /ko/dashboards/configure/#permissions
[4]: https://app.datadoghq.com/apm/traces/
[5]: https://app.datadoghq.com/logs
[6]: https://app.datadoghq.com/rum/explorer/
[7]: /ko/real_user_monitoring/setup/data_collected/
[8]: /ko/infrastructure/hostmap/#overview
[9]: /ko/getting_started/dashboards/#explore-out-of-the-box-dashboards
[10]: /ko/infrastructure/livecontainers/
[11]: /ko/infrastructure/process/?tab=linuxwindows
[12]: /ko/tracing/trace_explorer/?tab=listview
[13]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/
[14]: /ko/profiler/profile_visualizations/
[15]: /ko/logs/explorer/
[16]: /ko/dashboards/widgets/
[17]: /ko/real_user_monitoring/
[18]: /ko/security/cloud_siem/
[19]: /ko/integrations/amazon_ec2/
[20]: https://aws.amazon.com/console/
[21]: /ko/logs/
[22]: /ko/integrations/#cat-log-collection
[23]: /ko/logs/explorer/saved_views/