---
description: AWS インテグレーションから直接、Amazon EC2 インスタンス、AWS Lambda 関数、Amazon EKS クラスターにインスツルメンテーションを導入します。
further_reading:
- link: https://docs.datadoghq.com/integrations/guide/aws-agent-installation-technical-reference/
  tag: ドキュメント
  text: AWS インテグレーションを通じた Datadog インスツルメンテーションの仕組み
- link: /containers/guide/operator-eks-addon/
  tag: ドキュメント
  text: Datadog Operator を Amazon EKS アドオンとしてインストールする
- link: https://docs.datadoghq.com/integrations/amazon_web_services/
  tag: ドキュメント
  text: AWS インテグレーション
- link: https://docs.datadoghq.com/integrations/guide/aws-manual-setup/
  tag: ドキュメント
  text: AWS 手動セットアップガイド
- link: https://docs.datadoghq.com/agent/guide/why-should-i-install-the-agent-on-my-cloud-instances/
  tag: ドキュメント
  text: クラウドインスタンスに Datadog Agent をインストールする理由
- link: https://docs.datadoghq.com/agent/fleet_automation/
  tag: ドキュメント
  text: Fleet Automation
- link: https://docs.datadoghq.com/agent/configuration/
  tag: ドキュメント
  text: Agent の設定
- link: https://docs.datadoghq.com/serverless/aws_lambda/
  tag: ドキュメント
  text: AWS Lambda のサーバーレスモニタリング
- link: https://docs.datadoghq.com/serverless/aws_lambda/configuration/
  tag: ドキュメント
  text: AWS Lambda のサーバーレスモニタリングを設定する
- link: https://docs.datadoghq.com/serverless/aws_lambda/instrumentation/
  tag: ドキュメント
  text: AWS Lambda のインスツルメンテーション
- link: https://docs.datadoghq.com/serverless/aws_lambda/troubleshooting/
  tag: ドキュメント
  text: AWS Lambda モニタリングのトラブルシューティング
- link: https://docs.datadoghq.com/account_management/workload_identity_federation/
  tag: ドキュメント
  text: Workload Identity Federation
title: AWS インテグレーションを通じて Datadog インスツルメンテーションをインストールする
---
## 概要 {#overview}

[AWS インテグレーション][1]は、リソースに何もインストールすることなく、Amazon CloudWatch からメトリクス、イベント、ログを収集します。Datadog インスツルメンテーションは、ホストレベルのメトリクス、分散トレース (APM (アプリケーションパフォーマンスモニタリング))、ライブプロセス、詳細なログなど、CloudWatch 単体では提供できないテレメトリーデータを AWS ワークロードの内部から収集します。

各ホストに接続したり、各関数を再デプロイしたりすることなく、Datadog から直接 AWS ワークロードにインスツルメンテーションを導入できます。AWS インテグレーションのセットアップ時、またはセットアップ後のいつでもインスツルメンテーションを有効にできます。

## サポートされているワークロード {#supported-workloads}

| ワークロード | Datadog がインストールするもの |
|---|---|
| Amazon EC2 インスタンス | Datadog Agent |
| AWS Lambda 関数 | Datadog Lambda 拡張機能、およびサポートされているランタイムの場合は、関数のランタイムに対応する Datadog トレーシングレイヤー |
| Amazon EKS クラスター | Datadog Operator EKS アドオンおよび Datadog Agent |

Lambda 関数については、Datadog は別の製品であるリモートインスツルメンテーションも提供しています。どちらを使用するかを決定するには、次のセクションを参照してください。

<div class="alert alert-warning">Lambda 関数は、1 つの Datadog インスツルメンテーション製品でのみ管理できます。Datadog は、リモートインスツルメンテーションですでに管理されている関数や、お客様自身がインスツルメンテーションを導入した関数をスキップします。</div>

## AWS インテグレーションとリモートインスツルメンテーションのどちらかを選択する {#choose-between-the-aws-integration-and-remote-instrumentation}

Datadog では、自分で Lambda 関数を再デプロイせずにインスツルメンテーションを追加する 2 つの方法を提供しています。

- **AWS インテグレーションによるインスツルメンテーション** (本ガイドで説明) は、すべて Datadog から管理されます。Datadog は、CloudFormation スタックによって作成された AWS インテグレーション IAM ロールを使用して関数を更新し、お客様のアカウントにはコンピューティングリソースをデプロイしません。
- **[リモートインスツルメンテーション][9]**は、Datadog インスツルメンター関数 `datadog-remote-instrumenter` をお客様自身のアカウントにデプロイします。その関数がインスツルメンテーションを適用し、維持します。

どちらも同じ Datadog Lambda 拡張機能とトレーシングレイヤーを追加し、Datadog 以外で変更されたインスツルメンテーションを復元します。これらは、処理の実行場所、関数の選択方法、インストールする内容が異なります。

| 項目 | AWS インテグレーションによるインスツルメンテーション | リモートインスツルメンテーション |
|---|---|---|
| ワークロード | Amazon EC2 インスタンス、AWS Lambda 関数、Amazon EKS クラスター | AWS Lambda 関数 |
| Lambda インスツルメンテーションのためにアカウント内で実行されるもの | Datadog のコンピューティングリソースは実行されません。Datadog は、CloudFormation スタックによって作成された AWS インテグレーション IAM ロールを使用して AWS API を呼び出します | インスツルメンター Lambda 関数 |
| セットアップの範囲 | AWS アカウントごとに 1 つの CloudFormation スタック | アカウントおよびリージョンごとに 1 つの CloudFormation スタック |
| 関数の選択 | 関数属性に関するクエリを記述するか、特定の関数を選択するか、または対象となるすべての関数を追加します。Datadog は、保存前に一致した関数の一覧を表示します | 関数名とタグに関するターゲティングルールを、論理演算子を使用して記述します |
| 後から一致する関数 | ルールを保存した後に作成された関数や、タグの変更後に一致し始めた関数であっても、自動的にインスツルメンテーションが適用されます | ターゲティングルールに一致した時点で自動的にインスツルメンテーションが適用されます |
| インスツルメンテーションを導入した関数の認証方法 | [Workload Identity Federation][16] (関数に Datadog API キーを配置しない) | Remote Configuration を有効にした Datadog API キー |
| Datadog の権限 | Hosts Read および Agent Install | Serverless AWS Instrumentation Read and Write |
| インスツルメンテーションの削除 | CloudFormation スタックを削除する前に、Datadog から削除します。スタックを削除してもインスツルメンテーションは削除されません | そのリージョンの CloudFormation スタックを削除します |

<div class="alert alert-warning">AWS インテグレーションを通じたインスツルメンテーションはリモートインスツルメンテーションではなく、削除方法が異なります。AWS インテグレーションを通じてインスツルメンテーションを導入した関数には、リモートインスツルメンテーションの削除手順を実行しないでください。CloudFormation スタックを削除してもインスツルメンテーションは残り、Datadog がそれを削除するために必要な権限が失われます。<a href="#remove-datadog-instrumentation">Datadog インスツルメンテーションの削除</a>を参照してください。</div>

どちらの製品も、お客様のアカウントに CloudFormation スタックをデプロイします。リモートインスツルメンテーション用のスタックは、CloudTrail トレイルとサポートリソースも作成します。このガイドのスタックが作成するもの (変更イベントを Datadog に送信する EventBridge リソースを含む) については、[AWS インテグレーションを通じた Datadog インスツルメンテーションの仕組み][6]を参照してください。

EC2 インスタンス、Lambda 関数、EKS クラスターを一元的にインスツルメンテーションの対象にする場合、またはリージョン、ランタイム、メモリサイズで関数の一覧を絞り込む場合は、AWS インテグレーションによるインスツルメンテーションを使用します。

`DD_TAGS` のタグに基づいて関数を照合する場合は、リモートインスツルメンテーションを使用します。どちらの製品も AWS リソースタグに基づいて関数を照合できます。

## 前提条件 {#prerequisites}

すべてのワークロードについて、以下を確認してください。

- **CloudFormation へのアクセス**: 対象の AWS アカウントで CloudFormation スタックを承認できます。インスツルメンテーションによってアカウント内にスタックがデプロイされるため、お客様 (またはチームメンバー) には、その内容を確認して作成する権限が必要です。必要な権限とその理由については、[必要な AWS 権限](#required-aws-permissions)のセクションを参照してください。
- **Datadog 権限**: インスツルメンテーションルールを表示するには、**Hosts Read** 権限が必要です。ルールの作成、編集、または削除には、**Agent Install** 権限が必要です。

### Amazon EC2 インスタンス {#amazon-ec2-instances}

- **SSM Agent**: [AWS Systems Manager (SSM) Agent][2] は対象インスタンスにあらかじめインストールされている必要があります。Datadog は SSM を通じて Agent をインストールしますが、SSM Agent はインストールできません。そのため、SSM Agent を含まないカスタム AMI から作成されたインスタンスは対象外です。Datadog はこれらのインスタンスにフラグを立てるため、対処できます。
- **サポートされているプラットフォーム**: Linux (x86_64 および arm64) と Windows (x86_64)。arm64 の macOS と Windows はサポートされていません。
- **AWS パーティション**: インスタンスは商用の `aws` パーティションに属している必要があります。AWS GovCloud または AWS 中国パーティションのインスタンスはサポートされていません。
- **AWS Secrets Manager へのアクセス**: 各インスタンスは、独自の IAM ロールを使用して Secrets Manager から Datadog API キーを読み取ります。Datadog はロールにこのアクセス権を付与しますが、権限境界、サービスコントロールポリシー (SCP)、または VPC (仮想プライベートクラウド) エンドポイントポリシーによってアクセスがブロックされる場合があります。これらのいずれかが適用される場合は、`arn:aws:secretsmanager:*:<ACCOUNT_ID>:secret:/datadog/ec2-instrumenter/*` に対する `secretsmanager:GetSecretValue` が許可されている必要があります。インターネットにアクセスできないインスタンスには、[Secrets Manager VPC エンドポイント][19]が必要です。

### AWS Lambda 関数 {#aws-lambda-functions}

- **リソース収集**: AWS インテグレーションで[リソース収集][10]が有効になっている必要があります。Datadog はこれを使用して関数を一覧表示し、ルールがどの関数に一致するかをプレビューします。
- **AWS パーティション**: 関数は商用の `aws` パーティションに属している必要があります。AWS GovCloud または AWS 中国パーティションの関数はサポートされていません。Lambda インストルメンテーションが認証に使用する [Workload Identity Federation][16] は、これらのパーティションをサポートしていないためです。
- **パッケージタイプ**: 関数は Zip パッケージタイプを使用する必要があります。コンテナイメージ関数はサポートされていません。Datadog インストルメンテーションは Lambda レイヤーとして配布されており、コンテナイメージ関数では使用できないためです。
- **アーキテクチャ**: 関数は、`x86_64`または`arm64`のいずれか1つのアーキテクチャを使用する必要があります。
- **Lambda@Edge**: 関数は Lambda@Edge 関数であってはなりません。Datadogは、レプリカとそのレプリカ元の関数の両方を除外します。
- **レイヤー数**: AWS では、関数に使用できるレイヤーは 5 つまでです。Datadog は 2 つのレイヤー (OS のみのランタイムでは 1 つ) を追加するため、関数には既存のレイヤーに加えて、これらを追加できる余地が必要です。
- **サポートされているランタイム**:

  | ランタイム | バージョン |
  |---|---|
  | Node.js | 16.x、18.x、20.x、22.x、24.x、26.x |
  | Python | 3.8、3.9、3.10、3.11、3.12、3.13、3.14 |
  | Ruby | 3.2、3.3、3.4、4.0 |
  | Java | 8 (`java8` および `java8.al2`)、11、17、21、25 |
  | .NET | 6、8、10 |
  | OS のみ | `provided.al2` および `provided.al2023` (拡張レイヤーのみ、トレーシングレイヤーなし) |

Datadog は、これらの条件を満たさない関数をルールのプレビューで対象外としてマークするため、ルールを適用する前に除外対象を確認できます。

### Amazon EKS クラスター {#amazon-eks-clusters}

- **AWS パーティション**: クラスターは商用の `aws` パーティションに属している必要があります。AWS GovCloud または AWS 中国パーティションのクラスターはサポートされていません。
- **Kubernetes バージョン**: クラスターは Amazon EKS Kubernetes 1.27 以降を実行している必要があります。
- **AWS Marketplace へのアクセス**: AWS アカウントは、Datadog Operator EKS アドオンの契約に同意できる必要があります。CloudFormation のセットアップで、アカウント単位の 1 回限りの契約への同意を処理します。
- **サポートされているアドオンバージョン**: クラスターの AWS リージョン、Kubernetes バージョン、EKS プラットフォームバージョンで、Datadog Operator EKS アドオンのバージョン `v0.1.31-eksbuild.1` 以降が利用可能である必要があります。
- **既存の Datadog Operator アドオン**: クラスターに、Datadog がインストールしたもの以外の `datadog_operator` アドオンが存在してはなりません。
- **既存の AWS Secrets Store CSI Driver Provider アドオン**: `aws-secrets-store-csi-driver-provider` アドオンがすでにインストールされている場合は、その構成で `secrets-store-csi-driver.syncSecret.enabled` を `true` に設定する必要があります。Datadog は既存のアドオンの構成を変更しません。
- **既存の Pod Identity 関連付け**: `datadog-agent/datadog-ascp-sync` サービスアカウントに既存の Pod Identity 関連付けがある場合は、Datadog が以前に作成した関連付けと一致する必要があります。
- **サポートされているクラスター**: クラスターは `ACTIVE` 状態であり、すべてのワークロードが Amazon EC2 ベースのノードで実行され、少なくとも 1 つのノードで Linux が実行されている必要があります。他の EC2 ノードでは Linux または Windows を実行できます。EKS Fargate プロファイルがあるクラスターはサポートされていません。

Datadog は、サポートされていない AWS パーティションのクラスター、EKS Fargate プロファイルがあるクラスター、Kubernetes 1.27 より前のバージョンを実行しているクラスターを、ルールのプレビューで対象外としてマークします。Datadog は、インストルメンテーション中に残りの前提条件を確認します。

## 必要な AWS 権限 {#required-aws-permissions}

{{% aws-agent-installation %}}

以下のセクションでは、すべてのワークロードに共通する権限を一覧表示し、続いて各ワークロードに固有の権限を一覧表示します。

### 変更通知権限 {#change-notification-permissions}

これらの権限により、DatadogはAWSリソースへの変更に対応できるようになります。これらはすべてのワークロードに適用されます: 

| 権限 | Datadog にこの権限が必要な理由 |
|---|---|
| `events:PutRule`, `events:PutTargets`, `events:DescribeRule`, `events:ListTargetsByRule`, `events:RemoveTargets`, `events:DeleteRule` | Datadog がリソースの変更に対応するための変更通知を設定します |
| `iam:GetRole`, `iam:PassRole` | EventBridge のクロスリージョンロールを読み取り、渡します。両方とも `datadog-eventbridge-cross-region-role` ロールに制限されており、`iam:PassRole` はさらに EventBridge サービスに制限されています |

### Amazon EC2 権限 {#amazon-ec2-permissions}

| 権限 | Datadog にこの権限が必要な理由 |
|---|---|
| `ec2:DescribeInstances` | インスタンスを検索し、ルール (状態、タグ、OS、アーキテクチャ) に一致するものを確認します |
| `ssm:DescribeInstanceInformation` | Datadog が処理を開始する前に、SSM Agent が実行されていることを確認します |
| `ssm:GetDocument`, `ssm:CreateDocument`, `ssm:UpdateDocument`, `ssm:UpdateDocumentDefaultVersion` | インストールスクリプトをアカウントに公開し、最新の状態に保ちます |
| `ssm:SendCommand`, `ssm:ListCommandInvocations` | インストールを実行し、完了したことを確認します |
| `secretsmanager:DescribeSecret`, `secretsmanager:CreateSecret` | API キーがコマンドで渡されないように保存します |
| `iam:CreateRole`, `iam:CreateInstanceProfile`, `iam:AddRoleToInstanceProfile`, `iam:AttachRolePolicy`, `iam:PutRolePolicy`, `iam:PassRole`, `ec2:AssociateIamInstanceProfile`、および対応する `Get` と `List` の読み取り | IAM ロールがない場合に備え、インスタンスに必要最小限のアクセス権を付与し、Systems Manager からアクセスでき、インスタンス自身の API キーのシークレットを読み取れるようにします |
| `iam:Detach*`, `iam:Delete*`, `iam:RemoveRoleFromInstanceProfile`, `ec2:Disassociate*`, `ec2:DescribeIamInstanceProfileAssociations` | アンインストール時に上記のリソースを適切に削除します |
| `ecs:ListClusters`, `ecs:ListContainerInstances` | Amazon Elastic Container Service (ECS) のコンテナインスタンスを識別し、Datadog がそれらをスキップするようにします(これらはクラスターレベルで処理されます) |

`iam:CreateRole` と `iam:PassRole` は、セキュリティ上最も注意が必要な権限です。`iam:CreateRole` はアカウント内の `datadog-ec2-instrumenter/datadog-ssm-*` に一致するロール名に制限され、`iam:PassRole` はさらに Amazon EC2 サービスに制限されます。

### AWS Lambda 権限 {#aws-lambda-permissions}

| 権限 | Datadog が必要とする理由 |
|---|---|
| `lambda:ListFunctions` | アカウントとリージョン内の関数を検索します |
| `cloudfront:ListDistributions` | Lambda@Edge 関数を識別し、Datadog がそれらをスキップするようにします |
| `lambda:GetFunctionConfiguration`, `lambda:ListTags` | 関数の設定とタグを読み取り、どの関数がルールに一致するかを確認します |
| `lambda:UpdateFunctionConfiguration` | Datadog レイヤーと環境変数を追加し、アンインストール時にそれらを削除します |
| `lambda:GetLayerVersion` | 関数の更新時に送信されるすべてのレイヤー(変更していない独自のレイヤーも含む)について承認を得るという AWS の要件を満たします |

Lambda のインスツルメンテーションには、Secrets Manager、Systems Manager、または IAM の書き込み権限は必要ありません。関数の読み取りと更新は、お客様のアカウント内の Lambda 関数に制限されています。

### Amazon EKS 権限 {#amazon-eks-permissions}

Datadog は、EKS のインスツルメンテーションに以下の権限を使用します。

| 権限 | Datadog が必要とする理由 |
|---|---|
| `eks:DescribeCluster`, `eks:ListFargateProfiles` | 選択したクラスターのステータスを読み取り、Fargate プロファイルを持つクラスターを除外します |
| `eks:DescribeAddonVersions` | クラスターの Kubernetes と EKS プラットフォームのバージョンに対応する Datadog Operator アドオンのバージョンを選択します |
| `eks:CreateAddon`, `eks:DescribeAddon`, `eks:UpdateAddon`, `eks:DescribeUpdate`, `eks:DeleteAddon`, `eks:TagResource` | Datadog Operator、AWS Secrets Store CSI Driver Provider、EKS Pod Identity Agent の各アドオンをインストールして管理します |
| `eks:CreatePodIdentityAssociation`, `eks:DescribePodIdentityAssociation`, `eks:ListPodIdentityAssociations`, `eks:DeletePodIdentityAssociation` | 認証情報同期サービスアカウントに、権限範囲が限定された IAM ロールへのアクセス権を付与します |
| `secretsmanager:DescribeSecret`, `secretsmanager:CreateSecret`, `secretsmanager:TagResource`, `secretsmanager:DeleteSecret` | クラスター固有の API キーと Service Access Token のシークレットを作成し、Datadog が作成した既存のシークレットを再利用し、アンインストール時に Datadog が所有するコピーを削除します |
| `secretsmanager:PutSecretValue`, `secretsmanager:UpdateSecretVersionStage` | 新しい Service Access Token をそのシークレットに保存し、有効化します |
| `iam:GetRole`, `iam:CreateRole`, `iam:PutRolePolicy`, `iam:PassRole`, `iam:TagRole`, `iam:DeleteRolePolicy`, `iam:DeleteRole` | 認証情報同期ロールを作成し、その権限範囲をクラスターの API キーと Service Access Token のシークレットに限定し、EKS Pod Identity に渡して、アンインストール時に削除します |
| `iam:SimulatePrincipalPolicy` | インストール前に、AWS インテグレーションロールに必要な EKS インスツルメンテーション権限があることを確認します |

Datadog は、権限境界を持つ認証情報同期ロールを作成します。そのインラインポリシーで読み取れるのは、選択したクラスターの API キーと Service Access Token のシークレットのみです。`iam:CreateRole` はアカウント内の `dd-eks-ascp-sync-*` に一致するロール名に制限され、`iam:PassRole` は EKS Pod Identity (`pods.eks.amazonaws.com`) に制限されます。

## 仕組み {#how-it-works}

**インスツルメンテーションルール**とは、AWS アカウントに対して保存された [**Scope to**](適用範囲) の選択内容です。Datadog が自動的にインスツルメンテーションを行うリソースを決定し、後から選択条件に一致するリソースも対象に含めます。Datadog は選択条件を評価し、お客様のアカウント内の対象リソースそれぞれにインスツルメンテーションを適用して、その状態を維持します:

1. 対象とするリソースを記述するクエリを作成するか、特定のリソースを選択するか、対象となるすべてのリソースを追加します。
1. Datadog はお客様のアカウント内のリソースに対してルールを評価し、対象となるリソースを記録します。
1. Datadog は対象の各リソースにインスツルメンテーションを適用します: EC2 では AWS Systems Manager を通じて Agent をインストールし、Lambda では Datadog レイヤーと環境変数を関数に追加し、EKS では Datadog Operator と Agent をインストールします。

   EKS の場合、Datadog は不足している必須の EKS アドオンと IAM 設定も追加し、API キーとクラスター固有の Service Access Token を AWS Secrets Manager に保存します。

1. Datadog は対象リソースのインスツルメンテーションを維持します。EC2 と Lambda では、失われたインスツルメンテーションを復元します。EKS の場合、Datadog Operator が各対象クラスター内の Agent リソースを維持します。

初期設定時に、1 つの CloudFormation スタックを 1 回だけ承認します。EKS の場合、このスタックは Datadog Operator の AWS Marketplace 契約への 1 回限りの同意手続きも処理します。その後は、新しい CloudFormation テンプレートを起動することなく、Datadog から自動的にインスツルメンテーションが実行されます。

Datadog が作成する AWS リソース、インスツルメンテーションの仕組み、Datadog によるインスツルメンテーションの維持方法など、技術面とセキュリティ面の詳細については、[AWS インテグレーションを介した Datadog インスツルメンテーションの仕組み][6]を参照してください。

### ルールでリソースを照合する方法を選択 {#choose-how-your-rule-matches-resources}

Datadogは時間の経過とともにルールを再評価するため、記述したクエリによって、インフラストラクチャの変化に伴うカバレッジの動作が決まります。

**リソースが出現したときにカバーするには**、`env:prod`のように、インフラストラクチャに既に存在するタグや属性を照合条件に指定します。一致するリソースは、ルールを保存した後に作成されたリソースやタグが変更されたリソースも含め、すべてインスツルメントされます。ルールを更新せずに、新しく一致したリソースを自動的に監視したい場合に使用します。

**固定セットをカバーするには**、リソースリストからリソースを個別に選択します。ルールは選択したリソースのみに一致するため、後で出現したリソースは追加されません。

**固定セットが大きすぎて個別に選択できない場合**は、`datadog:true` のように、管理しているタグを照合条件に指定します。そのタグは、インスツルメンテーションを行うリソースにのみ適用します。カバレッジはタグを変更したときにのみ変化するため、Infrastructure as Code によって対象のリソースが決まります。

<div class="alert alert-warning">
カバレッジは双方向に機能します。リソースがルールに一致しなくなると、Datadog はそのリソースからインスツルメンテーションを削除します。したがって、AWS でのタグ変更により、Datadog で誰もルールを編集しなくても、リソースの監視が解除される可能性があります。
</div>

### ルールとタグのベストプラクティス {#best-practices-for-rules-and-tags}

**チームが管理するタグとの照合**ルールが他のチームの管理するタグと一致する場合、そのチームは Datadog を開かずにタグを付け直すことで、監視対象を追加または削除できます。タグとルールを同じチームが管理することで、監視対象を決めたチームが引き続きその決定を管理できます。

**通常の運用中に変更されるタグの回避**環境の昇格、デプロイ、またはオートスケーリングテンプレートに伴って変更されるタグを使用すると、リソースがカバレッジの対象に含まれたり、対象から外れたりする可能性があります。リソースの存続期間中、変わらない属性を照合条件にしてください。

**ルールをアカウントの完全な構成として扱うこと**各AWSアカウントには、リソースタイプごとに1つのルールがあります。編集するたびに、既存のカバレッジに追加されるのではなく、そのリソースタイプのカバレッジ全体の対象範囲が再設定されます。保存する前に、一致するリソースを確認してください。

**除外設定による例外の指定**広範なルールがスキップしたいリソースをカバーしている場合は、個別に選択したリストに切り替えるのではなく、同じルールからそれらを除外してください。除外設定を行うことで、ルールを読みやすく保ち、他のすべてのリソースに対する自動カバレッジを維持できます。

## Datadog が Lambda 関数に対して行う変更{#what-datadog-changes-on-a-lambda-function}

<div class="alert alert-warning">Lambda インスツルメンテーションは、関数に変更を加えます。Datadog は、ルールが対象とするすべての関数の構成を更新し、レイヤーの追加と環境変数の設定を行い、ランタイムに応じてハンドラーの変更または実行ラッパーの設定を行います。Datadog 拡張機能と、ランタイムに存在する場合はトレーシングレイヤーが関数内で実行されるため、呼び出しごとのメモリ使用量と CPU 時間が増加し、コールドスタート時間も長くなります。Datadog は関数のメモリサイズやタイムアウトを変更しないため、余裕の少ない関数はインスツルメンテーション後にメモリ不足になったり、タイムアウトしたりする可能性があります。</div>

### メモリ容量の少ない関数{#functions-with-low-memory}

新しい Lambda ルールでは、メモリ容量が 256 MB 未満の関数は除外されます。[**Exclude low-memory functions**](メモリの少ない関数を除外) オプションはデフォルトで選択されており、ルールのクエリに `@memory_size:>=256` が追加されます。AWS インテグレーションのセットアップ中に [**Install on all resources**](すべてのリソースにインストールする) を選択すると、同じフィルターを持つ Lambda ルールが作成されます。フィルターなしで保存されたルールは、メモリサイズに関係なくすべての関数を対象とします。

メモリ制限や実行時間制限に近い関数を対象とする前に、メモリサイズやタイムアウトを増やすか、その関数をルールから除外してください。Datadog レイヤーも、関数とそのレイヤーの解凍後の合計サイズに関する AWS のクォータに含まれるため、そのクォータに近い関数には追加できません。本番環境のアカウントでは、まず少数の関数にルールを適用して試し、対象を広げる前にメモリ使用量と実行時間を確認してください。

### 構成の変更{#configuration-changes}

Datadog は、既存のレイヤーと環境変数を保持します。例外として `DD_TRACE_ENABLED` と `DD_SERVERLESS_LOGS_ENABLED` があり、これらは Datadog によってルールの APM および Logs の設定に合わせて設定されます。Node.js および Python の関数の場合、Datadog はハンドラーを Datadog ハンドラーにリダイレクトし、元のハンドラーを環境変数に保持します。Datadog は変更内容を正確に記録しているため、アンインストールすると元の構成に復元されます。Datadog が行う具体的なレイヤー、環境変数、ハンドラーの変更については、技術リファレンスの [Datadog が関数に対して行う変更][17]を参照してください。

**Datadog API キーが関数に書き込まれることはありません。**この拡張機能は、[Workload Identity Federation][16] を通じて関数の実行ロールで認証を行うため、Lambda インスツルメンテーションのために Datadog の認証情報がお客様のアカウントに保存されることはありません。Datadog がこの認証を設定するため、設定作業は不要です。

拡張機能による収集内容を調整するには、関数で標準の Datadog 環境変数を設定します。全リストについては、[AWS Lambda のサーバーレスモニタリングを設定する][14]を参照してください。インスツルメンテーションによる収集内容および有効になる Lambda モニタリング機能については、[AWS Lambda のサーバーレスモニタリング][13]を参照してください。

## Datadog インスツルメンテーションのインストール{#install-datadog-instrumentation}

<div class="alert alert-info">この機能は、トライアル中のお客様、およびトライアル中にこの機能を有効にしたお客様のみが利用可能です。これは、AWS インテグレーションの設定と Fleet Automation の両方に適用されます。</div>

どのリソースをインスツルメンテーションの対象にするかをどの程度制御したいかに応じて、2つのエントリーポイントから開始できます。

- **AWS インテグレーションの設定**: [AWS インテグレーションを設定][5]する際、****[AWS integration page](AWS インテグレーションページ) はリンク ID を保持する必要があります。次に、インストール方法を選択します。
  - **後でリソースを選択する**（デフォルト）：CloudFormationスタックはEC2、Lambda、EKSに必要な権限をDatadogに付与しますが、Datadogは何もインストールしません。AWSエージェントインストールページで、後からリソースを選択します。
  - **すべてのリソースにインストールする**：インストールするワークロードを選択します。Datadogは、それらのワークロードの対象となるすべてのリソースをインスツルメントし、対象リソースが新たに追加された場合も継続してインスツルメンテーションを行います。Lambdaの場合、メモリが256 MB以上の関数が対象となります。[メモリの少ない関数](#functions-with-low-memory)を参照してください。
- **フリートオートメーション（特定のリソースをインスツルメントする）**：[AWSエージェントインストールページ][8]をいつでも開き、インスツルメントする特定のリソースを選択できます。

**すべてのリソースにインストールする**を選択し、**インスツルメントするプラットフォームを選択**の下で、**EC2インスタンス**、**EKSクラスター**、または**Lambda関数**から1つ以上を選択します：

{{< img src="integrations/amazon_web_services/aws-agent-installation-setup-platforms.png" alt="AWSセットアップにおけるリソースレベルのオブザーバビリティ追加ステップ。EC2、EKS、Lambdaのテレメトリーインストールが有効になっています。" style="width:80%;" >}}

AWSエージェントインストールページからインストールするには：

1. インスツルメントするワークロードを選択します：**EC2インスタンス**、**Lambda関数**、または**EKSクラスター**。
1. 対象とするリソースを記述するクエリを作成するか、リストから特定のリソースを選択するか、または対象となるすべてのリソースを追加します。Lambdaの場合、リージョン、ランタイム、メモリサイズでリストを絞り込むことができます。新しいLambdaルールでは、**メモリの少ない関数を除外**のチェックを外さない限り、メモリが256 MB未満の関数は除外されます。
1. 一致するリソースのプレビューを確認します。Datadogがインスツルメントできないリソースは、その理由とともに「対象外」として表示されます。
1. Lambdaの場合、レイヤーバージョンを設定し、APMとログのオン/オフを切り替えます。これらの設定はルールが対象とするすべての関数に適用され、ルールを編集するまで保持されます。
1. 生成された CloudFormation スタックを確認し、AWS に進んで作成します。Datadog がこれを求めるのは 1 回だけです。
1. Datadog に戻ります。インスツルメンテーションは自動的に進行し、リソースのインスツルメンテーションが進むにつれて Datadog が進行状況を報告します。

EKS の場合、CloudFormation のセットアップにより、必要な権限、クラスターの変更イベントを Datadog に送信する EventBridge ルール、および AWS Marketplace 契約が構成されます。このワークフローでは、Kubernetes マニフェストを適用したり、Helm コマンドを実行したりする必要はありません。

## インスツルメンテーションを確認 {#verify-instrumentation}

[Instrumented] ステータスは、テレメトリが届いていることを保証しません。Agent が正常な状態になるか、Lambda の構成が適用されると、数分以内に以下の場所にテレメトリが表示されます: 

- **EC2**: 新しくインストールされた Agent は [Infrastructure List][3] とホストマップに表示されます。Fleet Automation の [Fleet View] には、同じ Agent が表示されます。
- **Lambda**: インスツルメントされた関数は [Serverless][11] ページに表示され、そのトレースは [APM][12] に表示されます。関数がインスツルメントされているにもかかわらずテレメトリが届かない場合は、[Troubleshoot AWS Lambda Monitoring][15] を参照してください。

### EKS のインスツルメンテーションを確認 {#verify-eks-instrumentation}

[AWS Install Agents page][8] でインスツルメンテーションのステータスがアクティブになっていれば、Datadog Operator によるインストールワークフローが完了したことが確認できます。Agent のワークロードの健全性とテレメトリを個別に確認します: 

- Amazon EKS で `datadog_operator`、`aws-secrets-store-csi-driver-provider`、`eks-pod-identity-agent` アドオンが `ACTIVE` 状態であることを確認します。
- [Fleet View][20] を開き、[Kubernetes view](Kubernetes ビュー) に切り替えて、クラスターを探します。
- [Kubernetes Explorer][21] を開き、想定されるクラスター、ノード、ワークロードが表示されることを確認します。

Kubernetes API にアクセスできる場合は、`DatadogAgent` リソースと Agent ポッドが存在することを確認します: 

```shell
kubectl get datadogagent datadog-agent -n datadog-agent
kubectl get pods -n datadog-agent
```

## インスツルメントされたリソースの管理 {#manage-instrumented-resources}

AWS インテグレーションを通じてインスツルメントしたリソースを管理するには、Fleet Automation の [AWS Install Agents page][8] を使用します。

このページでは、次の操作ができます: 

- インスツルメントされたリソースとそのステータスを表示します。
- AWS 環境内の新しいリソースをインスツルメントします。
- 監視が不要になったリソースからインスツルメンテーションを削除します。

ルールが信頼できる唯一の情報源となります。対象から外すには、ルールを更新します。EC2 と Lambda では、ルールの対象リソースから手動でインスツルメンテーションを削除しても、Datadog が復元します。EC2 では、[Fleet Automation][4] を使用して Agent の構成とバージョンアップグレードを管理します。Lambda では、ルールを編集してレイヤーのバージョンを変更するか、APM とログのオンとオフを切り替えます。

EKS では、クラスターがルールの対象である間、Datadog Operator アドオンをインストールしたままにしてください。Operator はクラスター内の Agent リソースを維持しますが、インストール完了後に手動で削除された Operator アドオンを Datadog が自動的に再作成することはありません。

## Datadog インスツルメンテーションの削除 {#remove-datadog-instrumentation}

インスツルメンテーションを削除するには、ルールからリソースを削除するか、ルールのクエリを編集するか、ルールを削除します。ルールを削除すると、そのルールの対象だったすべてのリソースからインスツルメンテーションが削除されます。

- **EC2**: Datadog は Datadog Agent と、各インスタンス用に作成した IAM ロールまたはインスタンスプロファイルを削除します。
- **Lambda**: Datadog は追加したレイヤーを削除し、関数の環境変数とハンドラーを元の状態に戻します。お客様自身が追加したレイヤーと環境変数はそのまま残ります。
- **EKS**: Datadog は管理対象の Agent リソースと Operator アドオンを削除し、Service Access Token を取り消し、作成した Pod Identity アソシエーションとスコープ付き IAM ロールを削除し、Datadog が所有する認証情報シークレットを削除します。削除の順序と Datadog が保持するリソースについては、テクニカルリファレンスの [Remove Datadog instrumentation][23] を参照してください。

<div class="alert alert-danger">CloudFormation スタックを削除したり、AWS インテグレーションを削除したりする前に、Datadog でインスツルメンテーションを削除してください。リモートインスツルメンテーションとは異なり、スタックを削除してもインスツルメンテーションは削除されません。Datadog がアンインストールに使用する権限が削除されるため、インスツルメンテーションはリソースに残り、Datadog はそれを削除できなくなります。</div>

AWS アカウントからすべてのインスツルメンテーションを削除するには: 

1. [AWS Install Agents page][8] を開き、アカウントを選択します。
1. [**Lambda Functions**](Lambda 関数) を選択し、[**Remove all**](すべて削除) をクリックします。[**EC2 Instances**](EC2 インスタンス) と [**EKS Clusters**](EKS クラスター) についても同じ操作を繰り返します。
1. 概要を確認し、[**Uninstall Datadog**](Datadog をアンインストール) をクリックします。
1. Datadog からリソースのインスツルメンテーションが解除されたと報告されるまで待ちます。その後、必要であれば CloudFormation スタックを削除するか、AWS インテグレーションを削除します。

スタックがすでに削除されている場合、Datadog はクリーンアップできません。スタックを再作成しても Datadog がリソースを再びインスツルメントしないように、AWS Install Agents ページで [**Remove all**] と [**Uninstall Datadog**] をクリックします。その後、自分でインスツルメンテーションを削除します: 

- **EC2**: 各インスタンスから [Uninstall the Agent][24] に従って Agent をアンインストールし、[Created as needed, for EC2 instances][25] に記載された AWS リソースを削除します。Datadog が追加したと確信できない限り、`AmazonSSMManagedInstanceCore` はインスタンスの既存のロールにアタッチしたままにしてください。Systems Manager がインスタンスにアクセスするために必要です。
- **Lambda**: Infrastructure-as-Code または手動で関数を復元します。関数を手動でクリーンアップするには、1 回の更新で、`DD_LAMBDA_HANDLER` から元のハンドラーを復元し(Node.js と Python)、`AWS_LAMBDA_EXEC_WRAPPER` を削除し(Java と .NET)、Datadog レイヤーと `DD_SITE`、`DD_ORG_UUID`、`DD_LAMBDA_HANDLER` を削除し、`DD_TRACE_ENABLED` と `DD_SERVERLESS_LOGS_ENABLED` を以前の値に戻すか、関数で設定されていなかった場合は削除します。ハンドラーまたはラッパーが削除された Datadog レイヤーを指したままの関数は、呼び出しのたびに失敗します。変更の全リストについては、[What Datadog changes on a function][17] を参照してください。
- **EKS**: EKS のインスツルメンテーションに必要な権限を持つ CloudFormation スタックを復元し、上記の削除手順を繰り返します。これにより、Datadog は管理対象リソースを必要な順序で削除し、Service Access Token を取り消せます。スタックを復元できない場合は、[Datadog Support][26] にお問い合わせください。

## トラブルシューティング {#troubleshooting}

### EC2 インスタンスに SSM Agent が存在しない {#the-ssm-agent-is-not-present-on-an-ec2-instance}

EC2へのエージェントインストールはAWS Systems Manager (SSM) エージェントに依存しており、Datadogが代わりにインストールすることはできません。Datadogは、カスタムAMIから構築されたものを含め、SSMエージェントがないインスタンスをすべて対象外としてフラグを立てます。インスタンスに SSM エージェントをインストールしてから、再試行します。AWS ドキュメントの [Working with SSM Agent][2] を参照します。

### 権限またはIAMエラーが発生する {#a-permission-or-iam-error-occurs}

権限不足のためにインスツルメンテーションが完了できない場合、Datadogは新しい権限が必要なCloudFormationリソースへのリンクを含む通知を表示します。既存のスタックを更新して、[必要な権限](#required-aws-permissions)を付与してください。新しいスタックを作成する必要はありません。これは、`eks:DescribeAddonVersions`など、新たに必要となった権限を付与していない既存のスタックにも適用されます。

### Secrets Manager の AccessDeniedException により EC2 へのインストールが失敗{#an-ec2-installation-fails-with-accessdeniedexception-from-secrets-manager}

権限境界、SCP、またはVPCエンドポイントポリシーが、インスタンスによるDatadog APIキーの読み取りをブロックしています。[EC2 の前提条件](#amazon-ec2-instances)にある Secrets Manager の要件を参照します。

### Lambda関数が既にインスツルメント済みとしてスキップされる{#a-lambda-function-is-skipped-as-already-instrumented}

Datadogは、Datadogレイヤー、Datadogハンドラー、またはDatadogが適用していないDatadog環境変数を持つ関数をスキップします。これらの関数をスキップすることで、レイヤーや構成の競合を防ぎます。代わりに AWS インテグレーションから関数を管理するには、関数から既存の Datadog インスツルメンテーションを削除します。そうすれば、Datadogが自動的に関数をインスツルメントします。

[リモートインスツルメンテーション][9]によって管理されている関数もスキップされ、Datadog はどちらが該当するかを通知します。1つの関数を管理できるDatadogインスツルメンテーション製品は1つだけです。

### Lambda 関数がレイヤーの上限を超える{#a-lambda-function-exceeds-the-layer-limit}

AWSでは関数に最大5つのレイヤーまでという制限があり、Datadogは2つのレイヤー（OSのみのランタイムの場合は1つ）を追加します。インスツルメンテーションによって制限を超えてしまうほど多くのレイヤーが関数に既に設定されている場合、Datadogはそれを報告し、再試行せずに停止します。関数からレイヤーを 1 つ削除して、追加するレイヤーのための空きを確保します。そうすれば、Datadogが自動的に関数をインスツルメントします。

### Lambda 関数が Datadog 以外の実行ラッパーを使用する{#a-lambda-function-uses-a-non-datadog-execution-wrapper}

Javaおよび.NETのインスツルメンテーションは`AWS_LAMBDA_EXEC_WRAPPER`を設定します。関数が既にその変数をDatadogラッパー以外の値に設定している場合、Datadogはラッパーを上書きせずにその関数をスキップします。AWS インテグレーションを通じて関数をインスツルメントするには、関数からカスタムラッパーを削除します。関数に独自のラッパーが必要な場合は、代わりに自身でインスツルメントします。詳細は [Instrumenting AWS Lambda][18] を参照します。

### メモリが 256 MB 未満の Lambda 関数はインスツルメントされない{#a-lambda-function-with-less-than-256-mb-of-memory-is-not-instrumented}

新しいLambdaルールでは、これらの関数はデフォルトで除外されるため、対象外ではなく除外済みとして表示されます。これらの関数を対象にするには、ルールの **[Exclude low-memory functions](低メモリ関数を除外する)** のチェックを外します。その前に [メモリが少ない関数](#functions-with-low-memory)を参照します。

### Lambda関数が対象外として表示される {#a-lambda-function-appears-as-ineligible}

Datadogは、関数が[Lambdaの前提条件](#aws-lambda-functions)を満たしていない場合に、その関数を対象外としてマークします。最も一般的な理由は、コンテナイメージパッケージタイプ、サポートされていないランタイムまたはアーキテクチャ、商用`aws`パーティション外の関数、およびLambda@Edge関数です。Lambda@Edgeレプリカとそれらが複製する関数は、両方とも除外されます。

### 必須の EKS アドオンに互換性がないか、正常に動作していない{#a-required-eks-add-on-is-incompatible-or-unhealthy}

Datadogは`datadog_operator`アドオンをインストールし、前提条件となる`aws-secrets-store-csi-driver-provider`および`eks-pod-identity-agent`アドオンをインストールまたは再利用します。各アドオンは、インスツルメンテーションが完了する前に`ACTIVE`状態に達する必要があります。

インスツルメンテーションでアドオンエラーが報告された場合は、Amazon EKS コンソールでクラスターの **[Add-ons](アドオン)** タブを開き、影響を受けているアドオンを選択して、**[Health issues](正常性の問題)** を確認します。報告された問題を解決します。既存の `aws-secrets-store-csi-driver-provider` アドオンが影響を受けている場合は、その構成で `secrets-store-csi-driver.syncSecret.enabled` を `true` に設定します。Datadogは、次の調整時にインスツルメンテーションを再試行します。詳細は、AWS re:Post ナレッジセンターの [FAQs: Amazon EKS add-ons][22] を参照します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/ja/integrations/amazon_web_services/
[2]: https://docs.aws.amazon.com/systems-manager/latest/userguide/ssm-agent.html
[3]: https://app.datadoghq.com/infrastructure
[4]: https://docs.datadoghq.com/ja/agent/fleet_automation/
[5]: https://docs.datadoghq.com/ja/getting_started/integrations/aws/
[6]: https://docs.datadoghq.com/ja/integrations/guide/aws-agent-installation-technical-reference/
[7]: https://app.datadoghq.com/integrations/amazon-web-services
[8]: https://app.datadoghq.com/fleet/install-agent/latest?platform=aws
[9]: https://docs.datadoghq.com/ja/serverless/aws_lambda/remote_instrumentation/
[10]: https://docs.datadoghq.com/ja/integrations/amazon_web_services/#resource-collection
[11]: https://app.datadoghq.com/functions
[12]: https://app.datadoghq.com/apm/traces
[13]: https://docs.datadoghq.com/ja/serverless/aws_lambda/
[14]: https://docs.datadoghq.com/ja/serverless/aws_lambda/configuration/
[15]: https://docs.datadoghq.com/ja/serverless/aws_lambda/troubleshooting/
[16]: https://docs.datadoghq.com/ja/account_management/workload_identity_federation/
[17]: https://docs.datadoghq.com/ja/integrations/guide/aws-agent-installation-technical-reference/#what-datadog-changes-on-a-function
[18]: https://docs.datadoghq.com/ja/serverless/aws_lambda/instrumentation/
[19]: https://docs.aws.amazon.com/secretsmanager/latest/userguide/vpc-endpoint-overview.html
[20]: https://app.datadoghq.com/fleet?view_by=clusters
[21]: https://app.datadoghq.com/orchestration/overview/pod
[22]: https://repost.aws/knowledge-center/eks-managed-add-on
[23]: /ja/integrations/guide/aws-agent-installation-technical-reference/#remove-datadog-instrumentation
[24]: /ja/agent/guide/how-do-i-uninstall-the-agent/
[25]: /ja/integrations/guide/aws-agent-installation-technical-reference/#created-as-needed-for-ec2-instances
[26]: /ja/help/