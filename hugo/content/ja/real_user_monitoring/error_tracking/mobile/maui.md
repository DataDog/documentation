---
aliases:
- /ja/real_user_monitoring/error_tracking/maui
- /ja/error_tracking/frontend/mobile/maui/
code_lang: maui
code_lang_weight: 55
description: .NET MAUI アプリケーションに Error Tracking を設定します。
further_reading:
- link: /real_user_monitoring/error_tracking/
  tag: ドキュメント
  text: Error Tracking を開始する
- link: /real_user_monitoring/error_tracking/explorer
  tag: ドキュメント
  text: エクスプローラーで Error Tracking データを視覚化する
title: .NET MAUI のクラッシュレポートと Error Tracking
type: multi-code-lang
---
## 概要 {#overview}

Error Tracking は、.NET MAUI SDK から収集されたエラーを処理します。

.NET MAUI のクラッシュレポートと Error Tracking を有効にすると、包括的なクラッシュレポート、シンボル化された C# およびネイティブ iOS スタックトレース、難読化解除された Android スタックトレース、および iOS と Android 両方のエラーの傾向を取得できます。クラッシュレポートは [{{< ui >}}Error Tracking{{< /ui >}}][1] に表示されます。

### C# Error Tracking {#c-error-tracking}

C# Error Tracking は、RUM が有効になるとすぐに自動的に有効になります。追加の構成は必要ありません。SDK は以下をキャプチャします。

- 未処理の C# 例外 (`AppDomain.UnhandledException`)
- 監視されていないタスクの例外 (`TaskScheduler.UnobservedTaskException`)

`DdRum.AddError` を使用して手動でエラーを報告することもできます。

### ネイティブクラッシュレポート (オプション) {#native-crash-reporting-optional}

`NativeCrashReportEnabled` は、ネイティブの iOS または Android コードに起因するクラッシュ (例: iOS での Objective-C/Swift クラッシュ、Android での JNI/Kotlin クラッシュ) もキャプチャする場合に**のみ**必要です。C# Error Tracking はこれがなくても機能します。

ネイティブクラッシュレポートを有効にするには、SDK 構成で `NativeCrashReportEnabled = true` を設定します。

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
日時 <code>NativeCrashReportEnabled = true</code>の場合は、メインスレッドで iOS アプリをクラッシュさせる未処理の C# 例外が <strong>2 回</strong>報告されます。報告される例外の一つは <code>AppDomain.UnhandledException</code>によってキャプチャされる C# エラーです。もう一つは、iOS のクラッシュ報告機能によってキャプチャされるネイティブクラッシュです。これらのイベントは同じ RUM セッションおよびビューを共有するため、エクスプローラーで関連付けることができます。
<br><br>Android では、C# のクラッシュは 1 回報告されますが、アプリのシャットダウン中に別のネイティブクラッシュが発生することがあります。<br><br>2 つのうち 1 つだけを保持するには、<a href="/real_user_monitoring/application_monitoring/maui/advanced_configuration/#modify-or-drop-rum-events"> を使用してください。<code>ErrorEventMapper</code></a> を使用して、ワークフローに合わないほうを破棄します。たとえば、 <code>Source</code> または <code>Stacktrace</code> の内容でフィルタリングします。
</div>

## セットアップ {#setup}

まだ .NET MAUI SDK をセットアップしていない場合は、[アプリ内セットアップ手順][2]に従うか、[.NET MAUI セットアップドキュメント][3]を参照してください。

## シンボル化されたスタックトレースを取得する {#get-symbolicated-stack-traces}

C# のファイル名と行番号、ネイティブ iOS のクラッシュアドレス、および難読化された Android のクラス名とメソッド名を解決するには、アプリのシンボルファイルを Datadog にアップロードしてください。シンボル化は、各エラーイベントの発生時にサーバー側で行われます。

| プラットフォーム | シンボルファイル | 対象範囲 | 生成元 |
|---|---|---|---|
| iOS | `.dSYM` バンドル | ネイティブクラッシュおよび AOT コンパイルされた C# メソッド名 | `dotnet publish -r ios-arm64` |
| Android | `mapping.txt` | R8/ProGuard で難読化された Java/Kotlin クラス名およびメソッド名 | `dotnet publish`(R8 を有効にしたもの。「[Android で R8 を有効にする](#enable-r8-on-android)」を参照) |
| iOS および Android | ポータブル PDB (`.pdb`) | マネージド C# スタックトレースのファイル名と行番号 | `dotnet publish` (ポータブルデバッグシンボルを有効にしたもの) |

### C# のシンボル化の仕組み {#how-c-symbolication-works}

.NET MAUI のリリースビルドには、デバイス上のランタイムがスタックフレームをソースファイルと行にマッピングし直すために必要なファイルが含まれていません。代わりに、SDK がアプリのポータブル PDB ファイルを使用して、サーバー側で C# フレームを解決します。

1. ビルド時に、`Datadog.Maui` パッケージは、アプリに付属する各アセンブリのデバッグ ID を記録したデバッグ ID マニフェスト (`dd_debug_ids.json`) を生成し、アプリにパッケージ化します。
2. 実行時に、SDK は C# エラーを報告する際、各マネージドスタックフレームのアセンブリデバッグ ID、メソッドトークン、および IL オフセットを添付します。
3. 公開時に、SDK は付属の各アセンブリと一致するポータブル PDB をアップロードします。iOS デバイスビルドでは、リンカーがアプリのアセンブリを書き換えるため、SDK はビルド出力ディレクトリ内のリンク前のコピーではなく、リンカーによって生成された PDB をアップロードします。
4. Datadog は、デバッグ ID によって各フレームをそのポータブル PDB と照合し、ファイル名と行番号を解決します。

iOS では、行番号は Mono AOT ランタイムが報告する IL オフセットによって決まります。「[iOS での C# の行番号](#c-line-numbers-on-ios)」を参照してください。

ポータブル PDB ファイルをアプリ内にバンドルする必要はありません。iOS では、シンボルのアップロードが有効な場合、SDK はデフォルトで公開済みのアプリバンドルからポータブル PDB を削除します (「[構成](#configuration)」の `DatadogKeepPortablePdbs` を参照)。

### `datadog-ci` でシンボルをアップロードする {#upload-symbols-with-datadog-ci}

`Datadog.Maui` NuGet パッケージには、`dotnet publish` の一部として自動的にシンボルを Datadog にアップロードする MSBuild ターゲットが含まれています。有効にするには、以下の手順を実行します。

#### 1. `datadog-ci` をインストールする {#1-install-datadog-ci}

```bash
npm install -g @datadog/datadog-ci
```

`datadog-ci version` を使用してインストールを検証します。ポータブル PDB のアップロードには `datadog-ci` v5.25.0 以降が必要です。以前のバージョンには `ppdb-symbols upload` コマンドが含まれていません。

#### 2. Datadog API キーを設定する {#2-set-your-datadog-api-key}

`dotnet publish` を実行するシェルでキーをエクスポートします。

```bash
export DATADOG_API_KEY=<YOUR_DATADOG_API_KEY>
```

CI 環境の場合は、`DATADOG_API_KEY` をランナーの保護された/シークレット環境変数として設定します。キーをソースコントロールにコミットしないでください。

ローカルテストの場合は、キーを MSBuild プロパティ (`-p:DatadogApiKey=...`) として渡すことができますが、**`DatadogApiKey` を `.csproj`** で設定しないでください。そのファイルはソースコントロールにチェックインされます。

#### 3. アップロードを有効にする {#3-enable-the-upload}

`DatadogUploadSymbols=true` を `.csproj` の `<PropertyGroup>` エントリとして、または `dotnet publish` コマンドラインで設定します。MSBuild ターゲットは、公開後に自動的に実行されます。`datadog-ci` が欠落しているか、API キーが設定されていない場合、メッセージを出してアップロードがスキップされ、ビルドが続行されます。

{{< tabs >}}
{{% tab "iOS" %}}

```bash
dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
  -p:DatadogUploadSymbols=true
```

`.app` の横に生成された `.dSYM` バンドルと、アプリのアセンブリのポータブル PDB がアップロードされます。dSYM はデバイスビルドに対してのみ生成されます (`-r ios-arm64`)。`dotnet publish` はシミュレータービルド (`iossimulator-arm64`) をサポートしていないため、ポータブル PDB を含め、何もアップロードされません。シミュレータービルドからポータブル PDB をアップロードするには、以下を実行してください。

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

R8 `mapping.txt` ファイルと、アプリのアセンブリのポータブル PDB がアップロードされます。マッピングファイルは、R8 が有効になっている場合にのみ生成されます (「[Android で R8 を有効にする](#enable-r8-on-android)」を参照)。

{{% /tab %}}
{{< /tabs >}}

ポータブル PDB は、アプリ独自のアセンブリとプロジェクト参照、つまり `.pdb` ファイルがビルド出力ディレクトリに書き込まれるすべてのアセンブリに対してアップロードされます。NuGet パッケージ内に含まれる PDB を含めるには、`<CopyDebugSymbolFilesFromPackages>true</CopyDebugSymbolFilesFromPackages>` を使用してそれらをビルド出力ディレクトリにコピーしてください。SDK は、アプリに付属のアセンブリと一致する PDB のみをアップロードします。Android では、`Microsoft.Maui` のようにトリマーが書き換えるアセンブリには一致する PDB がないため、そのフレームにはメソッド名のみが表示されます。

ポータブル PDB のアップロードには、.NET のデフォルトであるポータブルデバッグシンボルが必要です。プロジェクトでオーバーライドする場合は、公開する構成に対して `<DebugType>portable</DebugType>` を設定してください。

出荷するビルドと同じビルドからシンボルをアップロードします。ビルドは、ソースコードが変更されていない場合でも新しいデバッグ ID を取得する可能性があり、iOS リリースビルドでは常に取得するため、同じコードの別のビルドからのシンボルは一致しません。

### Android で R8 を有効にする {#enable-r8-on-android}

デフォルトでは、.NET MAUI Android リリースビルドは R8 を実行しないため、`mapping.txt` ファイルは生成されません。有効にするには、`.csproj` に以下を追加してください。

```xml
<PropertyGroup Condition="'$(Configuration)' == 'Release'">
  <AndroidLinkTool>r8</AndroidLinkTool>
  <AndroidCreateProguardMappingFile>true</AndroidCreateProguardMappingFile>
</PropertyGroup>
```

マッピングファイルは `bin/Release/net10.0-android/mapping.txt` に生成されます。

マッピングファイルは `DatadogServiceName` プロパティとアプリの `ApplicationDisplayVersion` とともにアップロードされます。Datadog がそれをクラッシュレポートと照合するには、両方の値が実行時に SDK が報告するサービスおよびバージョンと一致している必要があります。

### 構成{#configuration}

すべての構成は、`.csproj` `<PropertyGroup>` または `-p:` を使用した `dotnet publish` コマンドラインのいずれかで、MSBuild プロパティを介して行われます。

| プロパティ | 必須 | デフォルト | 説明 |
|---|---|---|---|
| `DatadogUploadSymbols` | Yes | `false` | 公開後にシンボルアップロードを有効にするには、`true` に設定します。|
| `DatadogServiceName` | いいえ | `$(AssemblyName)` | Datadog でアプリを識別するために使用されるサービス名。実行時に `DdSdkConfiguration` に渡す `Service` と一致する必要があります。|
| `DatadogSite` | いいえ | — | アップロードを受信する Datadog サイト (例: `datadoghq.eu`、`us5.datadoghq.com`)。`DdSdkConfiguration` に設定された `Site` の値と一致する必要があります。設定されていない場合、`datadog-ci` は `DATADOG_SITE` または `DD_SITE` 環境変数を読み取り、デフォルトで `datadoghq.com` に設定されます。このプロパティを設定すると、両方の環境変数がオーバーライドされます。|
| `DatadogApiKey` | いいえ | — | 直接渡される API キー。設定されていない場合は、代わりに `DATADOG_API_KEY` 環境変数が使用されます。|
| `DatadogFailOnSymbolUploadError` | いいえ | `false` | シンボルのアップロードに失敗したときにビルドを失敗させるには、`true` に設定します。デフォルトでは、失敗は MSBuild の警告として報告されます。|
| `DatadogKeepPortablePdbs` | いいえ | `false` | iOS のみ。`DatadogUploadSymbols=true` の場合にのみ適用されます。一部のデバッグ構成 (例: `soft-debug`) では、`.app` 内にポータブル PDB をバンドルします。C# のシンボル化ではアップロードされた PDB を使用するため、SDK はデフォルトでバンドルからそれを削除します。バンドル内に保持する場合は、`true` に設定してください。 |

```xml
<PropertyGroup>
  <DatadogServiceName>my-maui-app</DatadogServiceName>
  <DatadogSite>datadoghq.eu</DatadogSite>
</PropertyGroup>
```

`dotnet publish` がデフォルトで使用するターミナルロガーは、情報出力を非表示にします。Datadog のアップロードメッセージを確認するには、`-v n -tl:off` を追加してください。

```bash
dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
  -p:DatadogUploadSymbols=true -v n -tl:off
```

公開すると、概要には各アップロードの結果 (`uploaded`、`FAILED`、`skipped`、または `not run`) が表示されます。

### アップロードの失敗 {#upload-failures}

デフォルトでは、アップロードに失敗しても MSBuild の警告が生成されるだけでビルドは成功するため、シンボルアップロードの問題によってアプリのシッピングがブロックされることはありません。アップロードが失敗した場合にビルドエラーになるようにするには (CI で推奨されます)、`-p:DatadogFailOnSymbolUploadError=true` を渡します。

アップロード後、シンボルの処理には最大 5 分かかります。[[{{< ui >}}Error Tracking{{< /ui >}}] (エラー追跡) > [{{< ui >}}Settings{{< /ui >}}] (設定) > [{{< ui >}}Symbol Files{{< /ui >}}] (シンボルファイル)][4] で受信されたことを確認できます。

### ポータブル PDB を手動でアップロードする {#upload-portable-pdbs-manually}

Datadog では、適切な PDB ファイルが自動的に取得されるため、上記の MSBuild ターゲットを使用することを推奨しています。別のステップからアップロードする必要がある場合は、以下を実行してください。

```bash
datadog-ci ppdb-symbols upload <FOLDER_WITH_PDBS> \
  --debug-id-manifest obj/<CONFIGURATION>/<TARGET_FRAMEWORK>/<RUNTIME_IDENTIFIER>/dd_debug_ids.json
```

iOS デバイスのビルドでは、`bin/` からではなく、`obj/.../linked/` から PDB ファイルをアップロードしてください。リンカーによってアセンブリが書き換えられるため、リンカーによって作成された PDB のみがシッピングするアプリと一致します。誤ったPDBをアップロードすると、警告なしで間違った行番号が表示されます。

## 制限事項 {#limitations}

### ポータブル PDB が含まれない C# アセンブリ{#c-assemblies-without-portable-pdbs}

C# フレームは、ポータブル PDB がアップロードされたアセンブリに対してのみ、ファイル名と行番号に解決されます。.NET Framework アセンブリ、Android トリマーによって書き換えられたアセンブリ (`Microsoft.Maui` など)、および PDB がビルド出力ディレクトリにないサードパーティアセンブリからのフレームは、メソッド名にのみ解決されます。

### 手動で報告されたエラー {#manually-reported-errors}

C# のファイル名と行番号は、SDK が自動的にキャプチャするエラー (未処理の例外や未観測のタスク例外) に対してのみ解決されます。`DdRum.AddError` を使用して報告するエラーは、スタックトレースをテキストとして渡すため、ファイル名や行番号なしで、報告されたとおりに表示されます。

### Log Management での C# エラー {#c-errors-in-log-management}

C# のシンボル化は、RUM によって収集されたエラーに適用されます。Log Management に送信された C# スタックトレースはシンボル化されません。

### iOS での C# 行番号 {#c-line-numbers-on-ios}

iOS では、リリースビルドは IL オフセットなしで C# フレームを報告します。これらのフレームについて、Datadog は例外をスローした正確な行ではなく、ファイル名とメソッドの最初の行を表示します。

正確な行番号を取得するには、以下の両方のプロパティを指定して公開し、デバッグ情報 (soft-debug) を含めてアプリをコンパイルします。

```bash
dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
  -p:DatadogUploadSymbols=true -p:MtouchDebug=true -p:MtouchUseLlvm=false
```

両方のプロパティが必要です。リリースビルドはデフォルトで LLVM を使用し、LLVM は soft-debug をオフにします。soft-debug を使用するとアプリのバイナリが大きくなり、アプリの動作が遅くなる可能性があります。デバッグビルドはデフォルトで soft-debug を使用します。

soft-debug ビルドでは、`.app` 内にポータブル PDB もバンドルされます。シンボルのアップロードが有効になっている場合、シンボル化ではアップロードされた PDB が使用されるため、SDK はデフォルトでバンドルからポータブル PDB を削除します。バンドル内に保持するには、`DatadogKeepPortablePdbs=true` を設定します。

Android では、リリースビルドで IL オフセットが報告されるため、C# フレームには正確な行が表示されます。

### ファイルサイズ {#file-sizing}

dSYM バンドル (iOS) は、それぞれ最大 **2 GB** になる可能性があります。

### コレクション {#collection}

SDK は、以下の動作でクラッシュレポートを処理します。

- クラッシュは SDK が初期化された後にのみ検出できます。`MauiProgram.CreateMauiApp` で可能な限り早く SDK を初期化してください。
- RUM クラッシュは、RUM ビューに関連付ける必要があります。もしクラッシュが、ビューが可視状態になる前 (またはユーザーによってアプリがバックグラウンドに移動された後) に発生した場合、そのクラッシュはミュートされ、報告されません。これを軽減するには、`DdRumConfiguration` で `TrackBackgroundEvents = true` を設定してください。
- サンプリングされたセッションで発生したクラッシュのみが保持されます。

### Android ネイティブクラッシュ {#android-native-crashes}

`NativeCrashReportEnabled = true` の場合、SDK は Android 上のネイティブ (C/C++) クラッシュもキャプチャします。SDK は、これらのクラッシュに対して `.so` ファイルをアップロードしません。

MAUI アプリでは、ほとんどのネイティブコードは .NET ランタイム (`libmonosgen-2.0.so`、`libmonodroid.so`)、Datadog 独自の NDK ライブラリ、および事前にコンパイルされた C# コード (`libaot-*.dll.so`) から取得されます。ランタイムおよび Datadog ライブラリにはデバッグ情報がないため、それらのフレームはシンボル化されません。ネイティブクラッシュ内の C# フレームには、`libaot-*.dll.so` ファイルをアップロードしても、ファイル名や行番号は表示されません。

独自のネイティブ C/C++ ライブラリをシッピングする場合は、`datadog-ci elf-symbols upload <PATH_TO_SO_DIRECTORY>` を使用して、それらのストリップされていない `.so` ファイルをアップロードしてください。

## 実装をテストする {#test-your-implementation}

Crash Reporting と Error Tracking の構成を検証するには、クラッシュを発生させ、Datadog にエラーが表示されることを確認します。

1. `DatadogUploadSymbols=true` でアプリケーションを公開し、実際のデバイスまたはエミュレーターで実行します (dSYM は iOS のデバイスビルドでのみ生成されます)。
2. 未処理の例外をスローするコードを実行します。例:

   ```csharp
   void OnButtonClicked(object sender, EventArgs e)
   {
       throw new InvalidOperationException("Crash the app");
   }
   ```

3. クラッシュ後、アプリケーションを再起動し、SDK がクラッシュレポートをアップロードするまで待ちます。
4. [{{< ui >}}Error Tracking{{< /ui >}}][1] でイベントを確認します。アプリのアセンブリからの C# フレームにはファイル名と行番号が表示され、デバイスビルドからのネイティブ iOS フレームはシンボル化され、難読化された Android フレームは難読化解除されます。

## トラブルシューティング {#troubleshooting}

**`Skipping symbol upload — datadog-ci is not installed`**:
`npm install -g @datadog/datadog-ci` を実行し、`datadog-ci version` で検証します。

**`Skipping symbol upload — DATADOG_API_KEY is not set`**:
シェルでキーをエクスポートします。`export DATADOG_API_KEY=<YOUR_DATADOG_API_KEY>`。`echo $DATADOG_API_KEY` で検証します。

**`Skipping dSYM upload — file not found`**:
dSYM はデバイスビルドに対してのみ生成されます (`-r ios-arm64`)。シミュレータービルドでは dSYM は生成されません。シミュレータービルドからポータブル PDB をアップロードするには、「[アップロードを有効にする](#3-enable-the-upload)」の iOS タブを参照してください。

**`Skipping mapping upload — mapping.txt not found`**:
R8 はビルドに対して有効になっていません。`<AndroidLinkTool>r8</AndroidLinkTool>` と `<AndroidCreateProguardMappingFile>true</AndroidCreateProguardMappingFile>` を自分の `.csproj` に追加してください。「[Android で R8 を有効にする](#enable-r8-on-android)」を参照してください。

**`Skipping Portable PDB upload — no debug-id manifest found`**:
デバッグ ID マニフェスト (`dd_debug_ids.json`) は、`dotnet publish` が実行されるビルド中に生成されます。ビルドが成功したこと、および `<DebugType>portable</DebugType>` を使用してデバッグシンボルが有効になっていることを確認してください。

**`Skipping Portable PDB upload — no Portable PDB found`**:
`.pdb` ファイルがビルド出力ディレクトリに書き込まれませんでした。公開する構成に対して、`<DebugType>portable</DebugType>` を使用してデバッグシンボルが有効になっていることを確認してください。

**警告: シッピングされたアセンブリと一致するポータブル PDB が見つかりませんでした**:
1 つ以上のアセンブリについて、見つかった PDB ファイルがいずれもアプリに付属のアセンブリと一致しないため、それらのアセンブリの C# フレームはファイル名と行番号に解決されません。公開の出力では、影響を受ける各アセンブリが `not uploading a Portable PDB for <assembly>` 行に表示されます。これは、以前のビルドの PDB ファイルが残っている場合に発生することがあります。`bin/` ディレクトリと `obj/` ディレクトリを削除してから、再度公開してください。

**C# フレームにメソッド名は表示されますが、ファイル名や行番号は表示されません**:
公開の概要でポータブル PDB のアップロードが `uploaded` と報告されていること、およびフレームがアプリのアセンブリのいずれかに属していることを確認してください。「[ポータブル PDB が含まれない C# アセンブリ](#c-assemblies-without-portable-pdbs)」を参照してください。エラーが `DdRum.AddError` で報告された場合は、「[手動で報告されたエラー](#manually-reported-errors)」を参照してください。

**iOS C# フレームで、例外がスローされた行ではなくメソッドの最初の行が表示される**:
iOS リリースビルドは、IL オフセットなしで C# フレームを報告します。「[iOS での C# の行番号](#c-line-numbers-on-ios)」を参照してください。

**公開中に Datadog の出力が表示されない**:
ターミナルロガーは情報メッセージを非表示にします。`-v n -tl:off` を `dotnet publish` コマンドに追加します。

**アップロードは完了するが、Datadog にシンボルが表示されない**:
シンボルの処理には最大 5 分かかります。[[{{< ui >}}Error Tracking{{< /ui >}}] > [{{< ui >}}Settings{{< /ui >}}] > [{{< ui >}}Symbol Files{{< /ui >}}]][4] を確認してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: /ja/real_user_monitoring/application_monitoring/maui/setup
[4]: https://app.datadoghq.com/source-code/setup/symbols