<!--
This partial contains instructions for enabling RUM with the C++ SDK.
-->

[C++ SDK を初期化](/real_user_monitoring/setup/install/)した後、RUM 機能を登録し、`Start()`を呼び出して RUM モジュールを有効にし、データの送信を開始します: 

{% tabs %}
{% tab label="C++" %}

```cpp
// Configure and register RUM
datadog::RumConfig rum_config("<rum_application_id>");
auto rum = datadog::Rum::Register(core, rum_config);

// Start the core to begin collecting and uploading data
core->Start();
```
{% /tab %}
{% tab label="C" %}

```c
/* Configure and register RUM */
dd_rum_config_t* rum_config = dd_rum_config_create("<rum_application_id>");
dd_rum_t* rum = dd_rum_init(core, rum_config);

/* RUM keeps its own copy of the config, so destroy the config after registering RUM */
dd_rum_config_destroy(rum_config);

/* Start the core to begin collecting and uploading data */
dd_core_start(core);
```

**注**: C API では明示的なクリーンアップが必要です: 

```c
/* Free all resources when finished */
dd_rum_destroy(rum);
dd_core_destroy(core);
```
{% /tab %}
{% /tabs %}

C++ SDK は、アプリケーションを自動的に計測しません。RUM が登録されたら、RUM API を使用してビュー、アクション、リソース、およびエラーを記録します。

### 診断出力を確認する{% #check-diagnostic-output %}

デフォルトでは、SDK は診断用の警告とエラーを `stderr` に記録します。SDK がデータを送信していることを確認するには、`CoreConfig` でこの出力の詳細レベルを上げます: 

{% tabs %}
{% tab label="C++" %}

```cpp
config.SetDiagnosticThreshold(datadog::DiagnosticLevel::Debug);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_diagnostic_threshold(config, DD_DIAGNOSTIC_LEVEL_DEBUG);
```
{% /tab %}
{% /tabs %}

SDK が正しく設定され、追跡の同意が得られると、定期的なコンソール出力が表示されるはずです。このような出力は、SDK がデータをアップロードしていることを示しています: 

```
[DATADOG DEBUG] Initiating HTTP request
[DATADOG DEBUG] Batch upload OK; will delete and continue this upload cycle
[DATADOG STATUS] Upload cycle finished with all uploads successful
[DATADOG DEBUG] Scheduled next upload cycle for feature
```

**注**: Release 用にビルドする前に、診断しきい値の変更を元に戻します。診断ログの詳細については、[高度な構成][1] を参照します。

[1]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp#diagnostic-logging
