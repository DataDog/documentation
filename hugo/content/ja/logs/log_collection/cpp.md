---
description: Datadog C++ SDK を使用して、C および C++ アプリケーションからログを収集します。
further_reading:
- link: https://github.com/DataDog/dd-sdk-cpp
  tag: ソースコード
  text: dd-sdk-cpp のソースコード
- link: logs/explorer
  tag: ドキュメント
  text: ログの調査方法を学ぶ
site_support_id: cpp_log_collection
title: C / C++ ログ収集
---
## 概要 {#overview}

[Datadog の `dd-sdk-cpp` ライブラリ][1]を使用して、C および C++ アプリケーションから Datadog にログを送信し、以下の機能を利用します。

* JSON 形式のログをネイティブに Datadog へ送信します。
* 送信される各ログにカスタム属性を追加します。
* 実際のクライアント IP アドレスを記録します。
* 自動一括送信により、ネットワークの使用を最適化します。

## セットアップ {#setup}

1. ビルドシステムで C++ SDK を依存関係として宣言し、追加します。

{{< tabs >}}
{{% tab "CMake (FetchContent)" %}}

CMake の `FetchContent` モジュールを使用すると、ソースから SDK がダウンロードおよびビルドされるため、バイナリの互換性が保証され、ビルド構成を完全に制御できます。

プロジェクトの `CMakeLists.txt` で、CMake の `FetchContent` モジュールを使用して、プロジェクトの一部として SDK をダウンロードおよびビルドします: 

```cmake
include(FetchContent)
FetchContent_Declare(
    Datadog
    GIT_REPOSITORY https://github.com/DataDog/dd-sdk-cpp.git
    GIT_TAG        <version>
)
FetchContent_MakeAvailable(Datadog)
```

`<version>` を SDK の [GitHub Releases][4] にあるリリースタグ (例: `0.3.0`) に置き換えるか、選択したリリースの完全なコミット SHA を使用します。

アプリケーションの依存関係として SDK を追加するには、その CMake ターゲットを `datadog_enable()` に渡します: 

```cmake
datadog_enable(my-app)
```

CMake のセットアップの詳細については、[高度なビルド構成][5]を参照します。

[4]: https://github.com/DataDog/dd-sdk-cpp/releases
[5]: /ja/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration

{{% /tab %}}
{{% tab "CMake (find_package)" %}}

CMake を使用しているが、プリコンパイル済みの SDK バイナリを希望する場合は、CMake の `find_package()` コマンドを使用します。

- SDK の [GitHub Releases][4] からプラットフォーム用のリリースアーカイブをダウンロードし、プロジェクト内のディレクトリ (例: `external/datadog-sdk/`) に展開します。
- `CMakeLists.txt` で、そのディレクトリを `CMAKE_PREFIX_PATH` に追加し、`find_package` を呼び出します: 

```cmake
list(APPEND CMAKE_PREFIX_PATH external/datadog-sdk)
find_package(Datadog REQUIRED)
```

SDK をアプリケーションの依存関係として追加するには、その CMake ターゲットを `datadog_enable()` に渡します: 

```cmake
datadog_enable(my-app)
```

CMake のセットアップの詳細については、[高度なビルド構成][5]を参照します。

[4]: https://github.com/DataDog/dd-sdk-cpp/releases
[5]: /ja/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration

{{% /tab %}}
{{% tab "その他のビルドシステム" %}}

CMake を使用していない場合は、プリコンパイル済みのバイナリをダウンロードするか、ソースから SDK をビルドします。次に、コンパイラとリンカーに適切なヘッダーとライブラリを指定します。例えば、`Makefile`では以下のようになります。

```makefile
INCLUDES = -Iexternal/datadog-sdk/include
LDFLAGS  = -Lexternal/datadog-sdk/lib
LDLIBS   = -lddsdkcpp -lcurl -luuid
```

ビルド構成の詳細については、[高度なビルド構成][5]を参照します。

[5]: /ja/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration

{{% /tab %}}
{{< /tabs >}}

2. アプリケーションコンテキストと [Datadog クライアントトークン][2]を使用して、Datadog SDK を初期化します。セキュリティ上の理由から、クライアントトークンを使用する必要があります: [Datadog API キー][3]はアプリケーションのバイナリ内でクライアント側に公開されてしまうため、`dd-sdk-cpp` ライブラリの設定には使用できません。

クライアントトークンの設定について詳しくは、[クライアントトークンのドキュメント][2]を参照します。

アプリケーションコードに、適切な SDK ヘッダーをインクルードします: 

{{< tabs >}}
{{% tab "C++" %}}

```cpp
#include "datadog.hpp"
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
#include "datadog.h"
```
{{% /tab %}}
{{< /tabs >}}

アプリケーションの起動シーケンスのなるべく早い段階で、`Core` を作成します: 

{{< tabs >}}
{{% tab "C++" %}}

```cpp
datadog::CoreConfig config("<client_token>", "<service>", "<env>");
config.SetApplicationStoragePath("<app-storage-dir>");
auto core = datadog::Core::Create(config, datadog::TrackingConsent::Granted);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_t* config = dd_core_config_create("<client_token>", "<service>", "<env>");
dd_core_config_set_application_storage_path(config, "<app-storage-dir>");
dd_core_t* core = dd_core_create(config, DD_TRACKING_CONSENT_GRANTED);

/* The core keeps its own copy of the config, so destroy the config after creating the core */
dd_core_config_destroy(config);
```

C API では、明示的なクリーンアップが必要です。

```c
/* Free all resources held by the core when finished */
dd_core_destroy(core);
```
{{% /tab %}}
{{< /tabs >}}

{{< site-region region="us3" >}}
#### Datadog サイト の設定{#configure-datadog-site}

`SetSite` を使用して、SDK に Datadog サイトを設定します。

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::us3);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_US3);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="us5" >}}
#### Datadog サイト の設定{#configure-datadog-site-1}

`SetSite` を使用して、SDK に Datadog サイトを設定します。

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::us5);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_US5);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="eu" >}}
#### Datadog サイト の設定{#configure-datadog-site-2}

`SetSite` を使用して、SDK に Datadog サイトを設定します。

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::eu1);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_EU1);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap1" >}}
#### Datadog サイト の設定{#configure-datadog-site-3}

`SetSite` を使用して、SDK に Datadog サイトを設定します。

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::ap1);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_AP1);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap2" >}}
#### Datadog サイト の設定{#configure-datadog-site-4}

`SetSite` を使用して、SDK に Datadog サイトを設定します。

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::ap2);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_AP2);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov" >}}
#### Datadog サイト の設定{#configure-datadog-site-5}

`SetSite` を使用して、SDK に Datadog サイトを設定します。

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::us1_fed);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_US1_FED);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov2" >}}
#### Datadog サイト の設定{#configure-datadog-site-6}

`SetSite` を使用して、SDK に Datadog サイトを設定します。

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::us2_fed);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_US2_FED);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

`<app-storage-dir>` は、アプリケーション専用の既存のディレクトリである必要があります。SDK は、その中に `.datadog/` サブディレクトリを作成し、すべての一時データを保存します。

GDPR(一般データ保護規則)への準拠のため、SDK は初期化時にトラッキング同意値を必要とします。トラッキング同意には、以下のいずれかの値を指定できます: 

- `Pending`: SDK はデータの収集とローカルへの保存を開始しますが、Datadog には送信しません。SDK は、保存されたデータの取り扱いを決定するために、新しいトラッキング同意値を待機します。
- `Granted`: SDK は、保留中のすべてのデータと今後収集されるすべてのデータを Datadog に送信します。
- `NotGranted`: SDK は、保留中のすべてのデータを削除し、それ以降のデータ収集を行いません。

SDK の初期化後にトラッキング同意値を更新するには: 

{{< tabs >}}
{{% tab "C++" %}}

```cpp
core->SetTrackingConsent(datadog::TrackingConsent::Pending);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_set_tracking_consent(core, DD_TRACKING_CONSENT_PENDING);
```
{{% /tab %}}
{{< /tabs >}}

その他の SDK 設定オプションについては、[高度な設定][6]を参照します。

3. ロギング機能を有効にし、SDK を起動します: 

{{< tabs >}}
{{% tab "C++" %}}

```cpp
auto logging = datadog::Logging::Register(core);
core->Start();
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logging_t* logging = dd_logging_init(core);
dd_core_start(core);
```

C API では、明示的なクリーンアップが必要です。

```c
/* Free all resources when finished */
dd_logging_destroy(logging);
dd_core_destroy(core);
```
{{% /tab %}}
{{< /tabs >}}

4. `Logger` を作成して設定します: 

{{< tabs >}}
{{% tab "C++" %}}

```cpp
auto logger = logging->CreateLogger(
    datadog::LoggerConfig()
        .SetName("<logger_name>")
        .SetRemoteLogThreshold(datadog::LogLevel::Info)
);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_config_t* logger_config = dd_logger_config_create();
dd_logger_config_set_name(logger_config, "<logger_name>");
dd_logger_config_set_remote_log_threshold(logger_config, DD_LOG_LEVEL_INFO);
dd_logger_t* logger = dd_logger_create(logging, logger_config);

/* The logger keeps its own copy of the config, so destroy the config after creating the logger */
dd_logger_config_destroy(logger_config);
```

C API では、明示的なクリーンアップが必要です。

```c
/* Free the logger when finished */
dd_logger_destroy(logger);
```
{{% /tab %}}
{{< /tabs >}}

5. 以下のいずれかのメソッドを使用して、カスタムログエントリを Datadog に送信します: 

{{< tabs >}}
{{% tab "C++" %}}

```cpp
logger->Debug("A debug message.");
logger->Info("Some relevant information.");
logger->Notice("Have you noticed?");
logger->Warn("An important warning.");
logger->Error("An error occurred!");
logger->Critical("Something critical happened!");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_debug(logger, "A debug message.", NULL, NULL);
dd_logger_info(logger, "Some relevant information.", NULL, NULL);
dd_logger_notice(logger, "Have you noticed?", NULL, NULL);
dd_logger_warn(logger, "An important warning.", NULL, NULL);
dd_logger_error(logger, "An error occurred!", NULL, NULL);
dd_logger_critical(logger, "Something critical happened!", NULL, NULL);
```
{{% /tab %}}
{{< /tabs >}}

6. (オプション) `LogError` を使用して、ログエントリにエラーコンテキストを添付します。これは、キャッチされたエラーや例外を診断メッセージと一緒に記録する場合に便利です。`LogError` には、`message`、`kind`、`stack` という 3 つのオプションフィールドがあります。

{{< tabs >}}
{{% tab "C++" %}}

```cpp
datadog::LogError err;
err.message = "connection timed out";
err.kind    = "NetworkError";
err.stack   = "<stack trace>";
logger->Error("Failed to fetch config", err);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_log_error_t err = {0};
err.message = "connection timed out";
err.kind    = "NetworkError";
err.stack   = "<stack trace>";
dd_logger_error(logger, "Failed to fetch config", &err, NULL);
```

すべての `dd_log_error_t` フィールドはオプションです。使用しないフィールドは `NULL` に設定します。
{{% /tab %}}
{{< /tabs >}}

7. (オプション) ログメッセージと一緒に属性を指定して、出力されるログにコンテキストを追加します。属性はオブジェクトとして渡す必要があり、名前が付いた各プロパティは生成されるログイベントに含まれます。

{{< tabs >}}
{{% tab "C++" %}}

```cpp
datadog::Attribute attrs = datadog::Attribute::Object(1);
attrs.SetObjectProperty("context", datadog::Attribute::String("onboarding flow"));
logger->Info("Clicked OK", {}, attrs);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_attribute_t attrs = dd_attribute_object(1);
dd_attribute_t context = dd_attribute_string("onboarding flow");
dd_attribute_object_property_set(&attrs, "context", &context);
dd_attribute_free(&context);

dd_logger_info(logger, "Clicked OK", NULL, &attrs);
dd_attribute_free(&attrs);
```
{{% /tab %}}
{{< /tabs >}}

## 高度なログ記録 {#advanced-logging}

### ロガーの初期化 {#logger-initialization}

ロガーを作成する際は、`LoggerConfig` の以下のメソッドを使用できます: 

| メソッド | 説明 |
|--------|-------------|
| `SetName()` | このロガーからのすべてのログに添付される `logger.name` 属性の値。|
| `SetService()` | このロガーの `service` [標準属性][7]を上書きします。SDK 初期化時に設定されたサービスがデフォルトになります。|
| `SetRemoteLogThreshold()` | Datadog に送信される最小ログレベル。このレベルを下回るログは破棄されます。|
| `SetRemoteSampleRate()` | アップロードするログイベントの割合 (0.0-100.0; デフォルト: 100.0)。|
| `SetEnrichWithRumContext()` | アクティブな RUM(リアルユーザーモニタリング)ビューとセッションコンテキストを各ログイベントに添付します (デフォルト: `true`)。|

### グローバル設定 {#global-configuration}

特定のロガーから送信されるすべてのログにタグや属性を追加または削除するには、以下のメソッドを使用します。

#### グローバルタグ {#global-tags}

##### タグの追加 {#add-tags}

特定のロガーから送信されるすべてのログにタグを追加するには、`AddTag` を使用します: 

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This adds a tag "build_type:release"
logger->AddTag("build_type", "release");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_add_tag_kv(logger, "build_type", "release");
```
{{% /tab %}}
{{< /tabs >}}

`<TAG_VALUE>` は `String` である必要があります。詳細については、[タグの使用開始][8] を参照してください。

##### タグの削除 {#remove-tags}

特定のロガーから送信されるログから、指定されたキーを持つすべてのタグを削除するには、`RemoveTagsWithKey` を使用します。

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This removes all tags with key "build_type"
logger->RemoveTagsWithKey("build_type");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_remove_tags_with_key(logger, "build_type");
```
{{% /tab %}}
{{< /tabs >}}

#### グローバル属性 {#global-attributes}

##### 属性の追加 {#add-attributes}

`AddAttribute` を使用して、特定のロガーから送信されるすべてのログに永続的な属性を追加します。

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This adds an attribute "version_code" with an integer value for this logger instance.
logger->AddAttribute("version_code", datadog::Attribute::Int(42));
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_attribute_t ver = dd_attribute_int(42);
dd_logger_add_attribute(logger, "version_code", &ver);
dd_attribute_free(&ver);
```
{{% /tab %}}
{{< /tabs >}}

属性は、`Logging` 機能オブジェクトで `AddAttribute` を呼び出すことにより、すべてのロガーインスタンスにグローバルに追加することもできます。

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This adds an attribute "version_name" with a string value in all logger instances.
logging->AddAttribute("version_name", datadog::Attribute::String("1.2.3"));
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_attribute_t ver = dd_attribute_string("1.2.3");
dd_logging_add_attribute(logging, "version_name", &ver);
dd_attribute_free(&ver);
```
{{% /tab %}}
{{< /tabs >}}

`<ATTRIBUTE_VALUE>` には、文字列、整数、倍精度浮動小数点数、ブール値、ネストされたオブジェクト、配列のいずれかの `Attribute` 型を指定できます。

##### 属性の削除 {#remove-attributes}

`RemoveAttribute` を使用して、特定のロガーからの今後のログへの属性の付加を停止します。

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This removes the attribute "version_code" from all further logs sent from this logger instance.
logger->RemoveAttribute("version_code");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_remove_attribute(logger, "version_code");
```
{{% /tab %}}
{{< /tabs >}}

すべてのロガーインスタンスからグローバル属性を削除するには、次のようにします。

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This removes the attribute "version_name" from all further logs sent from all logger instances.
logging->RemoveAttribute("version_name");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logging_remove_attribute(logging, "version_name");
```
{{% /tab %}}
{{< /tabs >}}

## バッチ収集 {#batch-collection}

すべてのログはローカルデバイスにバッチ単位で保存され、SDK(ソフトウェア開発キット) は HTTP(ハイパーテキスト転送プロトコル) 経由でデータのバッチのアップロードを定期的に試みます。ネットワークが利用できない場合やアップロードが失敗した場合、バッチは正常に送信できるようになるまで保持されます。

SDK のディスク使用量を制限するため、ディスク上のデータは古くなると自動的に破棄されます。

データは Datadog にアップロードされる前に、設定したアプリケーションストレージディレクトリにクリアテキストで保存されます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-cpp
[2]: /ja/account_management/api-app-keys/#client-tokens
[3]: /ja/account_management/api-app-keys/#api-keys
[4]: https://github.com/DataDog/dd-sdk-cpp/releases
[5]: /ja/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration
[6]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp
[7]: /ja/logs/log_configuration/attributes_naming_convention/
[8]: /ja/getting_started/tagging/