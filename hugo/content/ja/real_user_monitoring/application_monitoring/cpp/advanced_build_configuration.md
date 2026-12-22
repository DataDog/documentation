---
description: CMake 以外のプロジェクト向けに Datadog C++ SDK のビルドを構成し、CMake オプションをカスタマイズし、プラットフォーム固有のリンカー要件を理解します。
further_reading:
- link: /real_user_monitoring/setup/install/?platform=cpp
  tag: ドキュメント
  text: C / C++ モニタリングのセットアップ
- link: https://github.com/DataDog/dd-sdk-cpp
  tag: ソースコード
  text: dd-sdk-cpp のソースコード
- link: /real_user_monitoring
  tag: ドキュメント
  text: Datadog RUM を詳しく見る
title: C / C++ の高度なビルド構成
---
## 概要 {#overview}

このページでは、[C / C++ モニタリングのセットアップ][1] で説明されている標準的な CMake セットアップ以外のビルド構成について説明します。CMake を使用しないプロジェクトに SDK を統合するための手順も含まれています。

## CMake ターゲットと datadog_enable() {#cmake-targets-and-datadog-enable}

CMake プロジェクトに SDK を依存関係として追加するには、実行可能ターゲットを `datadog_enable()` に渡します: 

```cmake
add_executable(my-app main.cpp)
datadog_enable(my-app)
```

この関数は、ビルド構成に必要な追加のビルドステップも構成しながら、SDK を依存関係として追加します<!--CRASHPAD--, such as deploying a crash handler executable when using Crashpad--CRASHPAD-->。

CMake の依存関係を直接構成する場合は、`Datadog::sdk` ターゲットを使用できます: 

```cmake
target_link_libraries(my-app PRIVATE Datadog::sdk)
```

`datadog_enable()` の完全な定義については、[`DatadogConvenience.cmake`][2] を参照してください。

## CMake インストールルールと datadog_install() {#cmake-installation-rules-and-datadog-install}

ビルド構成によっては、アプリケーションのインストール可能なビルドに追加のファイルを含める必要があります。

<!--CRASHPAD--
- If you build the SDK as a shared library, your application will need to load `.so`/`.dylib`/`.dll` files at runtime.
- When using Crashpad, an additional crash handler executable must be distributed with your application.
--CRASHPAD-->

`install()` を使用して CMake プロジェクトのインストールルールを定義している場合は、`datadog_install()` を呼び出します: 

```cmake
install(TARGETS my-app RUNTIME DESTINATION bin LIBRARY DESTINATION lib)
datadog_install(my-app
   RUNTIME_DESTINATION bin  # Optional, defaults to CMAKE_INSTALL_BINDIR if set
   LIBRARY_DESTINATION lib  # Optional, defaults to CMAKE_INSTALL_LIBDIR if set
                            # (Not used for Windows or static-library builds)
)
```

この関数は、`cmake --install` を使用する場合や、生成された「install」ターゲットをビルドする場合に、必要なすべてのランタイムアーティファクトをアプリケーションのバイナリと一緒にデプロイします。

`datadog_install()` の完全な定義については、[`DatadogConvenience.cmake`][2] を参照してください。

## SDK ビルドのカスタマイズ {#customizing-the-sdk-build}

`FetchContent` を使用してソースからビルドする場合、または CMake 以外のビルド用にプリコンパイル済みバイナリを作成する場合は、CMake オプションを使用して SDK のビルドをカスタマイズできます: 

- `CMakeList.txt` または `.cmake` ファイル内: `set(DD_CRASH_MODE inprocess)`
- `cmake` でプロジェクトを構成する場合: `cmake -DDD_CRASH_MODE=inprocess ...`
- CMake GUI で

ソースから SDK をビルドする際に考慮すべき重要なオプションがいくつかあります。

<table>
  <colgroup>
    <col style="width:25%">
    <col style="width:75%">
  </colgroup>
  <thead>
    <tr><th>オプション</th><th>説明</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><code>CMAKE_BUILD_TYPE</code></td>
      <td>
        これは標準的なCMakeオプションであり、通常は <code>RelWithDebInfo</code> または <code>Release</code> 本番ビルド用。SDK を依存関係として組み込む場合、 <code>FetchContent</code>プロジェクトのビルドでこのオプションを設定する必要があります。
      </td>
    </tr>
    <tr>
      <td><code>DD_BUILD_SHARED</code></td>
      <td>
        <code>OFF</code>: SDK は静的ライブラリとしてビルドされます。<br>
        <code>ON</code>: SDK は共有/動的ライブラリとしてビルドされます。<br>
        デフォルト値は <code>BUILD_SHARED_LIBS</code>で、その値は <code>OFF</code> デフォルトです。
      </td>
    </tr>
    <tr>
      <td><code>DD_CRASH_MODE</code></td>
      <td>
        <code>inprocess</code> <i>(デフォルト)</i>: SDK はインプロセスハンドラーを使用してクラッシュを検出します。<br>
        <!--CRASHPAD--<code>crashpad</code>: SDK はクラッシュを検出するために別の実行可能ファイルを起動します。<br>--CRASHPAD-->
        <code>noop</code>: SDK はクラッシュを検出しません。</li>
      </td>
    </tr>
    <tr>
      <td><code>DD_HTTP_USE_SYSTEM_LIBCURL</code></td>
      <td>
        <code>OFF</code>: libcurl はソースから静的ライブラリとしてビルドされ、SDK にリンクされます。<br>
        <code>ON</code>: SDK は、システムにインストールされている libcurl の共有ライブラリを使用します。<br>
        デフォルトは <code>OFF</code> Windows ビルドの場合は、<code>ON</code> Linux および macOS の場合は、
      </td>
    </tr>
  </tbody>
</table>

構成オプションの全リストについては、[SDK ソース][3] を参照してください。

## CMake 以外のビルドへの SDK の統合 {#integrating-the-sdk-into-a-non-cmake-build}

アプリケーションを CMake でビルドしていない場合は、プロジェクトのビルドシステムを使用して `libddsdkcpp.a` (Windows では `ddsdkcpp.lib`) にリンクできます。リンク可能な SDK のビルドを取得する方法は 2 つあります: 

1. **プリコンパイル済みバイナリの使用:**公式に公開されている Datadog のリリースをダウンロードします。
2. **ソースからのビルド:**SDK をクローンしてビルドします。

### プリコンパイル済みバイナリの使用 {#using-precompiled-binaries}

SDK の [GitHub Releases][4] ページで目的のリリースを探し、お使いのプラットフォーム用のアーカイブをダウンロードします。内容をプロジェクト内のディレクトリに展開します。以下の例では `external/datadog-sdk/` を使用します。

### ソースからのビルド {#building-from-source}

または、SDK のバイナリを自分でビルドすることもできます。SDK をクローンし、目的の [CMake オプション](#customizing-the-sdk-build)で構成してビルドを実行し、`cmake --install` を使用してプロジェクト内のディレクトリにデプロイします。例: 

{{< tabs >}}
{{% tab "POSIX" %}}

```
git clone https://github.com/DataDog/dd-sdk-cpp.git
cd dd-sdk-cpp
cmake -GNinja -DCMAKE_BUILD_TYPE=RelWithDebInfo -S . -B build
cmake --build build
cmake --install build --prefix "$YOUR_PROJECT/external/datadog-sdk/"
```
{{% /tab %}}
{{% tab "Windows" %}}

```
git clone https://github.com/DataDog/dd-sdk-cpp.git
cd dd-sdk-cpp
cmake -G"Visual Studio 17 2022" -S . -B build
cmake --build build --config RelWithDebInfo
cmake --install build --config RelWithDebInfo --prefix "%YOUR_PROJECT%\external\datadog-sdk"
```
{{% /tab %}}
{{< /tabs >}}

これにより `external/datadog-sdk/` に、必要なすべてのファイルが `include/`、`lib/` などに配置されます。

### コンパイラとリンカーの依存関係の設定 {#configuring-compiler-and-linker-dependencies}

SDK の再配布可能なビルドを準備した後、プロジェクトのビルド構成に以下の変更を加えます: 

- **インクルードディレクトリ:**`external/datadog-sdk/include/` を追加します
- **ライブラリディレクトリ:**`external/datadog-sdk/lib/` を追加します
- **リンクするライブラリ:**POSIX では `-lddsdkcpp`、Windows では `ddsdkcpp.lib` を追加します

プラットフォームによっては、他のライブラリも追加する必要があります: 

{{< tabs >}}
{{% tab "Linux" %}}

Linux で SDK にリンクするには、以下が必要です: 

- `-luuid`
- `-lcurl` (`DD_HTTP_USE_SYSTEM_LIBCURL=OFF` を使用して SDK をビルドした場合を除く)

{{% /tab %}}
{{% tab "macOS" %}}

macOS で SDK にリンクするには、以下が必要です: 

- `-framework CoreFoundation`
- `-lcurl` (`DD_HTTP_USE_SYSTEM_LIBCURL=OFF` を使用して SDK をビルドした場合を除く)
{{% /tab %}}
{{% tab "Windows" %}}

Windows で SDK にリンクするには、以下が必要です: 

- `ole32.lib`
- `wbemuuid.lib`

MSVC では、`#pragma` ディレクティブにより、これらのライブラリが自動的に含まれるはずです。

{{% /tab %}}
{{< /tabs >}}

### 追加ファイルのデプロイ {#deploying-additional-files}

SDK を共有ライブラリとしてビルドした場合は、その共有ライブラリをアプリケーションにバンドルします: 

- **Linux:** `libddsdkcpp.so`
- **macOS:** `libddsdkcpp.dylib`
- **Windows:** `ddsdkcpp.dll`

macOS および Linux では、実行ファイルのランタイム検索パスに、このファイルの場所も含める必要があります。

<!--CRASHPAD--
If using `DD_CRASH_MODE=crashpad`, you'll also need to copy the crashpad handler executable to the same directory as your application's executable.
--CRASHPAD-->

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/setup/install/?platform=cpp
[2]: https://github.com/DataDog/dd-sdk-cpp/blob/main/cmake/DatadogConvenience.cmake
[3]: https://github.com/DataDog/dd-sdk-cpp
[4]: https://github.com/DataDog/dd-sdk-cpp/releases