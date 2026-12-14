---
further_reading:
- link: /incident_response/on-call/
  tag: ドキュメント
  text: Datadog On-Call
- link: /incident_response/on-call/pages/
  tag: ドキュメント
  text: ページ
- link: /incident_response/on-call/escalation_policies/
  tag: ドキュメント
  text: エスカレーションポリシー
- link: /incident_response/on-call/notification_preferences/
  tag: ドキュメント
  text: 通知設定
title: On-Call Analytics
---
## 概要 {#overview}

On-Call Analytics は、ページ通知がチームや対応者にどのような影響を与えるかを示します。これを使用して、通知の多いサービスやモニターを見つけ、対応者がページ通知を確認して解決するまでの時間を測定し、日中のどの時間帯に対応者が作業を中断されるかを確認します。

On-Call Analytics を開くには、[{{< ui >}}On-Call{{< /ui >}} > {{< ui >}}Analytics{{< /ui >}}][1] に移動します。このページには2つのタブがあります。

[- [Page Review](#page-review)](ページレビュー): 組織または選択したチームのページ通知の状況を要約する、あらかじめ用意されたウィジェットです。
[- [Explorer](#explorer)](エクスプローラー): 個々の On-Call イベントを検索、可視化、エクスポートするためのクエリインターフェースです。

## [ Page Review {#page-review}]

{{< img src="incident_response/on-call/analytics/on-call-analytics-page-review.png" alt="過去 1 週間の全チームの [Page Review] タブ。[On-Call Overview](オンコール概要) セクションに、[Total Pages](ページ通知の総数)、[MTTA](平均確認時間)、[MTTR](平均解決時間) が表示されています。" style="width:100%;" >}}

[Page Review] タブには、ページ通知の状況を要約するウィジェットがあらかじめ用意されています。どのチームが最も頻繁にページ通知を受けているか、ページ通知が期限内に確認されているかなど、オンコール対応に関する一般的な疑問に答えます。

{{< ui >}}Team{{< /ui >}} フィルターを使用して 1 つ以上のチームを確認するか、{{< ui >}}All teams{{< /ui >}} のままにして組織全体を確認し、期間を選択します。ページ通知の総数、平均確認時間 (MTTA)、平均解決時間 (MTTR) は、それぞれ前の期間と比較されます。メトリックの {{< ui >}}View Pages{{< /ui >}} をクリックすると、その数値の元となったページ通知を確認できます。

[Page Review] を使用して、以下を行います: 

- **応答時間を測定する**: MTTA と MTTR の推移を追跡し、エスカレーションや、確認されずに自動解決されたページ通知を確認します。
- **通知の多いアラートを見つける**: 最も頻繁にページ通知を発するサービスとモニターを特定します。自動解決されたページ通知が多い場合や、ほとんどのページ通知が単一のモニターから発せられている場合は、調整できるアラートがあることを示している場合がよくあります。
- **ページ通知の負荷を比較する**: どのチームや対応者が最も多くのページ通知を受けているか、またページ通知の内訳をソース、ターゲット、緊急度別に確認します。チームランキングは、チームフィルターが適用されていない場合にのみ表示されます。
- **勤務時間外の中断を特定する**: 各対応者の現地のタイムゾーンで、緊急度の高い通知のヒートマップを曜日別・時間帯別に確認します。

## [ Explorer {#explorer}]

[Explorer] タブでは、On-Call イベントをクエリし、独自の可視化を作成できます。{{< ui >}}Type{{< /ui >}} ドロップダウンからイベントタイプを選択します: 

|  カテゴリ |  イベントタイプ |
|----------|-------------|
|  [Page Events](ページイベント) |  [Created](作成)、[Acknowledged](確認済み)、[Acknowledgement Timeout](確認タイムアウト)、[Escalated](エスカレーション済み)、[Re-assigned](再割り当て済み)、[Resolved](解決済み)、[On Hold](保留中)、[Released](保留解除済み) |
|  [Others](その他) |  [Notification Sent](通知送信)、[Shift Change](シフト交代) |

[Explorer] の列とファセットは、イベントタイプによって異なります。例えば、[Acknowledged] イベントには、ページ通知を確認したユーザー、ページ通知の継続時間、最初の確認までの時間が含まれます。

`page.target.team_handle:<TEAM_HANDLE>` のようなクエリ、またはファセットパネルを使用してイベントをフィルタリングし、期間を選択します。{{< ui >}}Visualize as{{< /ui >}} の下で、結果をリスト、時系列、トップリスト、棒グラフ、またはテーブルとして表示します。リストビューでイベントをクリックすると、そのすべての属性が表示されます。

{{< img src="incident_response/on-call/analytics/on-call-analytics-explorer.png" alt="各ページを承認したユーザー名でグループ化し、特定のチームの承認イベントをトップリストとして表示しているエクスプローラータブ。" style="width:100%;" >}}

例えば、どの対応者がチームのページ通知を確認し、どれくらいの時間がかかっているかを確認するには、次のようにします: 

1. {{< ui >}}Type{{< /ui >}} ドロップダウンから {{< ui >}}Acknowledged{{< /ui >}} を選択します。
2. 検索バーに `page.target.team_handle:<TEAM_HANDLE>` を入力します。
3. {{< ui >}}Visualize as{{< /ui >}} の下で {{< ui >}}Top List{{< /ui >}} を選択します。
4. {{< ui >}}by{{< /ui >}} フィールドで {{< ui >}}Page Acknowledged by User Name{{< /ui >}} を選択します。
5. 応答時間を比較するには、{{< ui >}}All Events{{< /ui >}} を {{< ui >}}Time to 1st Acknowledge{{< /ui >}} に置き換え、{{< ui >}}Count of{{< /ui >}} を {{< ui >}}Avg of{{< /ui >}} に変更します。

イベントをエクスポートするには、{{< ui >}}Visualize as{{< /ui >}} の下で {{< ui >}}List{{< /ui >}} または {{< ui >}}Table{{< /ui >}} を選択し、{{< ui >}}Download as CSV{{< /ui >}} をクリックします。可視化を他の場所で再利用するには、{{< ui >}}Save to Dashboards{{< /ui >}} をクリックするか、{{< ui >}}More...{{< /ui >}} をクリックして {{< ui >}}Save to Notebook{{< /ui >}} を選択します。[List](リスト) の可視化は、ダッシュボードやノートブックに保存できません。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/on-call/analytics