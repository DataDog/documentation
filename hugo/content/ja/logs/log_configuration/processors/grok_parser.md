---
description: Grok プロセッサーを使用してログをパースする
further_reading:
- link: /logs/log_configuration/pipelines
  tag: ドキュメント
  text: Datadog Pipelines の検出
- link: /logs/log_configuration/parsing
  tag: ドキュメント
  text: パースの詳細
- link: https://www.datadoghq.com/blog/detect-http2-abuse-apache-web-server-logs/
  tag: ブログ
  text: Apache Web サーバーログで HTTP/2 の悪用を検出する方法
- link: https://www.datadoghq.com/blog/tap-to-parse-logs/
  tag: ブログ
  text: Datadog の [Tap to Parse] (タップしてパース) でログから簡単に答えを見つける
processor_type: grok-parser
title: Grok パーサー
---
## 概要 {#overview}

メッセージ全体や未加工のイベントの特定の属性をパースするためのカスタム Grok ルールを作成できます。ベストプラクティスとして、Grok パーサーは 10 のパース規則に制限してください。Grok の構文とパース規則に関する詳細については、[パース][1] を参照してください。

{{< img src="/logs/processing/processors/ai-grok-rules.png" alt="Grok パーサーの構成" style="width:90%;" >}}

## ユースケース {#use-cases}

Grok パーサーは主に、ログのメッセージから属性をパースするために使用されます。たとえば、NGINX のログに、抽出したい複数の情報が含まれているメッセージがあるとします。

Grok 規則を作成すると、パーサーは IP アドレス、ユーザー、リクエストのタイムスタンプ、リクエストメソッド、URL、バージョン、ステータスコード、バイト数を書き出すことができます。


## セットアップ{#setup}

[{{< ui >}}Pipelines{{< /ui >}} ページ][2] で Grok プロセッサーを定義します。Grok パース規則を構成するには、次のようにします。

1. パイプラインを展開し、[{{< ui >}}Add...{{< /ui >}}] (追加...) > [{{< ui >}}Grok Parser{{< /ui >}}] (Grok パーサー) をクリックします。
1. [{{< ui >}}Name the processor{{< /ui >}}] (プロセッサーの名前を設定) に名前を入力します。
1. [{{< ui >}}Define parsing rules{{< /ui >}}] (パースルールを定義) > [{{< ui >}}Log samples{{< /ui >}}] (ログサンプル) でログサンプルを確認するか、[{{< ui >}}Add a new sample{{< /ui >}}] (新規サンプルを追加) をクリックして独自のサンプルを追加します (合計最大 10 個、各 5000 文字まで)。

    **注**: Datadog は、パイプラインフィルターに一致するログパターンのうち、ボリュームが最も大きい 5 つのログパターンからサンプルログを取得します。
1. [{{< ui >}}Define parsing rules{{< /ui >}}] > [{{< ui >}}Parsing rules{{< /ui >}}] (パースルール) で、[{{< ui >}}Tap to Parse{{< /ui >}}] (タップしてパース) をクリックしてサンプルに一致する規則を生成します。独自のルールを作成することもできます。Grok 構文については、[パース][1]を参照してください。
   <div class="alert alert-info">[Tap to Parse] は <a href="/account_management/billing/ai_credits/">AI クレジット</a>を消費しません。</div>
   {{< site-region region="gov,gov2" >}}
   <div class="alert alert-info">[Tap to Parse] は、選択した <a href="/getting_started/site">Datadog サイト</a> ({{< region-param key="dd_site_name" >}}) では利用できません。</div>
   {{< /site-region >}}
1. (オプション) [{{< ui >}}Advanced Settings{{< /ui >}}] (高度な設定) を展開して、デフォルトの `message` 属性の代わりに特定の属性をパースするか、ヘルパールールを定義します。[高度な設定][4]を参照してください。
1. サンプルを選択してパースルールへの準拠を評価し、結果を [{{< ui >}}Preview parsing{{< /ui >}}] (パースのプレビュー) パネルに表示します。

   各サンプルには、次のいずれかの結果が表示されます。

   - [{{< ui >}}Match{{< /ui >}}] (一致): ルールがサンプルに一致しているため、フィールドを抽出します。
   - [{{< ui >}}Match{{< /ui >}} with a warning] (警告ありで一致): ルールはサンプルに一致していますが、フィールドは抽出されません。
   - [{{< ui >}}No Match{{< /ui >}}] (一致なし): サンプルに一致するルールはありません。
   
1. [{{< ui >}}Create{{< /ui >}}] (作成) をクリックします。


## ログのパース前とパース後の状態 {#before-and-after-state-of-logs}

{{% collapse-content title="例: NGINX アクセスログのパース" level="h3" %}}

**処理前 (未加工のログ):**

```text
192.168.1.1 - john [10/Oct/2023:13:55:36 +0000] "GET /api/users HTTP/1.1" 200 1234
```

**Grok パースルール:**

```text
access.common %{ipOrHost:network.client.ip} %{notSpace:http.ident} %{notSpace:http.auth} \[%{httpdate:date}\] "(?>%{word:http.method} |)%{notSpace:http.url}(?: HTTP/%{number:http.version}|)" %{number:http.status_code} (?>%{number:network.bytes_written}|-)
```

**処理後:**

```json
{
 "network": {
   "client": {
     "ip": "192.168.1.1"
   },
   "bytes_written": 1234
 },
 "http": {
   "ident": "-",
   "auth": "john",
   "method": "GET",
   "url": "/api/users",
   "version": "1.1",
   "status_code": 200
 },
 "date": 1696945536000
}
```

Grok パーサーは、非構造化ログメッセージを、Log Explorer でクエリ、フィルタリング、分析可能な構造化 JSON 属性に変換します。

{{% /collapse-content %}}

## API{#api}

以下の Grok パーサー JSON ペイロードで [Datadog Log Pipeline API エンドポイント][3]を使用します。

```json
{
  "type": "grok-parser",
  "name": "Parsing Log message",
  "is_enabled": true,
  "source": "message",
  "samples": ["sample log 1", "sample log 2"],
  "grok": {"support_rules": "<SUPPORT_RULES>", "match_rules": "<MATCH_RULES>"}
}
```

| パラメーター            | 型             | 必須 | 説明                                             |
|----------------------|------------------|----------|---------------------------------------------------------|
| `type`               | 文字列           | はい      | プロセッサーのタイプ。                                 |
| `name`               | 文字列           | いいえ       | プロセッサーの名前。                                 |
| `is_enabled`         | Boolean          | いいえ       | プロセッサーが有効になっているかどうか。デフォルト: `false`。 |
| `source`             | 文字列           | はい      | パースするログ属性の名前。デフォルト: `message`。|
| `samples`            | 文字列の配列 | いいえ       | この Grok パーサーのサンプルログのリスト (最大 5 件)。    |
| `grok.support_rules` | 文字列           | はい      | Grok パーサーのサポート規則のリスト。            |
| `grok.match_rules`   | 文字列           | はい      | Grok パーサーの照合規則のリスト。              |



## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/logs/log_configuration/parsing/?tab=matchers
[2]: https://app.datadoghq.com/logs/pipelines
[3]: /ja/api/v1/logs-pipelines/
[4]: /ja/logs/log_configuration/parsing/#advanced-settings