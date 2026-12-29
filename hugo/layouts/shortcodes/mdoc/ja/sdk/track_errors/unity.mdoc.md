## 自動エラーレポート {% #automated-error-reporting %}

RUM を有効にすると、ネイティブクラッシュレポートは常にオンになり、設定は不要です。

Unity のログからキャッチされない例外も転送するには、SDK の設定時に [{% ui %}Forward Unity Logs{% /ui %}](Unity ログを転送) を選択します。Datadog は、`Debug.LogException` でログに記録された例外を RUM エラーとして報告します。

## 手動エラーレポート {% #manual-error-reporting %}

キャッチされた例外を手動で報告するには、`AddError` を使用します: 

```csharp
try
{
  // Error prone code
}
catch(Exception e)
{
  DatadogSdk.Instance.Rum.AddError(e, RumErrorSource.Source);
}
```

収集される属性については、[収集されるデータ][1] を参照してください。

## デバッグシンボルをアップロードして難読化解除されたスタックトレースを取得する {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

ネイティブクラッシュレポートには、主にメモリアドレスが含まれています。これらのアドレスを読み取り可能なシンボル情報にマッピングするには、ビルドによって生成された iOS `.dSYM` ファイル、NDK `.so` ファイル、Android Proguard マッピングファイル、および IL2CPP マッピングファイルをアップロードします。

1.  {% ui %}[Project Settings]{% /ui %}(プロジェクト設定) の Datadog セクションで、{% ui %}[Output Symbol Files]{% /ui %}(シンボルファイルの出力) を選択します。IL2CPP バックエンド(iOS のデフォルト)を使用する場合は、C# スタックトレースのファイル名と行番号の情報を取得するために、{% ui %}[Perform Native Stack Mapping]{% /ui %}(ネイティブスタックマッピングの実行) も選択します。
2. [`@datadog/datadog-ci`][2] コマンドラインツールをインストールし、`DATADOG_API_KEY` および `DATADOG_SITE` 環境変数を設定します(または、バージョン管理にチェックインされない `datadog-ci.json` ファイルを作成します)。
3.  ビルドごとにシンボルファイルをアップロードします: 

   ```sh
   # iOS: from your build output directory
   datadog-ci unity-symbols upload --ios

   # Android: from your exported Android project directory
   datadog-ci unity-symbols upload --android
   ```

   Android の場合は、APK を直接ビルドする代わりに Android プロジェクトをエクスポートし、エクスポートされたプロジェクトからビルドします。

ビルド ID が変更されていない場合、ファイルを再アップロードしても既存のファイルは上書きされません。マッピングファイルはそれぞれ 800 MB までです。dSYM ファイルはそれぞれ 2 GB まで(非圧縮時)、zip アップロードは 800 MB までです。アップロードされたシンボルを表示するには、[{% ui %}[RUM Debug Symbols]{% /ui %}(RUM デバッグシンボル)][3] ページを参照してください。すべてのオプションについては、[Unity クラッシュレポートとエラートラッキング][4] を参照してください。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=unity
[2]: https://www.npmjs.com/package/@datadog/datadog-ci
[3]: https://app.datadoghq.com/source-code/setup/rum
[4]: /ja/error_tracking/frontend/mobile/unity/
