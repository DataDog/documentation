---
algolia:
  tags:
  - usability
  - usability issue detection
  - ux friction
  - detect issues
aliases:
- /ja/product_analytics/usability/
description: 実際のユーザーセッションで生じる使いにくさを検出し、各問題を示すセッションリプレイを確認できる、優先順位付きのユーザビリティ問題一覧を取得します。
disable_toc: false
further_reading:
- link: /session_replay/
  tag: ドキュメント
  text: Session Replay
- link: /product_analytics/charts/funnel_analysis/
  tag: ドキュメント
  text: ファネル分析
- link: /account_management/rbac/permissions/
  tag: ドキュメント
  text: ロールベースのアクセス制御権限
title: Usability Issue Detection
---
{{< callout url="https://www.datadoghq.com/product-preview/usability-issue-detection/" header="プレビューへの参加">}}
Usability Issue Detection はプレビュー版です。アクセスをリクエストするには、フォームに記入します。
{{< /callout >}}

## 概要 {#overview}

Usability Issue Detection は、選択したセッションリプレイを分析し、ユーザーがどこで使いにくさを感じたかを特定します。結果は問題ごとにまとめられ、優先順位付きの一覧として表示されます。各問題には、重大度、カテゴリ、問題を示すセッションリプレイの例、およびユーザーが行った操作のステップバイステップの内訳が含まれます。問題には、繰り返し試す、先に進めなくなる、待たされる、タスクを完了できないといった、ユーザーが経験した使いにくさが反映されます。

Usability Issue Detection は、Real User Monitoring (RUM) または Product Analytics を使用する Session Replay のお客様が利用できます。ブラウザとモバイルの両方のセッションリプレイで機能します。

検出された各問題は、次のいずれかのカテゴリに分類されます。

カテゴリ | 意味 | 例
---|---|---
正常に機能しない操作 | ユーザーの操作が反映されない、失敗する、または誤った結果になる。| ユーザーが [**Add to cart**] をクリックしても、カート内の商品数が変わらず、エラーも表示されない場合。
操作できない・無効な状態 | ユーザーが必要とする操作項目が利用できず、どうすれば有効になるかも分からない。| サインアップフォームの [**Continue**] ボタンが無効のままで、どのフィールドが未入力かを示す表示もページ上にありません。
フィードバックの欠如 | ユーザーは何が起こったのか、なぜ起こったのか、次に何をすべきかが分かりませんでした。| ユーザーがプロフィールを保存しても確認メッセージが表示されず、[**Save**] をさらに 3 回クリックします。
待機と応答性 | インターフェースの遅延やラグがユーザーの妨げとなりました。| 検索結果が表示されるまでに数秒かかり、読み込みインジケーターも表示されないため、ユーザーは再度検索を実行します。
発見可能性とアフォーダンス | ユーザーは操作手段を見つけられないか、どこをクリックできるか判断できませんでした。| ユーザーは拡大表示を期待して商品画像を繰り返しクリックしますが、画像はクリックしても反応しません。
ワークフローの非効率性 | タスクの完了に不要な手順がかかったり、完了した作業をやり直さなければならなかったりしました。| 配送先住所を変更するために戻ると、ユーザーがすでに入力した支払い情報が消去されます。
ナビゲーション | ユーザーが意図しない場所に到達したか、作業に戻るために遠回りを強いられました。| 商品ページの [**Back**] リンクをクリックすると、検索結果ではなくホームページに戻ります。

各問題には重大度も設定されています: 

- **完了不能**: ユーザーはタスクを完了できませんでした。
- **重大な支障**: ユーザーはタスクを完了できましたが、多大な労力や時間を要しました。
- **軽微**: ユーザーは使いにくさに気づきましたが、タスクへの影響はほとんどありませんでした。

## 前提条件 {#prerequisites}

- **Session Replay**: アプリケーションで [Session Replay][1] を有効にします。Datadog はセッションリプレイを分析して、使いにくさを特定します。
- **RUM または Product Analytics**: 同じアプリケーションで [Real User Monitoring][2] または [Product Analytics][3] のいずれかを有効にします。
- **権限**: 分析の開始や問題のトリアージには、`session_replay_analysis_write` 権限が必要です。この権限は、Datadog の Standard ロールと Admin ロールに含まれています。カスタムロールには、デフォルトでは含まれていません。管理者は、[ロールベースのアクセス制御][4] を通じてカスタムロールにこの権限を付与できます。

## 分析の開始 {#start-an-analysis}

分析は 4 つの場所から開始できます。どの場所から開始しても、{{< ui >}}Detect Usability Issues{{< /ui >}}ダイアログが開きます。検索フィルター、リプレイ、またはファネルから開始した場合、ダイアログには一致するセッションが事前に選択されています。その後、範囲を確認して分析を開始できます。

### Session Replay の検索から {#from-session-replay-search}

1. [{{< ui >}}Session Replay{{< /ui >}} > {{< ui >}}Search Recordings{{< /ui >}}][5] に移動します。
1. リプレイリストを分析したいセッションに絞り込みます。国やデバイスなどのセッション属性や、ビューにアクセスしてからボタンをクリックするなどのユーザーの操作内容で絞り込むことができます。
1. {{< ui >}}Detect issues{{< /ui >}} を選択します。

{{< img src="session_replay/usability/search-entry-point.png" alt="セッションフィルターの下に [Detect issues](問題を検出) ボタンが強調表示された Session Replay 検索ページ。" style="width:100%;" >}}

### [Usability](ユーザビリティ) ページから {#from-the-usability-page}

1. [{{< ui >}}Session Replay{{< /ui >}} > {{< ui >}}Usability{{< /ui >}}][6] に移動します。
1. {{< ui >}}Detect Issues{{< /ui >}} を選択します。
1. ダイアログで {{< ui >}}Start from{{< /ui >}} を使用して、分析するセッションを選択します。[Search Recordings](録画の検索) ページに適用されたフィルターから、または保存済みの Product Analytics のファネルやローンチ内のセッションから開始できます。
1. 必要に応じて、フィルターを編集してセッションをさらに絞り込みます。

{{< img src="session_replay/usability/usability-entry-point.png" alt="[Detect Issues](問題を検出) ボタンが強調表示された [Usability] ページ。" style="width:100%;" >}}

### リプレイから{#from-a-replay}

1. セッションリプレイを開きます。
1. 分析したいビューでリプレイを一時停止します。
1. {{< ui >}}Detect issues for this view{{< /ui >}} を選択します。

{{< img src="session_replay/usability/replay-entry-point.png" alt="プレーヤー上で [Detect issues for this view](このビューの問題を検出) ボタンが強調表示された、一時停止中のセッションリプレイ。" style="width:100%;" >}}

### Product Analytics のファネルから {#from-a-product-analytics-funnel}

1. [ファネルチャート][7] を作成します。
1. ファネルチャートのステップを選択して、コンバージョン分析パネルを開きます。
1. {{< ui >}}Usability issues{{< /ui >}} の下で、{{< ui >}}Usability Analysis{{< /ui >}} を選択します。

ダイアログが開き、ファネルのステップがセッションフィルターとして設定されます。

{{< img src="session_replay/usability/funnel-entry-point.png" alt="コンバージョン分析パネルが開き、[Usability issues](ユーザビリティの問題) の下で [Usability Analysis](ユーザビリティ分析) ボタンが強調表示されたファネルチャート。" style="width:100%;" >}}

## 分析対象の選択{#choose-what-to-analyze}

{{< ui >}}Detect Usability Issues{{< /ui >}}ダイアログでは、分析するセッションと、各セッションのスキャン対象となる部分の2つを指定します。

### セッション {#sessions}

ダイアログには、対象期間と、条件に一致するセッション数が表示されます。ダイアログが分析範囲のステップで開いた場合は、{{< ui >}}Edit filters{{< /ui >}} を選択してセッションを変更します。フィルターの変更はこの分析のみに適用され、開始元のページは変更されません。

[- **Filter for sessions with attributes**]: ユーザー、環境、滞在時間、アクション数、その他のセッション属性でセッションを絞り込みます。
[- **Where users did**]: ユーザーがたどったビューとアクションを順番に選択します。例: `/cart` を表示し、その後 [**Checkout**] をクリックしたユーザー。
[- **Also analyze dropped-off sessions**]: 最初のステップを開始したものの、最後のステップを完了しなかったセッションも含めます。このオプションは、複数のステップを選択した場合に適用されます。操作上の問題に直面したユーザーは途中で離脱することが多いため、こうしたセッションには多くの問題が現れます。

最良の結果を得るには、該当するセッションを 100 件超集めることを目標にします。該当するセッションが少なすぎる場合、ダイアログに{{< ui >}}Too few to analyze{{< /ui >}}が表示されます。期間を広げるか、フィルターを削除して、より多くのセッションを含めます。

セッションを設定した後、{{< ui >}}Next{{< /ui >}}を選択します。

{{< img src="session_replay/usability/edit-filters.png" alt="セッションフィルターと 2 つのステップがあり、離脱セッションを含めるオプションが選択された [Detect Usability Issues](ユーザビリティの問題を検出) ダイアログ。" style="width:100%;" >}}

### 分析範囲 {#analysis-scope}

各セッションのどの範囲をスキャンするかを選択します。範囲を狭めると、関心のあるユーザーの行動経路の部分をより詳しく調べられ、無関係な問題の検出を減らせます。

- **セッション内のあらゆる場所で問題を検索**: 各セッションのすべてのビューをスキャンします。これを使用すると、最も幅広い問題を見つけられます。ステップを選択していない場合、これがデフォルトになります。
- **ユーザーが訪問した後の問題を検索** `<FIRST_STEP>`: 最初のステップと最後のステップの間でユーザーが最も頻繁に通るビューをスキャンします。離脱したセッションについては、最初のステップからユーザーがそれらのビューを離れるまでをスキャンします。このオプションは、複数のステップを選択した場合に表示され、その場合のデフォルトとなります。
- **特定のビューで問題を検索**: チェックアウトページなど、選択したビューのみをスキャンします。

{{< img src="session_replay/usability/analysis-scope.png" alt="[Detect Usability Issues] ダイアログの [Analysis scope](分析範囲) ステップ。3 つの範囲オプションと [Analyze sessions](セッションを分析) ボタンが表示されています。" style="width:100%;" >}}

### 分析を実行{#run-the-analysis}

**注**: Usability Issue Detection は Preview 期間中は無料です。課金は Preview 終了後に開始されます。

開始するには {{< ui >}}Analyze sessions{{< /ui >}} を選択します。

分析はバックグラウンドで実行され、数分かかります。開始すると [Usability](ユーザビリティ) ページが開き、実行中の分析で絞り込まれた状態で進行状況バーが表示されます。問題は分析で確認されると順次表示され、分析の実行中もページを離れることができます。

## 問題を表示{#view-issues}

[Usability] ページの [{{< ui >}}Issues Found{{< /ui >}}] タブには、検出された問題が一覧表示されます。各カードには、問題のタイトル、ビュー、重大度、カテゴリが表示されます。また、その問題を含むリプレイの数と、期限切れのリプレイの数も表示されます。カテゴリにカーソルを合わせると、その定義を確認できます。

問題は次の2つのリストに分けられます。

- **[Needs triage](トリアージが必要)**: チームの誰も確認していない問題です。
- **[Triaged](トリアージ済み)**: チームがマークした問題、およびすべてのリプレイの期限が切れた問題です。[{{< ui >}}Status{{< /ui >}}] フィルターを使用して、1 つのトリアージステータスのみを表示します。

フィルターを使用して、重大度、ビュー名、問題カテゴリ、または分析でリストを絞り込みます。[{{< ui >}}Analysis{{< /ui >}}] フィルターには、1 回の分析で検出された問題のみが表示されます。[{{< ui >}}Most severe{{< /ui >}}] で並べ替えると、影響度の高い問題から順に表示されます。

{{< img src="session_replay/usability/issues-list.png" alt="[Needs triage] リストと [Triaged] リスト、および問題カード上のトリアージボタンが強調表示された [Issues Found](検出された問題) タブ。" style="width:100%;" >}}

### 問題の詳細 {#issue-details}

問題を選択して詳細を開くと、以下が表示されます。

- **問題の識別**
  - **タイトルと説明**: 操作上の支障の概要とユーザーへの影響。
  - **カテゴリ**: [概要](#overview)セクションに記載されているカテゴリのいずれか。
  - **ビュー名**: 問題が発生しているページまたはビュー。
- **影響と優先度**
  - **重大度**: [Blocking](操作不能)、[Disruptive](操作に支障)、または [Minor](軽微)。
  - **影響範囲**: 過去 30 日間に影響を受けたユーザー数。Datadog は、問題の影響範囲を計算できない場合、このフィールドを非表示にします。
- **調査**
  - **セッション例**: 問題が発生する瞬間にプレーヤーの再生位置が設定された、その問題を示すセッションリプレイ。
  - **セッションリストとステップの内訳**: 同じ問題が発生したセッションと、ユーザーが行った操作のタイムスタンプ付きの内訳。ステップを選択すると、リプレイのその瞬間にジャンプします。
  - **関連エラー**: 問題に関連付けられたエラーがある場合は、そのエラーへのリンク。

{{< img src="session_replay/usability/issue-details.png" alt="説明、セッションリプレイの例、セッションリスト、ステップの内訳が表示されている問題の詳細パネル。" style="width:100%;" >}}

## 問題のトリアージ {#triage-issues}

チームが新たな操作上の支障とすでに対処した問題を区別できるように、各問題をトリアージします。問題カードまたは問題の詳細で、以下のいずれかを選択します。

- **[Real issue](実際の問題)**: 問題は実際に存在し、修正する価値があります。
- **[Won't fix](修正しない)**: 問題は実際に存在しますが、チームは修正を予定していません。
- **[Not real](実際の問題ではない)**: 問題は実際には存在しないか、対処できません。Datadog はこのフィードバックを使用して、今後の検出を改善します。

トリアージされた問題は [{{< ui >}}Needs triage{{< /ui >}}] から [{{< ui >}}Triaged{{< /ui >}}] に移動します。決定を取り消すには、[{{< ui >}}Triaged{{< /ui >}}] リスト内の問題で [{{< ui >}}Undo{{< /ui >}}] を選択します。

後の分析で同じ問題が再び見つかった場合、Datadog は重複する問題を作成する代わりに、既存の問題に新しいセッションを追加します。

## 分析履歴{#analysis-history}

[{{< ui >}}History{{< /ui >}}] タブには、すべてのエントリーポイントから実行された過去の分析が一覧表示されます。各実行について、分析範囲、検出された問題の数、ステータス、開始したユーザー、実行日時が表示されます。[{{< ui >}}Status{{< /ui >}}] フィルターを使用してリストを絞り込みます。

分析の実行履歴から、次の操作ができます。

- [{{< ui >}}View Issues{{< /ui >}}] を選択して、その分析で絞り込まれた [{{< ui >}}Issues Found{{< /ui >}}] タブを開きます。
- 分析実行のメニューを開き、[{{< ui >}}Rerun Usability Analysis{{< /ui >}}] を選択して同じ分析範囲で再実行します。
- ファネルから開始した分析については、実行のメニューを開き、[{{< ui >}}View funnel{{< /ui >}}] を選択します。

{{< img src="session_replay/usability/history.png" alt="分析の実行履歴を一覧表示する [History](履歴) タブ。[View Issues](問題を表示) ボタンと、開かれた実行メニューが強調表示されています。" style="width:100%;" >}}

## データ保持{#data-retention}

Datadog は、検出された問題を 15 か月間保持します。

各問題は、それを示すセッションリプレイに関連付けられています。セッションリプレイの[デフォルトの保持期間は 30 日間][8]です。リプレイの有効期限が切れると、そのリプレイは問題のセッションリストに表示されなくなります。問題に関するすべてのリプレイの有効期限が切れると、Datadog はその問題を [{{< ui >}}Needs triage{{< /ui >}}] から削除し、[{{< ui >}}Expired{{< /ui >}}] ラベルを付けて [{{< ui >}}Triaged{{< /ui >}}] に表示します。その後の分析で問題が再び見つかった場合、新しいリプレイとともに [{{< ui >}}Needs triage{{< /ui >}}] に戻ります。

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/session_replay/
[2]: /ja/real_user_monitoring/
[3]: /ja/product_analytics/
[4]: /ja/account_management/rbac/permissions/
[5]: https://app.datadoghq.com/rum/replay/sessions/
[6]: https://app.datadoghq.com/rum/replay/usability
[7]: /ja/product_analytics/charts/funnel_analysis/
[8]: /ja/data_security/data_retention_periods/