---
aliases:
- /ja/real_user_monitoring/guide/track-rum-usage-with-attribution-tags/
beta: true
description: カスタムアトリビューションタグを使用した RUM(リアルユーザーモニタリング)使用量の追跡方法
further_reading:
- link: /account_management/billing/usage_attribution/
  tag: ドキュメント
  text: プランと使用量の設定
title: 使用量アトリビューションタグによる RUM 使用量の追跡
---
## 概要 {#overview}

[Usage Attribution][1](使用量アトリビューション)ページでは、データ使用量と使用量の種類に関する情報と機能を提供します。デフォルトでは、データ使用量は製品、組織、タグキーなどのより広範なカテゴリで表示およびフィルタリングできます。組織ごとに最大 3 つの使用量アトリビューションタグを定義し、各 RUM アプリケーションの UI から直接管理できます。

このガイドでは、以下の手順について説明します。

- RUM 使用量のアトリビューションを設定し、[Usage Attribution] ページでカスタムカテゴリ別に表示できるようにします(実際の値に対する誤差は +/- 20%)。これにより、単一の集計値を表示する代わりに、部門、製品、その他のカテゴリごとに RUM セッションとコストを追跡できます。
- 組織レベルでのタグ設定を必須にします(推奨)。

例として、このガイドでは部門別に RUM 使用量を追跡する方法を説明します。

## RUM 使用量のアトリビューション設定 {#set-up-rum-usage-attribution}

SDK レベルで RUM 使用量アトリビューションタグを設定できます。

### タグの確認 {#check-your-tags}

使用量のカテゴリはタグによって決定されます。RUM 使用量のアトリビューションを設定する前に、使用するタグが [Usage Attribution] ページで設定されていることを確認してください。{{< ui >}}Edit tags{{< /ui >}} をクリックし、使用量の表示に使用するタグを選択して、{{< ui >}}Save{{< /ui >}} をクリックします。この例では、"department" をタグとして追加しました。

{{< img src="real_user_monitoring/guide/rum-usage-attribution-tags/rum-use-attribution-tags-1.jpeg" alt="[Usage Attribution] ページでのタグの確認" style="width:100%;">}}

**ブラウザセッション**のタグを設定するには、セッションの開始時(`datadogRum.init` を呼び出した直後)に、[`setGlobalContextProperty`][3] メソッドを使用して RUM グローバルコンテキストを設定します。例えば、マーケティング部門向けに追跡できるようにセッションにタグを付ける方法は次のとおりです。

```javascript
datadogRum.setGlobalContextProperty('department', 'marketing');
```

**モバイルセッション**のタグを設定するには、[`addAttribute`][5] メソッドを使用します。例を次に示します。

```
//Android
GlobalRumMonitor.get().addAttribute("department", "marketing")

//iOS
RumMonitor.shared().addAttribute(forKey: "department", value: "marketing")
```

**注**: いくつかのタグはデフォルトで含まれています(`service`、`env`、`version`、`application.id`、`application.name`)。その他の項目については、上記の方法でグローバルコンテキストを設定します。

このステップをデプロイすると、追加したタグに従って新しい RUM セッションが追跡されます。

## RUM 使用量の表示 {#view-rum-usage}
新しくタグ付けされたセッションは、[Usage Attribution][1] ページに表示されます。[RUM with Session Replay Sessions](セッションリプレイ付き RUM セッション)列と [RUM Sessions](RUM セッション)列を確認すると、部門ごとのセッション数を確認できます。

{{< img src="real_user_monitoring/guide/rum-usage-attribution-tags/rum-use-attribution-tags-3.png" alt="部門別の RUM 使用量の表示" style="width:100%;">}}

使用量の情報は、[`GetHourlyUsageAttribution`][5] エンドポイントからも取得できます。

## 組織レベルでのタグ設定の必須化 {#enforce-tags-to-be-set-at-the-org-level}

RUM アプリケーションに使用量アトリビューションタグの設定を必須とし、Datadog の請求額に対する各アプリケーションの寄与を追跡します。この設定は、アプリケーションのインスツルメンテーションや再インスツルメンテーションを行わずに適用できます。この設定が有効な場合、Datadog で RUM アプリケーションを作成または更新する際にタグを設定する必要があります。

**注**: アトリビューションタグがデータレベル(SDK によって収集されたイベント内)とアプリケーションレベルの両方で設定されている場合、Datadog はアプリケーションレベルで設定された情報を使用します。

親組織と子組織がある Datadog 環境で、この設定が両方に適用されている場合、それぞれにアトリビューションタグを設定する必要があります。例えば、親組織で 3 つのタグ、子組織で 2 つのタグが必要な場合、子組織は親組織のタグを継承するため、子組織のアプリケーションには合計 5 つのタグが必要になります(この例では、親組織のアプリケーションに必要なタグは 3 つのみです)。

**注**: 親組織でタグの設定が必須でない場合でも、子組織は親組織からタグを継承します。

1. [RUM Settings Write](RUM 設定の書き込み)権限と [Usage Edit](使用量の編集)権限があることを確認してください。
2. {{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Real User Monitoring{{< /ui >}} > {{< ui >}}Manage Applications{{< /ui >}} > {{< ui >}}Enforce Usage Attribution{{< /ui >}} に移動します。
3. トグルをクリックして {{< ui >}}Enforce tags for usage attribution on all applications{{< /ui >}} に切り替えます。これを有効にすると、すべてのタグが設定されている場合にのみ、アプリを作成または更新できます。

   {{< img src="real_user_monitoring/guide/rum-usage-attribution-tags/enforce-usage-attribution-toggle-1.png" alt="アプリケーションレベルで [Enforce Usage Attribution Tags](使用量アトリビューションタグの設定を必須にする)設定を切り替えます。" style="width:100%;">}}

   この設定を有効にすると、以前に作成されたアプリのタグ値は空になるため、手動で値を入力する必要があります。

### RUM アプリケーションの使用量アトリビューションタグの管理 {#manage-usage-attribution-tags-for-your-rum-applications}
使用量アトリビューションタグの設定を必須にし、タグを設定したら、そのタグを RUM セッションに付けることができます。

UI でアプリケーションの使用量アトリビューションタグを管理するには、次の手順に従います。

1. [RUM Application Management][2](RUM アプリケーション管理)ページに移動します。
2. 新しいアプリケーションを作成するときや既存のアプリケーションを更新するときに、必須タグがいくつ追加されているかを確認できます。
3. {{< ui >}}Edit tags{{< /ui >}} をクリックして、[設定済みの使用量アトリビューションタグ][6]を割り当てます。
4. {{< ui >}}Save Changes{{< /ui >}} をクリックします。

{{< img src="real_user_monitoring/guide/rum-usage-attribution-tags/enforce-usage-attribution-tags.png" alt="タグの設定を必須にした後、必須の使用量アトリビューションタグの追加を促すメッセージ。" style="width:60%;">}}

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/billing/usage-attribution
[2]: https://app.datadoghq.com/rum/list
[3]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes
[4]: /ja/api/latest/usage-metering/#get-hourly-usage-attribution-v1
[5]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=android#add-global-attributes
[6]: /ja/real_user_monitoring/guide/tracking-rum-usage-with-usage-attribution-tags/#check-your-tags