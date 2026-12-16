---
aliases:
- /ja/security/cspm/custom_rules
- /ja/security/misconfigurations/custom_rules
cascade:
  algolia:
    rank: 30
    subcategory: Cloud Security Posture Management
further_reading:
- link: security/cloud_security_management/guide/writing_rego_rules
  tag: ガイド
  text: 独自の Rego ルールの作成を開始する
- link: security/default_rules
  tag: ドキュメント
  text: デフォルトの Cloud Security Misconfigurations クラウド構成コンプライアンスルールを調べる
- link: security/cloud_security_management/misconfigurations/frameworks_and_benchmarks
  tag: ドキュメント
  text: フレームワークと業界ベンチマークについて学ぶ
is_beta: true
title: カスタムルールの作成
---
## 概要 {#overview}

環境に適用されるルールを拡張してセキュリティポスチャを評価するために、コンプライアンスルールを複製してコピーを編集することや、独自のルールを一から作成することができます。
カスタムルールで使用可能なリソースタイプの一覧については、「[クラウドリソーススキーマ][6]」を参照してください。

## ルールの複製 {#cloning-rules}

ルールを複製するには、次のようにします。

1. 以下のいずれかの方法で、コピーするルールを見つけます。
   - [[Misconfigurations Rules] (誤構成ルール)][1] ページに移動します。コピーするルールを選択して、その詳細ページを開きます。
   - [誤構成エクスプローラー][2]に移動します。誤構成を選択して詳細を開き、[{{< ui >}}Edit Rule{{< /ui >}}] (ルールを編集) を選択します。
2. 新しいルールに必要な変更を加えます。
3. 詳細ページの一番下までスクロールし、[{{< ui >}}Clone Rule{{< /ui >}}] (ルールを複製) をクリックします。

## ルールの作成 {#creating-rules}

ルールを一から作成するには、次のようにします。

1. [[Misconfigurations Rules][1]] ページに移動します。
2. 右上の [{{< ui >}}New Rule{{< /ui >}}] (新規ルール) をクリックします。
3. ルールタイプとして [{{< ui >}}Cloud Configuration{{< /ui >}}] (クラウド構成) を選択します。
4. ルールを作成する対象のクラウドリソースタイプを指定します。
5. Policy-as-Code 言語である [Rego][3] を使用して、一からまたは Datadog のテンプレートを使用して、ルールのロジックを記述します。詳細については、「[Rego を使用してカスタムルールを作成する][4]」を参照してください。リソースは、「pass」(合格)、「fail」(不合格)、または「skip」(スキップ) とマークできます。マークしないリソースは「skip」として解釈されます。

   {{< img src="security/cspm/custom_rules/custom_rules_first_half.png" alt="カスタムルールの手順" width="100%">}}

6. 特定のリソースを誤構成の検出結果に含めるか除外するかを決定するクエリを指定して、問題のないアクティビティを除外します。
7. リソースを選択して [{{< ui >}}Test Rule{{< /ui >}}] (ルールをテスト) をクリックし、ルールのロジックを検証します。合格または不合格になったリソースを対応するリソースタグとともに確認します。
8. ルールの重大度 ([`Critical`]、[`High`]、[`Medium`]、[`Low`]、または [`Info`]) を指定します。
9. [{{< ui >}}Say what's happening{{< /ui >}}] (結果の詳細) に、検出結果の調査と修復のための説明と手順を記述します。
10. 誤構成の結果に適用するタグを指定します。詳細については、「[誤構成のタグ付け](#tagging-misconfigurations)」を参照してください。
11. [{{< ui >}}Save Rule{{< /ui >}}] (ルールを保存) をクリックします。

    {{< img src="security/cspm/custom_rules/custom_rules_second_half.png" alt="カスタムルールの手順" width="100%">}}

## 検出結果の説明のフォーマット {#formatting-the-finding-description}

[{{< ui >}}Say what's happening{{< /ui >}}] に入力したテキストは、検出結果のサイドパネルに表示されます。以下のセクションヘッダーを使用してマークダウンとして記述すると、各セクションは検出結果の専用領域に表示されます。

| ヘッダー        | 検出結果での表示場所 |
|---------------|---------------------------------|
| `Description` | **What Happened (問題の内容)**               |
| `Remediation` | **[Remediation] (修復)** セクション         |

例:

```markdown
## Description
Explain what the misconfiguration is.

## Remediation
Describe how to remediate it.
```

以下の点に留意してください。

- すべてのセクションは省略可能で、表示順は任意です。一般的なメッセージでは、`## Description` と `## Remediation` のみを使用します。
- `## Rationale` セクションを含めることもできます。その内容は、[**What Happened**] 内で説明の後に表示されます。
- 各セクションにはレベル 2 (`##`) のヘッダーを使用します。それより深いヘッダー (例: `###`) は、新しいセクションではなく、セクション内の副項目として扱われます。
- ヘッダーの照合では大文字と小文字は区別されませんが、セクション名は完全に一致する必要があります (たとえば、`Fix` ではなく、`Remediation` である必要があります)。
- 各セクションの内容を入力します。ヘッダーの直後に別のヘッダーが続く場合、期待どおりに表示されないことがあります。
- これらのヘッダーがいずれも存在しない場合、メッセージ全体が説明として表示されます。

このフォーマットは、[`datadog_cloud_configuration_rule`][7] Terraform リソースで作成されたルールにも適用され、リソースの `message` 属性によって同じ内容が設定されます。

## 誤構成のタグ付け {#tagging-misconfigurations}

Cloud Security の誤構成コンプライアンスルールを作成、複製、または変更する際、誤構成に適用するタグを指定することで、それらのタグを使って誤構成をグループ化、フィルタリング、検索できるようになります。ルールを複製する際、新しいルールに引き継がれるタグと引き継がれないタグがあります (以下の表を参照)。

ほぼあらゆるキーと値のペアを、タグとして割り当てることができます。次の表に、一般的なセキュリティシナリオで役立つタグを示します。

| キー              | 有効な値                                                                                                             | 説明                                                                                                                                          |
|------------------|--------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| `scored`         | `true`、`false`                                                                                                          | 組織の総合ポスチャスコアを計算する際にそのルールを含めるかどうかを示します。複製されたルールには自動的に追加されます。                   |
| `security`       | `compliance`                                                                                                             | [[Security Signals] (セキュリティシグナル) ページ][5]の誤構成を分類します。削除することはできません。                                                                  |
| `requirement`    | 文字列                                                                                                                   | カスタムルールには使用できません。コンプライアンスフレームワークに関連する要件を示します。コンプライアンスフレームワークに含まれないルールには、これを追加しないでください。|
| `cloud_provider` | `aws`、`gcp`、`azure`                                                                                                    | 削除できません。リソースタイプに基づいて自動的に設定されます。                                                                                     |
| `control`        | 文字列                                                                                                                   | カスタムルールには使用できません。コンプライアンスフレームワークに関連するコントロールを示します。コンプライアンスフレームワークに含まれないルールには、これを追加しないでください。    |
| `source`         | 「[誤構成エクスプローラーのソースファセット][2]」に記載されている、クラウドプロバイダーが提供する定義済みのセットに含まれる文字列。| 削除できません。複製されたルールには自動的に追加されます。クラウドプロバイダーごとのルールのグループ化が容易になります。                                               |
| `framework`      | 文字列                                                                                                                   | カスタムルールには使用できません。ルールが属するコンプライアンスフレームワークを示します。複製されたルールに自動的には追加されません。                      |

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/configuration/compliance/rules
[2]: https://app.datadoghq.com/security/compliance
[3]: https://www.openpolicyagent.org/docs/latest/
[4]: /ja/security/cloud_security_management/guide/writing_rego_rules/
[5]: https://app.datadoghq.com/security/
[6]: /ja/infrastructure/resource_catalog/schema/
[7]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/cloud_configuration_rule