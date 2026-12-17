<!--
This partial contains SDK performance impact content for the Android SDK.
-->

これらのベンチマークを使用して、SDK(ソフトウェア開発キット) がアプリケーションの CPU(中央処理装置)、メモリ、起動時間、サイズに与える影響を評価します。

### パフォーマンスへの影響を測るベンチマーク {% #performance-impact-benchmarks %}

Datadog SDK の一般的な使用状況をシミュレートするため、[Docile-Alligator/Infinity-For-Reddit][1] アプリケーションに SDK を統合し、一般的なユーザーの行動(フィードのスクロール、サブレディットの閲覧)をシミュレートしました。

以下の SDK モジュールがアプリケーションに追加されました。

* `dd-sdk-android-logs`
* `dd-sdk-android-trace`
* `dd-sdk-android-rum`
* `dd-sdk-android-okhttp`
* `dd-sdk-android-glide`

SDK はデフォルト設定でセットアップされました。

以下の表に結果を示します。

| 測定項目       | SDK あり                       | SDK なし    |
|-------------------|---------------------------------|----------------|
| CPU ピーク使用率    | 26.8%                          | 25.2%          |
| メモリピーク使用量 | 432.6 MB                       | 437 MB         |
| アプリ起動時間  | 243 ms                         | 228.8 ms       |
| APK(Android Package Kit) サイズ          | 11566506 バイト                 | 11044045 バイト |
| ネットワーク使用量     | 送信 72.5 KB、受信 22.9 KB | 該当なし            |

これらのベンチマークの詳細については、[SDK パフォーマンスドキュメント][2] を参照します。

### 継続的ベンチマーク {% #continuous-benchmarks %}

Datadogには、継続的ベンチマークのための内部インフラストラクチャがあります。SDK に変更が加えられるたびに、専用のベンチマークアプリケーションで一連の内部 UI(ユーザーインターフェース) テストが実行されます。これにより、Datadog はパフォーマンスの低下を早期に検出し、本番リリースへの影響を防ぐことができます。

[ベンチマークアプリのソースコード][3] を参照します。

[1]: https://github.com/Docile-Alligator/Infinity-For-Reddit
[2]: https://github.com/DataDog/dd-sdk-android/blob/develop/docs/sdk_performance.md
[3]: https://github.com/DataDog/dd-sdk-android/tree/develop/sample/benchmark
