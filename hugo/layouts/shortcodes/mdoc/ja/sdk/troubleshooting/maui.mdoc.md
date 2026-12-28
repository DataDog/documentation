<!--
This partial contains troubleshooting content for the .NET MAUI SDK.
It can be included in the .NET MAUI SDK troubleshooting page or in the unified client_sdks view.
-->

## 概要 {% #overview %}

Datadog .NET MAUI SDK の使用中に問題が発生した場合は、[GitHub の未解決の Issue][1]で既知の問題と解決策を確認します。それでも問題が解決しない場合は、[Datadogサポート][2]までお問い合わせください。

## 詳細な SDK ログの有効化 {% #enable-verbose-sdk-logging %}

詳細な SDK ログを有効にすると、問題の診断に役立ちます。SDK 設定で `Verbosity` を設定すると、指定したレベル以上のすべての内部メッセージが Logcat (Android) と Xcode デバッガーコンソール (iOS) に書き込まれます:

```csharp
using Datadog.Maui;
using Datadog.Maui.Configuration;

DdSdk.Initialize(new DdSdkConfiguration
{
    ClientToken = "<CLIENT_TOKEN>",
    Environment = "<ENV_NAME>",
    TrackingConsent = TrackingConsent.Granted,
    Verbosity = SdkVerbosity.DEBUG,
});
```

サポートされているレベル: `DEBUG`、`INFO`、`WARN`、`ERROR`。同じプロパティは JSON ([ファイルベースの設定][3]) でも設定できます:

```json
{ "Verbosity": "DEBUG" }
```

ログ量の増加がデバッグデバイス上のアプリケーションのパフォーマンスに影響する可能性があるため、詳細ログは診断中のみ有効にしてください。

## Datadog に RUM イベントが表示されない {% #no-rum-events-appear-in-datadog %}

以下のチェック項目を順番に確認します。

### 1. SDK の初期化の確認 {% #1-confirm-the-sdk-is-initialized %}

`DdSdk.Initialize` (パターン 2) と `.UseDatadog(...)` (パターン 1) は、他の Datadog API 呼び出しより前に実行する必要があります。デフォルト以外の場所 (機能フラグで制御されたスタートアップパスなど) から初期化する場合は、そのコードがコールドスタートのたびに実行されることを確認します。

詳細ログを有効にすると、SDK は有効なサイト、環境、機能セットを示す起動メッセージを出力します。

### 2. トラッキングの同意が `Granted` であることの確認 {% #2-confirm-tracking-consent-is-granted %}

`TrackingConsent` が `Pending` または `NotGranted` の場合、SDK はデータを送信しません。ユーザーがプライバシーダイアログに同意した後、実行時に同意状況を更新します:

```csharp
DdSdk.SetTrackingConsent(TrackingConsent.Granted);
```

完全なステートマシンについては、[トラッキングの同意を設定する (GDPR コンプライアンス)][4]を参照してください。

### 3. 正しい Datadog サイトの確認 {% #3-confirm-the-right-datadog-site %}

デフォルトのサイトは `Us1` です。組織が別のサイト (`Us3`、`Us5`、`Eu1`、`Ap1`、`Ap2`、`Us1Fed`) を使用している場合は、`DdSdkConfiguration` で `Site` を適切に設定します。これらのドキュメントページの上部にあるサイトセレクターで、コードサンプルが選択したサイトに合わせて更新されます。

### 4. アプリケーション ID とクライアントトークンの確認 {% #4-confirm-the-application-id-and-client-token %}

アプリケーション ID が間違っていると、サーバー側でイベントが通知なく破棄されます。[**Digital Experience** > **Add an Application**][5] で作成したアプリケーションの値と照らし合わせて再確認します。

## イベントは表示されるが、スタックトレースがシンボル化されない {% #events-appear-but-stack-traces-are-not-symbolicated %}

ネイティブ iOS のクラッシュについては、`.dSYM` バンドルを Datadog にアップロードする必要があります。パイプライン全体については、[シンボル化されたスタックトレースの取得][6]を参照してください。

マネージド C# スタックトレースの場合、ファイル名と行番号は `datadog-ci` とともにアップロードされた Portable PDB ファイルからサーバー側で解決されます。これらがない場合、フレームにはメソッド名のみが表示されます。詳細については、[C# のシンボル化の仕組み][7]を参照してください。

## C# エラーとネイティブクラッシュが 2 回表示される {% #c-errors-and-native-crashes-appear-twice %}

`NativeCrashReportEnabled = true` の場合、アプリをクラッシュさせる未処理の C# 例外は、マネージド C# エラー (`AppDomain.UnhandledException` 経由) とネイティブクラッシュ (プラットフォームのクラッシュレポーター経由) の両方として報告されます。これは意図的な動作です。2 つのイベントはセッションとビューを共有するため、関連付けることができます。1 つだけを残すには、[`ErrorEventMapper`][8] でフィルタリングします。

## 自動アクションが間違ったビューの下に分類される {% #automatic-actions-are-bucketed-under-the-wrong-view %}

`TapGestureRecognizer.Tapped` と `SwipeGestureRecognizer.Swiped` は完了時にのみ発生するため、画面遷移を引き起こすタップやスワイプは、遷移元ではなく遷移先のビューに記録されます。これは明示的なジェスチャーレコグナイザーを持つ `View` にのみ影響する既知の制限であり、`Button` と `ImageButton` のタップには影響しません。[既知の制限: ジェスチャーによる画面遷移][9]を参照してください。

## ビュー属性が間違ったビューに紐付けられる {% #view-attributes-attach-to-the-wrong-view %}

`DdRum.AddViewAttribute` は、呼び出し時に SDK でアクティブになっているビューに対して実行されます。ページコンストラクターや `OnAppearing` から呼び出した場合、SDK は新しいページに対してまだ `StartView` を呼び出していないため、属性は前のビューに適用されます。

代わりに `OnNavigatedTo` から `AddViewAttribute` を呼び出します。この時点で SDK は遷移先のビューを開始しています。[ビュー属性の追加][10]を参照してください。

## シンボルが `dotnet publish` の完了後にアップロードされない {% #symbols-arent-uploaded-after-dotnet-publish-finishes %}

`datadog-ci` が存在しないか、`DATADOG_API_KEY` が設定されていない場合、MSBuild ターゲットは通知なくスキップされます。ターミナルロガーはデフォルトでこれらのメッセージを非表示にするため、表示するには `dotnet publish` に `-v n -tl:off` を追加します:

```bash
dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
  -p:DatadogUploadSymbols=true -v n -tl:off
```

診断の全リストについては、[シンボルアップロードのトラブルシューティング][11]を参照してください。

[1]: https://github.com/DataDog/dd-sdk-maui/issues
[2]: /ja/help/
[3]: /ja/real_user_monitoring/setup/install/?platform=maui
[4]: /ja/real_user_monitoring/setup/install/?platform=maui
[5]: https://app.datadoghq.com/rum/application/create
[6]: /ja/error_tracking/frontend/mobile/maui/#get-symbolicated-stack-traces
[7]: /ja/error_tracking/frontend/mobile/maui/#how-c-symbolication-works
[8]: /ja/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=maui
[9]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=maui#known-limitation-gesture-driven-navigation
[10]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=maui#add-view-attributes
[11]: /ja/error_tracking/frontend/mobile/maui/#troubleshooting
