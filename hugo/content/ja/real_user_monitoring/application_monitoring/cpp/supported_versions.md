---
description: Datadog C++ SDK でサポートされているコンパイラ、オペレーティングシステム、アーキテクチャ。
further_reading:
- link: /real_user_monitoring/application_monitoring/cpp/advanced_configuration/
  tag: ドキュメント
  text: RUM C / C++ 高度な設定
- link: https://github.com/DataDog/dd-sdk-cpp
  tag: ソースコード
  text: dd-sdk-cpp のソースコード
- link: /real_user_monitoring
  tag: ドキュメント
  text: RUM データの探索方法を学ぶ
title: C / C++ モニタリングのサポート対象バージョン
---
## 概要 {#overview}

Datadog C++ SDK は、Linux、macOS、Windows 上のネイティブ C および C++ アプリケーションをサポートしています。SDK のビルドは、さまざまなコンパイラツールチェーンと 64 ビット CPU (中央処理装置) アーキテクチャでテストされています。

この SDK は CMake でビルドされ、CMake 3.21 以降との統合が公式にサポートされています。他のビルドシステムを使用するアプリケーションは、コンパイル済みの SDK バイナリに直接リンクできます。

## コンパイラのサポート {#compiler-support}

C++ SDK のビルドは、以下のオペレーティングシステム、コンパイラ、アーキテクチャで公式にテストされています: 

| プラットフォーム | コンパイラツールチェーン | ビルド環境 |
|----------|------------------------------------|-----------------------------------------|
| Linux | GCC 11、GCC 13、Clang 15、Clang 20 | Ubuntu 22.04 (x86_64) |
| macOS    | AppleClang 15 (Xcode 15.3)         | macOS 14 Sonoma (arm64)                 |
| Windows | MSVC 2022 (v17.14, toolset v143) | Windows Server 2022 (x86_64) |

C++17 をサポートする他のコンパイラでも動作すると考えられますが、CI (継続的インテグレーション) での公式な検証は行われていません。

C API (アプリケーションプログラミングインターフェース) は C99 と互換性があり、C++ 言語をサポートしないアプリケーションでも使用できます。

## 依存関係 {#dependencies}

サードパーティコンポーネントの全リストは、SDK リポジトリの [`LICENSE-3rdparty.csv`][2] を参照します。

### libcurl {#libcurl}

SDK は HTTP (ハイパーテキスト転送プロトコル) 転送に libcurl を使用します。Linux と macOS では、SDK はデフォルトでシステムが提供する libcurl にリンクします。デフォルトの動作を変更して静的にビルドした libcurl をバンドルするには、CMake オプション `DD_HTTP_USE_SYSTEM_LIBCURL=OFF` を設定します。Windows では、libcurl は SDK ビルドの一部として常にソースからビルドされます。

<!--CRASHPAD--
### Crashpad 

When built with `DD_CRASH_MODE=crashpad`, the SDK's Crash Reporting functionality uses Crashpad, and a crashpad handler executable must be included with your application. See [Crash Reporting][3] for more details.
--CRASHPAD-->

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/setup/install/?platform=cpp
[2]: https://github.com/DataDog/dd-sdk-cpp/blob/main/LICENSE-3rdparty.csv
[3]: /ja/real_user_monitoring/application_monitoring/cpp/error_tracking