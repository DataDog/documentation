---
code_lang: unity
code_lang_weight: 80
description: Error Tracking を使用して Unity エラーを追跡する方法を学びます。
further_reading:
- link: https://github.com/DataDog/dd-sdk-unity
  tag: ソースコード
  text: dd-sdk-unity のソースコード
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: ドキュメント
  text: Error Tracking について学ぶ
title: Unity クラッシュレポーティングと Error Tracking
type: multi-code-lang
---
## 概要 {#overview}

クラッシュレポーティングと Error Tracking を有効にすると、Real User Monitoring を使用して包括的なクラッシュレポートとエラーの傾向を取得できます。

クラッシュレポートは [{{< ui >}}Error Tracking{{< /ui >}}][1] に表示されます。

## セットアップ {#setup}

Datadog Unity SDK をまだセットアップしていない場合は、[アプリ内のセットアップ手順][2] に従うか、[Unity セットアップドキュメント][3] を参照します。

クラッシュおよびエラーレポートを有効にするには、[エラーとクラッシュの追跡][7] を参照します。

## 難読化解除とシンボル化が行われたスタックトレースの取得 {#get-deobfuscated-and-symbolicated-stack-traces}

マッピングファイルはスタックトレースの難読化解除とシンボル化に使用され、エラーのデバッグに役立ちます。生成された一意のビルド ID を使用して、Datadog はスタックトレースと対応するマッピングファイルを自動的に照合します。マッピングファイルがいつアップロードされたか(プリプロダクションビルド中かプロダクションビルド中か)に関係なく、Datadog で報告されたクラッシュやエラーを確認する際に、効率的な QA プロセスに必要な正しい情報を利用できます。

### IL2CPP を使用したファイルと行のマッピング {#file-and-line-mapping-with-il2cpp}

IL2CPP バックエンド(iOS のデフォルト)を使用する場合、Unity の C# スタックトレースにはファイルや行の情報が含まれません。C# スタックトレースがネイティブスタックにマッピングされている場合、この情報はネイティブシンボルファイルと IL2CPP マッピングファイルから取得できます。これを有効にするには、Unity プロジェクト設定の Datadog セクションで {{< ui >}}Perform Native Stack Mapping{{< /ui >}} オプションにチェックを入れ、以下で説明するようにシンボルファイルと IL2CPP マッピングファイルをアップロードします。

**注**: Native Stack Mapping は、チェックを入れた場合でも、非開発ビルドでのみ有効になります。

### Datadog へのシンボルファイルのアップロード {#upload-symbol-files-to-datadog}

ネイティブクラッシュレポートは未加工の形式で収集され、主にメモリアドレスが含まれています。これらのアドレスを読み取り可能なシンボル情報にマッピングするために、Datadog には、アプリケーションのビルドプロセスで生成される iOS `.dSYM` ファイル、NDK `.so` ファイル、Android Proguard マッピングファイル、IL2CPP マッピングファイルのいずれか、または複数をアップロードします。

[@datadog/datadog-ci][4] コマンドラインツールを使用すると、必要なすべてのファイル(dSYM ファイル、so ファイル、Android Proguard マッピングファイル、IL2CPP マッピングファイル)を 1 つのコマンドでアップロードできます。

まず、上記の手順に従って `datadog-ci` ツールをインストールし、プロジェクトのルートに `datadog-ci.json` ファイルを作成して、API キーと(オプションで)Datadog サイトを記述します。

```json
{
  "apiKey": "<YOUR_DATADOG_API_KEY>",
  "datadogSite": "datadoghq.eu"  // Optional if you are using datadoghq.com
}
```

このファイルには API キーが含まれているため、バージョン管理にチェックインしないでください。

または、`DATADOG_API_KEY` および `DATADOG_SITE` 環境変数を設定することもできます。

その後、次のコマンドを使用して、クラッシュレポートのシンボル化と難読化解除に必要なすべてのファイルをアップロードできます。

```sh
# From your build output directory
datadog-ci unity-symbols upload --ios
```

Android の場合は、APK を直接ビルドするのではなく、Android プロジェクトをエクスポートし、エクスポートしたプロジェクトを使用してビルドします。その後、エクスポートしたプロジェクトディレクトリから datadog-ci を実行できます。

```sh
# From your exported project directory
datadog-ci unity-symbols upload --android
```

**注**: ビルド ID が変更されていない場合、ソースマップを再アップロードしても既存のものは上書きされません。

オプションの全リストについては、`datadog-ci` [Unity Symbols のドキュメント][5] を参照します。

### アップロードされたシンボルファイルの一覧{#list-uploaded-symbol-files}

アップロードされたすべてのシンボルを表示するには、[{{< ui >}}RUM Debug Symbols{{< /ui >}}][6] ページを参照します。

## 制限事項{#limitations}

マッピングファイルのサイズはそれぞれ **800 MB** まで、dSYM ファイルはそれぞれ **2 GB** まで(非圧縮)に制限されており、zip アップロードは最大 **800 MB** までです。

## 実装のテスト{#test-your-implementation}

Unity Crash Reporting と Error Tracking の設定を確認するには、アプリケーションでエラーを発生させ、そのエラーが Datadog に表示されることを確認します。

1. 開発ビルドを実行していないことを確認してください。Unity のビルド設定で {{< ui >}}Development Build{{< /ui >}} のチェックを外します。
2. シミュレーター、エミュレーター、または実機でアプリケーションを実行します。iOS で実行している場合は、デバッガーが接続されていないことを確認してください。そうでない場合、Datadog SDK よりも先に Xcode がクラッシュをキャプチャしてしまいます。
3. エラーやクラッシュを引き起こすコードを実行します。例: 

   ```cs
   void ThrowError() {
    throw new Exception("My Exception")
   }
   ```

4. クラッシュに至らない難読化されたエラーレポートについては、[{{< ui >}}Error Tracking{{< /ui >}}][1] でシンボル化と難読化解除を確認できます。
5. クラッシュの場合は、クラッシュ発生後にアプリケーションを再起動し、Unity SDK が [{{< ui >}}Error Tracking{{< /ui >}}][1] にクラッシュレポートをアップロードするまで待機します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: /ja/real_user_monitoring/setup/install/?platform=unity
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[5]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/unity-symbols
[6]: https://app.datadoghq.com/source-code/setup/rum
[7]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=unity