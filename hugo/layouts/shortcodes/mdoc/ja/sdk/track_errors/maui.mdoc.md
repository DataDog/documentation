## 自動エラー報告 {% #automated-error-reporting %}

RUM が有効になっている場合、C# のエラー追跡は自動的に開始され、追加の構成は必要ありません。SDK は、未処理の例外 (`AppDomain.UnhandledException`) と未監視のタスク例外 (`TaskScheduler.UnobservedTaskException`) をキャプチャし、RUM エラーとして報告します。

ネイティブの iOS または Android コードに起因するクラッシュも報告するには、SDK 構成で `NativeCrashReportEnabled` を設定します: 

```csharp
.UseDatadog(new DdSdkConfiguration
{
    ClientToken = "<CLIENT_TOKEN>",
    Environment = "<ENV_NAME>",
    TrackingConsent = TrackingConsent.Granted,
    NativeCrashReportEnabled = true,
})
```

## 手動エラー報告 {% #manual-error-reporting %}

特定のエラーを報告するには、メッセージ、ソース、スタックトレース文字列を指定して `DdRum.AddError` を呼び出します: 

```csharp
DdRum.AddError("Something went wrong", RumErrorSource.Source, "stacktrace here");
```

収集される属性については、[収集されるデータ][1]を参照してください。

## デバッグシンボルをアップロードして難読化を解除したスタックトレースを取得する {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

ネイティブ iOS クラッシュレポートのメソッド名とクラッシュアドレスを解決するには、アプリの `.dSYM` バンドルを Datadog にアップロードします。`Datadog.Maui` NuGet パッケージには、`dotnet publish` の一部としてシンボルを自動的にアップロードする MSBuild ターゲットが含まれています: 

1. `datadog-ci` コマンドラインツールをインストールします: 

   ```bash
   npm install -g @datadog/datadog-ci
   ```

2. `dotnet publish` を実行するシェルで Datadog API キーをエクスポートします。CI 環境では、シークレット環境変数として保存します。キーをソース管理にコミットしないでください。

   ```bash
   export DATADOG_API_KEY=<YOUR_DATADOG_API_KEY>
   ```

3. `.csproj` またはコマンドラインで `DatadogUploadSymbols=true` を設定し、デバイスビルドを公開します: 

   ```bash
   dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
     -p:DatadogUploadSymbols=true
   ```

dSYM ファイルはデバイスビルド (`-r ios-arm64`) でのみ生成されます。デフォルトと異なる場合は、SDK 構成と一致するように `DatadogServiceName` と `DatadogSite` の MSBuild プロパティを設定します。`DatadogUploadSymbols=true` を使用すると、iOS と Android で Portable PDB ファイルがアップロードされ、R8 が有効な場合は Android R8/ProGuard マッピングファイルがアップロードされます。プロパティと制限事項の完全なリストについては、[.NET MAUI クラッシュレポートおよびエラー追跡][2]を参照してください。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=maui
[2]: /ja/error_tracking/frontend/mobile/maui/
