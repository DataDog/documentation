RUM は、3 種類のフラストレーションシグナルを収集します。

レイジクリック
: ユーザーが 1 秒間のスライディングウィンドウ内で、要素を 4 回以上クリックします。

デッドクリック
: ユーザーが、クリックしてもページ上で何も起こらない静的な要素をクリックします。

エラークリック
: ユーザーが JavaScript エラーが発生する直前に要素をクリックします。

## 要件{% #requirements %}

フラストレーションシグナルには、Browser RUM SDK バージョン 4.14.0 以降が必要です。

フラストレーションシグナルの収集を開始するには、SDK 設定に以下を追加します。

{% collapse-content title="最新バージョン" level="h4" expanded=true %}

```javascript
window.DD_RUM.init({
  trackUserInteractions: true,
})
```

{% /collapse-content %}

{% collapse-content title="Before v5.0.0" level="h4" expanded=false %}

```javascript
window.DD_RUM.init({
  trackUserInteractions: true,
  trackFrustrations: true
})
```

フラストレーションシグナルにはアクションが必要です。`trackFrustrations` を有効にすると、`trackUserInteractions` が自動的に有効になります。

{% /collapse-content %}

フラストレーションシグナルを有効にすると、Datadog はデフォルトで 3 種類すべてのシグナルを収集します。

## 使用方法{% #usage %}

フラストレーションシグナルは、[[{% ui %}RUM Applications{% /ui %}] ページ][1]でユーザーのフラストレーションの原因を示す高レベルのデータポイントとして表示されます。[RUM Explorer][2] でフラストレーションの件数の一覧を表示するには、[{% ui %}Options{% /ui %}] ボタンをクリックし、`@session.frustration.count` の列を追加します。

### アプリケーションリスト{% #application-list %}

ブラウザセッションのリストにカーソルを合わせ、セッションをクリックすると、ユーザーがフラストレーションを感じているときのクリック動作を確認できます。または、[{% ui %}Frustrated Sessions{% /ui %}] をクリックして、フラストレーションシグナルが発生したセッションにアクセスします。

### フラストレーションシグナルダッシュボードを探索する{% #explore-the-frustration-signals-dashboard %}

[{% ui %}Frustration Signals{% /ui %}] ダッシュボードでは、アプリケーション全体のフラストレーションレベルの概要として、最もフラストレーションを感じているユーザーや、フラストレーションシグナルの数が最も多いページなどを確認できます。

このダッシュボードを複製し、ニーズに合わせてカスタマイズできます。詳細については、[Frustration Signals Dashboard][3]を参照してください。

### フラストレーションシグナルを検索する{% #search-for-frustration-signals %}

[RUM Explorer][4] で RUM によって収集されたすべてのデータを検索し、フラストレーションシグナルの傾向を明らかにしたり、より詳細なコンテキストでパターンを分析したり、[ダッシュボード][5] や [モニター][6] にエクスポートしたりできます。

検索を開始するには、検索クエリにファセットを入力します。利用可能な検索フィールドは次のとおりです。

フラストレーションのタイプ
: フラストレーションシグナルが発生したアクションを検索します。たとえば、レイジクリックが発生したアクションを確認したい場合は、検索クエリに `action.frustration.type:rage_click` を追加します。

フラストレーションのカウント
: フラストレーションシグナルが発生したセッションとビューを検索します。たとえば、少なくとも 1 つのフラストレーションシグナルが発生したユーザーセッションやビューを検索したい場合は、検索クエリに `@session.frustration.count:>=1` または `@view.frustration.count:>=1` を追加します。

#### セッション{% #sessions %}

[{% ui %}Frustration Count{% /ui %}] 列に値があるセッションをクリックして、検出されたユーザーのフラストレーションを調査します。シグナルのタイプ (`rage click`、`dead click`、または `error click`) と、セッション中に何が起こったかを示すイベントタイムラインを確認できます。

#### ビュー{% #views %}

ビューをクリックして、特定のページでユーザーのフラストレーションを示す `frustration detected` タグが付いているかどうかを確認します。

{% img src="real_user_monitoring/frustration_signals/frustration_signals_in_performance_tab.png" alt="パフォーマンスウォーターフォールグラフの [Events](イベント) ドロップダウンメニューにあるフラストレーションシグナルのアクション" /%}

パフォーマンスウォーターフォールには、フラストレーションシグナルを含むアクションが表示されます。

{% img src="real_user_monitoring/frustration_signals/actions_frustration_signal.png" alt="アクションとして検出されたフラストレーションシグナル" /%}

#### アクション {% #actions %}

選択したアクションにフラストレーションシグナルが含まれている場合、[{% ui %}Actions{% /ui %}] タブに `frustration detected` タグが表示されます。

1 つのアクション内で複数のフラストレーションシグナルが発生した場合、それらはアクションパネルの [{% ui %}What Happened{% /ui %}] の下に表示されます。

{% img src="real_user_monitoring/frustration_signals/actions_panel_multiple_frustration_signals.png" alt="[What Happened](何が起きたか) の下に表示される、アクション内で検出された複数のフラストレーションシグナルのタイプ" /%}

#### エラー {% #errors %}

[{% ui %}Errors{% /ui %}] タブのエラーをクリックすると、エラーの詳細が表示されるサイドパネルが開きます。フラストレーションシグナルが発生したかどうかを確認できます。

{% img src="real_user_monitoring/frustration_signals/errors_tab.png" alt="アクションサイドパネルの [Errors](エラー) タブ" /%}

## セッションリプレイでフラストレーションシグナルを確認する{% #watch-frustration-signals-in-session-replay %}

[Session Replay][7] では、実際のユーザーアクティビティをビデオのように再現して観察できます。リプレイでは、ユーザーがフラストレーションの兆候を示した際のアクションをビデオで確認できます。

セッションリプレイのタイムラインには、発生したイベントが時系列で表示されます。イベントにカーソルを合わせると、リプレイのその時点（デッドクリックが発生した時点など）に移動できます。

{% img src="real_user_monitoring/frustration_signals/session_replay_frustration_signals.png" alt="ブラウザの録画に表示されるフラストレーションシグナル" /%}

詳細については、[Session Replay のドキュメント][8] を参照してください。

## フラストレーションシグナルのアラートを作成する{% #create-alerts-for-frustration-signals %}

フラストレーションシグナルに関するモニターを作成し、アラートを設定することで、アプリケーションの重要なページでフラストレーションシグナルが発生した際に、自分やチームに通知を送ることができます。

例えば、特定のページでフラストレーションシグナルが発生した際に通知するアラートを設定するには、次のようにします。

{% img src="real_user_monitoring/frustration_signals/rum_monitor_frustration_count.png" alt="フラストレーションシグナルの数に基づいてアラートを通知する RUM モニターの作成" /%}

詳細については、[Real User Monitoring モニターのドキュメント][9] を参照してください。

## トラブルシューティング {% #troubleshooting %}

### キーボードのキー (Delete など) を押してもレイジクリックが作成されない{% #rage-clicks-are-not-being-created-when-a-user-presses-a-key-like-delete-on-the-keyboard %}

フラストレーションシグナルはマウスのクリックから生成されるものであり、キーボードの入力からは生成されません。

### サイドパネルに表示されるセッションのフラストレーションシグナルの数とイベントタイムラインの数が異なる{% #the-side-panel-does-not-show-that-a-session-has-a-different-number-of-frustration-signals-than-in-the-event-timeline %}

セッションがライブ状態の場合、情報を取得中であるため、バナーに表示される数がタイムライン上の数と異なる場合があります。

{% alert level="danger" %}
フィードバックの提供や機能リクエストの送信については、[Datadog サポート][10] までお問い合わせください。
{% /alert %}

[1]: https://app.datadoghq.com/rum/list
[2]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
[3]: /ja/real_user_monitoring/administer_and_extend_rum/dashboards/usage#frustration-signals
[4]: https://app.datadoghq.com/rum/explorer
[5]: /ja/dashboards/
[6]: /ja/monitors/
[7]: https://app.datadoghq.com/rum/replay/sessions/
[8]: /ja/session_replay/
[9]: /ja/monitors/types/real_user_monitoring/
[10]: /ja/help/
