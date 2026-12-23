## 自動リソース収集 {% #automated-resource-collection %}

C++ SDK は HTTP クライアントを自動的に計測しません。次のセクションの説明に従って、リソースを手動で追跡します。

## 手動リソース収集 {% #manual-resource-collection %}

ネットワーク操作の前後でリソースの追跡を開始および停止します。各リソースは、同時にアクティブなすべてのリソースで一意である必要がある `key` 文字列で識別され、`StopResource` と `StopResourceWithError` はこの文字列を使用して完了したリクエストを識別します。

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

ネットワークエラーが原因でリクエストが失敗した場合、またはレスポンスの処理中にエラーが発生した場合は、`StopResource` の代わりに `StopResourceWithError` を使用します。

収集される属性については、[収集されるデータ][1]を参照します。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=cpp#resource
