<!--
This partial contains SDK performance impact content for the iOS SDK.
-->

これらのベンチマークを使用して、SDK(ソフトウェア開発キット) がアプリケーションの CPU(中央処理装置)、メモリ、起動時間、サイズに与える影響を評価します。

### パフォーマンスへの影響を測るベンチマーク {% #performance-impact-benchmarks %}

Datadog SDK の一般的な使用状況をシミュレートするため、[Beam][1] アプリケーションに統合し、一般的なユーザー行動(フィードのスクロール、サブレディットの閲覧)をシミュレートしました。

使用した SDK の機能: 
1. ビュー、アクション、リソースを追跡するための基本的な RUM(リアルユーザーモニタリング) 計測
2. ログ記録
3. トレーシング

以下の表に結果を示します。

| 測定項目       | SDK あり                        | SDK なし |
|-------------------|---------------------------------|-------------|
| CPU ピーク使用率    | 44%                             | 40%         |
| ピーク時のメモリ使用量 | 72.4 MB                         | 67.96 MB    |
| アプリ起動時間  | 有意な影響なし           | 有意な影響なし |
| バンドルサイズ       | 23.6 MB                         | 22.2 MB     |
| ネットワーク使用量     | 送信 21.88 KB、受信 1.68 KB | 該当なし         |

これらのベンチマークの詳細については、[SDK パフォーマンスドキュメント][2]を参照します。

### 継続的ベンチマーク {% #continuous-benchmarks %}

Datadog は、継続的ベンチマークのための内部インフラストラクチャを備えています。SDK に変更があるたびに、ベンチマークアプリケーション上で UI(ユーザーインターフェース) テストが自動的に実行されます。これにより、Datadog はパフォーマンスの低下を早期に検出し、本番リリースへの混入を防ぐことができます。

[GitHub 上のベンチマークアプリのソースコード][3]を参照します。

[1]: https://github.com/awkward/beam
[2]: https://github.com/DataDog/dd-sdk-ios/blob/develop/docs/sdk_performance.md
[3]: https://github.com/DataDog/dd-sdk-ios/tree/develop/BenchmarkTests
