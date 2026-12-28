## 세션 샘플링 비율 설정 {% #configure-the-session-sample-rate %}

세션 샘플링 비율은 Datadog으로 전송되는 RUM 세션의 비율을 제어합니다. Unity의 {% ui %}Project Settings{% /ui %}에 있는 Datadog 섹션에서 {% ui %}Session Sample Rate{% /ui %}를 0에서 100 사이의 값으로 설정하세요. 100으로 설정하면 모든 세션이 유지됩니다.

세션 샘플링 비율을 조정할 수 있지만, Datadog은 보존되는 데이터의 양을 제어하기 위해 [보존 필터][1]를 사용할 것을 권장합니다.

## 세션 ID 가져오기 {% #retrieve-the-session-id %}

Unity SDK에서는 런타임에 RUM 세션 ID를 가져올 수 없습니다.

[1]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
