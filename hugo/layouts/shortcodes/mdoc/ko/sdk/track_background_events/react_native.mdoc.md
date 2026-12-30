{% alert level="info" %}
백그라운드 이벤트를 추적하면 추가 세션이 발생할 수 있으며, 이는 청구에 영향을 줄 수 있습니다. 질문이 있는 경우 [Datadog 지원팀에 문의][1]하세요.
{% /alert %}

애플리케이션이 백그라운드에 있을 때(예를 들어 활성 조회를 사용할 수 없을 때) 충돌 및 네트워크 요청과 같은 이벤트를 추적할 수 있습니다.

초기화 중에 Datadog 구성에 다음 스니펫을 추가하세요.

```javascript
rumConfiguration.trackBackgroundEvents = true;
```

[1]: /ko/help/
