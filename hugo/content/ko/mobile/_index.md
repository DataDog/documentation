---
algolia:
  tags:
  - Datadog mobile app
  - mobile device
aliases:
- /ko/service_management/mobile/
description: 대시보드, 경보, 인시던트 및 온콜 관리 기능을 제공하는 iOS 및 Android용 Datadog 모바일 앱으로 이동 중에도
  인프라를 모니터링하세요.
further_reading:
- link: /mobile/shortcut_configurations/
  tag: 설명서
  text: 바로 가기 구성
- link: /monitors/
  tag: 설명서
  text: Monitors 및 Alerting에 대해 알아보기
- link: /dashboards/
  tag: 설명서
  text: Dashboards에 대해 알아보기
- link: https://www.datadoghq.com/blog/datadog-mobile-widgets/
  tag: 블로그
  text: Datadog 모바일 대시보드 위젯으로 온콜 경험 개선하기
- link: https://www.datadoghq.com/blog/mobile-app-getting-started/
  tag: 블로그
  text: Datadog 모바일 앱 시작하기
- link: https://www.datadoghq.com/blog/mobile-app-reduce-mttr/
  tag: 블로그
  text: Datadog 모바일 앱으로 평균 수리 시간 단축하기
- link: https://www.datadoghq.com/blog/designing-on-call-sounds
  tag: 블로그
  text: 온콜 엔지니어를 위한 공감형 경보음을 설계한 방법
title: Datadog 모바일 앱
---
Datadog 모바일 앱을 사용해 모바일 장치에서 Datadog의 경보를 확인할 수 있습니다. On-Call, Slack 또는 이메일을 통해 경보를 수신할 때 모바일 장치에서 모니터 그래프와 대시보드를 열어 문제를 조사할 수 있습니다.

## 설치 {#installing}

iOS 장치의 [Apple App Store][1] 또는 Android 장치의 [Google Play 스토어][2]에서 앱을 다운로드하세요.

### 로그인 {#logging-in}

사용 가능한 로그인 방법은 Datadog 사이트에 따라 다릅니다.

| Datadog 사이트 | 로그인 방법 | 추가적인 SAML 옵션 |
| --- | --- | --- |
| 상용 사이트 | 표준 인증, Google 인증 또는 [SAML][3] | QR 코드 또는 [수동 입력](#manual-entry) |
| US1-FED 및 US2-FED | 표준 인증 또는 [SAML][3] | [수동 입력](#manual-entry) |

#### SAML 활성화 {#enabling-saml}

SAML 로그인 시 기본 iOS/Android 브라우저를 사용하여 SAML 공급자를 Datadog에 설정하고 인증해야 합니다. SAML IdP 시작 로그인은 이 섹션의 마지막 부분을 참조하세요. SAML을 인증하려면 다음 단계를 따르세요.

1. 모바일 앱에서 오른쪽 상단에 있는 데이터 센터 리전(예: US1)을 선택합니다.
2. 로그인 버튼을 누릅니다.
3. 'Using Single Sign-On (SAML)?' 링크를 클릭합니다.
4. 회사 이메일을 입력하고 이메일을 보냅니다.
5. 모바일 장치에서 이메일을 열고 기본 브라우저를 통해 안내된 링크를 클릭합니다.
6. Datadog 모바일 앱의 인증된 세션으로 다시 라우팅되도록 조직의 SAML 자격 증명을 입력합니다.

<div class="d-none site-region-container" data-region="us,us3,us5,eu,ap1,ap2,uk1">

##### QR 코드 {#qr-code}

1. 브라우저에서 [Datadog 계정의 Personal Settings > Organizations][4] 페이지로 이동하고 현재 로그인한 조직의 {{< ui >}}Log in to Mobile App{{< /ui >}}을 클릭합니다. QR 코드가 표시됩니다.
2. 휴대폰 기본 카메라 앱을 사용해 QR 코드를 스캔한 다음 연결되는 링크를 누르면 Datadog 앱이 실행됩니다. 자동으로 로그인됩니다.

**참고**: 현재 로그인하지 않은 조직의 {{< ui >}}Log in to Mobile App{{< /ui >}} 버튼을 클릭하면 조직 UUID가 로그인 화면에 자동으로 삽입됩니다. 표준 방법을 사용하여 인증을 제공해야 합니다.

</div>

##### 수동 입력 {#manual-entry}

1. 수동으로 SAML ID를 입력하려면 Datadog 모바일 앱을 열고 {{< ui >}}Using Single Sign-On (SAML)?{{< /ui >}} 버튼을 누릅니다.
2. {{< ui >}}Use another method to login{{< /ui >}} 버튼을 누르고 SAML ID를 수동으로 입력합니다.

로그인 시 {{< ui >}}Authorize{{< /ui >}}를 클릭하면 사용 중인 모바일 장치가 계정에 연동됩니다. 보안을 위해 한 달에 한 번씩 이 흐름을 진행해야 합니다.

##### SAML IdP 시작 로그인 {#saml-idp-initiated-login}

SAML 로그인 시도 중에 계속 오류가 발생하는 경우, ID 공급자가 IdP 시작 로그인을 강제할 수 있습니다. IdP 시작 SAML 활성화에 대해 자세히 알아보려면 [IdP 시작 SAML 페이지][5]를 참조하세요.

##### 하위 도메인 로그인 {#subdomain-login}

1. 하위 도메인을 누르고 사용자 지정 [하위 도메인][29]을 입력합니다.
2. 메시지에 따라 로그인 단계를 진행합니다.

### 조직 전환 {#switch-organizations}

조직을 전환하려면 Datadog 모바일 앱의 {{< ui >}}Settings{{< /ui >}} 페이지로 이동하여 {{< ui >}}Organization{{< /ui >}}을 클릭하세요.

**참고**: 조직을 전환할 때 다시 인증해야 할 수 있습니다.

### 로그아웃 {#log-out}
로그아웃하려면 Datadog 모바일 앱의 {{< ui >}}Settings{{< /ui >}} 페이지로 이동하여 {{< ui >}}Log Out{{< /ui >}}을 클릭하세요. {{< ui >}}Yes{{< /ui >}}를 클릭해 확인하세요.

## On-Call {#on-call}
{{< tabs >}}
{{% tab "iOS" %}}

{{< img src="mobile/on_call_may_2025.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="교대 근무, 일정 및 에스컬레이션 옵션을 보여주는 iOS On-Call 페이지">}}

{{% /tab %}}
{{% tab "Android" %}}

{{< img src="mobile/Android_On_Call.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="교대 근무, 일정 및 에스컬레이션 옵션을 보여주는 Android On-Call 페이지">}}

{{% /tab %}}
{{< /tabs >}}

On-Call 페이지는 온콜 교대 근무, 일정, 호출 알림 및 에스컬레이션 정책에 대한 포괄적인 보기를 제공합니다. 사용자, 팀, 긴급성, 상태 또는 날짜별로 정보를 필터링하여 관련 세부 정보를 빠르게 찾을 수 있습니다. {{< ui >}}Escalate{{< /ui >}}를 누르면 다음 정책 수준으로의 에스컬레이션을 확인하라는 메시지가 표시됩니다. {{< ui >}}Declare Incident{{< /ui >}}를 누르면 제목을 입력하고 관련 인시던트 특성을 제공하라는 메시지가 표시됩니다.

개인 또는 팀에 호출 알림을 보낼 수 있으며, 재정의하려는 교대 근무를 눌러 기존 교대 근무를 재정의할 수 있습니다. 자세한 내용은 [Datadog On-Call][20]을 참조하세요.

모바일 장치에서 Datadog On-Call 알림을 구성하려면 [Datadog On-Call 사용을 위한 모바일 장치 설정][21] 가이드를 참조하세요.

<div class="alert alert-info">
모바일에서 On-Call에만 액세스하고 모바일 장치에서 민감한 텔레메트리 데이터에 대한 액세스를 제한하려면 Datadog 지원팀에 문의하세요.
</div>

## Incidents {#incidents}

{{< tabs >}}
{{% tab "iOS" %}}

{{< img src="mobile/incident_may_2025.png" alt="Datadog On-Call 모바일 앱의 Incidents 페이지" responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

{{% /tab %}}
{{% tab "Android" %}}

{{< img src="mobile/Android_Incident.png" alt="Datadog On-Call 모바일 앱의 Incidents 페이지" responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

{{% /tab %}}
{{< /tabs >}}

Incidents 페이지에서는 Datadog 계정에서 액세스할 수 있는 모든 인시던트를 보고, 검색하고, 필터링하여 어디서나 응답 및 해결을 보장할 수 있습니다. 또한 Slack, Zoom 등과의 통합을 통해 인시던트를 선언 및 편집하고, 팀과 원활하게 소통할 수 있습니다. 인시던트에 대한 자세한 내용은 [Datadog Incident Management][12]를 참조하세요.

### 인시던트 생성 {#create-an-incident}

1. 하단 바에 있는 {{< ui >}}Incidents{{< /ui >}} 탭을 눌러 인시던트 목록으로 이동합니다.
2. 오른쪽 상단의 {{< ui >}}\+{{< /ui >}} 버튼을 누릅니다.
3. 인시던트의 제목, 심각도, 커맨더를 설정합니다.

## Notification Center {#notification-center}
{{< tabs >}}
{{% tab "iOS" %}}

{{< img src="mobile/ios_notification_center.png" alt="iOS용 Datadog 모바일 앱의 Notification Center" responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

{{% /tab %}}
{{% tab "Android" %}}

{{< img src="mobile/android_notification_center.png" alt="Android용 Datadog 모바일 앱의 Notification Center" responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

{{% /tab %}}
{{< /tabs >}}

Notification Center는 수신된 모든 푸시 알림을 나열하여 알림의 컨텍스트를 잃지 않도록 합니다. 알림 유형별로 필터링할 수 있습니다.

## Dashboards {#dashboards}

{{< tabs >}}
{{% tab "iOS" %}}

{{< img src="mobile/dashboard_may_2025_v2.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="검색 및 필터 옵션과 함께 대시보드 목록을 보여주는 iOS Dashboards 페이지">}}

{{% /tab %}}
{{% tab "Android" %}}

{{< img src="mobile/Android_Dashboards.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="검색 및 필터 옵션과 함께 대시보드 목록을 보여주는 Android Dashboards 페이지">}}

{{% /tab %}}
{{< /tabs >}}

Dashboards 페이지에서는 Datadog 조직에서 액세스할 수 있는 모든 대시보드를 보고 검색할 수 있으며, Datadog 웹 앱에서 설정한 동일한 템플릿 변수를 사용하여 필터링할 수 있습니다. 템플릿 변수 저장된 보기를 사용하여 여러 대시보드를 빠르게 필터링하세요. 템플릿 변수 저장된 보기에 대한 자세한 내용은 [Dashboard Saved Views][9]를 참조하세요. 개별 대시보드를 클릭하여 확인하세요. 대시보드 범위를 사용자 지정하려면 오른쪽 하단의 시간 범위를 클릭하세요.

**참고**:
- 대시보드를 설정하거나 편집하려면 [Datadog 브라우저 앱에 로그인][10]해야 합니다. 자세한 내용은 [Dashboards][11]를 참조하세요.
- UTC로 구성된 대시보드 링크는 모바일 앱에서 UTC로 열립니다. 자세한 내용은 [대시보드 구성][24]을 참조하세요.
- 일부 위젯 유형은 지원되지 않으며, 이러한 위젯은 모바일 앱에서 데이터를 표시하지 않습니다. 여기에는 Topology Map, List Widget(모든 데이터 소스), 레거시 Treemap 위젯 및 SLO Summary 위젯이 포함됩니다.

## Monitors {#monitors}

{{< tabs >}}
{{% tab "iOS" %}}

{{< img src="mobile/monitor_may_2025.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="검색 및 필터 옵션과 함께 모니터 목록을 보여주는 iOS Monitors 페이지">}}

{{% /tab %}}
{{% tab "Android" %}}

{{< img src="mobile/Android_Monitors.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="검색 및 필터 옵션과 함께 모니터 목록을 보여주는 Android Monitors 페이지">}}

{{% /tab %}}
{{< /tabs >}}

Monitors 페이지에서는 Datadog 조직에서 액세스할 수 있는 모든 모니터를 조회하고 검색할 수 있습니다. 필드 이름으로 지정하고 태그 지정 전략에 따라 구체적인 검색 쿼리를 작성할 수 있습니다. 검색과 관련해 자세한 정보를 알아보려면 [Manage Monitors의 Search 섹션][6]을 참조하세요.

예를 들어, 경보를 수신하는 SRE 팀과 관련된 메트릭 모니터를 필터링하려면 쿼리 `"status:Alert type:Metric team:sre"`를 사용하세요. 개별 경보를 클릭하면 상세 정보를 확인할 수 있으며, 이 정보는 유형과 경보 시간을 기준으로 필터링할 수 있습니다. 경보를 뮤트할 수도 있습니다. 빠르게 이전 쿼리에 액세스할 수 있도록 최근 검색 10개가 저장됩니다. 검색창을 활성화하여 표시되는 저장된 보기를 활용해 모니터 목록을 필터링할 수 있습니다. Synthetic 모니터를 조회할 때 Synthetic 테스트를 조회하고 실행할 수도 있습니다.

**참고**: 모니터, 알림 또는 저장된 보기를 설정하거나 수정하려면 [Datadog 웹 앱][7]을 사용해야 합니다. 웹 앱에서 설정한 모든 모니터는 모바일 앱에서 볼 수 있습니다. 자세한 내용은 [모니터 생성][8]을 참조하세요.

## Notebooks {#notebooks}

{{< tabs >}}
{{% tab "iOS" %}}

{{< img src="mobile/notebook_may_2025.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="검색 및 필터 옵션과 함께 노트북 목록을 보여주는 iOS Notebooks 페이지">}}

{{% /tab %}}
{{% tab "Android" %}}

{{< img src="mobile/Android_Notebooks.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="검색 및 필터 옵션과 함께 노트북 목록을 보여주는 Android Notebooks 페이지">}}

{{% /tab %}}
{{< /tabs >}}

Notebooks 페이지에서는 Datadog 조직에서 액세스할 수 있는 모든 노트북을 조회하고 검색할 수 있으며, 태그로 필터링할 수 있습니다. 노트북 태그를 사용하면 즐겨찾기, 팀 및 유형별로 필터링할 수 있습니다. 자세한 내용은 [노트북 태그][19]를 참조하세요.

**참고**: 노트북을 설정하거나 수정하려면 [Datadog 브라우저 앱에 로그인][10]해야 합니다. 자세한 내용은 [Notebooks][18]를 참조하세요.

## Traces {#traces}

{{< tabs >}}
{{% tab "iOS" %}}

{{< img src="mobile/trace_may_2025.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="검색 및 필터 옵션과 함께 트레이스 목록을 보여주는 iOS Traces 페이지">}}

{{% /tab %}}
{{% tab "Android" %}}

{{< img src="mobile/Android_Traces.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="검색 및 필터 옵션과 함께 트레이스 목록을 보여주는 Android Traces 페이지">}}

{{% /tab %}}
{{< /tabs >}}

Traces 페이지에서는 Datadog 조직에서 액세스할 수 있는 모든 트레이스를 조회하고 검색할 수 있습니다. 저장된 보기를 통해 목록을 줄이거나 태그 전략에 따라 특정 검색 쿼리를 작성할 수 있습니다. 검색에 대한 자세한 내용은 [Trace Explorer 쿼리 구문][16]을 참조하세요.

예를 들어, 태그 `#env:prod` 또는 태그 `#test`로 트레이스를 필터링하려면 쿼리 `"env:prod" OR test`를 사용하세요. 개별 서비스를 클릭하여 관련 스팬을 확장하고, 스팬을 선택하여 정보, 오류 및 관련 로그를 볼 수 있습니다. 서비스와 로그에서 트레이스를 열 수도 있습니다.

**iOS에서만 사용 가능**: Watchdog Insights는 지연 시간 이상치와 오류 이상치를 가리킵니다. 자세한 내용은 [Watchdog Insights][26]를 참조하세요.


## Logs {#logs}

{{< tabs >}}
{{% tab "iOS" %}}

{{< img src="mobile/iOS_logs_v2.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="검색 및 필터 옵션과 함께 로그 목록을 보여주는 iOS Logs 페이지">}}

{{% /tab %}}
{{% tab "Android" %}}

{{< img src="mobile/Android_Logs.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="검색 및 필터 옵션과 함께 로그 목록을 보여주는 Android Logs 페이지">}}

{{% /tab %}}
{{< /tabs >}}

Logs 페이지에서는 Datadog 조직에서 액세스할 수 있는 모든 로그 또는 Flex Logs를 조회하고 검색할 수 있습니다. 저장된 보기 또는 쿼리 필터를 통해 목록을 줄일 수 있습니다. 검색에 대한 자세한 내용은 [로그 검색 구문][23]을 참조하세요.

로그 패턴별로 그룹화하고 다양한 로그 특성을 선택하여 결과를 클러스터링하거나 그룹화할 수도 있습니다. 로그 패턴에 대한 자세한 내용은 [패턴으로 로그 그룹화][22]를 참조하세요.

**참고**: Flex Logs를 활성화하려면 로그 목록으로 이동해 오른쪽 상단을 누르고 Flex Logs를 활성화하세요.

**iOS에서만 사용 가능**: Watchdog Insights는 로그 이상 및 이상치를 가리킵니다. 자세한 내용은 [Watchdog Insights for Logs][25]를 참조하세요.


## Services {#services}

{{< tabs >}}
{{% tab "iOS" %}}

{{< img src="mobile/service_may_2025_v2.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="검색 및 필터 옵션과 함께 서비스 목록을 보여주는 iOS Services 페이지">}}

{{% /tab %}}
{{% tab "Android" %}}

{{< img src="mobile/Android_Services.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="검색 및 필터 옵션과 함께 서비스 목록을 보여주는 Android Services 페이지">}}

{{% /tab %}}
{{< /tabs >}}

Services 페이지에서는 Datadog 모바일 앱을 통해 Datadog 계정에서 액세스할 수 있는 모든 서비스를 조회 및 검색하고 필터링하여 언제 어디서나 서비스의 상태를 확인할 수 있습니다. 해당 서비스와 관련된 최근 배포, 리소스, SLO 및 모니터도 조회할 수 있습니다. 서비스 조사 도구에 대한 자세한 내용은 [카탈로그 관리][17]를 참조하세요.

## Bits AI {#bits-ai}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">선택된 <a href="/getting_started/site">Datadog 사이트</a>에서는 Bits AI가 지원되지 않습니다({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{< tabs >}}
{{% tab "iOS" %}}

{{< img src="/mobile/bits_chat_ios_2026.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="서비스에 대한 사용자 쿼리가 포함된 iOS Datadog 모바일 앱의 Bits AI 채팅 페이지">}}

{{% /tab %}}
{{% tab "Android" %}}

{{< img src="mobile/bits_chat_android_2026.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="서비스에 대한 사용자 쿼리가 포함된 Android Datadog 모바일 앱의 Bits AI 채팅 페이지">}}

{{% /tab %}}
{{< /tabs >}}

Bits AI 홈페이지에서 음성 또는 텍스트로 시스템 또는 활성 인시던트에 대한 질문을 할 수 있습니다. Bits Chat은 Datadog 공개 설명서, 텔레메트리 및 소유권에 관한 컨텍스트를 갖고 있습니다. 자세한 내용은 [Bits Chat][27]을 참조하세요.

### Bits Investigation {#bits-investigation}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">선택된 <a href="/getting_started/site">Datadog 사이트</a>에서는 Bits Investigation이 지원되지 않습니다({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{< tabs >}}
{{% tab "iOS" %}}

{{< img src="mobile/ios_bits_sre.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="On-Call 페이지에 표시된 Bits Investigation 결과">}}

{{% /tab %}}
{{% tab "Android" %}}

{{< img src="mobile/android_bits_sre.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="On-Call 페이지에 표시된 Bits Investigation 결과">}}

{{% /tab %}}
{{< /tabs >}}

활성화되면 Bits Investigation이 On-Call 페이지에서 직접 조사를 시작합니다. 이러한 조사는 초기 발견 결과와 결론을 제시하여 응답자가 잠재적인 근본 원인과 다음 단계를 식별하는 데 도움을 줍니다. 자세한 내용은 [Bits Investigation][28]을 참조하세요.

### Bits Code {#bits-code}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">선택된 <a href="/getting_started/site">Datadog 사이트</a>에서는 Bits Code가 지원되지 않습니다({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

모바일 장치에서 [Bits Code][30] 세션을 시작하고 모니터링하세요. 세션 진행 상황을 추적하고, Bits Code에 입력이 필요한 시점을 확인하며, 컴퓨터로 돌아가지 않고도 조치를 취하세요.

<div class="alert alert-warning">Bits Code는 iOS 앱에서만 사용할 수 있습니다. 아직 Android에서는 사용할 수 없습니다.</div>

{{< img src="mobile/ios_bits_code.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="수정 요약과 코드 차이점을 나란히 보여주는 iOS Datadog 모바일 앱의 Bits Code 세션">}}

## 자주 묻는 질문 {#frequently-asked-question}
### 모바일 앱에서 계속 로그인 상태를 유지하려면 어떻게 해야 하나요? {#how-do-i-remain-logged-into-the-mobile-app}
모바일 앱에서 성공적으로 인증을 마치면 90일 동안 로그인 상태가 유지됩니다.

**참고**: 알림이 활성화된 경우, 토큰 만료 10일 전에 사전 알림이 전송됩니다.

### 자동으로 로그아웃되는 경우에 여전히 알림을 받을 수 있나요? {#will-i-still-receive-notifications-if-i-am-automatically-signed-out}
90일 토큰 기간 동안 자동으로 로그아웃되더라도 알림을 받을 수 있으며, 다시 로그인하라는 메시지가 표시됩니다.

**참고**: 앱에서 수동으로 로그아웃하면 알림 수신이 중단됩니다.

### 왜 알림을 받지 못하나요? {#why-am-i-not-receiving-notifications}
장치 앱 설정에서 Datadog 앱에 대한 알림이 활성화되어 있는지 확인하세요. 알림이 Do Not Disturb 모드를 우회하도록 하려면 Critical Alerts가 켜져 있는지 확인하세요.

### 내가 로그인한 모든 조직에 대해 알림을 받을 수 있나요? {#will-i-receive-notifications-for-all-organizations-that-i-am-signed-into}
예, 전환하는 조직에 관계없이 로그인된 모든 조직에 대해 알림을 받게 됩니다. 여기에는 중요한 푸시 알림이 포함됩니다.

### 사용자가 비활성화되면 어떻게 되나요? {#what-happens-if-a-user-is-disabled}
모바일 앱 토큰이 무효화되어 사용자가 로그아웃됩니다.

## 문제 해결 {#troubleshooting}

문제 해결을 위한 도움은 [Datadog 지원팀에 문의][13]하세요. 또한 [Datadog 공개 Slack][14] [#mobile-app][15] 채널에 메시지를 보낼 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://apps.apple.com/app/datadog/id1391380318
[2]: https://play.google.com/store/apps/details?id=com.datadog.app
[3]: /ko/account_management/saml/#pagetitle
[4]: https://app.datadoghq.com/personal-settings/organizations
[5]: /ko/account_management/saml/mobile-idp-login/
[6]: /ko/monitors/manage/#search
[7]: https://app.datadoghq.com/monitors
[8]: /ko/monitors/types
[9]: /ko/dashboards/template_variables/#saved-views
[10]: https://app.datadoghq.com/dashboard/lists
[11]: /ko/dashboards/
[12]: /ko/monitors/incident_management
[13]: /ko/help/
[14]: https://chat.datadoghq.com/
[15]: https://datadoghq.slack.com/archives/C0114D5EHNG
[16]: /ko/tracing/trace_explorer/query_syntax/
[17]: https://docs.datadoghq.com/ko/internal_developer_portal/catalog/set_up/
[18]: https://docs.datadoghq.com/ko/notebooks/
[19]: https://docs.datadoghq.com/ko/notebooks/#notebook-tags
[20]: https://docs.datadoghq.com/ko/incident_response/on-call/
[21]: /ko/incident_response/on-call/guides/configure-mobile-device-for-on-call/?tab=ios
[22]: https://docs.datadoghq.com/ko/logs/explorer/analytics/patterns/
[23]: https://docs.datadoghq.com/ko/logs/explorer/search_syntax/
[24]: /ko/dashboards/configure/#configuration-actions
[25]: /ko/logs/explorer/watchdog_insights/
[26]: /ko/watchdog/insights/?tab=logmanagement
[27]: /ko/bits_ai/bits_chat/
[28]: /ko/bits_ai/bits_investigation/
[29]: /ko/account_management/multi_organization/#custom-sub-domains
[30]: /ko/bits_ai/bits_code/