---
description: C および C++ アプリケーションの Error Tracking をセットアップします。
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: ドキュメント
  text: Error Tracking を開始する
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer/
  tag: ドキュメント
  text: Explorer で Error Tracking データを可視化する
- link: https://www.datadoghq.com/blog/monitor-native-apps-datadog-rum/
  tag: ブログ
  text: Datadog RUM で C および C++ アプリケーションを監視する
title: C / C++ のクラッシュレポートと Error Tracking
---
## 概要 {#overview}

C および C++ アプリケーションのクラッシュレポートを有効にして、[Error Tracking][1] でクラッシュを検出し、トリアージとデバッグを行います。Linux および macOS では、C++ SDK は未処理のシグナル(`SIGSEGV` や `SIGABRT` など)をキャプチャします。Windowsでは、未処理の構造化例外をキャプチャします。いずれの場合も、SDK はクラッシュしたスレッドのスタックトレースを含むクラッシュレポートをローカルに保存し、次回のアプリケーション起動時にアップロードします。

クラッシュレポートは [Error Tracking][1] に表示され、重複排除およびグループ化されてイシューにまとめられるため、最も影響の大きいクラッシュの優先順位付けと解決に役立ちます。

## セットアップ {#setup}

RUM C++ SDK をまだセットアップしていない場合は、[アプリ内のセットアップ手順][2] に従うか、[RUM C++ セットアップドキュメント][3] を参照します。

クラッシュレポートを有効にするには、[エラーとクラッシュの追跡][6] を参照します。

### クラッシュレポートモード {#crash-reporting-modes}

クラッシュレポートモードは、ビルド時に `DD_CRASH_MODE` CMake 変数を使用して設定します。

#### インプロセス(デフォルト) {#in-process-default}

デフォルトモードである `inprocess` は、クラッシュしたスレッドのスタックトレースをキャプチャし、次回の起動時にアップロードするためにローカルに保存します:

```cmake
set(DD_CRASH_MODE "inprocess" CACHE STRING "")
```

Linux および macOS で正確なスタックトレースを取得するには、`-fno-omit-frame-pointer` を使用してアプリケーションをコンパイルします。インプロセスハンドラーはフレームポインターを使用してコールスタックを走査しますが、このフラグがないと、スタックトレースが不完全または不正確になる可能性があります。

<!--CRASHPAD--
#### Crashpad {#crashpad}

Crashpad は、インプロセスハンドラーよりも堅牢なクラッシュキャプチャを提供するアウトオブプロセス型のクラッシュハンドラーです。別の実行可能ファイルとして動作するため、スタックオーバーフローやヒープ破損など、インプロセスハンドラーでは報告できないクラッシュも報告できます。

Crashpad には C++20 が必要であり(デフォルトの `inprocess` モードは C++17 のみを必要とします)、`crashpad_handler` 実行可能ファイルをアプリケーションと一緒にデプロイする必要があります。デプロイ手順については、[高度なビルド構成][5] を参照します。

Crashpad を有効にするには、`DD_CRASH_MODE=crashpad` を設定し、C++20 を使用するようにプロジェクトを構成します:

```cmake
set(DD_CRASH_MODE "crashpad" CACHE STRING "")
set(CMAKE_CXX_STANDARD 20)
```

デフォルトでは、SDK はアプリケーションバイナリと同じディレクトリ内で `crashpad_handler` を探します。別の場所を指定するには、`SetHandlerExePath()` (C++) または `dd_crash_reporting_config_set_handler_exe_path()` (C) を使用します:

{{< tabs >}}
{{% tab "C++" %}}

```cpp
datadog::CrashReportingConfig crash_config;
crash_config.SetHandlerExePath("/path/to/crashpad_handler");
auto crash_reporting = datadog::CrashReporting::Register(core, crash_config);
```

{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_crash_reporting_config_t* crash_config = dd_crash_reporting_config_create();
dd_crash_reporting_config_set_handler_exe_path(crash_config, "/path/to/crashpad_handler");
dd_crash_reporting_t* crash_reporting = dd_crash_reporting_init(core, crash_config);
dd_crash_reporting_config_destroy(crash_config);
```

{{% /tab %}}
{{< /tabs >}}
--CRASHPAD-->

#### 無効(noop) {#disabled-noop}

コードから API 呼び出しを削除せずにクラッシュレポートを完全に無効にするには、`DD_CRASH_MODE` を `noop` に設定します:

```cmake
set(DD_CRASH_MODE "noop" CACHE STRING "")
```

### シンボル化 {#symbolication}

クラッシュレポートで人間が読める形式の関数名と行番号を取得するには、アプリケーションのデバッグシンボルを Datadog にアップロードします。設定手順については、[RUM Debug Symbols][4]を参照してください。

## 実装のテスト {#test-your-implementation}

クラッシュレポートが機能していることを確認するには:

1. クラッシュレポートを有効にしてアプリケーションを実行します。
2. クラッシュをトリガーします。最も簡単な方法は、直接システムコールを使用することです:

{{< tabs >}}
{{% tab "POSIX" %}}

```cpp
#include <signal.h>
raise(SIGSEGV);
```
{{% /tab %}}
{{% tab "Windows" %}}

```c
#include <windows.h>
RaiseException(EXCEPTION_ACCESS_VIOLATION, 0, 0, NULL);
```
{{% /tab %}}
{{< /tabs >}}

3. アプリケーションを再起動します。クラッシュレポートは、次回の起動時にアップロードされます。
4. 数秒後、Datadog の [Error Tracking][1] に移動して、クラッシュレポートが表示されることを確認します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[2]: https://app.datadoghq.com/rum/application/create
[3]: /ja/real_user_monitoring/setup/install/?platform=cpp
[4]: https://app.datadoghq.com/source-code/setup/rum
[5]: /ja/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration
[6]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=cpp