---
description: ユーザーベースの個々のユーザーとセグメントを分析し、理解します。
further_reading:
- link: /product_analytics/
  tag: ドキュメント
  text: プロダクトアナリティクス
title: プロファイルの管理とカスタム属性の統合
---
## 概要 {#overview}

[User Profiles][7](ユーザープロファイル)ページと [Account Profiles][8](アカウントプロファイル)ページには、製品を利用しているユーザーとアカウントに関する充実したデータが含まれています。

これらのプロファイルページは、収集されたイベントから抽出された属性と、サードパーティソースからの情報を統合します。これらの属性には、ユーザーの `first_seen` タイムスタンプや、ユーザーの `last_seen_country` の ISO コードなどがあります。これらを組み合わせることで、包括的で一元化されたプロファイルの作成に役立ちます。

これらの充実したプロファイルにより、より正確なセグメンテーションとユーザー行動のより深い分析が可能になり、時間の経過に伴うパターンの特定、主要なコホート（例：6か月後もアクティブなユーザー）の追跡、製品に関する意思決定やエンゲージメント戦略の策定に役立ちます。

## プロファイル {#profiles}

ユーザープロファイルとアカウントプロファイルは、RUM(リアルユーザーモニタリング) SDK を通じて収集された RUM イベントから生成されます。`datadogRum.setUser` を使用して[ユーザー属性を設定][2]し、`datadogRum.setAccount` を使用して[アカウント属性を設定][3]します。

ユーザープロファイルは `user_id` 属性でグループ化され、アカウントプロファイルは `account_id` でグループ化されます。

認証されていないユーザーや `setUser` を呼び出さない訪問者の場合、RUM SDK は `usr.anonymous_id` を使用してアクティビティを自動的に追跡します。詳細については、[認証されていないユーザーの追跡][9]を参照します。

チームにとって最も重要な属性を追加して、これらのページをカスタマイズすることもできます。プロファイルデータをニーズに合わせて調整する方法については、[カスタム属性セクション](#use-custom-attributes-to-enrich-profiles)を参照します。


### ユーザープロファイル {#user-profiles}

[User Profiles][7]ページには、アプリケーションを操作しているユーザーが一覧表示されます。ユーザーを選択すると、最も頻繁にアクセスしたページ、頻繁に行うアクション、セッション履歴など、そのユーザーのアクティビティに関する詳細なインサイトを表示できます。

{{< img src="product_analytics/user_profile2ui.png" alt="ユーザープロファイルページの表示。" style="width:80%;" >}}

各プロファイルには、ユーザーをより適切にセグメント化するための属性があります。全文検索を行ったり、これらの属性に基づいて並べ替えやフィルタリングを行ったりできます。また、分析のニーズに関連する属性を使用して、このページをカスタマイズすることもできます。その方法については、[カスタム属性セクション](#use-custom-attributes-to-enrich-profiles)を参照します。


{{% collapse-content title="ユーザープロファイル属性のリスト" level="h4" expanded=false id="user-profile-attributes" %}}

<!-- #### User attributes  -->
ユーザー ID `REQUIRED`
: `type:string` <br> 一意のユーザー識別子です。<br>

ユーザーメールアドレス
: `type:string` <br> ユーザーのメールアドレスです。

ユーザー名
: `type:string` <br> ユーザーのフルネームです。

<!-- #### Time based attributes  -->
初回アクセス日時
: `type:timestamp` <br> ユーザーの最初のセッションの日付です。

最終アクセス日時
: `type:timestamp`  <br> ユーザーの最新のセッションの日付です。

<!-- #### First touch attribution  -->
初回参照元
: `type:string`  <br> ユーザーの最初のセッションで参照元となったページのURLです。ユーザーがアプリケーションに直接移動した場合は空になります。

初回参照元ホスト
: `type:string`  <br> ユーザーの最初のセッションで参照元となったページのホスト名です。ユーザーがアプリケーションに直接移動した場合は空になります。

初回UTMキャンペーン
: `type:string`  <br> ユーザーの最初のセッションのURLに含まれる`utm_campaign`パラメータの値です。

初回UTMコンテンツ
: `type:string`  <br> ユーザーの最初のセッションのURLに含まれる`utm_content`パラメータの値です。

初回UTMメディア
: `type:string`  <br> ユーザーの最初のセッションのURLに含まれる`utm_medium`パラメータの値です。

初回UTMソース
: `type:string`  <br> ユーザーの最初のセッションのURLに含まれる`utm_source`パラメータの値です。

初回UTMターム
: `type:string`  <br> ユーザーの最初のセッションのURLに含まれる`utm_term`パラメータの値です。


<!-- #### application based attributes  -->
初回アクセス時のアプリケーション
: `type:string`  <br> ユーザーが最初にアクセスしたアプリケーションのIDです。

最終アクセス時のアプリケーション
: `type:string`  <br> ユーザーが最後にアクセスしたアプリケーションのIDです。


<!-- #### Geo based attributes  -->
初回都市
: `type:string` <br> ユーザーの初回セッションにおける都市です。

最終都市
: `type:string` <br> ユーザーの最終セッションにおける都市です。

初回アクセス時の国
: `type:string` <br> ユーザーの初回セッションにおける国の ISO コードです。国のコードはバックエンドに保存され、国名は UI に表示されます。

最終アクセス時の国
: `type:string` <br> ユーザーの最終セッションにおける国の ISO コードです。国のコードはバックエンドに保存され、国名は UI に表示されます。

初回リージョン
: `type:string` <br> ユーザーの初回セッションのリージョンです。

最終リージョン
: `type:string` <br> ユーザーの最終セッションのリージョンです。


<!-- #### Device related attributes  -->
初回デバイスタイプ
: `type:string` <br> ユーザーの初回セッションで使用されたデバイスの種類です(例: デスクトップ、タブレット)。

最終デバイスタイプ
: `type:string` <br> ユーザーの最終セッションで使用されたデバイスの種類です(例: デスクトップ、タブレット)。


<!-- #### OS related attributes  -->
初回OS名
: `type:string` <br> ユーザーの初回セッションで使用されたオペレーティングシステムです(例: Windows、iOS)。

最終OS名
: `type:string` <br> ユーザーの最終セッションで使用されたオペレーティングシステムです(例: Windows、iOS)。

初回OSバージョン
: `type:string` <br> ユーザーの初回セッションの OS バージョンです。

最終OSバージョン
: `type:string` <br> ユーザーの最終セッションの OS バージョンです。


<!-- #### Browser related attributes  -->
初回ブラウザ名
: `type:string` <br> ユーザーの初回セッションで使用されたブラウザです(例: Chrome、Safari)。

最終ブラウザ名
: `type:string` <br> ユーザーの最終セッションで使用されたブラウザです(例: Chrome、Safari)。

初回ブラウザバージョン
: `type:string` <br> ユーザーの初回セッションのブラウザバージョンです。

最終ブラウザバージョン
: `type:string` <br> ユーザーの最終セッションのブラウザバージョンです。

{{% /collapse-content %}}
<br>


### アカウントプロファイル {#account-profiles}
[Account Profiles]ページには、アプリケーションを利用している組織の一覧が表示されます。

{{< img src="product_analytics/account_profile_ui3.png" alt="ユーザープロファイルページの表示。" style="width:80%;" >}}

各プロファイルには、アカウントのアクティビティを特定し、長期にわたって追跡するのに役立つ 4 つのデフォルト属性が含まれています。デフォルト属性は次のとおりです: 
- `account_id`
- `account_name`
- `first_seen`
- `last_seen`

[Account Profiles]ページをカスタマイズして属性を追加することで、可観測性や製品分析のニーズに合わせて柔軟にビューを調整できます。



## カスタム属性によるプロファイルの拡充 {#use-custom-attributes-to-enrich-profiles}

### インテグレーションを使用してカスタム属性を構成する方法 {#how-to-configure-custom-attributes-using-integrations}

インテグレーションまたは参照テーブルを使用して、カスタム属性データをプロファイルに自動的にインポートします。このデータは定期的に同期され、ソースシステムの最新の値が反映されるため、プロファイルは常に最新かつ正確に保たれます。

[[Integrations page][4]](インテグレーションページ) では、カスタム属性に対応するインテグレーションを確認できます。

同じページで、[[{{< ui >}}Custom Attributes{{< /ui >}}][5]] タブを選択すると、ユーザーおよびアカウントのプロファイルにインポートされた属性を表示できます。

{{< img src="product_analytics/integration_page5.png" alt="Product Analytics と互換性のあるインテグレーションを確認します。" style="width:80%;" >}}

参照テーブルや Salesforce、Snowflake などのインテグレーションから属性をインポートするには、[{{< ui >}}Add Attributes{{< /ui >}}] ボタンを選択し、属性がユーザープロファイル用かアカウントプロファイル用かを選択します。次に、画面の案内に従って以下の操作を行います。


{{< img src="product_analytics/add_attribute2_button.png" alt="新しい属性を追加してプロファイルを充実させます。" style="width:80%;" >}}


1. インポートする{{< ui >}}source of the data{{< /ui >}}を選択します。

{{< img src="product_analytics/choose_integration1.png" alt="インポートするデータのソースを選択します。" style="width:80%;" >}}


2. 目的のユーザーデータが含まれている{{< ui >}}table{{< /ui >}}を選択します。

{{< img src="product_analytics/add_table_and_key3.png" alt="プロファイルとマージするデータを選択します。" style="width:80%;" >}}


3. テーブルをプロファイルとマージするために、{{< ui >}}join key{{< /ui >}}と{{< ui >}}Product Analytics key{{< /ui >}}を選択します。次に、リストからプロファイルに追加する{{< ui >}}attributes{{< /ui >}}を選択します。各行がプロファイルと一致するには結合キー列に値が必要で、値のない行はスキップされます。結合キーの値を持つ行がない場合、スケジュールされた同期は正常に完了しますが、属性はインポートされません。この場合は、結合キーがテーブル内の正しい列に設定されていることを確認します。

{{< img src="product_analytics/select_integration_attributes5.png" alt="Snowflake の [Configure import](インポートの設定) モーダルに、結合キーの設定と、列名、型、サンプル値を含む選択可能な属性のリストが表示されています。" style="width:80%;" >}}


<br>

## カスタム属性をクエリする方法{#how-to-query-your-custom-attributes}

これらのカスタム属性を使えば、最初に[segment][6]に追加しなくても、プロダクトアナリティクスプラットフォーム全体でデータを絞り込めます。例えば、100ドルを超える金額を支出したユーザーのセッション数を表示する分析チャートを作成できます。

{{< img src="product_analytics/query_custom_attribute_analytics3.png" alt="分析チャートでカスタム属性をクエリします。" style="width:80%;" >}}


## 関連資料{#further-reading}
{{< partial name="whats-next/whats-next.html" >}}


[2]: /ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#set-user-information
[3]: https://docs.datadoghq.com/ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#set-account-information
[4]: https://app.datadoghq.com/product-analytics/integrations
[5]: https://app.datadoghq.com/product-analytics/integrations/custom-attributes
[6]: https://app.datadoghq.com/product-analytics/segments
[7]: https://app.datadoghq.com/product-analytics/profiles
[8]: https://app.datadoghq.com/product-analytics/profiles/accounts
[9]: /ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#track-unauthenticated-users