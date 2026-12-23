<!--
This partial contains troubleshooting content for the Roku SDK.
It can be included in the Roku SDK troubleshooting page or in the unified client_sdks view.
-->

## 概要 {% #overview %}

Datadog Roku SDK で予期しない動作が発生した場合は、このガイドを使用して問題を解決します。問題が解決しない場合は、[Datadogサポート][1]までお問い合わせください。

## SDK が Datadog にデータを送信しない {% #sdk-not-sending-data-to-datadog %}

チャンネルが実行されているのに Datadog にデータが表示されない場合は、初期化時の `site` パラメータが Datadog 組織のデータセンターと一致していることを確認します。

```vb.net
datadogroku_initialize({
    clientToken: "<CLIENT_TOKEN>",
    applicationId: "<APPLICATION_ID>",
    site: "datadoghq.com", ' Update this value to match your organization's datacenter
    env: "<ENV_NAME>",
    sessionSampleRate: 100,
    launchArgs: args
})
```

デフォルト値 (`datadoghq.com`) は、データを US1 データセンターにルーティングします。組織が EU1、AP1、またはその他のリージョンにある場合は、この値を適宜更新します。お使いのリージョンの正しい `site` 値については、[Roku チャンネルモニタリングのセットアップ][2]を参照します。

[1]: /ja/help
[2]: /ja/real_user_monitoring/setup/install/?platform=roku
