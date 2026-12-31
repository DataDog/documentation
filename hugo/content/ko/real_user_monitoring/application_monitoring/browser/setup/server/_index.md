---
aliases:
- /ko/real_user_monitoring/browser/setup/server
code_lang: server
code_lang_weight: 2
description: 웹 서버 또는 프록시 구성을 통해 RUM Browser SDK를 HTML 응답에 자동으로 삽입합니다.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: 설명서
  text: RUM Explorer에 대해 자세히 알아보기
- link: /logs/log_collection/javascript/
  tag: 설명서
  text: 로그를 위한 Datadog Browser SDK에 대해 자세히 알아보기
site_support_id: rum_server_auto_instrumentation
title: 자동 계측
type: multi-code-lang
---
## 개요 {#overview}

RUM 자동 계측을 사용하면 웹 앱 HTML에 RUM JS를 추가할 수 있습니다. 웹 서버나 프록시를 통해 제공되는 HTML 응답에 RUM Browser SDK를 삽입하는 방식으로 작동합니다. 자동 계측이 설정된 후에는 UI에서 구성을 관리할 수 있습니다.

RUM 자동 계측에는 Datadog Agent 버전 7.34+가 필요합니다.

## 시작하기 {#getting-started}

애플리케이션에서 RUM 데이터 수집을 시작할 플랫폼을 선택하세요.

<div class="alert alert-info">여기에 나열되지 않은 웹 서버에 대한 지원을 요청하려면 <a href="https://www.datadoghq.com/private-beta/rum-sdk-auto-injection/">이 양식을 작성하세요.</a></div>

<br>
{{< card-grid >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/java" src="integrations_logos/java_servlet_large.svg" alt="java_servlet" >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/nginx" src="integrations_logos/nginx_large.svg" alt="nginx" >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/windows_iis" src="integrations_logos/windows_iis_large.svg" alt="windowsiis" >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/apache" src="integrations_logos/apache_large.svg" alt="apache" >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/ibm" src="integrations_logos/ibm_http_large.svg" alt="ibm" >}}
{{< /card-grid >}}

{{% rum-browser-auto-instrumentation-limitations %}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}