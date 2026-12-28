### セットアップ {% #setup %}

**注**: RUM とトレースを設定すると、RUM で APM の有料データが使用されるため、APM の請求に影響する可能性があります。

{% site-region region="gov,gov2" %}
{% alert level="danger" %}
Roku 向け RUM は、{% region-param key="dd_datacenter" /%} Datadog サイトでは利用できません。
{% /alert %}
{% /site-region %}

1. [RUM Roku モニタリング][1] を設定します。

2.  `datadogroku_DdUrlTransfer` コンポーネントを使用してネットワークリクエストを実行します。
    ```text
        ddUrlTransfer = datadogroku_DdUrlTransfer(m.global.datadogRumAgent)
        ddUrlTransfer.SetUrl(url)
        ddUrlTransfer.EnablePeerVerification(false)
        ddUrlTransfer.EnableHostVerification(false)
        result = ddUrlTransfer.GetToString()
    ```

[1]: /ja/real_user_monitoring/setup/install/?platform=roku
