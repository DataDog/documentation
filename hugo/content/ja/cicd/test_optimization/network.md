---
aliases:
- /ja/tests/network/
further_reading:
- link: /tests/setup/
  tag: ドキュメント
  text: 使用する言語向けの Test Optimization のセットアップ
- link: /tests/containers/
  tag: ドキュメント
  text: コンテナ内でのテストに環境変数を転送する
- link: /tests/troubleshooting/
  tag: ドキュメント
  text: Test Optimization のトラブルシューティング
title: ネットワーク設定
---
<div class="alert alert-danger">
トレーサーは常に Datadog への通信を開始します。Datadog から SDK へのセッションが開始されることはありません。
</div>

## 送信先 {#destinations}

トレーサーがアクセスするネットワークエンドポイントは、Datadog サイトによって異なります。
[Datadog サイト][1]に基づいて送信先を確認するには、右側の `DATADOG SITE` セレクターをクリックします。

テストが実行されるホストから、以下の HTTP エンドポイントにアクセスできる必要があります。

- `api.`{{< region-param key="dd_site" code="true" >}}
- `citestcycle-intake.`{{< region-param key="dd_site" code="true" >}}
- `citestcov-intake.`{{< region-param key="dd_site" code="true" >}}
- `http-intake.logs.`{{< region-param key="dd_site" code="true" >}}
- `instrumentation-telemetry-intake.`{{< region-param key="dd_site" code="true" >}}
- `webhook-intake.`{{< region-param key="dd_site" code="true" >}}

### 静的 IP アドレス {#static-ip-addresses}

これらのドメインの一部は、一連の静的 IP アドレスを指す **CNAME** レコードです。これらのアドレスは `https://ip-ranges.` で確認できます。{{< region-param key="dd_site" code="true" >}}.

情報は、以下のスキーマに従った JSON 形式で構成されています。

{{< code-block lang="text" disable_copy="true" >}}
{
  "version": 1,                          // <-- incremented every time this information is changed
  "modified": "YYYY-MM-DD-HH-MM-SS",     // <-- timestamp of the last modification
  "<SECTION-NAME>": {                    // <-- the section for a specific service
      "prefixes_ipv4": [                 // <-- list of IPv4 CIDR blocks
        "a.b.c.d/x",
        ...
      ],
      "prefixes_ipv6": [                 // <-- list of IPv6 CIDR blocks
        ...
      ]
  },
  ...
}
{{< /code-block >}}

各セクションには専用のエンドポイントがあります (例: `https://ip-ranges.{{< region-param key="dd_site" >}}/api.json`.

### 許可リストへの追加 {#inclusion}

`ip-ranges` をすべて許可リストに追加します。どの時点でもアクティブなのは一部だけですが、通常のネットワーク運用やメンテナンスにより、時間の経過とともにセット全体で変動が生じます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/getting_started/site/