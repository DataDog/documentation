<!--
This partial contains advanced configuration instructions for the C++ SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

C++ SDK をまだ設定していない場合は、[アプリ内の設定手順][1] に従うか、[RUM C++ 設定ドキュメント][2] を参照します。

## 操作を追跡する {% #track-operations %}

操作を使用すると、複数のビューにまたがる可能性のあるマルチステップのワークフロー（ログイン、チェックアウト、ファイルアップロードなど）を測定できます。SDK は操作の開始時と終了時にイベントを発行し、Datadog はこれらを集計して所要時間と成功率のメトリクスを作成します。

{% alert level="info" %}
操作 API はプレビュー版であり、将来のリリースで変更される可能性があります。
{% /alert %}

{% tabs %}
{% tab label="C++" %}

```cpp
rum->StartOperation("user_login");

if (login_succeeded) {
    rum->SucceedOperation("user_login");
} else {
    rum->FailOperation("user_login", datadog::RumOperationFailureReason::Error);
}
```

{% /tab %}
{% tab label="C" %}

```c
dd_rum_start_operation(rum, "user_login", NULL, NULL);

if (login_succeeded) {
    dd_rum_succeed_operation(rum, "user_login", NULL, NULL);
} else {
    dd_rum_fail_operation(rum, "user_login", DD_RUM_FAILURE_REASON_ERROR, NULL, NULL);
}
```

{% /tab %}
{% /tabs %}

詳細については、[操作の監視][3] を参照してください。

## 診断ログ {% #diagnostic-logging %}

デフォルトでは、SDK は警告とエラーを `stderr` に出力します。しきい値とハンドラーはどちらも設定可能です。

**しきい値**は、どの重大度レベルを出力するかを制御します。しきい値を下回るレベルは、通知なく破棄されます: 

{% tabs %}
{% tab label="C++" %}

```cpp
// Emit all messages (debug, status, warning, error)
config.SetDiagnosticThreshold(datadog::DiagnosticLevel::Debug);

// Emit only errors
config.SetDiagnosticThreshold(datadog::DiagnosticLevel::Error);
```

{% /tab %}
{% tab label="C" %}

```c
/* Emit all messages (debug, status, warning, error) */
dd_core_config_set_diagnostic_threshold(config, DD_DIAGNOSTIC_LEVEL_DEBUG);

/* Emit only errors */
dd_core_config_set_diagnostic_threshold(config, DD_DIAGNOSTIC_LEVEL_ERROR);
```

{% /tab %}
{% /tabs %}

**ハンドラー**は、メッセージが出力されたときの動作を制御します。SDK のメッセージを独自のログシステムに送るには、コールバックを指定します。メッセージ内の `text` フィールドはハンドラーの呼び出し中のみ有効なため、永続的に保存する場合はコピーします。

{% tabs %}
{% tab label="C++" %}

```cpp
config.SetDiagnosticHandler([&](const datadog::DiagnosticMessage& message) {
    my_logger.write(message.text);
});

// Pass nullptr to suppress all diagnostic output
config.SetDiagnosticHandler(nullptr);
```

{% /tab %}
{% tab label="C" %}

```c
void my_handler(const dd_diagnostic_message_t* message, void* userdata) {
    my_logger_t* logger = (my_logger_t*)userdata;
    my_logger_write(logger, message->text);
}

/* Wire up the handler and supply a context pointer */
dd_core_config_set_diagnostic_handler(config, my_handler);
dd_core_config_set_diagnostic_handler_userdata(config, &my_logger);

/* Pass NULL to suppress all diagnostic output */
dd_core_config_set_diagnostic_handler(config, NULL);
```

{% /tab %}
{% /tabs %}

## アプリケーションのストレージパス {% #application-storage-path %}

{% alert level="warning" %}
設定するストレージパスは、アプリケーション専用のディレクトリである必要があります。SDK は、そこに作成する `.datadog/` サブディレクトリを自身の管理下に置き、通常の動作中にその中のファイルを自由に作成・削除します。
{% /alert %}

`SetApplicationStoragePath` が呼び出されない場合、SDK はデフォルトで現在の作業ディレクトリを使用します。これは推奨されません。パスが明示的に設定されていない場合、SDK は起動時に診断警告を出力します。

現在の作業ディレクトリを使用して警告を抑制するには、`"."` を明示的に渡します: 

{% tabs %}
{% tab label="C++" %}

```cpp
// Recommended: use a dedicated directory owned by your application
config.SetApplicationStoragePath("/var/data/myapp");

// Accepted: explicitly use the current working directory
config.SetApplicationStoragePath(".");
```

{% /tab %}
{% tab label="C" %}

```c
/* Recommended: use a dedicated directory owned by your application */
dd_core_config_set_application_storage_path(config, "/var/data/myapp");

/* Accepted: explicitly use the current working directory */
dd_core_config_set_application_storage_path(config, ".");
```

{% /tab %}
{% /tabs %}

## SDK 構成リファレンス {% #sdk-configuration-reference %}

### 必須パラメータ{% #required-parameters %}

SDK を初期化するには、以下のパラメータが必要です。最初の 3 つは `CoreConfig` に渡され、`application_id` は `RumConfig` に渡されます。

| パラメータ | 説明 |
| --- | --- |
| `client_token` | RUM アプリケーションに関連付けられたクライアントトークン。|
| `service` | 統合サービスタグ付けに使用するアプリケーション名またはサービス名。|
| `env` | デプロイ環境 (`prod` や `staging` など)。|
| `application_id` | RUM アプリケーションの ID。|

### 追加パラメータ {% #additional-parameters %}

`CoreConfig` は、以下のオプションパラメータを受け入れます: 

| パラメータ | 説明 |
| --- | --- |
| `version` | リリース別のセッションのフィルタリングと、バージョン間のエラー率の追跡に使用するアプリケーションのバージョン文字列。`SetVersion()`で設定します。|
| `variant` | ビルドフレーバーまたは構成 (`free` や `pro` など)。すべてのイベントにメタデータとして添付されます。|
| `site` | 組織の Datadog データセンター。デフォルトは`us1`です。利用可能な値については、[Getting Started with Datadog Sites][4] を参照してください。|

### アップロードのチューニング {% #upload-tuning %}

これらのパラメータは、SDK がイベントデータをバッチ処理してアップロードする方法を制御します。デフォルト設定はほとんどのアプリケーションで適切に機能しますが、リソースが制限された環境に合わせる場合や、アップロードのレイテンシを調整する場合は変更します。

| パラメータ | オプション | デフォルト | 説明 |
| --- | --- | --- | --- |
| `batch_size` | `Small`、`Medium`、`Large` | `Medium` | イベントのバッチがアップロードの準備完了と見なされるまでの時間を制御します。バッチを小さくすると、より頻繁に小さな HTTP リクエストが発生し、バッチを大きくすると、より少ない大きなリクエストが発生します。|
| `upload_frequency` | `Frequent`、`Average`、`Rare` | `Average` | アップロードサイクルが開始される頻度を制御します。サイクルを頻繁に行うと、イベントが記録されてから Datadog に送信されるまでの時間が短縮されます。|
| `batch_processing_level` | `Low`、`Medium`、`High` | `Medium` | 1 回のアップロードサイクルで処理されるバッチの最大数。値を大きくするとスループットは向上しますが、HTTP リクエストがバースト的に発生する可能性があります。|

{% tabs %}
{% tab label="C++" %}

```cpp
config.SetBatchSize(datadog::BatchSize::Small);
config.SetUploadFrequency(datadog::UploadFrequency::Frequent);
config.SetBatchProcessingLevel(datadog::BatchProcessingLevel::High);
```

{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_batch_size(config, DD_BATCH_SIZE_SMALL);
dd_core_config_set_upload_frequency(config, DD_UPLOAD_FREQUENCY_FREQUENT);
dd_core_config_set_batch_processing_level(config, DD_BATCH_PROCESSING_LEVEL_HIGH);
```

{% /tab %}
{% /tabs %}

## RUM データのエンリッチ {% #enrich-rum-data %}

カスタムコンテキストやユーザー情報などを RUM イベントに追加するには、[Enrich RUM Data][5] を参照してください。

[1]: https://app.datadoghq.com/rum/application/create
[2]: /ja/real_user_monitoring/setup/install/?platform=cpp
[3]: /ja/real_user_monitoring/track_critical_operations/
[4]: /ja/getting_started/site/
[5]: /ja/real_user_monitoring/enrich_rum_data/
