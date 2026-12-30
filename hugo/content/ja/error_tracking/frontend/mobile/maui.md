---
code_lang: maui
code_lang_weight: 55
description: .NET MAUI アプリケーションの Error Tracking を設定します。
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: ドキュメント
  text: Error Tracking の開始
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer
  tag: ドキュメント
  text: '[Explorer](エクスプローラー) で Error Tracking データを可視化'
title: .NET MAUI Crash Reporting と Error Tracking
type: multi-code-lang
---
## 概要 {#overview}

Error Tracking は、.NET MAUI SDK から収集されたエラーを処理します。

.NET MAUI Crash Reporting と Error Tracking を有効にすると、包括的なクラッシュレポート、シンボル化された C# とネイティブ iOS のスタックトレース、難読化が解除された Android のスタックトレース、iOS と Android のエラー傾向を確認できます。クラッシュレポートは [{{< ui >}}Error Tracking{{< /ui >}}][1] に表示されます。

### C# Error Tracking {#c-error-tracking}

C# Error Tracking は、RUM(リアルユーザーモニタリング) を有効にすると自動的に有効になり、追加の設定は不要です。SDK(ソフトウェア開発キット) がキャプチャするもの: 

- 未処理の C# 例外 (`AppDomain.UnhandledException`)
- 監視されていないタスク例外 (`TaskScheduler.UnobservedTaskException`)

`DdRum.AddError` を使用して、手動でエラーを報告することもできます。

### ネイティブクラッシュレポート (オプション) {#native-crash-reporting-optional}

`NativeCrashReportEnabled` は、iOS または Android のネイティブコードに起因するクラッシュ (例えば、iOS の Objective-C/Swift のクラッシュや Android の JNI/Kotlin のクラッシュ) もキャプチャする場合に **のみ** 必要です。C# Error Tracking は、ネイティブクラッシュレポートがなくても機能します。

ネイティブクラッシュレポートを有効にするには、SDK の設定で `NativeCrashReportEnabled = true` を設定します: 

```csharp
.UseDatadog(new DdSdkConfiguration
{
    ClientToken = "<CLIENT_TOKEN>",
    Environment = "<ENV_NAME>",
    TrackingConsent = TrackingConsent.Granted,
    NativeCrashReportEnabled = true,
})
```

<div class="alert alert-info">
次の場合 <code>NativeCrashReportEnabled = true</code>、メインスレッドで iOS アプリをクラッシュさせる未処理の C# 例外が <strong>2 回</strong> 報告されます。1 つは、以下によってキャプチャされた C# エラーです <code>AppDomain.UnhandledException</code>。もう 1 つは、iOS のクラッシュレポーターによってキャプチャされたネイティブクラッシュです。両方のイベントは同じ RUM セッションとビューを共有するため、[Explorer] で関連付けることができます。
<br><br>Android では、C# のクラッシュは 1 回報告されますが、アプリの終了中に別のネイティブクラッシュが発生することがあります。<br><br>2 つのうち 1 つだけを残すには、<a href="/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=maui"><code>ErrorEventMapper</code></a> を使用して、ワークフローに合わない方を除外します。例えば、次の条件でフィルタリングします:  <code>Source</code> または <code>Stacktrace</code> コンテンツ。
</div>

## セットアップ {#setup}

まだ .NET MAUI SDK をセットアップしていない場合は、[アプリ内のセットアップ手順][2] に従うか、[.NET MAUI セットアップドキュメント][3] を参照します。

## シンボル化されたスタックトレースを取得する {#get-symbolicated-stack-traces}

C# のファイル名と行番号、iOS のネイティブクラッシュアドレス、難読化された Android のクラス名とメソッド名を解決するには、アプリのシンボルファイルを Datadog にアップロードします。シンボル化は、各エラーイベント発生時にサーバー側で行われます。

| プラットフォーム | シンボルファイル | 対象範囲 | 生成元 |
|---|---|---|---|
| iOS | `.dSYM` バンドル | ネイティブクラッシュと AOT コンパイルされた C# メソッド名 | `dotnet publish -r ios-arm64` |
| Android | `mapping.txt` | R8/ProGuard で難読化された Java/Kotlin のクラス名とメソッド名 | `dotnet publish` R8 が有効な場合 ([Android で R8 を有効にする](#enable-r8-on-android) を参照) |
| iOS と Android | Portable PDB(プログラムデータベース) (`.pdb`) | マネージド C# スタックトレースのファイル名と行番号 | `dotnet publish` ポータブルデバッグシンボルが有効な場合 |

### C# のシンボル化の仕組み {#how-c-symbolication-works}

.NET MAUI のリリースビルドには、デバイス上のランタイムがスタックフレームをソースファイルと行にマッピングするために必要なファイルが含まれていません。代わりに、SDK はアプリの Portable PDB ファイルを使用して、サーバー側で C# フレームを解決します: 

1. ビルド時に、`Datadog.Maui` パッケージは、アプリに含める各アセンブリのデバッグ ID を記録するデバッグ ID マニフェスト (`dd_debug_ids.json`) を生成し、アプリに組み込みます。
2. 実行時に SDK が C# エラーを報告すると、各マネージドスタックフレームのアセンブリデバッグ ID、メソッドトークン、IL オフセットを添付します。
3. 公開時に、SDK はアプリに含める各アセンブリに対応する Portable PDB をアップロードします。iOS デバイスのビルドでは、リンカーがアプリのアセンブリを書き換えるため、SDK はビルド出力ディレクトリ内のリンク前のコピーではなく、リンカーが生成した PDB をアップロードします。
4. Datadog は、デバッグ ID によって各フレームを対応する Portable PDB と照合し、ファイル名と行番号を解決します。

iOS では、行番号は Mono AOT ランタイムが報告する IL オフセットに依存します。[iOS での C# 行番号](#c-line-numbers-on-ios) を参照します。

Portable PDB ファイルをアプリ内にバンドルする必要はありません。iOS では、シンボルのアップロードが有効な場合、SDK はデフォルトで公開済みのアプリバンドルから Portable PDB を削除します ([Configuration](#configuration) の `DatadogKeepPortablePdbs` を参照)。

### `datadog-ci` でシンボルをアップロードする {#upload-symbols-with-datadog-ci}

`Datadog.Maui` NuGet パッケージには、`dotnet publish` の一部として Datadog にシンボルを自動的にアップロードする MSBuild ターゲットが含まれています。有効にするには: 

#### 1. `datadog-ci` をインストールします {#1-install-datadog-ci}

```bash
npm install -g @datadog/datadog-ci
```

`datadog-ci version` でインストールを確認します。Portable PDB のアップロードには、`datadog-ci` v5.25.0 以降が必要です。以前のバージョンには `ppdb-symbols upload` コマンドが含まれていません。

#### 2. Datadog API キーを設定します {#2-set-your-datadog-api-key}

`dotnet publish` を実行するシェルでキーをエクスポートします: 

```bash
export DATADOG_API_KEY=<YOUR_DATADOG_API_KEY>
```

CI 環境では、ランナー上で `DATADOG_API_KEY` を保護されたシークレット環境変数として設定します。キーをソース管理にコミットしないでください。

ローカルテストでは、キーを MSBuild プロパティ (`-p:DatadogApiKey=...`) として渡すことができますが、`DatadogApiKey` を `.csproj`**に**設定しないでください。そのファイルはソース管理にチェックインされています。

#### 3. アップロードを有効にします {#3-enable-the-upload}

`DatadogUploadSymbols=true` を `.csproj` 内の `<PropertyGroup>` エントリとして、または `dotnet publish` コマンドラインで設定します。MSBuild ターゲットは、公開後に自動的に実行されます。`datadog-ci` が見つからない場合、または API キーが設定されていない場合、メッセージを表示してアップロードをスキップし、ビルドは続行されます。

{{< tabs >}}
{{% tab "iOS" %}}

```bash
dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
  -p:DatadogUploadSymbols=true
```

`.app` の横に生成された `.dSYM` バンドルと、アプリのアセンブリの Portable PDB がアップロードされます。dSYM は、デバイスビルド (`-r ios-arm64`) に対してのみ生成されます。`dotnet publish` はシミュレータービルド (`iossimulator-arm64`) をサポートしていないため、Portable PDB を含め、何もアップロードされません。シミュレータービルドから Portable PDB をアップロードするには、次を実行します: 

```bash
dotnet build -c Release -f net10.0-ios -r iossimulator-arm64 \
  -p:DatadogUploadSymbols=true "-t:Build;DatadogUploadPortablePdb"
```

{{% /tab %}}
{{% tab "Android" %}}

```bash
dotnet publish -c Release -f net10.0-android \
  -p:DatadogUploadSymbols=true
```

R8 `mapping.txt` ファイルとアプリのアセンブリの Portable PDB がアップロードされます。マッピングファイルは、R8 が有効な場合にのみ生成されます ([Android で R8 を有効にする](#enable-r8-on-android) を参照)。

{{% /tab %}}
{{< /tabs >}}

Portable PDB は、アプリ独自のアセンブリとプロジェクト参照、つまり `.pdb` ファイルがビルド出力ディレクトリに書き込まれるすべてのアセンブリについてアップロードされます。NuGet パッケージに含まれる PDB もアップロードするには、`<CopyDebugSymbolFilesFromPackages>true</CopyDebugSymbolFilesFromPackages>` を使用してビルド出力ディレクトリにコピーします。SDK は、アプリに同梱されるアセンブリと一致する PDB のみをアップロードします。Android では、`Microsoft.Maui` のようにトリマーが書き換えたアセンブリに一致する PDB がないため、そのフレームにはメソッド名のみが表示されます。

ポータブル PDB のアップロードには、.NET のデフォルトであるポータブルデバッグシンボルが必要です。プロジェクトでこの設定を上書きしている場合は、公開する構成で `<DebugType>portable</DebugType>` を設定します。

出荷するアプリと同じビルドのシンボルをアップロードします。ソースコードが変わらなくてもビルドには新しいデバッグ ID が付くことがあり、iOS の Release ビルドでは必ず新しいデバッグ ID が付くため、同じコードの別のビルドのシンボルは一致しません。

### Android で R8 を有効にする {#enable-r8-on-android}

デフォルトでは、.NET MAUI Android の Release ビルドでは R8 が実行されないため、`mapping.txt` ファイルは生成されません。有効にするには、`.csproj` に以下を追加します: 

```xml
<PropertyGroup Condition="'$(Configuration)' == 'Release'">
  <AndroidLinkTool>r8</AndroidLinkTool>
  <AndroidCreateProguardMappingFile>true</AndroidCreateProguardMappingFile>
</PropertyGroup>
```

マッピングファイルは `bin/Release/net10.0-android/mapping.txt` に生成されます。

マッピングファイルは `DatadogServiceName` プロパティおよびアプリの `ApplicationDisplayVersion` とともにアップロードされます。Datadog がクラッシュレポートと照合できるよう、両方の値は実行時に SDK が報告するサービスとバージョンに一致する必要があります。

### 構成{#configuration}

すべての構成は、`.csproj` `<PropertyGroup>` 内、または `-p:` を使用した `dotnet publish` コマンドラインで、MSBuild プロパティを通じて行います。

| プロパティ| 必須| デフォルト| 説明|
|---|---|---|---|
| `DatadogUploadSymbols` | はい | `false` | 公開後にシンボルのアップロードを有効にするには、`true` に設定します。|
| `DatadogServiceName` | いいえ | `$(AssemblyName)` | Datadog でアプリを識別するために使用されるサービス名。実行時に `DdSdkConfiguration` に渡す `Service` と一致する必要があります。|
| `DatadogSite` | いいえ | — | アップロードを受け付ける Datadog サイト(例: `datadoghq.eu`、`us5.datadoghq.com`)。`DdSdkConfiguration` に設定された `Site` 値と一致する必要があります。設定されていない場合、`datadog-ci` は `DATADOG_SITE` または `DD_SITE` の環境変数を読み取り、デフォルトでは `datadoghq.com` を使用します。このプロパティを設定すると、両方の環境変数の値より優先されます。|
| `DatadogApiKey` | いいえ | — | 直接渡す API キー。設定されていない場合は、代わりに `DATADOG_API_KEY` 環境変数が使用されます。|
| `DatadogFailOnSymbolUploadError` | いいえ | `false` | シンボルのアップロードに失敗した場合にビルドを失敗させるには、`true` に設定します。デフォルトでは、失敗は MSBuild の警告として報告されます。|
| `DatadogKeepPortablePdbs` | いいえ | `false` | iOS のみ。`DatadogUploadSymbols=true`の場合にのみ適用されます。一部のデバッグ構成(例: `soft-debug`)では、ポータブル PDB が `.app` 内にバンドルされます。C# のシンボル化にはアップロードされた PDB が使用されるため、SDK はデフォルトでポータブル PDB をバンドルから削除します。バンドル内に保持するには、`true` に設定します。 |

```xml
<PropertyGroup>
  <DatadogServiceName>my-maui-app</DatadogServiceName>
  <DatadogSite>datadoghq.eu</DatadogSite>
</PropertyGroup>
```

`dotnet publish` がデフォルトで使用するターミナルロガーは、情報レベルの出力を表示しません。Datadog のアップロードメッセージを確認するには、`-v n -tl:off` を追加します: 

```bash
dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
  -p:DatadogUploadSymbols=true -v n -tl:off
```

公開後、各アップロードの結果（`uploaded`、`FAILED`、`skipped`、または `not run`）が概要に表示されます。

### アップロード失敗 {#upload-failures}

デフォルトでは、アップロードに失敗しても MSBuild の警告が生成されるだけでビルドは成功するため、シンボルのアップロードに問題があってもアプリのリリースは妨げられません。アップロードの失敗をビルドエラーにするには、CI で推奨される `-p:DatadogFailOnSymbolUploadError=true` を渡します。

アップロード後、シンボルの処理には最大 5 分かかります。シンボルが受信されたかどうかは、[{{< ui >}}Error Tracking{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Symbol Files{{< /ui >}}][4] で確認できます。

### ポータブルPDBを手動でアップロードする {#upload-portable-pdbs-manually}

Datadogでは、適切なPDBファイルを自動的に選択してくれるため、上記のMSBuildターゲットを使用することを推奨しています。別のステップでアップロードする必要がある場合は、以下を実行します: 

```bash
datadog-ci ppdb-symbols upload <FOLDER_WITH_PDBS> \
  --debug-id-manifest obj/<CONFIGURATION>/<TARGET_FRAMEWORK>/<RUNTIME_IDENTIFIER>/dd_debug_ids.json
```

iOS デバイス向けビルドでは、`bin/` ではなく `obj/.../linked/` の PDB ファイルをアップロードします。リンカーによってアセンブリが書き換えられるため、出荷するアプリと一致するのはリンカーが書き出した PDB のみです。誤った PDB をアップロードすると、警告なしに誤った行番号が表示されます。

## 制限事項 {#limitations}

### ポータブル PDB のない C# アセンブリ {#c-assemblies-without-portable-pdbs}

C# フレームのファイル名と行番号が特定されるのは、ポータブル PDB がアップロードされたアセンブリについてのみです。.NET フレームワークのアセンブリ、Android のトリマーが書き換えたアセンブリ(`Microsoft.Maui` など)、および PDB がビルド出力ディレクトリにないサードパーティ製アセンブリのフレームでは、メソッド名のみが特定されます。

### 手動で報告されたエラー {#manually-reported-errors}

C# のファイル名と行番号が特定されるのは、SDK が自動的にキャプチャしたエラー、つまり未処理の例外と観測されていないタスクの例外についてのみです。`DdRum.AddError` で報告するエラーでは、スタックトレースがテキストとして渡されるため、ファイル名や行番号は付かず、報告されたとおりに表示されます。

### Log Management における C# エラー {#c-errors-in-log-management}

C# のシンボル化は、RUM によって収集されたエラーに適用されます。Log Management に送信された C# のスタックトレースはシンボル化されません。

### iOS での C# の行番号 {#c-line-numbers-on-ios}

iOS では、Release ビルドは IL オフセットなしで C# フレームを報告します。これらのフレームについては、例外が発生した正確な行ではなく、ファイル名とメソッドの先頭行が Datadog に表示されます。

正確な行番号を取得するには、以下の両方のプロパティを指定して公開し、デバッグ情報(soft-debug)付きでアプリをコンパイルします: 

```bash
dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
  -p:DatadogUploadSymbols=true -p:MtouchDebug=true -p:MtouchUseLlvm=false
```

両方のプロパティが必要です。Release ビルドではデフォルトで LLVM が使用され、LLVM によって soft-debug が無効になるためです。Soft-debug を使用すると、アプリのバイナリが大きくなり、動作が遅くなる可能性があります。Debug ビルドでは、デフォルトで soft-debug が使用されます。

Soft-debug ビルドでは、ポータブル PDB も `.app` 内にバンドルされます。シンボルのアップロードが有効な場合は、シンボル化にアップロード済みの PDB が使用されるため、SDK はデフォルトでポータブル PDB をバンドルから削除します。バンドル内に保持するには、`DatadogKeepPortablePdbs=true` を設定します。

Android では、Release ビルドは IL オフセットを報告するため、C# フレームには正確な行番号が表示されます。

### ファイルサイズ{#file-sizing}

dSYM バンドル(iOS)の非圧縮時のサイズはそれぞれ最大 **2 GB** に達する可能性があり、アップロードする各 zip アーカイブの上限は **800 MB** です。

### 収集{#collection}

SDK は、以下の動作でクラッシュレポートを処理します: 

- クラッシュを検出できるのは、SDK の初期化後のみです。`MauiProgram.CreateMauiApp` でできるだけ早く SDK を初期化します。
- RUM クラッシュは RUM ビューに紐付けられている必要があります。ビューが表示される前(またはユーザーがアプリをバックグラウンドに移した後)にクラッシュが発生した場合、そのクラッシュは抑制され、報告されません。これを軽減するには、`DdRumConfiguration` で `TrackBackgroundEvents = true` を設定します。
- サンプリングされたセッションで発生したクラッシュのみが保持されます。

### Android ネイティブクラッシュ {#android-native-crashes}

`NativeCrashReportEnabled = true` の場合、SDK は Android 上のネイティブ (C/C++) クラッシュもキャプチャします。SDK は、これらのクラッシュに対して `.so` ファイルをアップロードしません。

MAUI アプリでは、ほとんどのネイティブコードは .NET ランタイム (`libmonosgen-2.0.so`、`libmonodroid.so`)、Datadog 独自の NDK ライブラリ、および事前コンパイルされた C# コード (`libaot-*.dll.so`) に由来します。ランタイムおよび Datadog ライブラリのデバッグ情報は利用できないため、それらのフレームはシンボリケートされません。ネイティブクラッシュ内の C# フレームには、`libaot-*.dll.so` ファイルをアップロードした場合でも、ファイル名や行番号は表示されません。

独自のネイティブ C/C++ ライブラリを出荷する場合は、`datadog-ci elf-symbols upload <PATH_TO_SO_DIRECTORY>` を使用して、ストリップされていない `.so` ファイルをアップロードします。

## 実装をテストする {#test-your-implementation}

Crash Reporting および Error Tracking の設定を検証するには、クラッシュを発生させ、Datadog にエラーが表示されることを確認します。

1. アプリケーションを `DatadogUploadSymbols=true` で公開し、実機またはエミュレーターで実行します (dSYMs は iOS のデバイスビルドでのみ生成されます)。
2. 未処理の例外をスローするコードを実行します。例:

   ```csharp
   void OnButtonClicked(object sender, EventArgs e)
   {
       throw new InvalidOperationException("Crash the app");
   }
   ```

3. クラッシュ後、アプリケーションを再起動し、SDK がクラッシュレポートをアップロードするまで待ちます。
4. [{{< ui >}}Error Tracking{{< /ui >}}][1]でイベントを確認します。アプリのアセンブリからの C# フレームにはファイル名と行番号が表示され、デバイスビルドからのネイティブ iOS フレームはシンボリケートされ、難読化された Android フレームは難読化が解除されます。

## トラブルシューティング {#troubleshooting}

**`Skipping symbol upload — datadog-ci is not installed`**:
`npm install -g @datadog/datadog-ci` を実行し、`datadog-ci version` で確認します。

**`Skipping symbol upload — DATADOG_API_KEY is not set`**:
シェルでキーをエクスポートします: `export DATADOG_API_KEY=<YOUR_DATADOG_API_KEY>`。`echo $DATADOG_API_KEY` で確認します。

**`Skipping dSYM upload — file not found`**:
dSYMs はデバイスビルドに対してのみ生成されます (`-r ios-arm64`)。シミュレータービルドでは dSYMs は生成されません。シミュレータービルドから Portable PDB をアップロードするには、[アップロードを有効にする](#3-enable-the-upload)の [iOS](iOS) タブを参照します。

**`Skipping mapping upload — mapping.txt not found`**:
ビルドに対して R8 が有効になっていません。`<AndroidLinkTool>r8</AndroidLinkTool>` と `<AndroidCreateProguardMappingFile>true</AndroidCreateProguardMappingFile>` を `.csproj` に追加します。[Android で R8 を有効にする](#enable-r8-on-android)を参照します。

**`Skipping Portable PDB upload — no debug-id manifest found`**:
デバッグ ID マニフェスト (`dd_debug_ids.json`) は、`dotnet publish` が実行するビルド中に生成されます。ビルドが成功したこと、および `<DebugType>portable</DebugType>` でデバッグシンボルが有効になっていることを確認します。

**`Skipping Portable PDB upload — no Portable PDB found`**:
`.pdb` ファイルがビルド出力ディレクトリに書き込まれませんでした。`<DebugType>portable</DebugType>` を使用して、公開する構成でデバッグシンボルが有効になっていることを確認します。

**警告: 出荷されたアセンブリと一致する Portable PDB が見つかりませんでした**:
1 つ以上のアセンブリで、見つかった PDB ファイルがいずれもアプリが出荷するアセンブリと一致しないため、それらのアセンブリの C# フレームがファイル名と行番号に解決されません。公開出力には、影響を受ける各アセンブリが `not uploading a Portable PDB for <assembly>` 行に一覧表示されます。これは、以前のビルドの PDB ファイルが残っている場合に発生する可能性があります。`bin/` ディレクトリと `obj/` ディレクトリを削除してから、再度公開します。

**C# フレームにメソッド名は表示されるが、ファイル名や行番号は表示されない**:
公開の概要で Portable PDB のアップロードが `uploaded` と報告されていること、およびフレームがアプリのアセンブリのいずれかに属していることを確認します。[Portable PDB のない C# アセンブリ](#c-assemblies-without-portable-pdbs)を参照します。エラーが `DdRum.AddError` で報告された場合は、[手動で報告されたエラー](#manually-reported-errors)を参照します。

**iOS の C# フレームに、例外をスローした行ではなくメソッドの最初の行が表示される**:
iOS の Release ビルドでは、IL オフセットのない C# フレームが報告されます。[iOS での C# の行番号](#c-line-numbers-on-ios)を参照します。

**公開中に Datadog の出力が表示されない**:
ターミナルロガーは情報メッセージを非表示にします。`-v n -tl:off` を `dotnet publish` コマンドに追加します。

**アップロードは完了するが、Datadog にシンボルが表示されない**:
シンボルの処理には最大 5 分かかります。[{{< ui >}}Error Tracking{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Symbol Files{{< /ui >}}][4]を確認します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: /ja/real_user_monitoring/setup/install/?platform=maui
[4]: https://app.datadoghq.com/source-code/setup/symbols