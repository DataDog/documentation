---
description: ユーザーベースのセグメントを分析し、理解します。
further_reading:
- link: /product_analytics/
  tag: ドキュメント
  text: Product Analytics
- link: https://learn.datadoghq.com/courses/getting-started-product-analytics
  tag: ラーニングセンター
  text: Product Analytics の使用開始
- link: https://www.datadoghq.com/blog/product-analytics-account-segments/
  tag: ブログ
  text: Product Analytics のアカウントセグメントを使用したアカウントレベルの解約リスクの調査
title: セグメント
---
## 概要 {#overview}

セグメント化を行うと、特性や行動に基づいて特定のユーザーグループやアカウントに焦点を当てることができます。これにより、インサイトを発見し、傾向を特定して、Product Analytics に関するデータに基づいた意思決定を行えます。

例えば、購入金額、特定の国でのアクティビティ、またはトライアルステータスによってユーザーをセグメント化できます。また、年間経常収益(ARR)や開始日などの属性によってアカウントをセグメント化できます。

セグメントを作成した後は、チャートやダッシュボード全体で再利用して、グループごとの行動の違いを比較できます。

## セグメントの作成 {#build-a-segment}

セグメントを作成するには: 

1. [{{< ui >}}Digital Experience Monitoring{{</ ui >}} > {{< ui >}}Product Analytics{{</ ui >}} > {{< ui >}}Users{{</ ui >}} > {{< ui >}}Segments{{</ ui >}}][1] に移動し、{{< ui >}}Create Segment{{< /ui >}} をクリックします。
1. {{< ui >}}New Segment{{< /ui >}} をセグメントの名前に置き換えます。必要に応じて、{{< ui >}}Add a description{{< /ui >}} をクリックします。
1. {{< ui >}}Show{{< /ui >}} の横にあるトグルを使用して、セグメントに含めるプロファイルの種類を選択します。
   - {{< ui >}}Users{{< /ui >}}: 個々のユーザーのセグメントを作成します。
   - {{< ui >}}Accounts{{< /ui >}}: アカウント(組織)のセグメントを作成します。[アカウントセグメント](#account-segments) セクションを参照します。

   <div class="alert alert-info">セグメントはユーザープロファイルかアカウントプロファイルのいずれか一方を返し、両方は返しません。</div>

1. 1 つ以上のフィルタを追加します。
   - {{< ui >}}Add Property{{< /ui >}}: メールアドレス、最終アクセス日時、インポートしたカスタム属性などに基づいて、ユーザーまたはアカウントを絞り込みます。[プロパティとイベントによるフィルタリング](#filter-by-properties-and-events) セクションを参照します。
   - {{< ui >}}Add Event{{< /ui >}}: 選択した期間中の行動に基づいて、ユーザーまたはアカウントを絞り込みます。単一のイベントを使用するか、ユーザーがコンバージョンに至った、または離脱したマルチステップのファネルを使用します。[プロパティとイベントによるフィルタリング](#filter-by-properties-and-events) セクションを参照します。
   - {{< ui >}}Import CSV{{< /ui >}}: 含める、または除外する ID の CSV ファイルをアップロードして、既存のリストを照合します。[CSV ファイルのインポート](#import-a-csv-file) セクションを参照します。

   フィルタは AND で結合されます。一致するものを除外するには、**did** を **did not** に変更するなど、フィルタの演算子を変更します。

   {{< img src="product_analytics/segmentation/segment_editor.png" alt="セグメント名フィールド、[Show](表示) 設定、プロパティ、イベント、CSV インポートを追加するボタンがある [Create Segment](セグメントの作成) ページ。" style="width:100%;">}}

1. {{< ui >}}Save Segment{{< /ui >}} をクリックします。

### プロパティとイベントによるフィルタリング {#filter-by-properties-and-events}

プロパティフィルタとイベントフィルタを組み合わせて、対象とするユーザーに絞り込みます。

- **プロパティフィルタ** は、国、プラン、登録日、インポートしたカスタム属性などに基づいてユーザーを照合します。たとえば、`have the property plan is premium`。カスタム属性をインポートするには、[ユーザーおよびアカウントプロファイル][3] を参照します。
- **イベントフィルタ** は、選択した期間中のユーザーの行動に基づいてユーザーを照合します。単一のイベントを使用するか、{{< ui >}}Add step{{< /ui >}} をクリックして、ユーザーがコンバージョンに至った、または離脱したマルチステップのファネルを作成します。例: `did convert after Sign up → Start trial`。国やデバイスの種類などの属性でイベントを絞り込むには、{{< ui >}}Add filter{{< /ui >}} をクリックします。

フィルタを追加すると、{{< ui >}}Dynamic segment{{< /ui >}} プレビューに一致するユーザーが一覧表示されます。

[{{< ui >}}User Profiles{{< /ui >}}][2] ページから開始することもできます。ユーザーを絞り込んでから、{{< ui >}}Create Segment{{< /ui >}} をクリックします。フィルタが適用された状態でセグメントエディタが開きます。

#### 例: 特定の国でボタンをクリックしたユーザーの検索 {#example-find-users-in-a-country-who-clicked-a-button}

過去 3 か月間に [**In Stock**](在庫あり) ボタンをクリックしたブラジルのユーザーをセグメント化するには: 

1. {{< ui >}}Add Event{{< /ui >}} をクリックし、`"In Stock" Clicked` アクションを選択します。
1. 期間を {{< ui >}}Past 3 Months{{< /ui >}} に設定します。
1. {{< ui >}}Add filter{{< /ui >}} をクリックし、`Country is Brazil` でフィルタリングします。

{{< img src="product_analytics/segmentation/pana_example_checkout_brazil.png" alt="過去 3 か月間に [In Stock] をクリックしたブラジルのユーザーのセグメントと、一致するユーザーのプレビュー。" style="width:100%;">}}

#### 例: 購入前に離脱したユーザーの検索 {#example-find-users-who-left-before-buying}

カートを表示したもののチェックアウトしなかったモバイルユーザーを検索するには: 

1. {{< ui >}}Add Event{{< /ui >}} をクリックし、`Cart` ビューを選択します。
1. {{< ui >}}Add step{{< /ui >}} をクリックし、{{< ui >}}then did not{{< /ui >}} を選択して、`Checkout Button Clicked` アクションを選択します。
1. **1 Day** 以内、{{< ui >}}Past 1 Day{{< /ui >}} の任意の時点など、期間を設定します。
1. {{< ui >}}Add Property{{< /ui >}} をクリックし、`Last Device Type is Mobile` でフィルタリングします。

{{< img src="product_analytics/segmentation/user_profile_example_3.png" alt="[Cart](カート) を表示したものの 1 日以内に [checkout](チェックアウト) をクリックしなかったモバイルユーザーのセグメントと、一致するユーザーのプレビュー。" style="width:100%">}}

### CSV ファイルのインポート {#import-a-csv-file}

アンケート、実験、CRM(顧客関係管理)から得たユーザーリストがある場合は、CSV ファイルとしてアップロードし、セグメントに変換します。ファイルには、Product Analytics の `usr.id` または `usr.email` 属性と一致するユーザー ID またはユーザーのメールアドレスを含む列が必要です。

独自のファイルからセグメントを作成するには: 

1. {{< ui >}}Import CSV{{< /ui >}} をクリックして、CSV ファイルをアップロードします。
1. {{< ui >}}column{{< /ui >}} の横で、ユーザー ID またはメールアドレスが格納されているファイルの列(`id` など)を選択します。
1. {{< ui >}}with{{< /ui >}} の横で、照合する Product Analytics の属性({{< ui >}}User Id (@usr.id){{< /ui >}} など)を選択します。
1. ファイル内のユーザーを除外するには、{{< ui >}}matching{{< /ui >}} をクリックして {{< ui >}}not matching{{< /ui >}} を選択します。

{{< img src="product_analytics/segmentation/segment_link_csv_1.png" alt="segment-test-users.csv の列 id と User Id (@usr.id) を照合する CSV インポートフィルタ。フィルタが強調表示されます。" style="width:100%">}}

### アカウントセグメント {#account-segments}

アカウントセグメントは、組織や企業などのアカウントを、その属性やユーザーが実行したイベントに基づいてグループ化します。これらを使用して、ARR が特定の金額を超えるアカウントや、特定の機能を導入したアカウントなどのグループを分析します。

アカウントセグメントを作成するには、[セグメントの作成](#build-a-segment) セクションの手順に従い、{{< ui >}}Show{{< /ui >}} の横にある {{< ui >}}Accounts{{< /ui >}} を選択します。各フィルタは、以下の方法でアカウントを照合します: 

| フィルタ | アカウントの照合基準 |
|---|---|
| {{< ui >}}Add Property{{< /ui >}} | ARR、開始日、アカウント ID、インポートされたアカウント属性などのアカウントプロパティ。カスタム属性をインポートするには、[ユーザーおよびアカウントプロファイル][3] を参照します。|
| {{< ui >}}Add Event{{< /ui >}} | アカウント内の少なくとも 1 人のユーザーが実行したイベント。|
| {{< ui >}}Import CSV{{< /ui >}} | アカウント ID の列を含む CSV ファイル。これらの ID は、Product Analytics のアカウント ID 属性にマッピングされます。|

## Product Analytics 全体でのセグメントの使用 {#use-segments-across-product-analytics}

Pathways、Analytics Explorer、Funnels、Retention を含む Product Analytics のすべてのビューを、セグメントでフィルタリングできます。

セグメントでビューをフィルタリングするには: 
1. [{{< ui >}}Add filter{{< /ui >}}] をクリックします。
2. [{{< ui >}}Segments{{< /ui >}}] タブを選択し、セグメントを選択します。セグメントが一覧にない場合は、[{{< ui >}}Create new segment{{< /ui >}}] をクリックします。

{{< img src="product_analytics/segmentation/segments_from_pana.png" alt="Product Analytics ページで [Add filter](フィルターを追加) メニューが開き、[Segments](セグメント) タブが強調表示され、選択できる保存済みセグメントの一覧が表示されています。" style="width:80%;">}}

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/product-analytics/segments
[2]: https://app.datadoghq.com/product-analytics/profiles
[3]: /ja/product_analytics/profiles