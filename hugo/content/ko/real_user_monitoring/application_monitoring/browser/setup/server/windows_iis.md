---
aliases:
- /ko/real_user_monitoring/browser/setup/server/windows_iis
beta: true
code_lang: windows_iis
code_lang_weight: 6
description: Datadog 모듈 설치 프로그램을 사용하여 RUM Browser SDK를 HTML 응답에 자동으로 삽입하도록 Windows
  IIS 서버를 구성합니다.
further_reading:
- link: /real_user_monitoring/application_monitoring/browser/setup/server/
  tag: 설명서
  text: 브라우저 모니터링 자동 계측
site_support_id: rum_server_windows_iis
title: Windows IIS 서버 계측
type: multi-code-lang
---
{{< callout header="미리 보기" btn_hidden="true" >}}
Windows IIS용 RUM 자동 계측은 미리 보기 상태입니다.
{{< /callout >}}

## 개요 {#overview}

RUM 자동 계측은 웹 서버나 프록시를 통해 제공되는 HTML 응답에 RUM Browser SDK를 삽입하는 방식으로 작동합니다. 이 방법은 IIS 인스턴스에서 제공하는 응답의 응답 본문에 RUM SDK를 삽입하는 Windows 모듈을 활용합니다. 자동 계측이 설정되면 UI에서 구성을 관리할 수 있습니다.

{{% rum-browser-auto-instrumentation-limitations %}}

## 전제 조건 {#prerequisites}

[Datadog Agent][2]가 설치 및 구성되었습니다.

## RUM 애플리케이션 설정 {#set-up-your-rum-application}

1. Datadog에서 {{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Manage Applications Page{{< /ui >}}로 이동하여 [{{< ui >}}New Application{{< /ui >}}][4]을 클릭하고 JavaScript(JS) 애플리케이션 유형을 선택합니다.
2. {{< ui >}}Auto-Instrumentation{{< /ui >}} 및 {{< ui >}}Windows IIS{{< /ui >}}을 선택합니다.
3. 애플리케이션 매개변수를 구성합니다. [샘플링 구성에 대한 지침][4]을 참조하세요.
4. 아래 설명된 대로 GUI 설치 프로그램 또는 명령줄을 사용하여 IIS 모듈을 설정합니다.

{{% collapse-content title="GUI 설치 프로그램 사용(권장)" level="h3" %}}

1. [Datadog RUM 설치 프로그램][5]을 다운로드합니다.
2. `.msi` 파일을 열어 관리자 권한으로 설치 프로그램을 실행합니다.
3. 메시지에 따라 라이선스 계약에 동의합니다.
4. 세션 및 Session Replay 샘플링 비율을 설정합니다. [샘플링 구성에 대한 지침][4]을 참조하세요.
5. RUM을 삽입하려는 각 IIS 사이트에 대해 표시된 구성 명령을 복사하여 실행합니다.

{{% /collapse-content %}}

{{% collapse-content title="명령줄 사용" level="h3" %}}

1. 관리자 권한으로 PowerShell 명령줄을 실행합니다.
2. 세션 및 Session Replay 샘플링 비율을 설정합니다. [샘플링 구성에 대한 지침][4]을 참조하세요.
3. RUM을 삽입하려는 각 IIS 사이트에 대해 표시된 구성 명령을 복사하여 실행합니다.

{{% /collapse-content %}}

## RUM 애플리케이션 업데이트 {#updating-your-rum-application}

언제든지 RUM 애플리케이션 설정을 업데이트할 수 있습니다. [애플리케이션 관리][3] 목록에서 RUM 애플리케이션을 선택하고 {{< ui >}}SDK Configuration{{< /ui >}} 페이지로 이동하세요. 업데이트한 후 {{< ui >}}Save Changes{{< /ui >}} 항목을 클릭하세요.

### 샘플링 비율 {#sampling-rates}

슬라이더를 조정하거나 입력 상자에 세션 샘플링 또는 Session Replay 샘플링을 위한 특정 백분율을 입력하세요. 계측한 IIS 사이트의 Datadog RUM 구성 파일에 있는 코드를 복사하여 교체하세요. 

{{% rum-browser-auto-instrumentation-update-user-attributes %}}

## 수동 구성 {#manual-configuration}

### 로그 수준 {#log-level}

IIS `applicationHost.config` 파일에서 로그 수준을 구성할 수 있습니다.

```
<configuration>
  <system.applicationHost>
    <datadogRumServer logLevel="debug" />
  </system.applicationHost>
</configuration>
```

 가능한 `logLevel` 값은 다음과 같습니다:
- `debug`
- `info` (기본값)
- `error`

### 허용된 트레이싱 URL {#allowed-tracing-urls}

RUM 세션과 APM 트레이스를 연결하려면 `datadogRum` 섹션에서 쉼표로 구분된 고정 URL을 사용해 사이트의 `web.config` 파일에 `allowedTracingUrls` 설정을 구성할 수 있습니다. 정규식 및 Javascript 함수는 지원되지 않습니다. [트레이스 상관관계에 대한 자세한 정보][1]를 참조하세요.

```
<datadogRum>
  ...
  <option name="allowedTracingUrls" value="https://api.example.com,https://other.example.com" />
</datadogRum>
```

[1]: https://docs.datadoghq.com/ko/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/

## 문제 해결 {#troubleshooting}

### RUM 미주입 {#rum-is-not-injected}

HTML 페이지에 RUM이 주입되지 않는 경우, 다음과 같은 원인을 고려하세요.

- **Content-Type 불일치**: RUM은 HTML 페이지에만 주입됩니다. `Content-Type` 헤더에 `text/html` 값이 올바르게 표시되지 않으면 주입을 건너뜁니다.


## 설치 제거 {#uninstall}

RUM 자동 계측을 완전히 제거하려면 {{< ui >}}Windows Apps & Features{{< /ui >}} 도구를 사용하여 Datadog RUM을 제거하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/application_monitoring/browser/setup/server/#limitations
[2]: /ko/agent/
[3]: https://app.datadoghq.com/rum/list/create/
[4]: /ko/real_user_monitoring/guide/best-practices-for-rum-sampling/
[5]: https://rum-auto-instrumentation.s3.us-east-1.amazonaws.com/iis/latest/x64/injector_IIS.msi