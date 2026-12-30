## 自動エラー報告 {% #automated-error-reporting %}

クラッシュ(Linux/macOS での `SIGSEGV`/`SIGABRT`、または Windows での構造化例外など)を報告するには、コアを開始する前に `CrashReporting` 機能を登録します。

{% tabs %}
{% tab label="C++" %}

```cpp
#include "datadog.hpp"

datadog::CoreConfig config("<client_token>", "<service_name>", "<environment>");
auto core = datadog::Core::Create(config, datadog::TrackingConsent::Granted);
auto crash_reporting = datadog::CrashReporting::Register(core);

datadog::RumConfig rum_config("<rum_application_id>");
auto rum = datadog::Rum::Register(core, rum_config);

core->Start();
```
{% /tab %}
{% tab label="C (FFI)" %}

```c
#include "datadog.h"

dd_core_config_t* config =
    dd_core_config_create("<client_token>", "<service_name>", "<environment>");
dd_core_t* core = dd_core_create(config, DD_TRACKING_CONSENT_GRANTED);
dd_core_config_destroy(config);
dd_crash_reporting_t* crash_reporting = dd_crash_reporting_init(core, NULL);

dd_rum_config_t* rum_config = dd_rum_config_create("<rum_application_id>");
dd_rum_t* rum = dd_rum_init(core, rum_config);
dd_rum_config_destroy(rum_config);

dd_core_start(core);
```
{% /tab %}
{% /tabs %}

### クラッシュ報告モード {% #crash-reporting-modes %}

クラッシュ報告モードは、ビルド時に`DD_CRASH_MODE` CMake変数を使用して設定されます。

#### インプロセス(デフォルト) {% #in-process-default %}

デフォルトモードの `inprocess` は、クラッシュしたスレッドのスタックトレースをキャプチャし、次回の起動時にアップロードするためにローカルに保存します。

```cmake
set(DD_CRASH_MODE "inprocess" CACHE STRING "")
```

Linux および macOS で正確なスタックトレースを取得するには、`-fno-omit-frame-pointer` を使用してアプリケーションをコンパイルします。インプロセスハンドラーはフレームポインターを使用してコールスタックを走査するため、このフラグがないとスタックトレースが不完全または不正確になる可能性があります。

#### 無効(noop) {% #disabled-noop %}

コードから API 呼び出しを削除せずにクラッシュ報告を完全に無効にするには、`DD_CRASH_MODE` を `noop` に設定します。

```cmake
set(DD_CRASH_MODE "noop" CACHE STRING "")
```

## 手動エラー報告 {% #manual-error-reporting %}

`AddError`を使用して、現在のビューのコンテキストでカスタムエラーを報告します。`source` フィールドはエラーの発生元を分類します。アプリケーションコードのバグには `Source`、接続の問題には `Network`、その他すべてを対象とする汎用的な分類には `Custom` を使用します。`type`および`stack_trace`パラメーターはオプションです。

{% tabs %}
{% tab label="C++" %}

```cpp
rum->AddError(datadog::RumErrorSource::Source,
              "Failed to deserialize save data",
              "SerializationError");
```

{% /tab %}
{% tab label="C" %}

```c
dd_rum_add_error(rum, DD_RUM_ERROR_SOURCE_SOURCE,
                 "Failed to deserialize save data",
                 "SerializationError", NULL, NULL);
```

{% /tab %}
{% /tabs %}

収集される属性については、[収集されるデータ][1]を参照してください。

## デバッグシンボルをアップロードして難読化解除されたスタックトレースを取得する {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

クラッシュレポートには生のメモリアドレスが含まれています。人間が読める形式の関数名と行番号を取得するには、アプリケーションのビルドで生成されたデバッグシンボルを Datadog にアップロードします。

1. デバッグシンボルを有効にしてアプリケーションをビルドします。
2. [{% ui %}[RUM Debug Symbols](RUM デバッグシンボル){% /ui %}][2] ページに表示されるアプリ内の手順に従い、配布する各ビルドのシンボルファイルをアップロードします。
3. アップロード後、Datadog は受信したクラッシュレポートと対応するシンボルを自動的に照合します。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=cpp#error
[2]: https://app.datadoghq.com/source-code/setup/rum
