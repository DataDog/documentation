---
aliases:
- /ja/tracing/error_tracking/executional_context
- /ja/tracing/error_tracking/execution_replay/
- /ja/ide_plugins/vscode/exception_replay/
description: Error Tracking の Exception Replay について学ぶ
further_reading:
- link: https://www.datadoghq.com/blog/exception-replay-datadog/
  tag: ブログ
  text: Datadog Exception Replay による本番環境のデバッグの簡素化
- link: /tracing/live_debugger
  tag: ドキュメント
  text: Datadog Live Debugger について学ぶ
- link: /error_tracking/monitors
  tag: ドキュメント
  text: Error Tracking Monitors について学ぶ
- link: /tracing/error_tracking
  tag: ドキュメント
  text: APM バックエンドサービス向け Error Tracking について学ぶ
is_beta: true
title: Error Tracking の Exception Replay
---
<div class="alert alert-info">
Exception Replay は Python、Java、.NET、PHP で一般提供されており、デフォルトで有効になっています
<a href="#requirements--setup">サポートされている場合</a>。
</div>

## 概要 {#overview}

Exception Replay は、例外発生時の実行コンテキストとローカル変数の値をキャプチャし、問題の診断、
再現、解決を迅速化します。スタックトレースや変数スナップショットを含む周辺状態を記録し、
そのデータを Error Tracking の他の問題の詳細とともに直接表示します。

{{< img src="tracing/error_tracking/error_tracking_executional_context-3.png" alt="Error Tracking Explorer の Exception Replay" style="width:90%" >}}

Exception Replay は本番環境での使用を想定して設計されています。スナップショットはレート制限されており、機密データは自動的に
[マスキング](#sensitive-data-redaction)されます。有効にすると、アプリケーション内で例外の発生を待ち、
スタックトレースとローカル変数のスナップショットをキャプチャしてから、Datadog に転送します。

<div class="alert alert-info">
<b>サポート対象の製品</b>
Exception Replay は <b>APM ベースの例外</b>でのみ利用可能であり、Logs や RUM からのエラーはサポートしていません。
</div>

## 要件とセットアップ {#requirements-setup}

Exception Replay は Python、Java、.NET、PHP をサポートしており、APM ベースの例外のみをキャプチャします。これには
[Datadog Agent][12] と [APM インスツルメンテーション済みアプリケーション][1] が必要です。環境全体、
アプリ内の個別のサービス、または環境変数を使用した特定のサービスに対して有効にできます。

有効化の方法は、トレーサーのバージョンと [Remote Configuration][2] が利用可能かどうかによって異なります。詳細は以下の表を
参照してください。

| | 環境別<br>(一括) | サービス別<br>(アプリ内) | サービス別<br>(環境変数) |
|---|---|---|---|
| **有効化方法** | デフォルトで有効 | [Settings](設定) ページ | 環境変数 |
| **Agent Version** | v7.49.0+ | v7.49.0+ | v7.49.0+ |
| **トレーサーの最小バージョン** | [Python][8] ≥ 3.15.0<br>[Java][9] ≥ 1.54.0<br>[.NET][10] ≥ 3.57.0<br>[PHP][11] ≥ 1.19.0 | [Python][8] ≥ 3.10.0<br>[Java][9] ≥ 1.48.0<br>[.NET][10] ≥ 3.29.0<br>[PHP][11] ≥ 1.14.0 | [Python][8] ≥ 1.16.0<br>[Java][9] ≥ 1.47.0<br>[.NET][10] ≥ 2.53.0<br>[PHP][11] ≥ 1.12.1 |
| **Remote Configuration の要否** | はい | はい | いいえ |

**注**: .NET では、Exception Replay がデフォルトで有効になるかどうかは SDK のバージョンによって異なります。
- **3.57.0 以降**: Exception Replay は、Fleet Automation SDK の設定や Live Debugger の有効化など、他の Remote Configuration の設定が適用されたサービスを含め、デフォルトで有効になります。環境ごとに Exception Replay を有効または無効にすることもできます。
- **3.43.0** から **3.56.x**: Exception Replay は、他の Remote Configuration の設定が適用されていないサービスに対してのみ、デフォルトで有効になります。

アプリ内で Exception Replay を有効にするには、Error Tracking の [Exception Replay] {{< ui >}}Settings{{< /ui >}} ページに移動し、
目的の環境またはサービスを選択して、{{< ui >}}Enabled{{< /ui >}}に切り替えます。

{{< img src="tracing/error_tracking/error_tracking_exception_replay_enablement.mp4" video="true" alt="設定ページからの Exception Replay の有効化" style="width:90%" >}}

アプリ内で有効化できない場合は、環境変数を設定します:

```bash
DD_EXCEPTION_REPLAY_ENABLED=true
```

これはアプリ内の構成を上書きするためにも使用でき、両方が設定されている場合はこちらが優先されます。

### Exception Replay のスナップショット用ログインデックスの作成 {#create-a-logs-index-for-exception-replay-snapshots}

Exception Replay のスナップショット専用のログインデックスを作成し、希望する保持期間を設定してサンプリングを無効にします。

- フィルターを`source:dd_debugger`に一致するよう設定します。
- このタグに一致する他のインデックスより、このインデックスが優先されるようにします(最初に一致したインデックスが優先されます)。

<div class="alert alert-info">
<b>ログインデックスを作成する理由</b>
Exception Replay のスナップショットは、元の APM スパンへのリンクが付加されたログとして出力されます。
</div>

### ソースコードのリンク {#link-your-source-code}

Datadog Source Code Integration を有効にすると、Error Tracking のスタック
トレース内でコードのプレビューを直接確認できます。Exception Replay のスナップショットがキャプチャされると、コードプレビュー内の変数名にカーソルを合わせることで、
キャプチャされた値を確認できます。

{{< img src="tracing/error_tracking/error_tracking_exception_replay_sci.mp4" video="true" alt="ソースコード統合を使用した Exception Replay" style="width:90%" >}}

## 機密データのマスキング{#sensitive-data-redaction}

Exception Replay は、モードと識別子に基づくマスキングを自動的に適用し、機密データを保護してから
スナップショットを利用可能にします。

### モードに基づくマスキング{#mode-based-redaction}

Exception Replay には、2 つのマスキングモードがあります:

- {{< ui >}}Strict Mode{{< /ui >}}: 数値と真偽値を除くすべての値をマスキングします。
- {{< ui >}}Targeted Mode{{< /ui >}}: クレジットカード番号、API キー、IP アドレス、その他の PII(個人を特定できる情報)など、既知の機密情報のパターンをマスキングします。また、高エントロピーのシークレットスキャナーが、スナップショット内で `[REDACTED:HIGH_ENTROPY]` と表示されるシークレットと推定される情報を自動的にマスキングします。

これらのマスキングモードは無効にできず、切り替えることだけができます。また、Targeted Mode は、一般的な
`staging` や `preprod` などの本番前環境では自動的に適用されます。

### 識別子に基づくマスキング{#identifier-based-redaction}

[一般的な機密情報を示す識別子][3](`password`、`accessToken` など)に関連付けられた変数の値は、
スナップショットがホストから送信される前に除去されます。言語固有のマスキングルールも各トレーサーに組み込まれています
(例えば、Python トレーサーは機密情報を示すデフォルトの識別子のリストを保持しています)。

以下の方法でマスキングの動作を拡張できます。

- 識別子に基づくカスタムマスキング
- クラス・型に基づくマスキングルール
- Sensitive Data Scanner のルール

設定の詳細については、[Dynamic Instrumentation Sensitive Data Scrubbing の手順][4]と [Sensitive Data Scanner][5] のドキュメントを
参照します。

<div class="alert alert-info">
<b>DI の手順を参照する理由</b>
Exception Replay は <a href="/tracing/dynamic_instrumentation/">Dynamic Instrumentation (DI)</a> に基づいて構築されているため、その
機密データのスクラビング設定オプションもここに適用されます。
</div>

## トラブルシューティング{#troubleshooting}

### 変数値の欠落{#missing-variable-values}

Exception Replay のスナップショットは、**例外タイプごと、インスタンスごとに 1 時間あたり 1 件**に制限されています。一部の
ランタイムでは、スナップショットは特定の例外の **2 回目の発生**後にのみキャプチャされます。

### スナップショットが表示されないその他の理由{#additional-reasons-a-snapshot-may-not-appear}

- Exception Replay が有効になっていない場合
- 選択した時間枠外で発生したスナップショット
- サードパーティパッケージの除外(これらを含めるには `DD_THIRD_PARTY_DETECTION_EXCLUDES` を使用)
- [Log Index][6] の保持設定または先行するインデックスの [Exclusion Filters][7] が原因で欠落した、`source:dd_debugger` を含むログ
- Exception Replay は FedRAMP リージョンでは利用できません
- Java: JDK 18 以下では、`-parameters` フラグでコンパイルされたクラスはサポートされない場合があります。Spring 6 以降、Spring Boot 3 以降、および Scala では、このフラグがデフォルトで使用されます。
- .NET: FIPS が有効なホストでは、3.55.0 より前のトレーサーバージョンは Exception Replay をサポートしていません。Linux では、アプリケーションがクラッシュする可能性があります。Exception Replay を使用するには、トレーサーを 3.55.0 以降にアップグレードします。以前のバージョンでは、クラッシュを回避するために `DD_EXCEPTION_REPLAY_ENABLED=false` を設定します。

Error Tracking Explorer でクエリ `@error.debug_info_captured:true` を使用して、Exception Replay の
snapshots.

### GovCloud (Java) における BatchUploader の WARN メッセージ{#batchuploader-warn-messages-on-govcloud-java}

GovCloud サイト(`app.ddog-gov.com`)では、Java トレーサーが `com.datadog.debugger.uploader.BatchUploader` から、HTTP 403 と `This traffic is not permitted on your account` に類似したテキストを含む WARN メッセージを定期的に記録する場合があります。これは、Exception Replay、Dynamic Instrumentation、および Code Origin for Spans がサポートされていないサイトでデバッガー関連のアップロードが試行された場合に予想される動作です。コア APM 機能(トレース、メトリクス、プロファイリング、ログインジェクション)には影響ありません。

これらのログメッセージを停止するには、Java アプリケーションのポッドに以下の環境変数を設定し、ワークロードを再起動します:

```bash
DD_EXCEPTION_REPLAY_ENABLED=false
DD_DYNAMIC_INSTRUMENTATION_ENABLED=false
DD_CODE_ORIGIN_FOR_SPANS_ENABLED=false
```

または、JVM システムプロパティを使用します:

```bash
-Ddd.exception.replay.enabled=false
-Ddd.dynamic.instrumentation.enabled=false
-Ddd.code.origin.for.spans.enabled=false
```

修正を確認するには、トレーサーの起動時の JSON (`DATADOG TRACER CONFIGURATION`)を確認し、`debugger_exception_enabled`、`debugger_enabled`、および `debugger_span_origin_enabled` がすべて `false` であることを検証します。WARN メッセージは約 5 分に 1 回に制限されているため、メッセージが停止したことを確認する前に、再起動後少なくとも 5 分待ちます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/
[2]: /ja/tracing/guide/remote_config
[3]: https://github.com/DataDog/dd-trace-py/blob/main/ddtrace/debugging/_redaction.py
[4]: /ja/dynamic_instrumentation/sensitive-data-scrubbing/
[5]: /ja/security/sensitive_data_scanner/
[6]: https://app.datadoghq.com/logs/pipelines/indexes
[7]: /ja/logs/log_configuration/indexes/#exclusion-filters
[8]: /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/python/
[9]: /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/java/
[10]: /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core
[11]: /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/php
[12]: /ja/agent/