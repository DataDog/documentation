ビューは、Browser SDK によってレンダラープロセス内で追跡されます。[Browser SDK のナビゲーション追跡][1] を参照します。

メインプロセスのイベントは、ビューに関連付けられません。イベントを生成したプロセスを特定するには、`execution_context` 属性を使用します。例えば、`@execution_context.type:main-process` はメインプロセスによって生成されたイベントのみを表示します。[収集されるデータ][2] を参照します。

[1]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser
[2]: /ja/real_user_monitoring/setup/data_collected/?platform=electron#execution-context
