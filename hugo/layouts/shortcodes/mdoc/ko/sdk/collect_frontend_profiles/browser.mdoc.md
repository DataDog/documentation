{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiling_tab_in_explorer.png" 
alt="세션 탐색기의 브라우저 프로파일링 탭." 
style="width:100%;" /%}

브라우저 프로파일링은 애플리케이션이 사용자 브라우저에서 어떻게 작동하는지에 대한 가시성을 제공하여, 페이지 로드 시 또는 페이지 수명 주기 동안 응답하지 않는 애플리케이션의 근본 원인을 이해하도록 돕습니다. RUM 인사이트와 함께 프로파일링 데이터를 사용하여 [Long Animation Frame (LoAF)][1] 동안 어떤 코드가 실행되는지, 그리고 JavaScript 실행 및 렌더링 작업이 사용자가 체감하는 성능에 어떤 영향을 미치는지 파악하세요.

시작하려면 RUM SDK 구성에서 브라우저 프로파일링을 활성화하세요. 활성화한 후, 프로파일링된 이벤트 샘플을 클릭하여 자세한 프로파일링 데이터를 확인하세요.

### 설정 {% #setup %}

#### 1단계 - RUM 설정 {% #step-1-set-up-rum %}

{% alert %}
브라우저 SDK 버전 7.17 이상이 *권장*됩니다(버전 6.12 이상은 필수입니다).
{% /alert %}

데이터 수집을 시작하려면 [RUM 브라우저 모니터링][2]을 설정하세요.

#### 2단계 - 프로파일링 샘플링 속도 구성 {% #step-2-configure-the-profiling-sampling-rate %}

1. RUM SDK를 초기화하고 프로파일링되는 세션의 비율을 결정하는 `profilingSampleRate`를 구성하세요(예: 25%는 수집된 세션 100개 중 25개에서 프로파일링이 실행된다는 의미입니다).
    ```javascript
    import { datadogRum } from '@datadog/browser-rum'

    datadogRum.init({
      clientToken: '<CLIENT_TOKEN>',
      applicationId: '<APPLICATION_ID>',
      site: 'datadoghq.com',
      //  service: 'my-web-application',
      //  env: 'production',
      //  version: '1.0.0',
      profilingSampleRate: 25,
      trackLongTasks: true,
      trackUserInteractions: true,
    })
    ```

2. 웹 서버가 HTML 페이지를 제공할 때 `Document-Policy: js-profiling` HTTP 응답 헤더를 포함하도록 구성하세요.
    ```javascript
        app.get("/", (request, response) => {
            … 
            response.set("Document-Policy", "js-profiling");
            …
        });
    ```

3. **할당량 확인**: 프로파일링된 세션을 시작하기 전에 SDK는 할당량 API에 요청을 보내 현재 RUM 세션이 프로파일링 데이터를 수신할지 여부를 결정합니다.

    [프록시][3] 또는 [CSP][4]를 사용하는 경우, 사이트의 표준 수집 오리진의 `quota.` 하위 도메인도 허용해야 합니다(예: US1의 경우 `https://quota.browser-intake-datadoghq.com`, `/api/v2/profiling/quota` 엔드포인트 제공). 사이트별 할당량 엔드포인트 전체 목록은 [지원되는 엔드포인트][5] 섹션을 참조하고, 하위 도메인별 요청 라우팅에 대한 자세한 내용은 [프록시 설정 문서][3]를 참조하세요.

4. 필요한 경우 교차 출처 리소스 공유(CORS)를 설정하세요.

      이 단계는 JavaScript 파일이 HTML과 다른 오리진에서 제공되는 경우에만 필요합니다. 예를 들어, HTML이 `cdn.com`에서 제공되고 JavaScript 파일이 `static.cdn.com`에서 제공되는 경우, 프로파일러가 JavaScript 파일을 볼 수 있도록 CORS를 활성화해야 합니다. 자세한 내용은 [브라우저 프로파일링 및 CORS](#cors) 섹션을 참조하세요.
    
    CORS 활성화 방법:

    - `crossorigin="anonymous"` 속성을 `<script/>` 태그에 추가합니다.
    - JavaScript 응답에 `Access-Control-Allow-Origin: *` HTTP 헤더(또는 적절한 오리진 값)가 포함되어 있는지 확인합니다.
    
       ```javascript
       app.get("/", (request, response) => {
           … 
           response.header("Access-Control-Allow-Origin", "*");
           response.header("Access-Control-Allow-Headers",
           …
       });
       ```

{% collapse-content title="브라우저 프로파일링 및 CORS" id="cors"%}

##### 교차 오리진 스크립트(CORS) 요구 사항 {% #requirements-for-cross-origin-scripts-cors %}

스크립트의 실행 정보나 실행 출처 정보가 성능 항목에 표시되려면(따라서 브라우저 프로파일링에서 캡처되려면), 리소스(예: JavaScript 파일)를 측정을 수행하는 오리진(사용자의 애플리케이션)과의 공유를 명시적으로 허용하는 CORS 헤더를 사용하여 가져와야 합니다.

요약:

- 스크립트가 동일 오리진 소스에서 로드되면 실행 출처를 확인할 수 있으며, 이 스크립트의 프로파일링 데이터를 볼 수 있습니다.
- 스크립트가 페이지 오리진을 허용하는 `Access-Control-Allow-Origin`와 같은 허용적인 CORS 정책 _없이_ 교차 오리진에서 로드되면 출처 정보가 차단되어 이 스크립트의 프로파일링 데이터에 출처가 표시되지 않습니다.

이 CORS 정책은 다른 오리진에서 프로파일링하도록 명시적으로 의도된 스크립트로만 프로파일링을 제한합니다.

##### CORS와 브라우저 프로파일링의 관계 {% #how-does-cors-relate-to-browser-profiling %}

Datadog의 브라우저 프로파일러([JS Self-Profiling API][6] 사용)를 시작하면 프로파일러가 JavaScript 실행의 스택 추적을 캡처할 수 있지만, 다음 스크립트에 대해서만 _출처 정보_(함수 이름, URL 등)가 포함됩니다.

- 프로파일링을 시작하는 페이지와 동일한 오리진을 가진 스크립트
- CORS를 사용하여 명시적으로 동의한 교차 오리진 스크립트

이는 보안 경계를 넘어 실행 세부 정보가 유출되지 않도록 타사 콘텐츠와 사용자를 보호합니다.

##### crossorigin="anonymous" 속성이 필요한 이유 {% #why-is-the-crossoriginanonymous-attribute-needed %}

`crossorigin="anonymous"` 속성이 없으면 브라우저가 스크립트에 대해 CORS 지원 요청을 하지 않습니다. 브라우저가 CORS 없이 스크립트를 가져오면 다음과 같은 결과가 발생합니다.

- CORS 정책이 적용되지 않습니다.
- 자격 증명(쿠키, HTTP 인증 등)이 전송되지 않습니다.
- 가져온 스크립트는 성능 항목이나 스택 추적에서 출처를 자세히 표시할 수 없습니다. 이러한 스택 프레임은 '(anonymous)'로 표시되거나 출처 정보 없이 표시됩니다.

교차 오리진 스크립트의 개인정보를 보호하려면 _양측_이 정보 공유에 동의해야 합니다.
- 페이지는 `crossorigin="anonymous"`를 사용하여 CORS가 활성화된 가져오기를 명시적으로 요청해야 합니다.
- 서버는 응답에 `Access-Control-Allow-Origin` 헤더를 포함하여 이를 허용해야 합니다.

스크립트는 이 두 가지 조건이 모두 충족될 때만 JS Self-Profiling API에서 출처를 표시할 수 있습니다.

{% /collapse-content %}

#### 3단계 - 소스 맵 업로드 {% #step-3-upload-your-source-maps %}

프로덕션 코드에서 수집된 프로필에는 축약된 함수 이름, 파일 경로, 줄 및 열 번호가 포함됩니다. Datadog은 JavaScript 소스 맵을 사용하여 플레임 그래프, 호출 계층 구조 및 함수 목록에서 이를 원본 소스 코드로 확인합니다.

[`datadog-ci`][11] 또는 [Datadog 빌드 플러그인][12]을 사용하여 빌드 또는 CI 파이프라인의 일부로 소스 맵을 업로드하세요. 소스 맵을 업로드하지 않으면 프로필에 축약된 함수 이름과 위치가 표시됩니다.

Datadog은 소스 맵을 Debug ID와 일치시킬 것을 권장합니다. Debug ID는 번들 URL, 서비스 또는 버전에 의존하지 않고 JavaScript 번들을 해당 소스 맵과 연결합니다. Browser SDK 버전 7.16.0 이상은 프로필과 함께 Debug ID를 전송합니다. 이 최소 버전은 [JavaScript 소스 맵 업로드][11]에 설명된 축약된 오류 스택 추적의 복원에 필요한 최소 버전보다 높습니다.

소스 맵을 Debug ID와 일치시키려면 빌드 후 다음 명령을 실행하세요. 이를 위해서는 `@datadog/datadog-ci` 버전 5.24.0 이상이 필요합니다.

```shell
# Inject Debug IDs into your bundles and source maps after the build
datadog-ci sourcemaps inject /path/to/dist

# Upload the source maps and the corresponding JavaScript bundles
datadog-ci sourcemaps upload /path/to/dist --debug-id
```

`--service`, `--release-version` 또는 `--minified-path-prefix`을 `--debug-id`와 함께 전달하지 마세요.

이전 Browser SDK 버전을 사용하는 경우 대신 서비스 및 버전별로 소스 맵을 업로드하세요. `--service` 및 `--release-version` 값은 RUM SDK 초기화에 설정된 `service` 및 `version`과 일치해야 합니다. 두 방법 및 빌드 플러그인 옵션에 대한 자세한 내용은 [JavaScript 소스 맵 업로드][11]를 참조하세요.

#### 4단계 - 페이지 로드 중 프로필 수집(선택 사항) {% #step-4-collect-profiles-during-page-load-optional %}

기본적으로 Browser SDK는 `datadogRum.init()`을 호출할 때 프로파일러를 시작합니다. 페이지 로드와 해당 시점 사이의 모든 내용은 캡처되지 않습니다.

페이지 로드 과정 전체를 프로파일링하려면 초기 수집 스크립트를 페이지에 추가하세요. 이 스크립트는 매우 작으며(gzip 압축 시 약 250바이트), 다른 스크립트가 실행되기 전에 프로파일러를 시작합니다. SDK가 시작되면 실행 중인 프로파일러를 인계받으므로 첫 번째 프로필은 페이지 로드 시작 시점부터의 시간을 포함합니다.

{% alert %}
초기 수집을 위해서는 Browser SDK 버전 7.20.0 이상이 필요하며, `Document-Policy: js-profiling` HTTP 응답 헤더를 포함하여 [1단계](#step-1---set-up-rum) 및 [2단계](#step-2---configure-the-profiling-sampling-rate)에 설명된 설정이 필요합니다. [JS Self-Profiling API][6]를 구현하는 브라우저(Chrome 및 Edge와 같은 Chromium 기반 브라우저)에서 지원됩니다.
{% /alert %}

초기 수집 스크립트를 페이지의 첫 번째 스크립트로, 모든 애플리케이션 스크립트와 RUM SDK 번들보다 먼저 추가하세요.

```html
<head>
  <script src="https://www.datadoghq-browser-agent.com/us1/v7/datadog-early-collection.js"></script>

  <!-- Your RUM SDK bundle and other scripts come after -->
  <script src="https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js"></script>
  <script>
    window.DD_RUM.init({ /* ... */ profilingSampleRate: 25 })
  </script>
</head>
```

`async` 또는 `defer` 속성을 추가하지 마세요. 이 스크립트는 다른 스크립트보다 먼저 동기적으로 실행되어야 합니다. 이 스크립트는 RUM SDK 번들(이 예시에서는 `us1/v7`)과 동일한 데이터 센터 경로 및 메이저 버전을 사용하여 Datadog CDN에서 제공되며, 해당 메이저 버전 내에서 자동으로 업데이트를 받습니다. 브라우저가 이를 캐시하므로 한 번만 다운로드되며 이후 페이지 로드 시에는 캐시된 복사본을 사용합니다.

스크립트를 수정하지 마세요. 이 스크립트에는 구성 옵션이 없습니다.

{% collapse-content title="초기 수집 스크립트 인라인 처리" id="early-collection-inline" %}

CDN에서 스크립트를 로드하는 대신 `https://www.datadoghq-browser-agent.com/us1/v7/datadog-early-collection.js`의 내용을 복사하여 페이지의 첫 번째 스크립트인 인라인 `<script>` 태그에 붙여넣을 수 있습니다. 이렇게 하면 스크립트 요청을 피할 수 있지만, 복사본은 업데이트를 받지 못합니다. CDN에서 스크립트를 로드하는 것이 향후 변경 사항에 대응하기에 가장 좋은 방법입니다.

```html
<head>
  <script>
    /* Content of datadog-early-collection.js */
  </script>
  <!-- Your RUM SDK bundle and other scripts come after -->
</head>
```

{% /collapse-content %}

##### 예상 결과 {% #what-to-expect %}

- **이 스크립트는 데이터를 전송하지 않습니다**: 프로파일러만 시작합니다. 수집된 프로필은 다른 프로필과 마찬가지로 SDK에 의해 전송됩니다.
- **조용한 대체 동작**: `Document-Policy: js-profiling` 헤더가 없거나 브라우저가 JS Self-Profiling API를 지원하지 않는 경우, 스크립트는 아무 작업도 수행하지 않으며 오류 로그도 남기지 않습니다. 그러면 SDK는 초기 수집을 사용하지 않을 때와 마찬가지로 `init()`를 호출할 때 프로파일링을 시작합니다.
- **여러 번 포함해도 안전함**: 스크립트가 여러 번 평가되는 경우(예: 공유 레이아웃과 페이지 템플릿 모두에서), 첫 번째 평가가 사용되고 나머지는 아무 작업도 수행하지 않습니다.

### 프로파일링 탐색 {% #explore-profiling %}

#### Sessions Explorer 내 {% #within-the-sessions-explorer %}

프로파일링 데이터는 긴 작업에서 캡처되며 액션, 뷰, 바이탈 및 세션 단위로 집계됩니다. `@profiling.has_profile`을 사용하여 프로파일링된 이벤트를 필터링하고 어떤 코드가 실행되었으며 사용자 경험에 어떤 영향을 미쳤는지 파악하세요. 이는 세션, 뷰, 액션, 바이탈 및 긴 작업에 사용할 수 있습니다.
- **뷰 패널**: 새 탭의 프로파일링 데이터입니다.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer_view_panel.png" alt="뷰 패널의 브라우저 프로파일링 탭" style="width:100%;" /%}

- **긴 작업 패널**: 성능 탭의 프로파일링 데이터입니다.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer.png" alt="긴 작업 패널의 브라우저 프로파일링 데이터" style="width:100%;" /%}

- **바이탈 패널**: 새 탭의 프로파일링 데이터입니다.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer_vitals_panel.png" alt="바이탈 패널의 브라우저 프로파일링 탭" style="width:100%;" /%}

- **액션 패널**: 새 탭의 프로파일링 데이터입니다.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer_action_panel.png" alt="액션 패널의 브라우저 프로파일링 탭" style="width:100%;" /%}

#### 프로파일링 페이지 내 {% #within-the-profiling-page %}
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience.png" alt="브라우저 프로파일링 집계 환경" style="width:100%;" /%}

[**Real User Monitoring > Investigate > Profiles**][10]의 프로파일링 페이지에서 세션 전반의 프로파일링 데이터를 한곳에서 분석하고 비교할 수 있습니다. 프로파일링된 세션을 하나씩 검사하는 대신 이를 사용하여 시스템 수준의 패턴을 파악하고, 리소스를 가장 많이 소비하는 함수들을 비교하며, 최적화 우선순위를 지정하세요. 가이드 경험은 다음 단계를 안내합니다:

1. **뷰에 집중**: 분석할 뷰를 선택하세요.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_1.png" alt="선택할 뷰를 보여주는 브라우저 프로파일링 집계 경험의 1단계." style="width:100%;" /%}

2. **측정값 선택**: Core Web Vital, 사용자 지정 바이탈 또는 RUM 액션 중 하나를 선택하여 자세히 살펴보세요. 선택적으로 버전이나 OS와 같은 RUM 속성으로 필터링하거나 p95와 같은 특정 분포로 범위를 좁히세요.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_2.png" alt="집중할 측정값을 보여주는 브라우저 프로파일링 집계 경험의 2단계." style="width:100%;" /%}

3. **비교(선택 사항)**: 나란히 비교할 두 그룹(예: 서로 다른 버전, OS 유형 또는 백분위수 범위)을 정의하여 그룹 간 성능 차이를 파악하세요.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_3.png" alt="비교 방법을 보여주는 브라우저 프로파일링 집계 경험의 3단계." style="width:100%;" /%}

4. **가장 느린 함수 조사**: 집계된 프로필에서 가장 많은 시간을 소비하는 함수를 검토하여 무엇을 먼저 최적화할지 우선순위를 정할 수 있습니다. 호출 계층 구조를 탐색하여 해당 함수들이 어떻게 연관되어 있고 스택 전체에서 어디에 시간이 소요되는지 확인하거나, 비교를 선택한 경우 그룹 A와 그룹 B 간의 차이를 확인하세요.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_4a.png" alt="그룹 간 비교 결과를 보여주는 브라우저 프로파일링 집계 경험의 4단계." style="width:100%;" /%}
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_4b.png" alt="플레임그래프와 상위 메서드 목록을 보여주는 브라우저 프로파일링 집계 경험의 4단계." style="width:100%;" /%}


#### 최적화 페이지 내 {% #within-the-optimization-page %}

**최적화 페이지**는 여러 컨텍스트에서 프로파일링 데이터를 보여줍니다:

- **문제 해결 섹션**에서 Datadog은 여러 뷰에 걸쳐 긴 작업을 샘플링하여 가장 큰 영향을 주는 함수를 식별합니다. 이 개요를 사용하여 JavaScript 실행 시간이 어디에 소요되는지, 어떤 함수가 메인 스레드를 차단하는지 찾은 다음, 해당 함수를 최적화하여 응답성을 개선하세요.

{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_troubleshoot_section.png" alt="최적화 페이지 내 브라우저 프로파일링 문제 해결 섹션 예시." style="width:100%;" /%}

- **이벤트 워터폴**에서 프로파일링 데이터가 포함된 모든 긴 작업은 노란색 프로파일링 아이콘으로 표시됩니다. 이러한 긴 작업 이벤트 중 하나를 클릭하여 상세 프로파일링 데이터가 포함된 긴 작업 보기 패널을 여세요. 이 패널을 사용하여 차단 함수를 식별하고, 호출 스택을 추적하며, 스크립트 실행이 응답성 저하에 미치는 영향을 파악하세요.

{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_event_waterfall.png" alt="최적화 페이지 내 브라우저 프로파일링 이벤트 워터폴 예시." style="width:100%;" /%}

#### AI로 프로파일링 데이터 분석 {% #analyze-profiling-data-with-ai %}

- **[Bits Chat][7]**: 뷰, 액션, 바이탈 또는 긴 작업의 측면 패널에서 Bits Chat에게 이벤트가 느려진 원인을 물어보세요. 프로파일링 페이지에서 Bits Chat에게 세션 전반의 시스템 수준 병목 현상을 식별하도록 요청하세요.
- **[Datadog MCP Server][8]**: AI 에이전트 및 IDE에서 RUM 이벤트를 조회하고 해당 프로파일링 데이터를 분석하세요. [`profiling` 도구 모음][9]이 필요합니다.

[1]: /ko/real_user_monitoring/guide/browser-sdk-upgrade/#collect-long-animation-frames-as-long-tasks
[2]: /ko/real_user_monitoring/setup/install/?platform=browser
[3]: /ko/real_user_monitoring/guide/proxy-rum-data
[4]: /ko/integrations/content_security_policy_logs
[5]: /ko/real_user_monitoring/setup/#supported-endpoints-for-sdk-domains
[6]: https://developer.mozilla.org/en-US/docs/Web/API/JS_Self-Profiling_API
[7]: /ko/real_user_monitoring/investigate_problems/troubleshoot_with_ai/bits_chat/
[8]: /ko/mcp_server/tools/#profiling
[9]: /ko/mcp_server/setup/#toolsets
[10]: https://app.datadoghq.com/rum/profiling
[11]: /ko/real_user_monitoring/guide/upload-javascript-source-maps/
[12]: /ko/real_user_monitoring/setup/additional_plugins/?platform=browser#source-maps
