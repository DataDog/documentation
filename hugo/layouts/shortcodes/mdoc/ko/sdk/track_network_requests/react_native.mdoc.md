## 자동 리소스 수집 {% #automated-resource-collection %}

네트워크 요청을 RUM 리소스로 자동 추적하려면 RUM 구성에서 `trackResources`을 `true`로 설정합니다.

```javascript
rumConfiguration: {
    applicationId: '<DATADOG_APPLICATION_ID>',
    trackResources: true,
    firstPartyHosts: [
        { match: 'example.com', propagatorTypes: [PropagatorType.DATADOG, PropagatorType.TRACECONTEXT] }
    ]
}
```

이 설정은 [XMLHttpRequest][1] 및 Fetch 요청을 리소스로 자동 추적합니다. 해당 호스트로 전송되는 요청에 대해 분산 추적을 활성화하려면 `firstPartyHosts`을 사용합니다.

## 수동 리소스 수집 {% #manual-resource-collection %}

사용자 지정 리소스를 추적하려면 리소스가 로드되기 전에 시작하고 로드된 후에 중지합니다.

```javascript
DdRum.startResource('<RESOURCE_KEY>', 'GET', url, {}, Date.now());
// ... perform the request ...
DdRum.stopResource('<RESOURCE_KEY>', 200, 'xhr', undefined, {}, Date.now());
```

## 리소스 타이밍 {% #resource-timings %}

리소스 추적은 다음 타이밍을 제공합니다.

-   `First Byte`: 요청이 예약된 시점부터 응답의 첫 번째 바이트를 받을 때까지 걸린 시간입니다. 여기에는 네이티브 수준에서의 요청 준비 시간, 네트워크 지연 시간, 그리고 서버가 응답을 준비하는 데 걸린 시간이 포함됩니다.
-   `Download`: 응답을 받는 데 걸린 시간입니다.

리소스에 대해 수집된 속성은 [수집된 데이터][2]를 참조하세요.

[1]: https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest
[2]: /ko/real_user_monitoring/setup/data_collected/?platform=react_native
