### 설정 {% #setup %}

**참고**: RUM 및 트레이스를 구성하면 RUM에서 APM 유료 데이터를 사용하며, 이 때문에 APM 청구액에 영향이 발생할 수 있습니다.

{% site-region region="gov,gov2" %}
{% alert level="danger" %}
Roku용 RUM은 {% region-param key="dd_datacenter" /%} Datadog 사이트에서 사용할 수 없습니다.
{% /alert %}
{% /site-region %}

1. [RUM Roku 모니터링][1]을 설정합니다.

2. `datadogroku_DdUrlTransfer` 구성 요소를 사용하여 네트워크 요청을 수행합니다.
    ```text
        ddUrlTransfer = datadogroku_DdUrlTransfer(m.global.datadogRumAgent)
        ddUrlTransfer.SetUrl(url)
        ddUrlTransfer.EnablePeerVerification(false)
        ddUrlTransfer.EnableHostVerification(false)
        result = ddUrlTransfer.GetToString()
    ```

[1]: /ko/real_user_monitoring/setup/install/?platform=roku
