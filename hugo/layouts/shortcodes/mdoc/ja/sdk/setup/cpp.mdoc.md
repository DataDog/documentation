<!--
This partial contains setup instructions for the C++ SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

このページでは、Datadog C++ SDK を使用して C++ アプリケーションをインストルメント化する方法を説明します。

C++ SDK は、[リアルユーザーモニタリング (RUM)][1]、[エラートラッキング][6]、[プロダクトアナリティクス][7]をサポートしています。

## 前提条件 {% #prerequisites %}

開始する前に、以下が必要です。

- RUM またはエラートラッキングが有効になっている Datadog アカウント
- C++17 互換のコンパイラ
- CMake を使用する場合: CMake 3.21 以降で定義されたプロジェクト

## セットアップ {% #setup %}

{% stepper level="h3" %}

{% step title="依存関係の追加" %}

SDK のパブリックヘッダーをプロジェクトのインクルードパスに追加し、SDK をリンカーの依存関係として追加します。

{% tabs %}
{% tab label="CMake (FetchContent)" %}

CMake の `FetchContent` モジュールを使用すると、SDK のソースコードをダウンロードしてビルドでき、バイナリ互換性が保証され、ビルド構成を完全に制御できます。

プロジェクトの `CMakeLists.txt` で、CMake の `FetchContent` モジュールを使用して、プロジェクトの一部として SDK をダウンロードしてビルドします。

```cmake
include(FetchContent)
FetchContent_Declare(
    Datadog
    GIT_REPOSITORY https://github.com/DataDog/dd-sdk-cpp.git
    GIT_TAG        <version>
)
FetchContent_MakeAvailable(Datadog)
```

`<version>` を SDK の [GitHub Releases][2] にあるリリースタグ(例: `0.3.0`)に置き換えるか、選択したリリースの完全なコミット SHA を使用します。

アプリケーションの依存関係として SDK を追加するには、その CMake ターゲットを `datadog_enable()` に渡します。

```cmake
datadog_enable(my-app)
```

CMake の設定の詳細については、[高度なビルド構成][3]を参照してください。

{% /tab %}
{% tab label="CMake (find_package)" %}

CMake を使用してアプリケーションをビルドし、ビルド済みの SDK バイナリを使用したい場合は、CMake の `find_package()` コマンドを使用します。

1. SDK の [GitHub Releases][2] からプラットフォーム用のリリースアーカイブをダウンロードし、プロジェクト内のディレクトリ(例: `external/datadog-sdk/`)に展開します。

2. プロジェクトの `CMakeLists.txt` で、そのディレクトリを `CMAKE_PREFIX_PATH` に追加し、`find_package` を呼び出します。

```cmake
list(APPEND CMAKE_PREFIX_PATH external/datadog-sdk)
find_package(Datadog REQUIRED)
```

アプリケーションの依存関係として SDK を追加するには、その CMake ターゲットを `datadog_enable()` に渡します。

```cmake
datadog_enable(my-app)
```

CMake の設定の詳細については、[高度なビルド構成][3]を参照してください。

{% /tab %}
{% tab label="その他のビルドシステム" %}

CMake を使用していない場合は、ビルド済みバイナリをダウンロードするか、CMake を使用してソースから SDK をビルドします。次に、コンパイラとリンカーが適切なヘッダーとライブラリを参照するように設定します。例えば、`Makefile` では以下のようになります。

```makefile
INCLUDES = -Iexternal/datadog-sdk/include
LDFLAGS  = -Lexternal/datadog-sdk/lib
LDLIBS   = -lddsdkcpp -lcurl -luuid
```

<!--CRASHPAD--
If your SDK build uses Crashpad, you'll also need to ensure that the `crashpad_handler` executable is deployed alongside your application.
--CRASHPAD-->

ビルド構成の詳細については、[高度なビルド構成][3]を参照してください。

{% /tab %}
{% /tabs %}

{% /step %}

{% step title="SDK の初期化" %}

アプリケーションコードに、適切な SDK ヘッダーをインクルードします。

{% tabs %}
{% tab label="C++" %}

```cpp
#include "datadog.hpp"
```
{% /tab %}
{% tab label="C" %}

```c
#include "datadog.h"
```
{% /tab %}
{% /tabs %}

次に、アプリケーションの起動シーケンスのできるだけ早い段階で、RUM アプリケーションを識別する設定情報を使用して `Core` を初期化します。

{% tabs %}
{% tab label="C++" %}

```cpp
// Configure the SDK with your client token and unified service tagging values
datadog::CoreConfig config("<client_token>", "<service>", "<env>");

// Provide the SDK with the path to a storage directory owned by your application
config.SetApplicationStoragePath("<app-storage-dir>");

// Create the core with your initial tracking consent value
auto core = datadog::Core::Create(config, datadog::TrackingConsent::Granted);
```
{% /tab %}
{% tab label="C" %}

```c
/* Configure the SDK with your client token and unified service tagging values */
dd_core_config_t* config = dd_core_config_create("<client_token>", "<service>", "<env>");

/* Provide the SDK with the path to a storage directory owned by your application */
dd_core_config_set_application_storage_path(config, "<app-storage-dir>");

/* Create the core with your initial tracking consent value */
dd_core_t* core = dd_core_create(config, DD_TRACKING_CONSENT_GRANTED);

/* The core keeps its own copy of the config, so destroy the config after creating the core */
dd_core_config_destroy(config);
```

**注**: C API では明示的なクリーンアップが必要です。

```c
/* Free all resources held by the core when finished */
dd_core_destroy(core);
```
{% /tab %}
{% /tabs %}

<!-- Begin duplicated sections for site values -->

<!-- We can't use region-param in code snippets here because Cdocs outputs a UUID placeholder which Chroma fragments into multiple spans, preventing browser-side JS from performing string replacement. -->

<!-- us1 is the default; it doesn't need a "Configure Datadog site" section -->

{% site-region region="us3" %}
#### Datadog サイトの設定 {% #configure-datadog-site %}
`SetSite` を使用して、SDK に Datadog サイトを設定します。
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::us3);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_US3);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us5" %}
#### Datadog サイトの設定 {% #configure-datadog-site-1 %}
`SetSite` を使用して、SDK に Datadog サイトを設定します。
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::us5);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_US5);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="eu" %}
#### Datadog サイトの設定 {% #configure-datadog-site-2 %}
`SetSite` を使用して、SDK に Datadog サイトを設定します。
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::eu1);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_EU1);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap1" %}
#### Datadog サイトの設定 {% #configure-datadog-site-3 %}
`SetSite` を使用して、SDK に Datadog サイトを設定します。
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::ap1);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_AP1);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap2" %}
#### Datadog サイトの設定 {% #configure-datadog-site-4 %}
`SetSite` を使用して、SDK に Datadog サイトを設定します。
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::ap2);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_AP2);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov" %}
#### Datadog サイトの設定 {% #configure-datadog-site-5 %}
`SetSite` を使用して、SDK に Datadog サイトを設定します。
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::us1_fed);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_US1_FED);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov2" %}
#### Datadog サイトの設定 {% #configure-datadog-site-6 %}
`SetSite` を使用して、SDK に Datadog サイトを設定します。
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::us2_fed);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_US2_FED);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

<!-- End duplicated sections for site values -->

#### アプリケーションのストレージパスの設定 {% #configure-an-application-storage-path %}

SDK には、アプリケーション専用の既存ディレクトリを指定するストレージパスが必要です。SDK はそのディレクトリ内に `.datadog/` サブディレクトリを作成し、すべての一時ファイルをそこに保存します。

#### その他のオプション{% #other-options %}

その他の SDK 設定オプションについては、[Advanced Configuration][5]を参照してください。

`SetSessionSampleRate` を使用してセッションのサンプリングレートを調整できますが、Datadog では保持するデータ量の制御に [retention filters][8] を使用することを推奨しています。詳細については、[Manage Sessions][9]を参照してください。

{% /step %}

{% step title="トラッキング同意の設定(GDPR 準拠)" %}

GDPR に準拠するため、SDK は初期化時にトラッキング同意の値を必要とします。アプリケーションでは、この値を以下のいずれかに設定できます。

1. `Pending`: SDK はデータの収集とローカルへの保存を開始しますが、Datadog には送信しません。
2. `Granted`: SDK は、保留中のすべてのデータと今後のデータを Datadog に送信します。
3. `NotGranted`: SDK は、保留中のすべてのデータを削除し、それ以降のデータを収集しません。

トラッキング同意の値は、Core が存在する限り、いつでも更新できます。

{% tabs %}
{% tab label="C++" %}

```cpp
core->SetTrackingConsent(datadog::TrackingConsent::Pending);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_set_tracking_consent(core, DD_TRACKING_CONSENT_PENDING);
```
{% /tab %}
{% /tabs %}

{% /step %}

{% step title="RUM の有効化とデータ送信の開始" %}

コアの設定後、RUM 機能を登録し、コアを開始します。手順については、[Enable the Datadog RUM Module][4]を参照してください。

{% /step %}

{% /stepper %}

[1]: /ja/real_user_monitoring/
[2]: https://github.com/DataDog/dd-sdk-cpp/releases
[3]: /ja/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration
[4]: /ja/real_user_monitoring/setup/enable_rum/?platform=cpp
[5]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp
[6]: /ja/error_tracking/
[7]: /ja/product_analytics/
[8]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[9]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=cpp
