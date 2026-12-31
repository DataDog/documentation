## メインプロセスのリクエスト {% #main-process-requests %}

Electron SDK は `dd-trace-js` を使用して設定するため、追加のセットアップは不要です。メインプロセスによって行われたネットワークリクエストは、RUM (リアルユーザーモニタリング) リソースとして収集され、トレースを生成します。メインプロセスのリソースは、ビューにアタッチされません。

保持するメインプロセスのトレース数を制御するには、[フロントエンドからバックエンドへのトレースの追跡][1] を参照します。

## レンダラープロセスのリクエスト {% #renderer-process-requests %}

Browser SDK は、レンダラープロセスによって行われたネットワークリクエストを収集します。[Browser SDK のネットワークリクエストの追跡][2] を参照します。

[1]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=electron
[2]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser
