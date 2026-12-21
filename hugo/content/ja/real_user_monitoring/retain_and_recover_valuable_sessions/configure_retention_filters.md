---
aliases:
- /ja/real_user_monitoring/rum_without_limits/retention_filters/
description: RUM without Limits におけるリテンションフィルターの仕組みを学びます。
further_reading:
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/
  tag: ドキュメント
  text: 価値あるセッションの保持と復元
- link: /real_user_monitoring/measure_health_with_metrics/out_of_the_box_metrics/
  tag: ドキュメント
  text: すぐに使えるメトリクス
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/control_volumes_with_quotas/
  tag: ドキュメント
  text: クォータによるボリュームの制御
- link: /real_user_monitoring/guide/retention_filter_best_practices/
  tag: ガイド
  text: リテンションフィルターのベストプラクティス
- link: https://learn.datadoghq.com/courses/rum-retention-filters
  tag: ラーニングセンター
  text: 'インタラクティブラボ: RUM リテンションフィルター'
- link: https://www.datadoghq.com/blog/rum-apm-retention-filters
  tag: ブログ
  text: リテンションフィルターを使用してフロントエンドデータとバックエンドデータを統合・関連付ける
title: リテンションフィルターの設定
---
{{< learning-center-callout header="ラーニングセンターで RUM リテンションフィルターを試す" btn_title="[Enroll Now](今すぐ登録)" btn_url="https://learn.datadoghq.com/courses/rum-retention-filters" hide_image="false" >}}
  RUM リテンションフィルターを使用して、保存するセッションデータを制御し、オブザーバビリティ予算を最適化する方法を学びます。
{{< /learning-center-callout >}}

## 概要 {#overview}

リテンションフィルターは、[RUM Session Explorer](RUM セッションエクスプローラー) で使用されるものと同様のクエリセットであり、RUM イベント(セッション、ビュー、アクション、リソースなど)が取り込まれる際に実行されます。これらのフィルターは、セッションを標準の 30 日間の RUM 保持期間にわたって保存するか、破棄するかを決定します。

**保持率**は、保持する一致セッションの割合を指定するもので、これによりコスト管理が向上します。フィルターは個々のイベントに対して照合されますが、セッションを保持するサンプリング判定が下されると、そのセッションを構成するすべてのイベントが保持されるため、ユーザーセッションのエンドツーエンドの可視性が確保されます。

お客様の構成は、[永続リテンションフィルター](#permanent-retention-filters)、[除外フィルター](#exclusion-filters)、[カスタムリテンションフィルター](#custom-retention-filters)という3種類のフィルターで構成されています。イベントがフィルターを通過するパスについては、[フィルターの種類](#types-of-filters)を参照します。

## 仕組み{#how-it-works}

定義済みのクエリに基づいて、セッションを構成するイベントのいずれかがリテンションフィルターに一致し、設定された保持率に基づいて保持対象に選ばれると、そのセッションは直ちに保存されます。

{{< img src="real_user_monitoring/rum_without_limits/rum-without-limits-how-retention-filters-work-2.png" alt="リテンションフィルターの論理フローと、それが最終的に保持されるセッション数に与える影響を示す図" style="width:80%" >}}

リテンションフィルターの論理フローは以下の通りです。

- 各イベントは、フィルターに対して順番に評価されます。
- イベントがフィルターに一致すると、保持率によってセッション全体の保持が決定されます。いずれの場合も、イベントは後続のフィルターに対して評価されないため、**リテンションフィルターの順序が重要**になります。
- セッションが保持されると、[Session Explorer](セッションエクスプローラー) やその他の RUM ページで利用可能になり、その後のイベントはフィルターを通ることなく自動的に保持されます。

**注**: 

- イベントがいずれのフィルターにも一致しない場合、またはフィルターに一致しても保持率によってサンプリングされなかった場合でも、同じセッションの後のイベントは引き続き評価されるため、最終的にセッションが保持される可能性があります。
- 時間の経過とともに更新される属性に対するフィルターには注意してください。エラー数は 0 から始まりリアルタイムで更新されるため、エラー数が 2 未満のセッションに対するフィルターは、ほぼすべてのセッションに一致します。`@session.error.count >= 2`などの「以上」(≥)条件を使用するか、`@session.is_active: false`または `@view.is_active: false`を追加してオブジェクトが完了するのを待ちます。
- イベントは必ずしも発生した順序で評価されるわけではなく、イベント `B`がイベント `A`より先に評価されることもあります。すべてのイベントは、評価の抜け漏れを防ぐため、最終的にリテンションフィルターのリストに対して評価されます。

## フィルターの種類{#types-of-filters}

{{< img src="real_user_monitoring/rum_without_limits/retention-filters-types.png" alt="[Retention Filters](リテンションフィルター) ページにある 3 つのフィルターグループ: [Permanent Filters](永続フィルター)、[Exclusion Filters](除外フィルター)、[Custom Retention Filters](カスタムリテンションフィルター)" style="width:100%" >}}

すべての RUM イベントは、設定に従って同じ順序で処理されます。

1. イベントは **永続リテンションフィルター**に対して評価されます。これらは定義済みであり、編集することはできません。イベントがいずれかに一致した場合、そのセッションは保持されます。
1. イベントは**除外フィルター**に対して評価されます。イベントがいずれかに一致した場合、それ以上の評価は行われません。
1. イベントがいずれの除外フィルターにも一致しない場合、**カスタムリテンションフィルター**に対して順番に評価されます。イベントがいずれかに一致し、保持率によってサンプリングされた場合、そのセッションは保持されます。

3つのタイプは、一致した場合の動作が異なります。

| フィルタータイプ                | イベントが一致した場合                                                |
| -------------------------- | -------------------------------------------------------------------- |
| 永続リテンションフィルター | セッションが保持されます。                                             |
| 除外フィルター | イベントはカスタムリテンションフィルターに対する評価をスキップします。     |
| カスタムリテンションフィルター | 設定された保持率に従って、セッションが保持されます。 |

## 永続リテンションフィルター {#permanent-retention-filters}

永続リテンションフィルターは、変更、無効化、削除ができない定義済みのリテンションフィルターです。これらはリテンションフィルターリストの最上部に配置されます。

{{< img src="real_user_monitoring/rum_without_limits/permanent-retention-filters.png" alt="[Permanent Filters] グループが展開され、[RUM-APM Flat Sampling](RUM-APM フラットサンプリング)、[Synthetics Sessions](Synthetics セッション)、[Sessions with forced replays](強制収集されたリプレイを含むセッション) の各フィルターが表示されます。" style="width:100%" >}}

永続リテンションフィルターには以下の 3 種類があります。

- {{< ui >}}RUM-APM Flat Sampling{{< /ui >}}: 取り込まれた分散トレースを含むセッションの 1%を保持します(そのトレースも APM でインデックス化します)。これらのセッション(およびそのトレース)は、**RUM 課金(または APM 課金)の対象外となります**。
- {{< ui >}}Synthetics Sessions{{< /ui >}}: [Synthetic Monitoring][1] によって生成されたすべてのセッションを保持します。これらのセッションは Synthetic Monitoring として請求され、**RUM 課金の対象外**となります。
- {{< ui >}}Sessions with forced replays{{< /ui >}}: [強制収集][2]メカニズムを通じてリプレイが強制的に収集されたすべてのセッションを保持します。

<div class="alert alert-info">[RUM-APM Flat Sampling] 永続リテンションフィルターは、以下の SDK にのみ適用されます。<br> - Browser 6.5.0+ <br> - Android 3.0.0+ <br> - iOS 3.3.0+ <br> - React Native 3.0.0+ <br> - Flutter 3.0.0+ <br></div>

## 除外フィルター {#exclusion-filters}

{{< img src="real_user_monitoring/rum_without_limits/exclusion-filters-excluded-errors.png" alt="[Exclusion Filters] グループが展開され、定義済みの [Excluded errors from Error Tracking](Error Tracking から除外されたエラー) フィルターと、イベントタイプおよびクエリを伴う 2 つのカスタム除外フィルターが表示されます。" style="width:100%" >}}

除外フィルターを使用すると、対象となるイベントはカスタムリテンションフィルターによる評価をスキップします。これらは永続リテンションフィルターの後に適用されます。

同じイベントがすべてのカスタムリテンションフィルターに関連しない場合(例: 自己申告型ボットのトラフィック、廃止されたアプリケーションのバージョン、既知の大量に発生するエラーなど)に使用します。

<div class="alert alert-warning">除外フィルターは<strong>イベント</strong>に適用され、セッションには適用されません。イベントを除外してもセッションが破棄されることはありません。同じセッション内の別のイベントがカスタム保持フィルターに一致した場合、除外されたイベントを含め、セッション全体が保持されます。</div>

除外フィルターは、リテンションフィルターと同様にイベントタイプとクエリで構成されますが、2 つの違いがあります。

- 除外フィルターは、単一のイベントタイプではなく [**All events**](すべてのイベント) を対象にできます。これにより、`@device.type`や `@geo.country`など、すべてのイベントで共有される属性やタグに基づいて除外できます。
- 除外フィルターには保持率がありません。イベントに一致するかしないかのいずれかなので、**除外フィルターの順序は重要ではありません**。

### Error Tracking の除外設定の再利用 {#reusing-error-tracking-exclusions}

リストの最上部にある定義済みの除外フィルターは、[Error Tracking で除外した][10]エラーを対象とするため、同じ除外設定を 2 箇所で管理する必要はありません。

このフィルターは有効または無効にできますが、編集や削除はできません。

## カスタム保持フィルター {#custom-retention-filters}

{{< img src="real_user_monitoring/rum_without_limits/custom-retention-filters.png" alt="カスタム保持フィルターグループが展開され、イベントタイプ、保持率、保持されたセッション数とともに、順序付けられた 2 つのフィルターが表示されます。" style="width:100%" >}}

カスタム保持フィルターは、ユーザーが作成および管理するフィルターです。それぞれにイベントタイプ、クエリ、保持率が設定されており、各フィルターでセッションを保持できます。

### フィルタークエリでイベントを除外する {#excluding-events-with-a-filter-query}

カスタム保持フィルターは、除外するセッションではなく、保持するセッションを指定します。保持率を 0% に設定することはできません (最小値は 0.1% です)。さらに、構成内の他のフィルターによってセッションが保持される可能性があるため、保持率を低く設定しても効果的な除外方法にはなりません。

単一のフィルターがイベントのサブセットに一致しないようにするには、**そのフィルターのクエリ内**に除外設定を追加します。例: 

- 保持フィルターに`-version:(1* OR 2*)`を追加すると、そのフィルターがアプリケーションの古いバージョン 1 と 2 のイベントを保持しないようにできます。
- 保持フィルターに`-@device.type:Bot`を追加すると、検索エンジンのクローラーやその他の自己申告ボットがそのフィルターから除外されます。
- 保持フィルターに `-@geo.country:"South Korea"` を追加すると、そのフィルターから韓国のセッションが除外されます。

クエリ内の除外設定は、それを含むフィルターにのみ適用されます。他のフィルターが同じセッションを保持する可能性があるため、この方法で設定全体からイベントを除外するには、**すべての**フィルターで除外設定を繰り返す必要があり、フィルターを追加するたびに再度繰り返す必要があります。

すべてのカスタム保持フィルターから一度にイベントを除外するには、代わりに[除外フィルター](#exclusion-filters)を使用します。

**注**: 除外フィルターに一致するイベントはカスタム保持フィルターに到達しないため、そのセッションの保持をトリガーしません。

## セットアップ{#setup}

フィルターを設定するには、RUM ページの右上隅にある{{< ui >}}Settings{{< /ui >}} > {{< ui >}}Retention Filters{{< /ui >}}をクリックして直接アクセスします。

以下の操作も可能です。

1. [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Manage Applications{{< /ui >}}][3]に移動します。
1. RUM アプリケーションを作成するか、既存のアプリケーションをクリックします。
1. [Product Settings](製品設定) の下にある{{< ui >}}Retention Filters{{< /ui >}}ページに移動します。

### フィルターを作成する {#creating-a-filter}

保持フィルターまたは除外フィルターを作成するには、

1. 作成するフィルタータイプのセクションで、{{< ui >}}\+ Add Filter{{< /ui >}}ボタンをクリックします。
1. フィルターにわかりやすい名前を付けます。
1. ドロップダウンからイベントタイプを選択し、クエリを入力します。[RUM Explorer][4] で記述できるクエリであれば、どれでも機能します。除外フィルターは{{< ui >}}All events{{< /ui >}}をターゲットにすることもできます。
1. カスタム保持フィルターの場合は、必要に応じて、クエリに一致するセッションに対する保持率を設定します。{{< ui >}}Generate Estimate{{< /ui >}}をクリックすると、この保持率を設定する際の参考になります。除外フィルターには保持率はありません。

新しいカスタム保持フィルターは、カスタム保持フィルターリストの末尾に追加されます。Datadog が新しいフィルターを反映して適用を開始するまで、数秒かかります。

フィルターの作成には、両方のタイプのフィルターで同じ権限が必要です。

### フィルターを変更する {#modifying-filters}

{{< img src="real_user_monitoring/rum_without_limits/modifying-filters.png" alt="保持フィルターを変更するには、フィルターにカーソルを合わせます。" style="width:100%" >}}

#### フィルターを編集する {#edit-a-filter}

既存のフィルターを変更するには: 

1. フィルターにカーソルを合わせ、{{< ui >}}Edit{{< /ui >}}アイコンをクリックします。
1. {{< ui >}}Save Changes{{< /ui >}}をクリックします。

#### フィルターを複製する {#duplicate-a-filter}

フィルターを複製するには: 

1. フィルターにカーソルを合わせ、{{< ui >}}Duplicate{{< /ui >}}アイコンをクリックします。
1. フィルターに必要な変更を加え、{{< ui >}}Save Changes{{< /ui >}}をクリックします。

#### フィルターを削除する {#delete-a-filter}

フィルターを削除するには: 

1. フィルターにカーソルを合わせ、{{< ui >}}Delete{{< /ui >}}アイコンをクリックします。
1. {{< ui >}}Confirm{{< /ui >}}をクリックします。

#### フィルターを無効化する {#disable-a-filter}

無効化されたフィルターはイベントを無視します。無効化されたカスタム保持フィルターはサンプリングの決定を行わず、無効化された除外フィルターはイベントを除外しません。

フィルターの右側にあるトグルを使用して、フィルターを無効または有効にします。

#### フィルターの並べ替え {#reorder-filters}

フィルターをドラッグアンドドロップして、新しい位置に並べ替えます。

除外フィルターの順序は重要ではないため、並べ替えはカスタム保持フィルターにのみ適用されます。

### クォータによる保持の上限設定 {#capping-retention-with-quotas}

保持フィルター全体で 1 日あたりに保持されるセッションの総数に上限を設定するには、[クォータによるボリュームの制御][9]を参照します。

## 保持フィルターとリプレイの連携の仕組み {#how-retention-filters-work-with-replays}

保持フィルターを使用して、リプレイのセッションサンプリングを管理できます。リプレイを含むセッションが課金対象となるたびに、セッションイベントとビデオ録画の両方が保持され、課金されます。つまり、SDK からセッションの 100% とリプレイの 100% を収集している場合、保持フィルターがセッションを保持するたびに、Datadog はセッションとリプレイの両方を保持し、課金します。

**注**: Datadog のモバイル SDK でも、固定のサンプリング率に依存せずに[録画の開始と停止を条件付きで制御する API][2]を提供していますが、デフォルトでは Browser SDK によって強制的に録画されたリプレイのみが保持されます。

## クロスプロダクト保持フィルター {#cross-product-retention-filters}

クロスプロダクト保持フィルターを使用すると、異なる製品間の相関関係を最適化し、より豊富なテレメトリを保持できます。RUM 保持フィルターを構成する際、APM トレース用のクロスプロダクト保持フィルターを有効にできます。

{{< img src="real_user_monitoring/rum_without_limits/cross-product-retention-filters-overview.png" alt="APM トレース用にクロスプロダクト保持フィルターが有効になっている RUM 保持フィルター。" style="width:100%" >}}

{{< ui >}}APM traces filter{{< /ui >}}は、親 RUM 保持フィルターによって保持されたセッションのうち、利用可能なトレースがあるセッションの指定された割合について、APM トレースをインデックス化します。

**注**: APM トレースの可用性は、**トレースサンプリング SDK の構成**に依存します (<a href="/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser">RUM と APM トレースの相関付け</a>の方法を参照します)

  <div class="alert alert-info">APM トレースフィルターは、以下のバージョンの SDK とのみ互換性があります: <br> - Browser 6.5.0+ <br> - Android 3.0.0+ <br> - iOS 3.3.0+ <br> - React Native 3.0.0+ <br> - Flutter 3.0.0+ <br></div>

<div class="alert alert-danger">クロスプロダクト保持フィルターを構成すると、APM のインデックス対象ボリュームが増加する可能性があります。</div>

RUM Explorer で、**インデックス化された APM(アプリケーションパフォーマンスモニタリング) トレースを持つセッションを検索**するには、`@session.has_indexed_apm_traces:true`をクエリします。

### 例 {#example}

次のように設定された 1 つの RUM(リアルユーザーモニタリング) リテンションフィルターを構成する場合を考えます。

{{< img src="real_user_monitoring/rum_without_limits/cross-product-retention-filters-apm-only.png" alt="保持率 60% でエラーを対象とする RUM リテンションフィルターと、APM トレースに対して 25% に設定されたクロスプロダクトフィルター。" style="width:80%" >}}

SDK(ソフトウェア開発キット) でトレースの 40% をサンプリングするように設定した場合、結果は次のようになります。

- 取り込まれた RUM セッションの 40% で、そのトレースが APM に取り込まれます。
- 少なくとも 1 つのエラーを含む、取り込まれた RUM セッションの 60% が保持されます。
- 25% x 40% = 10% となり、保持されたこれらのセッションの APM トレースがインデックス化されます。

### 永続フィルターに適用するクロスプロダクトリテンションフィルター {#cross-product-retention-filters-on-permanent-filters}

クロスプロダクトリテンションフィルターは、<a href="#permanent-retention-filters">[Permanent Retention Filters](永続リテンションフィルター)</a>でも利用できます。APM トレースフィルターは、**[Synthetic Monitoring Sessions](Synthetic Monitoring セッション) と [Sessions with forced replays](強制リプレイ付きセッション) のフィルターでのみ編集できます**。

<div class="alert alert-danger">Synthetics または Forced Replay の永続フィルターに適用したクロスプロダクトリテンションフィルターによってインデックス化された APM トレースは、APM の課金対象となります。</div>

## 推奨リテンションフィルター{#suggested-retention-filters}

Datadog は、各 RUM アプリケーション向けに推奨リテンションフィルターを提供します。推奨事項は、アプリケーションのプラットフォーム、有効な機能、および取り込まれたデータに基づいています。以下のカテゴリーが対象です。

- 動的セッションサンプリング
- エラーが発生したセッション
- パフォーマンスが低いセッション
- ユーザーアクティビティがあるセッション
- [Session Replay][11] や [RUM Frontend Profiling][12] などの追加製品を使用するセッション
- 特定のバージョンのセッション

{{< img src="real_user_monitoring/rum_without_limits/suggested-retention-filters.png" alt="推奨リテンションフィルターをカテゴリー別にまとめた [Suggested Filters](推奨フィルター) サイドパネル。各推奨事項には、すでに設定されている場合は [View Filter](フィルターを表示) ボタンが、設定されていない場合は [Add Filter](フィルターを追加) ボタンが表示されます。" style="width:80%" >}}

パフォーマンスに基づく推奨事項について、Datadog は過去 30 日間のアプリケーションのビューデータの 90 パーセンタイルからしきい値を計算し、毎週月曜日の 06:00 UTC(協定世界時) に更新します。利用可能な推奨事項は、アプリケーションのプラットフォームによって異なります。

Datadog は、パネルを開く前から存在していたフィルターも含め、一致するリテンションフィルターが存在する場合は推奨事項を設定済みとマークするため、現在の設定でどの推奨事項がカバーされているかを確認できます。

推奨事項を確認して適用するには、次の手順に従います。

1. アプリケーションの{{< ui >}}Retention Filters{{< /ui >}}ページに移動します。
1. {{< ui >}}View All Recommendations{{< /ui >}}をクリックします。
1. 推奨事項の横にある{{< ui >}}Add Filter{{< /ui >}}をクリックします。
1. 事前入力されたクエリとリテンション率を確認および編集します。
1. フィルターを保存します。

Datadogは、カスタムリテンションフィルターリストの末尾にフィルターを追加します。フィルターは上から順に評価されるため、リストの上位にあるフィルターは、下位にあるフィルターよりも先にセッションを評価します。リストの上位にあるフィルターがセッションのイベントに先に一致した場合、新しいフィルターはそれらに適用されません。新しいフィルターを優先させるには、[リストの上位に移動します](#reorder-filters)。該当しない提案を非表示にし、後で再確認することもできます。

提案からフィルターを作成するには、`RUM Retention Filters Write`権限が必要です。

## ベストプラクティス {#best-practices}

推奨されるフィルタークエリ、リテンション率、およびユースケースについては、「[Retention Filter Best Practices][5]」を参照してください。

## API {#api}

フィルターとクロスプロダクトリテンションフィルターは、[API][6] または Datadog が提供する専用の [Terraform モジュール][7] を通じて管理できます。

## 次のステップ {#next-steps}

[メトリクス][8] を使用してパフォーマンスを分析します。

## 詳細資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/synthetics/
[2]: /ja/session_replay/setup_and_configuration/?platform=browser&tab=npm#start-or-stop-the-recording-manually
[3]: https://app.datadoghq.com/rum/list
[4]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
[5]: /ja/real_user_monitoring/guide/retention_filter_best_practices
[6]: /ja/api/latest/rum-retention-filters/
[7]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/data-sources/rum_retention_filters
[8]: /ja/real_user_monitoring/measure_health_with_metrics/out_of_the_box_metrics/
[9]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/control_volumes_with_quotas/
[10]: /ja/error_tracking/issue_states/#excluding-an-issue
[11]: /ja/session_replay/
[12]: /ja/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=browser