## セッションのサンプリングレートの設定 {% #configure-the-session-sample-rate %}

セッションのサンプリングレートは、Datadog に送信される RUM(リアルユーザーモニタリング) セッションの割合を制御します。Unity の [{% ui %}Project Settings{% /ui %}](プロジェクト設定) の Datadog セクションで、[{% ui %}Session Sample Rate{% /ui %}](セッションのサンプリングレート) を 0 から 100 の値に設定します。値を 100 に設定すると、すべてのセッションが保持されます。

セッションのサンプリングレートは調整できますが、Datadog では保持するデータ量を制御するために[保持フィルター][1]を使用することを推奨しています。

## セッション ID の取得 {% #retrieve-the-session-id %}

Unity SDK では、実行時に RUM セッション ID を取得することはできません。

[1]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
