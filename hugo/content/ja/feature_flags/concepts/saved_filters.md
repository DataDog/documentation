---
description: 保存済みフィルターを使って再利用可能なターゲティングルールやリストを作成し、複数のフィーチャーフラグに適用する方法を学びます。
further_reading:
- link: /feature_flags/concepts/targeting_rules
  tag: ドキュメント
  text: ターゲティングルールとフィルター
- link: /feature_flags/concepts/traffic_splitting
  tag: ドキュメント
  text: トラフィックの分割とランダム化
- link: /feature_flags/concepts/environments
  tag: ドキュメント
  text: 環境
title: 保存済みフィルター
---
## 概要 {#overview}

**保存済みフィルター**とは、一度定義すれば多くのフィーチャーフラグのターゲティングルールに適用できる、再利用可能なターゲティング条件のセットです。各フラグで同じ条件を再作成する代わりに、ロジックを1か所で管理し、必要な場所で参照できます。

保存済みフィルターを更新すると、それを使用しているすべてのフラグに変更が反映されます。これにより、保存済みフィルターは、社内ユーザーリスト、ベータアカウントのセット、地域別のロールアウト対象など、時間の経過とともに変更が予想される、またはチーム間で共有されるターゲティングロジックに役立ちます。

## 保存済みフィルターのタイプ {#saved-filter-types}

Datadogは、以下のタイプの保存済みフィルターをサポートしています。

| タイプ | 説明 |
|------|-------------|
| **保存済みルール** | 1つ以上の条件を`AND`または`OR`のロジックで組み合わせて作成する、再利用可能なターゲティングルールです。これは、`country` **is one of** `US`、`CA` **and** `tier` **equals** `premium`のような、複数属性のターゲティングに使用します。|
| **保存済みリスト** | 単一の属性に対する値の再利用可能なリストで、**is one of**または**is not one of**で評価されます。これは、ユーザーIDやメールアドレスのリストなど、リストへの登録有無に基づくターゲティングに使用します。CSVファイルから値をインポートできます。|

保存済みフィルターには属性条件のみが含まれ、ネストしたり、他の保存済みフィルターを参照したりすることはできません。

{{< img src="feature_flags/saved_filters/saved-filters-list.png" alt="[Feature Flags] の設定にある [Saved Filters](保存済みフィルター) の一覧ページ。" style="width:100%;" >}}

## 保存済みフィルターの作成 {#create-a-saved-filter}

1. [**Feature Flags**] で、[**Settings > Saved Filters**] に移動し、[**New Saved Filter**](新しい保存済みフィルター) をクリックします。
2. [**Name**](名前) と、必要に応じて [**Description**](説明) を入力します。
3. [**Filter type**](フィルタータイプ) を選択します: 
   [- **Saved Rule**](保存済みルール): ルールエディターで条件を作成します。各条件では、SDKの[評価コンテキスト][1]の属性、演算子、および1つ以上の値を使用します。
   [- **Saved List**](保存済みリスト): 属性とその値を指定します。値を直接入力するか、CSVファイルからインポートできます。
4. [**Save**](保存) をクリックします。

{{< img src="feature_flags/saved_filters/create-saved-filter.png" alt="フィルタータイプの切り替えとルールエディターが表示された [New Saved Filter] モーダル。" style="width:60%;" >}}

保存済みフィルターは、組織内のどのフラグにも適用できます。

## API を使用した保存済みフィルターの管理 {#manage-saved-filters-with-the-api}

APIを使用して保存済みフィルターを作成および管理することもできます。これは、別のフィーチャーフラグ管理システムやリモート構成システムから多数の既存の条件を移行する際、各フィルターを手動で再作成するのが現実的でない場合に便利です。

| 操作| リクエスト|
|-----------|---------|
| 保存済みフィルターの作成 | `POST /api/v2/feature-flags/saved-filters` |
| 保存済みフィルターの一覧表示 | `GET /api/v2/feature-flags/saved-filters` |
| 保存済みフィルターの取得 | `GET /api/v2/feature-flags/saved-filters/{saved_filter_id}` |
| 保存済みフィルターの更新 | `PATCH /api/v2/feature-flags/saved-filters/{saved_filter_id}` |
| 保存済みフィルターのアーカイブ | `POST /api/v2/feature-flags/saved-filters/{saved_filter_id}/archive` |
| 保存済みフィルターのアーカイブ解除 | `POST /api/v2/feature-flags/saved-filters/{saved_filter_id}/unarchive` |

すべてのリクエストは、APIキーとアプリケーションキーで認証されます。書き込み操作には、フィーチャーフラグの書き込みアクセス権が必要です。リクエストおよびレスポンスの本文は JSON:API ドキュメント形式を使用し、フィルターのフィールドは `data.attributes` の下に配置されます。完全なスキーマについては、[Feature Flags API reference][4]を参照してください。

保存済みルールを作成するには: 

```shell
curl -X POST "https://api.{{< region-param key="dd_site" >}}/api/v2/feature-flags/saved-filters" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -d '{
    "data": {
      "type": "saved-filters",
      "attributes": {
        "name": "Premium users",
        "description": "Accounts on the premium tier",
        "creation_type": "RULES",
        "targeting_rules": [
          {
            "conditions": [
              {
                "operator": "ONE_OF",
                "attribute": "user.tier",
                "value": ["premium"]
              }
            ]
          }
        ]
      }
    }
  }'
```

保存済みルールの代わりに`"creation_type": "LIST"`を使用して、保存済みリストを作成します。リクエストが成功すると、フラグのターゲティングルールから参照する `id` を含む新しいフィルターとともに、`201` が返されます。

### フィルターの一括インポート {#import-filters-in-bulk}

多数のフィルターのインポートをスクリプト化する場合は、以下の点を考慮してください。

- **フィルター名は一意である必要があります。**すでに使用されている名前のフィルターを作成すると、`409`が返されます。部分的なインポートが途中で失敗した場合は、すべてのリクエストを再試行せずに、既存のフィルターを一覧表示して、作成済みのものをスキップします。
- **`migration_metadata`を使用して、インポートを再実行できるようにします。**このオプションの属性は任意の JSON を受け入れ、作成操作と一覧表示操作の両方で返されます。ソースシステムが各条件に使用する識別子を保存し、それと照合して、すでにインポートしたものかどうかを検出します。
- **保存済みフィルターは、他の保存済みフィルターを参照できません。**別のフィルターの条件内に保存済みフィルターへの参照を含めると、`400` が返されます。ソースシステムが他の条件から条件を構成している場合は、インポートする前にそれらを属性条件にフラット化します。保存済みフィルターは、フィーチャーフラグのターゲティングルールや実験プロトコルのターゲティングルールから参照できます。

## ターゲティングルールでの保存済みフィルターの再利用 {#reuse-a-saved-filter-in-a-targeting-rule}

保存済みフィルターを作成した後、フラグのターゲティングルールを設定する際にそのフィルターを参照します: 

1. [**Feature Flags**] に移動し、対象のフラグを選択します。
2. ルールを変更する環境を選択します。
3. ターゲティングルールを追加または編集し、[**Add > Add Saved Filter**](追加 > 保存済みフィルターを追加) をクリックします。
4. 適用する保存済みフィルターを選択します。

{{< img src="feature_flags/saved_filters/add-saved-filter-to-rule-2.png" alt="ターゲティングルールの [Add] メニュー。[Add Saved Filter] オプションが表示されています。" style="width:75%;" >}}

保存済みフィルターは、同じルール内の他の条件と組み合わせることができます。ターゲティングルールの評価方法の詳細については、[ターゲティングルールとフィルター][2]を参照します。

## 保存済みフィルターの編集と変更の適用 {#edit-a-saved-filter-and-apply-changes}

保存済みフィルターを編集するには、[**Settings > Saved Filters**] からフィルターを開き、名前、説明、または条件を更新します。

フィルターの条件への変更を保存すると、そのフィルターを使用しているすべての有効なフラグに変更が適用されます。それらのフラグは、更新されたロジックに基づいて直ちに評価を開始します。どのフラグが影響を受けるかを確認するには、保存する前にフィルターのパネルにある [**Flags**](フラグ) のリストを確認します。

{{< img src="feature_flags/saved_filters/saved-filter-panel.png" alt="条件とそれを使用しているフラグの一覧が表示された、保存済みフィルターのサイドパネル。" style="width:85%;" >}}

<div class="alert alert-info">
一度の編集で、多数のフラグのターゲティング動作を同時に変更できます。
</div>

## 権限と承認 {#permissions-and-approvals}

保存済みフィルターを編集するには、フィーチャーフラグの書き込みアクセス権が必要です。フィルターを使用するフラグのガバナンス設定により、一部の変更がブロックされる場合があります。

- **ダウンストリームのフラグと環境に対する権限制限**: 保存済みフィルターの条件を編集するには、アーカイブ済みのフラグを含め、そのフィルターを使用するすべてのフラグに対する Editor アクセス権が必要です。また、それらのフラグがそのフィルターを使用するすべての環境で、Editor 権限も必要です。詳細については、[環境の権限][3] を参照します。
- **下流のフラグの変更承認**: 保存済みフィルターが変更の承認を必要とするフラグで使用されている場合、それらの要件が満たされるまで、フィルターの編集はブロックされます。これは、上流のフィルターを変更することで、そのフィルターに依存するフラグの承認手続きを迂回できてしまうのを防ぐのに役立ちます。

## 保存済みフィルターのアーカイブ {#archive-a-saved-filter}

保存済みフィルターが不要になった場合は、そのパネルからアーカイブします。アーカイブされたフィルターは、以下のようになります。

- デフォルトの [Saved Filters](保存済みフィルター) リストに表示されなくなります。
- 編集できなくなります。
- 追加のフラグに割り当てることができなくなります。

そのフィルターを既に使用しているフラグは引き続き機能します。フィルターはいつでもアーカイブを解除して、編集や再利用を行うことができます。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/feature_flags/concepts/targeting_rules/#filters-and-evaluation-context
[2]: /ja/feature_flags/concepts/targeting_rules/
[3]: /ja/feature_flags/concepts/permissions/#environment-permissions
[4]: /ja/api/latest/feature-flags/