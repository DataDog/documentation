## 자동 리소스 수집 {% #automated-resource-collection %}

`DatadogTrackedWebRequest`을 `UnityWebRequest`의 드롭인 대체제로 사용하여 HTTP 호출을 리소스로 자동 추적합니다.

```csharp
var request = DatadogTrackedWebRequest.Get("https://api.example.com/users");
yield return request.SendWebRequest();
```

`DatadogTrackedWebRequest`은 [Datadog 분산 추적][1]도 활성화합니다. 분산 추적을 활성화하려면 {% ui %}Project Settings{% /ui %}의 Datadog 섹션에서 {% ui %}First Party Hosts{% /ui %}를 분산 추적을 지원하는 도메인으로 설정합니다. {% ui %}Trace Sample Rate{% /ui %} 설정을 사용하여 분산 추적을 위한 샘플링 비율을 수정할 수도 있습니다.

{% ui %}First Party Hosts{% /ui %}는 와일드카드를 허용하지 않지만, 지정된 도메인의 모든 하위 도메인과 일치합니다. 예를 들어, `api.example.com`은 `staging.api.example.com` 및 `prod.api.example.com`와 일치하지만 `news.example.com`와는 일치하지 않습니다.

## 수동 리소스 수집 {% #manual-resource-collection %}

타사 제공업체 API와 같은 사용자 지정 리소스를 추적하려면 로드 전후에 시작하고 중지합니다.

```csharp
DatadogSdk.Instance.Rum.StartResource(
    "resource-key",
    RumHttpMethod.Get,
    url
);

// Later, when the response arrives
DatadogSdk.Instance.Rum.StopResource(
    "resource-key",
    200,
    RumResourceType.Image
);
```

요청이 실패하면 대신 `StopResourceWithError` 또는 `StopResourceWithErrorInfo`를 사용합니다. SDK가 리소스의 시작과 완료를 일치시킬 수 있도록 `resourceKey` 문자열은 동시에 활성화된 리소스 중에서 고유해야 합니다.

수집된 속성에 대해서는 [수집된 데이터][2]를 참조하세요.

[1]: /ko/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=unity
[2]: /ko/real_user_monitoring/setup/data_collected/?platform=unity
