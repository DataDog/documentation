---
aliases:
- /ja/security/cloud_security_management/guide/frontier_group/ownership_agent
further_reading:
- link: /security/cloud_security_management/review_remediate/ownership_preferences
  tag: ドキュメント
  text: オーナーシップ設定
- link: /security/cloud_security_management/guide/frontier_group
  tag: ドキュメント
  text: Cloud Security Frontier Group
- link: /security/cloud_security_management/misconfigurations
  tag: ドキュメント
  text: Cloud Security の構成ミス
title: Ownership Agent
---
## 概要 {#overview}

Ownership Agent は、セキュリティ上の検出結果があるクラウドリソースを分析し、各リソースの担当者を推定します。リソースごとに、推奨されるオーナー（チーム、サービス、または個人）を、信頼度スコア、簡単な説明、および使用されたエビデンスシグナルのリストとともに生成します。

オーナーシップの提案は、構成ミスや検出結果を表示すると、Cloud Securityのサイドパネルに表示されます。各提案を正しいチーム、サービス、または個人に修正でき、これにより今後の推論結果も向上します。

## データソース {#data-sources}

Ownership Agent は複数のデータソースを読み取り、優先順位を付けたエビデンスの集合に統合します。データソースは優先順位に従って評価され、より強く明示的なシグナルが、弱いシグナルや推論に基づくシグナルより優先されます。

| 優先度| シグナル| 説明|
| -------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1| **オーナータグ**                 | `owner`、`dd-team`、または`team`などのキーを持つクラウドのリソースタグ。明示的なオーナーシップタグが最も強力なシグナルです。                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 2        | **オーナーシップ設定**      | [[Ownership Agent settings page](https://app.datadoghq.com/security/configuration/csm/ownership-agent)](Ownership Agent 設定ページ)で定義するタグのマッピング、除外、カスタム指示。これらは組織レベルのオーバーライドとして機能します。Datadogは、直接的なタグと併せてオーナーシップ設定を評価します。詳細については、[オーナーシップ設定](/security/cloud_security_management/review_remediate/ownership_preferences/)をご覧ください。|
| 3        | **Software Catalog**           | リソースのサービス、アプリケーション、またはコンポーネントのタグと照合した、Datadog Software Catalog のチーム所有権データ。                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 4| **クラウド監査ログ**           | クラウドプロバイダーの監査ログ（AWS CloudTrailなど）から抽出された、リソースを作成したユーザーまたはプリンシパルの識別情報。自動化アカウントと CI プリンシパルは除外されます。                                                                                                                                                                                                                                                                                                                                                                                  |
| 5        | **コンテナおよびホストカタログ** | イメージラベルやホストのアノテーションを含む、コンテナイメージとホスト VM のレジストリおよびホストのメタデータ。                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 6        | **命名パターン**            | 既知のチーム命名規則と一致するリソース名、サービス識別子、またはタグ値から所有権を推測するヒューリスティック。                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

## サポートされているリソースタイプ {#supported-resource-types}

Ownership Agentは、以下のリソースタイプを処理します。

- **AWS**: `aws_cloudformation_stack`、`aws_cloudfront_distribution`、`aws_cognito_user_pool`、`aws_dynamodb`、`aws_ec2_instance`、`aws_ec2_settings`、`aws_ecr_repository`、`aws_ecs_cluster`、`aws_ecs_service`、`aws_elbv2_load_balancer`、`aws_iam_account`、`aws_iam_policy`、`aws_iam_role`、`aws_iam_role_inline_policy`、`aws_iam_user`、`aws_lambda_function`、`aws_rds_cluster`、`aws_rds_instance`、`aws_s3_bucket`、`aws_secretsmanager_secret`、`aws_security_group`、`aws_subnet`、`aws_vpc`
- **Azure**: `azure_virtual_machine_instance`
- **GCP**: `gcp_compute_instance`
- **AWS、Azure、GCP**: `host`、`host_image`
- **コンテナレジストリ**（Docker、ECRなど）: `image`

## オーナーシップの確認と修正 {#review-and-correct-ownership}

### 提案の表示 {#view-a-suggestion}

[[Misconfigurations Explorer](https://app.datadoghq.com/security/compliance)](構成ミスエクスプローラー)または [Vulnerabilities Explorer](脆弱性エクスプローラー) で検出結果を開くと、サイドパネルの [**Ownership**](オーナーシップ) に推奨オーナーが表示されます。各提案には以下が含まれます。

- 提案された所有者のハンドルとタイプ（チーム、ユーザー、またはサービス）
- 信頼度スコア（高、中、または低）
- エージェントがその所有者を選択した理由についての1〜2文の説明
- 結果に寄与したエビデンスシグナル

### 提案を編集{#edit-suggestion}

推奨オーナーの横にある [edit owner](オーナーを編集) の鉛筆アイコンをクリックすると、検出結果のオーナーを正しいオーナーに更新できます。

### フィードバック{#feedback}

信頼度スコアにカーソルを合わせ、[thumbs down](低評価) をクリックすると、説明が不正確または不完全であることを指定するなど、より詳細なフィードバックを送信できます。

| アクション          | 実行内容                                                                           |
| --------------- | -------------------------------------------------------------------------------------- |
| **高評価**   | 提案が正確であることを示します。このポジティブなシグナルは、将来の調整のために記録されます。  |
| **低評価** | 提案が不正確であることを示します。このネガティブなシグナルは、将来の調整のために記録されます。|
| **詳細を追加** | 修正内容は将来の調整のために記録されます。                                         |

### 評価への影響{#impact-on-evaluation}

修正やフィードバックは、エージェントを調整するために不可欠です。これらは、そのリソースに対する今後のOwnership Agentの動作にも影響します。

## 自動チーム割り当て{#automatic-team-assignment}

デフォルトでは、信頼度の高い所有者の推定結果が、Cloud Securityの検出結果の`team`タグに適用されます。推定されたオーナーは、[Datadog MCP server](/mcp_server/) や自動通知ルーティングなど、Datadog の他の機能でも利用できるようになります。

信頼度のしきい値を調整したり、自動チーム割り当てをオフにしたりするには、[オーナーシップ設定ページ](https://app.datadoghq.com/security/configuration/csm/ownership-agent)を使用します。

## エクスプローラーでのオーナーシップのクエリ {#query-ownership-in-the-explorer}

[[Misconfigurations Explorer](https://app.datadoghq.com/security/compliance)] または [Vulnerabilities Explorer] で、以下のファセットを使用して推定されたオーナー別に検出結果を絞り込めます。

| ファセット| 説明| 例|
| ------------------------- | ----------------------------------------------- | ----------------------------------------------------- |
| `Ownership > Owner`       | 提案された、または永続化されたオーナーハンドル| `@_dd.ownership.inference.owner_handle:team-platform` |
| `Ownership > Owner type`  | オーナーのタイプ: `team`、`service`、または `user` | `@_dd.ownership.inference.owner_type:team`            |
| `Ownership > Confidence`  | 数値の信頼度スコア (0～1): <br>&bull; 高: &ge;0.85<br>&bull; 中: &ge;0.60 かつ &lt;0.85<br>&bull; 低: &lt;0.60 | `@_dd.ownership.inference.confidence:>=0.85`          |
| `Ownership > Explanation` | 推論の根拠| `@_dd.ownership.inference.explanation:*tag*`          |

**クエリの例**

特定のチームが所有するすべての検出結果を検索するには: 

```
@_dd.ownership.inference.owner_handle:team-platform
```

信頼度の高い提案を検索するには: 

```
@_dd.ownership.inference.confidence:>=0.85
```

特定のユーザーに割り当てられた検出結果を検索するには: 

```
@_dd.ownership.inference.owner_type:user
```

オーナーシップのファセットは、リソースタイプ、クラウドアカウント、ルールの重大度など、ほかのどのエクスプローラーフィルターとも組み合わせることができます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}