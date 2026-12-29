<!--
This partial contains troubleshooting content for the Browser SDK.
It can be included in the browser SDK troubleshooting page or in the unified client_sdks view.
-->

## 개요 {% #overview %}

Datadog Browser RUM에서 예기치 않은 동작이 발생하면 이 가이드를 사용하여 문제를 해결하세요. 문제가 계속되면 추가 지원을 위해 [Datadog 지원팀][1]에 문의하세요. 각 릴리스에는 개선 사항과 수정 사항이 포함되어 있으므로 [RUM Browser SDK][2]의 최신 버전으로 정기적으로 업데이트하세요.

## 누락된 데이터 {% #missing-data %}

RUM 데이터가 전혀 보이지 않거나 일부 사용자의 데이터가 누락된 경우:

| 일반적인 원인                                                                                               | 권장 해결 방법                                                                                                                                                                                          |
| ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 광고 차단기는 RUM Browser SDK가 다운로드되거나 Datadog으로 데이터를 전송하는 것을 차단합니다.     | 일부 광고 차단기는 성능 및 마케팅 추적 도구까지 제한 범위를 확장합니다. [npm으로 RUM Browser SDK 설치][3] 및 [프록시를 통해 수집된 데이터 전달][4] 문서를 참조하세요. |
| 네트워크 규칙, VPN 또는 바이러스 백신 소프트웨어가 RUM Browser SDK 다운로드나 Datadog으로의 데이터 전송을 차단할 수 있습니다. | RUM Browser SDK를 다운로드하거나 데이터를 전송하는 데 필요한 엔드포인트에 대한 액세스 권한을 부여하세요. 엔드포인트 목록은 [콘텐츠 Security 정책 문서][5]에서 확인할 수 있습니다.                                        |
| RUM Browser SDK 이전에 초기화된 스크립트, 패키지 및 클라이언트로 인해 로그, 리소스 및 사용자 작업이 누락될 수 있습니다. 예를 들어, RUM Browser SDK 이전에 ApolloClient를 초기화하면 `graphql` 요청이 RUM Explorer에서 XHR 리소스로 기록되지 않을 수 있습니다. | RUM Browser SDK가 초기화되는 위치를 확인하고 애플리케이션 코드 실행 시 이 단계를 더 앞쪽으로 이동하는 것을 고려하세요.                                             |
| `trackViewsManually: true`을 설정했는데 세션이 표시되지 않는다면, 네트워크 오류가 없더라도 애플리케이션이 RUM 정보 전송을 갑자기 중단했을 수 있습니다. | 데이터 손실을 방지하려면 RUM을 초기화한 후 초기 뷰를 시작해야 합니다. 자세한 정보는 [고급 구성][6]을 참조하세요.|

[콘텐츠 Security 정책 가이드라인][5]을 읽고 웹사이트가 RUM Browser SDK CDN 및 수집 엔드포인트에 대한 액세스를 허용하는지 확인하세요.

## 동일한 애플리케이션에서 여러 RUM 도구를 실행할 때 발생하는 문제 {% #issues-running-multiple-rum-tools-in-the-same-application %}

Datadog은 애플리케이션당 하나의 SDK만 지원합니다. 최적의 데이터 수집과 모든 Datadog RUM SDK 기능의 완전한 작동을 위해 Datadog RUM SDK만 사용하세요.

### RUM Browser SDK 초기화 {% #the-rum-browser-sdk-is-initialized %}

브라우저 콘솔에서 `window.DD_RUM.getInternalContext()`을 실행하여 RUM Browser SDK가 초기화되었는지 확인하고 `application_id`, `session_id` 및 view 객체가 반환되는지 확인합니다.

{% img src="real_user_monitoring/browser/troubleshooting/success_rum_internal_context.png" alt="내부 컨텍스트 가져오기 명령 성공" /%}

RUM Browser SDK가 설치되지 않았거나 성공적으로 초기화되지 않은 경우 다음 `ReferenceError: DD_RUM is not defined` 오류가 나타날 수 있습니다.

{% img src="real_user_monitoring/browser/troubleshooting/error_rum_internal_context.png" alt="내부 컨텍스트 가져오기 명령 오류" /%}

RUM Browser SDK 로딩과 관련된 오류가 발견되면 브라우저 개발자 도구 콘솔이나 네트워크 탭을 확인할 수도 있습니다.

**참고**: 정확한 결과를 얻으려면 `sessionSampleRate`을 100으로 설정하세요. 자세한 내용은 [Browser RUM 및 Browser RUM & Session Replay 샘플링 구성][9]을 참조하세요.

### Datadog 수집 엔드포인트로 전송되는 데이터{% #data-to-the-datadog-intake %}

RUM SDK는 다음 조건 중 하나가 충족될 때마다 이벤트 데이터 배치를 Datadog 수집 엔드포인트로 전송합니다.

- 30초마다
- 이벤트가 50개에 도달했을 때
- 페이로드가 16 kB를 초과할 때
- `visibility:hidden` 또는 `beforeUnload` 시점

데이터가 전송 중이라면 브라우저 개발자 도구의 네트워크 섹션에서 `api/v2/rum` (RUM 구성에 따라 URL 오리진 부분은 다를 수 있음)을 대상으로 하는 네트워크 요청이 보여야 합니다.

{% img src="real_user_monitoring/browser/troubleshooting/network_intake-1.png" alt="Datadog 수집 엔드포인트로의 RUM 요청" /%}

데이터가 수집 엔드포인트에 도달한 후 Datadog UI에서 해당 데이터를 확인할 수 있는지 여부는 보존 필터 구성에 따라 달라집니다. 세션이 보존되면 이벤트는 일반적으로 [보존 결정][17]이 내려진 후 몇 초 이내에 RUM Explorer에 나타납니다. 그렇지 않은 경우 몇 분 정도 걸릴 수 있습니다.

## RUM 쿠키 {% #rum-cookies %}

RUM Browser SDK는 쿠키를 사용하여 세션 정보를 저장하고 여러 페이지에 걸쳐 [사용자 세션][7]을 추적합니다. 이 쿠키는 퍼스트 파티 쿠키(귀하의 도메인에 설정됨)이며 사이트 간 추적에는 사용되지 않습니다. RUM Browser SDK에 의해 설정되는 쿠키는 다음과 같습니다.

| 쿠키 이름        | 세부 정보                                                                                                                                                                                                                                                                                                  |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `_dd_s_v2`          | 여러 페이지에 걸쳐 고유한 사용자 세션에서 생성된 모든 이벤트를 그룹화하는 데 사용되는 쿠키입니다. 여기에는 현재 세션 ID, 샘플링으로 인해 세션이 제외되었는지 여부, 세션 만료 날짜가 포함됩니다. 이 쿠키는 사용자가 웹사이트와 상호 작용할 때마다 최대 사용자 세션 지속 시간(4시간)까지 15분씩 연장됩니다.|
| `dd_site_test_*`   | 쿠키 지원 여부를 테스트하는 데 사용되는 임시 쿠키입니다. 즉시 만료됩니다.                                                                                                                                                                                                                                     |
| `dd_cookie_test_*` | 쿠키 지원 여부를 테스트하는 데 사용되는 임시 쿠키입니다. 즉시 만료됩니다.                                                                                                                                                                                                                                     |

**참고**: `_dd_l`, `_dd_r` 및 `_dd` 쿠키는 RUM Browser SDK 이전 버전에서 `_dd_s`로 대체되었습니다. v7부터 RUM Browser SDK는 동일한 도메인에서 실행되는 v6 세션과 충돌하지 않도록 `_dd_s` 대신 `_dd_s_v2`을 사용합니다. 처음 로드 시 SDK는 기존 `_dd_s` 세션을 `_dd_s_v2`로 자동으로 마이그레이션합니다.

## 세션 ID, 쿠키 및 RUM 애플리케이션 {% #session-ids-cookies-and-rum-applications %}

RUM 세션과 해당 세션이 속한 RUM 애플리케이션 간에는 일대일 관계가 있습니다. 세션 쿠키는 `_dd_s_v2`입니다(v7 이전의 RUM Browser SDK 버전의 경우 `_dd_s`). 이 쿠키에 설정된 도메인은 모니터링 중인 RUM 애플리케이션 전용입니다. 추가 애플리케이션은 모니터링할 수 없습니다.

## 기술적 제한 사항 {% #technical-limitations %}

RUM Browser SDK에서 전송하는 각 이벤트는 다음 항목으로 구성됩니다.

- RUM 글로벌 컨텍스트
- 이벤트 컨텍스트(있는 경우)
- 이벤트별 속성

예시:

```javascript
window.DD_RUM && window.DD_RUM.setGlobalContextProperty('global', {'foo': 'bar'})
window.DD_RUM && window.DD_RUM.addAction('hello', {'action': 'qux'})
```

예제 코드는 다음 액션 이벤트를 생성합니다.

```json
{
  "type": "action",
  "context": {
    "global": {
      "foo": "bar"
    },
    "action": "qux"
  },
  "action": {
    "id": "xxx",
    "target": {
      "name": "hello"
    },
    "type": "custom"
  },
  ...
}
```

이벤트나 요청이 [나열된 RUM 기술적 제한 사항][16] 중 하나라도 초과하면 Datadog 수집 엔드포인트가 해당 이벤트나 요청을 거부합니다.

## '고객 데이터가 권장 임계값을 초과함' 경고 {% #customer-data-exceeds-the-recommended-threshold-warning %}

RUM Browser SDK를 사용하면 [글로벌 컨텍스트][10], [사용자 정보][11] 및 [기능 플래그][12]를 설정할 수 있으며, 이는 수집된 이벤트에 포함됩니다.

사용자 대역폭에 미치는 영향을 최소화하기 위해 RUM Browser SDK는 Datadog 인테이크로 전송되는 데이터의 양을 조절합니다. 하지만 대량의 데이터를 전송하면 인터넷 연결이 느린 사용자의 성능에 여전히 영향을 줄 수 있습니다.

최상의 사용자 경험을 위해 Datadog은 글로벌 컨텍스트, 사용자 정보 및 기능 플래그의 크기를 3KiB 미만으로 유지할 것을 권장합니다. 데이터가 이 제한을 초과하면 다음과 같은 경고가 표시됩니다. `The data exceeds the recommended 3KiB threshold.`

v5.3.0부터 RUM Browser SDK는 `compressIntakeRequest` [초기화 매개변수][13]를 통한 데이터 압축을 지원합니다. 활성화하면 이 권장 제한이 3KiB에서 16KiB로 확장됩니다.

## 교차 출처 읽기 차단 경고 {% #cross-origin-read-blocking-warning %}

Chromium 기반 브라우저에서 RUM Browser SDK가 Datadog 인테이크로 데이터를 전송할 때 다음과 같은 CORB 경고가 콘솔에 출력됩니다. `Cross-Origin Read Blocking (CORB) blocked cross-origin response`.

이 경고는 인테이크가 비어 있지 않은 JSON 객체를 반환하기 때문에 표시됩니다. 이 동작은 보고된 [Chromium 문제][8]입니다. RUM Browser SDK에는 영향을 미치지 않으며 안전하게 무시해도 됩니다.

## '난독화 해제 실패' 경고 {% #deobfuscation-failed-warning %}

스택 트레이스에 대한 난독화 해제에 실패하면 경고가 표시됩니다. 애초에 스택 트레이스가 난독화되지 않았다면 이 경고를 무시해도 됩니다. 그렇지 않은 경우, [RUM Debug Symbols 페이지][14]를 사용하여 업로드된 모든 소스 맵을 확인하세요. [RUM Debug Symbols로 난독화된 스택 트레이스 조사][15]를 참조하세요.

[1]: /ko/help
[2]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md
[3]: /ko/real_user_monitoring/setup/install/?platform=browser
[4]: /ko/real_user_monitoring/guide/proxy-rum-data/
[5]: /ko/integrations/content_security_policy_logs/#use-csp-with-real-user-monitoring-and-session-replay
[6]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser#manually-track-views
[7]: /ko/real_user_monitoring/setup/data_collected/?platform=browser&tab=session
[8]: https://bugs.chromium.org/p/chromium/issues/detail?id=1255707
[9]: /ko/real_user_monitoring/guide/sampling-browser-plans/
[10]: /ko/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes
[11]: /ko/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#set-user-information
[12]: /ko/real_user_monitoring/enrich_rum_data/track_feature_flags/
[13]: /ko/real_user_monitoring/setup/install/?platform=browser
[14]: https://app.datadoghq.com/source-code/setup/rum
[15]: /ko/real_user_monitoring/guide/debug-symbols
[16]: /ko/real_user_monitoring/rum_terms_and_concepts/#technical-limitations
[17]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/