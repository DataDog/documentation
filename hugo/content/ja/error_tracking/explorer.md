---
description: Error Tracking Explorer について学ぶ
further_reading:
- link: /monitors/types/error_tracking
  tag: ドキュメント
  text: Error Tracking Monitors について学ぶ
title: Error Tracking Explorer
---
## 概要 {#overview}

{{< img src="error_tracking/error-tracking-overview-3.png" alt="Error Tracking Explorer におけるイシューの詳細" style="width:100%;" >}}

Error Tracking Explorer では、イシューを表示、フィルタリング、調査できます。イシューとは、同じバグに関連する類似エラーのグループです。Datadog は、エラータイプ、エラーメッセージ、スタックトレースなどの属性を使用して各エラーのフィンガープリントを計算し、イシューを作成します。同じフィンガープリントを持つエラーは、同じイシューにグループ化されます。

## イシューを調査する {#explore-your-issues}

Error Tracking Explorer にリストされている各項目はイシューであり、エラーに関する以下の概要情報が含まれます。

-   エラータイプとエラーメッセージ
-   基となるエラーが発生したファイルへのパス
-   イシューのライフタイムに関する重要な情報: 
    -   最初と最後に確認された日時
    -   経時的な発生回数のグラフ
    -   選択した期間内の発生回数

イシューには以下のタグも付けられます: 
- `New` イシューが初めて確認されたのが 2 日未満前で、状態が {{< ui >}}FOR REVIEW{{< /ui >}} の場合([イシューの状態][5]を参照)
- `Regression` イシューが {{< ui >}}RESOLVED{{< /ui >}} で、新しいバージョンで再発した場合([回帰検出][6]を参照)
- `Crash` アプリケーションがクラッシュした場合
-  [Suspected Cause][3] がある場合

###  時間範囲 {#time-range}

{{< img src="real_user_monitoring/error_tracking/time_range.png" alt="Error Tracking の時間範囲" style="width:80%;" >}}

時間範囲は、Explorer の右上にタイムラインとして表示されます。この機能を使用すると、選択した期間内にエラーが発生したイシューを表示できます。ドロップダウンからプリセット範囲を選択して、時間範囲を変更します。

###  並べ替え {#sorting}

以下のいずれかのオプションを使用して、リスト内のイシューを並べ替えます。
-   {{< ui >}}Relevance{{< /ui >}}は、イシューの複数の特徴を組み合わせて、コードに関連するイシュー、最近発生したイシュー、または発生件数が急増しているイシューを優先します。Error Tracking は、イシューの発生からの経過時間、過去 1 日の発生状況、過去 1 時間での顕著な増加、アプリケーションのクラッシュを引き起こしたかどうかを分析します。
-   {{< ui >}}Count{{< /ui >}}選択した期間における発生総数に基づいてイシューを並べ替えます。
-   {{< ui >}}Newest{{< /ui >}}最初に確認された日時でイシューを並べ替えます。
-   {{< ui >}}Impacted Sessions{{< /ui >}}影響を受けた [RUM(リアルユーザーモニタリング) セッション][4] の数に基づいてイシューを並べ替えます。

###  ファセット {#facets}

{{< img src="/error_tracking/facets-panel-2.png" alt="Error Tracking ファセット" style="width:100%;" >}}

Error Tracking は、イシューから定義済みの属性リストを自動的にインデックス化し、それらからファセットを作成します。ファセットには、選択した期間における属性の異なる値がすべて表示され、該当するイシューの数などの基本的な分析情報が提供されます。ファセットを使用すると、特定の属性を軸にイシューを分析したり、フィルタリングしたりできます。

一般的に使用されるエラー属性には、以下のようなものがあります。
| 属性| 説明|
|-----------|-------------|
| `error.message`| エラーに関連付けられたメッセージ。|
| `error.type` | エラーのタイプまたはクラス。|
| `error.stack` | エラーに関連付けられたスタックトレース。|
| `error.handling` | エラーが処理されたかどうかを示します。APM(アプリケーションパフォーマンスモニタリング) エラーは、親スパンが操作の成功(`HTTP 200`、`gRPC OK`)またはエラー処理の成功(`HTTP 400`、`gRPC NOT_FOUND`)を報告した場合、`handled` と見なされます。RUM エラーは、コード内で手動でキャプチャされない場合、`unhandled`となります。|

[Edit](編集) アイコンをクリックすると、表示または非表示にできるファセットのリストが表示されます。

{{< img src="/error_tracking/error-tracking-facets.png" alt="鉛筆アイコンをクリックすると、Error Tracking のファセットの表示と非表示を切り替えられます。" style="width:100%;" >}}

### イシューレベルのフィルター {#issue-level-filters}

Error Tracking では、エラーイベントに加えて、表示するイシューのリストを絞り込むためのイシューレベルのフィルターを提供しています。

{{< img src="error_tracking/issue-level-filters-2.png" alt="Error Tracking におけるイシューレベルのフィルター" style="width:100%;" >}}

#### ソース{#sources}

Error Tracking は、複数の Datadog 製品(RUM、Logs、APM)からのエラーを統合ビューに集約し、スタック全体のエラーを監視してトラブルシューティングできるようにします。エクスプローラーでは、{{< ui >}}All{{< /ui >}}、{{< ui >}}Browser{{< /ui >}}、{{< ui >}}Mobile{{< /ui >}}、または {{< ui >}}Backend{{< /ui >}} のイシューを表示するよう選択できます。

より詳細にフィルタリングするには、特定のログソースでイシューを絞り込んだり、SDK(ソフトウェア開発キット)でプログラミング言語に対象を限定したりできます。

#### 修正案あり{#fix-available}

AI(人工知能) が生成した修正案があるイシューのみを表示して、問題を迅速に解決します。

#### チームフィルター{#teams-filters}

[Issue Team Ownership][2] は、Git `CODEOWNERS` とサービスのオーナー情報を活用して、チームに関連するイシューをすばやく特定するのに役立ちます。

#### 担当者 {#assigned-to}

イシューを自分自身や最も詳しいチームメンバーに割り当てて追跡し、担当者ごとにイシューリストを簡単に絞り込めます。

#### Suspected Cause {#suspected-cause}

[Suspected Cause][3] を使用すると、エラーのフィルタリングと優先順位付けが迅速化され、チームが潜在的な根本原因により効果的に対処できるようになります。

## イシューを調査する {#inspect-an-issue}

イシューをクリックするとイシューパネルが開き、詳細情報を確認できます。

{{< img src="real_user_monitoring/error_tracking/issue_summary_2.png" alt="イシューの概要を表示する Error Tracking イシューパネルの上部" style="width:80%;" >}}

イシューのトラブルシューティングに必要な概要情報は、パネルの上部にあります。ここから、イシューのライフサイクル(最初と最後に発生した日付、合計件数、および発生件数の経時的な推移)を把握できます。

{{< img src="real_user_monitoring/error_tracking/error_sample_2.png" alt="エラーサンプルを表示する Error Tracking イシューパネルの下部" style="width:80%;" >}}

イシューパネルに表示される情報は、エラーソースによって異なります。例えば、APM エラーから作成されたイシューには、リソース名や操作名などのエラースパンタグが表示され、関連するトレースやリンクされたログに直接アクセスできます。

イシューパネルの下部では、関連するイシューのエラーサンプルを確認できます。各エラーサンプルには、エラーのスタックトレースや影響を受けたユーザーの特性など、トラブルシューティングに必要な情報が表示されます。

## 新規または影響の大きいエラーの通知を受け取る {#get-alerted-on-new-or-impactful-errors}

新しいイシューが発生した直後に確認することで、深刻化する前に先回りして特定し、修正する機会が得られます。Error Tracking モニターを使用すると、新しいイシューや、システムやユーザーに大きな影響を与えるイシューを追跡できます([Error Tracking Monitors][7]を参照)

エクスプローラーから検索クエリを直接エクスポートして、関連するスコープで Error Tracking Monitor を作成できます: 

{{< img src="/error_tracking/create-monitor.mp4" alt="検索クエリを Error Tracking モニターにエクスポートする" video=true >}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/events
[2]: /ja/error_tracking/issue_team_ownership
[3]: /ja/error_tracking/suspected_causes
[4]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/search/#event-types
[5]: /ja/error_tracking/issue_states
[6]: /ja/error_tracking/regression_detection
[7]: /ja/monitors/types/error_tracking