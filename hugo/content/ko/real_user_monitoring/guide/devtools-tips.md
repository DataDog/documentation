---
description: Datadog Browser SDK와 브라우저 개발자 도구를 사용하여 RUM 및 로깅 계측 문제를 해결하기 위한 디버깅 팁
further_reading:
- link: /real_user_monitoring/application_monitoring/browser
  tag: 설명서
  text: RUM 브라우저 모니터링
- link: /logs/log_collection/javascript
  tag: 설명서
  text: 브라우저 Log Collection하기
title: 브라우저 개발자 도구 사용 시 팁
---
## 개요 {#overviews}

이 가이드는 Datadog 브라우저 SDK로 계측된 애플리케이션을 디버깅하기 위해 최신 브라우저에 포함된 브라우저 개발자 도구(DevTools)를 사용할 때의 몇 가지 팁을 제공합니다.

## DevTools 콘솔에서 파일 및 줄 번호가 일치하는지 확인 {#ensure-file-and-line-numbers-match-in-the-devtools-console}

브라우저 SDK는 애플리케이션 동작에 대한 데이터를 수집하기 위해 콘솔 함수(`console.error`뿐만 아니라 `.log`, `.info` 및 `.warn`)를 계측합니다.
이로 인해 아래와 같이 DevTool 콘솔에 잘못된 줄 번호와 파일이 표시될 수 있습니다.
{{< img src="real_user_monitoring/guide/devtools-tips/issue_console.png" alt="console.error 문에서 잘못된 파일 및 줄 번호를 표시하는 DevTools 콘솔">}}

위 그림에서 `console.error` 함수가 계측되었습니다. 이 문이 호출된 실제 파일과 줄 번호인 `VM505:1` 대신 콘솔에 `datadog-rum.js:1`이 표시되는 것을 확인할 수 있습니다.

### 브라우저 무시 목록에 스크립트를 추가하여 올바른 파일 및 줄 번호 표시 {#adding-scripts-to-your-browser-ignore-list-to-display-the-correct-file-and-line-number}

대부분의 브라우저에서는 개발자가 스크립트를 선택하여 무시 목록에 추가할 수 있습니다. 올바른 파일 및 줄 번호를 표시하려면 `datadog-rum*.js` 및 `datadog-logs*.js` 스크립트를 브라우저의 무시 목록에 추가합니다.

다음은 Google Chrome에서 이 기능을 찾을 수 있는 위치에 대한 예입니다.
{{< img src="real_user_monitoring/guide/devtools-tips/script_ignore_list.png" alt="Google Chrome에서 무시 목록에 스크립트를 추가하는 방법">}}

{{< ui >}}Console{{< /ui >}} 탭에서 콘솔 문의 출력을 확장합니다. 무시하려는 각 스크립트를 마우스 오른쪽 버튼으로 클릭하고 {{< ui >}}add script to ignore list{{< /ui >}} 옵션을 선택합니다.\
**참고**: 무시 목록은 {{< ui >}}Developer Tools{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Ignore List{{< /ui >}}에서 관리할 수 있습니다.

이 방법은 [CDN (동기/비동기) 설치 방법][3]을 사용할 때 잘 작동합니다. NPM 패키지 방법을 사용하는 경우 `sourcemaps`가 활성화되어 있는지 확인합니다. 그렇지 않으면 SDK 코드가 애플리케이션 코드와 번들로 묶여 DevTools가 SDK를 무시하지 못하게 될 수 있습니다.

무시 목록을 사용할 때의 또 다른 장점은 네트워크 패널에서 확인할 수 있습니다.
{{< img src="real_user_monitoring/guide/devtools-tips/network_initiator.png" alt="무시 목록에 스크립트를 추가한 후 올바르게 표시되는 네트워크 이니시에이터">}}

브라우저 SDK를 요청의 이니시에이터로 표시하는 대신 애플리케이션에 대한 올바른 파일 및 줄 번호가 표시됩니다.

## 네트워크 탭의 노이즈 제거 {#remove-noise-in-the-network-tab}

브라우저 SDK는 애플리케이션의 동작을 기록하기 위해 여러 네트워크 요청을 보냅니다. 이로 인해 네트워크 탭에 상당한 수의 줄이 생성되어 애플리케이션이 시작한 요청을 식별하기 어려워질 수 있습니다. 대부분의 브라우저에서는 브라우저 SDK에서 오는 요청을 필터링할 수 있습니다.

다음은 Google Chrome에서 이 기능을 사용하는 예입니다.
{{< img src="real_user_monitoring/guide/devtools-tips/network_ignore_intake.png" alt="브라우저 SDK 요청을 필터링하는 네트워크 패널">}}

{{< ui >}}Network{{< /ui >}} 탭에서 `-url:intake-datadoghq.com` 형식의 필터를 추가합니다(패턴을 [데이터 센터의 수집][1] URL 또는 [프록시][2] URL과 일치하도록 업데이트합니다).

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/getting_started/site
[2]: /ko/real_user_monitoring/guide/proxy-rum-data
[3]: /ko/real_user_monitoring/setup/install/?platform=browser