## 자동 리소스 수집 {% #automated-resource-collection %}

C++ SDK는 HTTP 클라이언트를 자동으로 계측하지 않습니다. 다음 섹션에 설명된 대로 리소스를 수동으로 추적합니다.

## 수동 리소스 수집 {% #manual-resource-collection %}

네트워크 작업 전후에 리소스를 시작하고 중지하여 추적합니다. 각 리소스는 동시에 활성화된 모든 리소스 중에서 고유해야 하는 `key` 문자열로 식별되며, `StopResource` 및 `StopResourceWithError`은 이를 통해 어떤 요청이 완료되었는지 식별합니다.

{% tabs %}
{% tab label="C++" %}

```cpp
// Record the start of an HTTP request
rum->StartResource("req-profile", datadog::RumResourceMethod::Get,
                   "https://api.example.com/profile");

// When the response arrives, record completion
rum->StopResource("req-profile", /*status_code=*/200, /*size=*/response_body_size,
                  datadog::RumResourceType::Native);

// If the request fails (no valid response received):
// rum->StopResourceWithError("req-profile", "Connection timeout",
//                            "NetworkError", /*stack=*/"", /*is_network=*/true);
```

{% /tab %}
{% tab label="C" %}

```c
/* Record the start of an HTTP request */
dd_rum_start_resource(rum, "req-profile", DD_RUM_RESOURCE_METHOD_GET,
                      "https://api.example.com/profile", NULL);

/* When the response arrives, record completion */
dd_rum_stop_resource(rum, "req-profile", 200, response_body_size,
                     DD_RUM_RESOURCE_TYPE_NATIVE, NULL);

/* If the request fails (no valid response received):
dd_rum_stop_resource_with_error(rum, "req-profile", "Connection timeout",
                                "NetworkError", "", true, 0, NULL); */
```

{% /tab %}
{% /tabs %}

네트워크 오류로 인해 요청이 실패하거나 응답 처리 중 오류가 발생할 때는 `StopResourceWithError`을 `StopResource` 대신 사용합니다.

수집된 속성에 대해서는 [수집된 데이터][1]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=cpp#resource
