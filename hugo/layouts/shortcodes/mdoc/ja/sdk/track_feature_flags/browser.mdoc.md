Browser SDK (ソフトウェア開発キット) でフィーチャーフラグデータの収集を有効にするには:

1. [RUM (リアルユーザーモニタリング) ブラウザモニタリング][1] をセットアップします。Browser RUM SDK のバージョン 4.25.0 以上が必要です。

デフォルトでは、フィーチャーフラグデータはビューイベントおよびエラーイベントで収集されます。追加のイベントタイプでフィーチャーフラグデータを収集するには、`trackFeatureFlagsForEvents` 初期化パラメータを、`vital`、`action`、`long_task`、または `resource` を含むリストに設定します。

[1]: /ja/real_user_monitoring/setup/install/?platform=browser
