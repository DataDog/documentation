## 세션 샘플링 비율 구성 {% #configure-the-session-sample-rate %}

세션 샘플링 비율은 Datadog으로 전송되는 RUM 세션의 비율을 제어합니다. SDK를 초기화할 때 `sessionSampleRate`을 0에서 100 사이의 정수로 설정하세요. 기본값은 100이며, 모든 세션을 유지합니다.

```vb.net
datadogroku_initialize({
    clientToken: "<CLIENT_TOKEN>",
    applicationId: "<APPLICATION_ID>",
    site: "{% region-param key="roku_site" /%}",
    env: "<ENV_NAME>",
    sessionSampleRate: 100,
    launchArgs: args
})
```

세션 샘플링 비율을 조정할 수 있지만, Datadog은 보관되는 데이터의 양을 제어하기 위해 [보관 필터][1]를 사용할 것을 권장합니다.

## 세션 ID 검색 {% #retrieve-the-session-id %}

Roku SDK에서는 런타임에 RUM 세션 ID를 검색할 수 없습니다.

[1]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
