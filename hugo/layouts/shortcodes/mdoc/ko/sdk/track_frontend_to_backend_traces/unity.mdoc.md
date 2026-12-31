### 설정 {% #setup %}

**참고**: RUM 및 트레이스를 구성하면 RUM에서 APM 유료 데이터를 사용하므로 APM 요금에 영향을 줄 수 있습니다.

1. [RUM Unity Monitoring][1]을 설정합니다.

2. 네트워크 요청을 수행할 때 `UnityWebRequest`를 바로 대체할 수 있도록 설계된 `UnityWebRequest` 래퍼인 `DatadogTrackedWebRequest`을 사용합니다. `DatadogTrackedWebRequest`을 사용하면 Datadog 분산 트레이싱이 활성화됩니다.

3. {% ui %}Project Settings{% /ui %}에서 {% ui %}First Party Hosts{% /ui %}를 분산 트레이싱을 지원하는 도메인으로 설정합니다.

    {% ui %}First Party Hosts{% /ui %}는 와일드카드를 허용하지 않지만, 지정된 도메인의 모든 하위 도메인과 일치합니다. 예를 들어, `api.example.com`은 `staging.api.example.com` 및 `prod.api.example.com`과 일치하지만 `news.example.com`와는 일치하지 않습니다.

4. _(선택 사항)_ {% ui %}Project Settings{% /ui %}에서 {% ui %}Tracing Sampling Rate{% /ui %}를 설정하여 백엔드 트레이스의 지정된 비율을 유지합니다. 이는 {% ui %}Trace Sample Rate{% /ui %} 프로젝트 설정에 해당하며, 0에서 100 사이의 백분율입니다.

5. _(선택 사항)_ {% ui %}Project Settings{% /ui %}에서 {% ui %}Trace Context Injection{% /ui %}을 {% ui %}All{% /ui %} 또는 {% ui %}Only Sampled{% /ui %}로 설정하여 모든 리소스 요청에 트레이스 컨텍스트를 주입할지, 아니면 샘플링된 요청에만 주입할지 제어합니다.

[1]: /ko/real_user_monitoring/setup/install/?platform=unity
