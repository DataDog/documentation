---
algolia:
  tags:
  - cloud cost recommendations
  - cloud cost recommendation
  - cost recommendations
  - cost recommendation
  - cloud resources
  - cloud resource
  - cost recommendation risk
  - cost recommendation effort
  - cost recommendation level of effort
aliases:
- /ja/cloud_cost_management/recommendations/savings
description: Cost Recommendations を使用して、組織のクラウドリソースの支出を削減する方法を学びます。
further_reading:
- link: /cloud_cost_management/
  tag: ドキュメント
  text: Cloud Cost Management について学ぶ
- link: /cloud_cost_management/cloud_cost_skill/#savings-analysis
  tag: ドキュメント
  text: Bits Chat の Cloud Cost スキルで節約の機会を見つける
- link: /incident_response/work_management/
  tag: ドキュメント
  text: Work Management について学ぶ
- link: /integrations/guide/aws-integration-and-cloudwatch-faq/
  tag: ドキュメント
  text: AWS 統合と CloudWatch に関する FAQ(よくある質問)
- link: https://www.datadoghq.com/blog/finops-at-datadog/
  tag: ブログ
  text: Datadog で FinOps の実践をどのように成功させたか
- link: https://www.datadoghq.com/blog/cloud-cost-recommendations/
  tag: ブログ
  text: Cloud Cost Recommendations を使用して、AWS、Azure、Google Cloud 全体でクラウドの無駄を排除する
multifiltersearch:
  data:
  - category: Configure
    cloud_provider: Anthropic
    recommendation_description: プロンプトキャッシュを使用していない Anthropic API キーを特定し、入力トークンのコストを削減するためにプロンプトキャッシュの有効化を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Enable Prompt Caching
    resource_type: API Key
  - category: Configure
    cloud_provider: Anthropic
    recommendation_description: プロンプトキャッシュをすでに使用しているものの、ヒット率が目標を下回っている Anthropic API
      キーを特定し、入力トークンのコストを削減するためにキャッシュ構成の改善を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Optimize Prompt Caching
    resource_type: API Key
  - category: Configure
    cloud_provider: Anthropic
    recommendation_description: 支出が最も高価なモデルに集中しているエンタープライズユーザーを特定し、より低コストのモデルの使用を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Reduce Top-Tier Model Usage
    resource_type: Enterprise User
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: CPU とメモリの使用率が低く、スケーリング戦略の調整によって規模を縮小できる、コンテナ化されていないワークロードを持つ
      Auto Scaling グループ。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Auto Scaling Group
    resource_type: Auto Scaling Group
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: 旧世代のインスタンスタイプを含む Auto Scaling グループ。
    recommendation_prerequisites: ''
    recommendation_type: Migrate ASG Legacy Instances
    resource_type: Auto Scaling Group
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: インスタンスの最小キャパシティを引き下げられる Auto Scaling グループ。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Reduce Minimum Capacity
    resource_type: Auto Scaling Group
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: コストを削減するために、有料イベントを含む CloudTrail トレイルを削除できます。
    recommendation_prerequisites: ''
    recommendation_type: Delete Unnecessary CloudTrail Trails
    resource_type: CloudTrail Trail
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: DynamoDB テーブルのグローバルセカンダリインデックス (GSI) の読み取り消費量が 0 です。
    recommendation_prerequisites: ''
    recommendation_type: Delete DynamoDB Global Secondary Index
    resource_type: DynamoDB Table
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: DynamoDB テーブルに 2 つを超えるオンデマンドバックアップの料金が発生しています。
    recommendation_prerequisites: ''
    recommendation_type: Delete Extra DynamoDB On-Demand Backups
    resource_type: DynamoDB Table
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: DynamoDB テーブルの読み取り消費量が 0 で、非レプリカ書き込みの消費量も 0 です。
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused DynamoDB Table
    resource_type: DynamoDB Table
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 全期間の 80% を超える時間にわたり、読み取りおよび書き込みキャパシティの使用率が 80% 未満であるプロビジョニングされた
      DynamoDB テーブル。
    recommendation_prerequisites: ''
    recommendation_type: Downsize DynamoDB Capacity
    resource_type: DynamoDB Table
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: Infrequent Access (IA) テーブルクラスへ移行すると、ストレージ料金による節約額がキャパシティ料金による追加コストを上回る可能性があります。
    recommendation_prerequisites: ''
    recommendation_type: Migrate DynamoDB to Infrequent Access Table Class
    resource_type: DynamoDB Table
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: プロビジョニングされた DynamoDB テーブルで、過去 2 週間に少なくとも 1 回、1 時間あたりの読み取りおよび書き込みキャパシティ消費量が
      18% を下回りました。
    recommendation_prerequisites: ''
    recommendation_type: Migrate DynamoDB to On-Demand Capacity Mode
    resource_type: DynamoDB Table
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: オンデマンドの DynamoDB テーブルで、1 時間あたりの読み取りおよび書き込みキャパシティ消費量が常に
      18% を超えています。
    recommendation_prerequisites: ''
    recommendation_type: Migrate DynamoDB to Provisioned Capacity Mode
    resource_type: DynamoDB Table
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: Standard テーブルクラスへ移行すると、ストレージ料金による追加コストと比較してキャパシティ料金による節約が見込めるか、Standard
      テーブルクラスのストレージ用無料利用枠を利用できます。
    recommendation_prerequisites: ''
    recommendation_type: Migrate DynamoDB to Standard Table Class
    resource_type: DynamoDB Table
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 90 日以上経過しており、削除可能な EBS スナップショット。
    recommendation_prerequisites: ''
    recommendation_type: Delete Old EBS Snapshots
    resource_type: EBS Snapshot
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: EC2 インスタンスにアタッチされていないボリューム。
    recommendation_prerequisites: ''
    recommendation_type: Delete Unattached EBS Volume
    resource_type: EBS Volume
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 読み取りまたは書き込みアクティビティがないボリューム。
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused EBS Volume
    resource_type: EBS Volume
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 読み取りおよび書き込み用にプロビジョニングされた IOPS の 80% 未満を使用している EBS
      ボリューム。
    recommendation_prerequisites: '[Amazon EC2 integration](/integrations/amazon_ec2/)'
    recommendation_type: Downsize EBS Volume Provisioned IOPS
    resource_type: EBS Volume
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 読み取りおよび書き込み用にプロビジョニングされたスループットの使用量が、設定されたしきい値を下回っている
      EBS ボリューム。
    recommendation_prerequisites: '[Amazon EC2 integration](/integrations/amazon_ec2/)'
    recommendation_type: Downsize EBS Volume Provisioned Throughput
    resource_type: EBS Volume
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: ストレージ容量の使用率が 20% 未満の EBS ボリューム。
    recommendation_prerequisites: '[Amazon EC2 integration](/integrations/amazon_ec2/)'
    recommendation_type: Downsize EBS Volume Storage Capacity
    resource_type: EBS Volume
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: コスト削減とパフォーマンス向上のために GP3 へアップグレード可能な GP2 の EBS ボリューム。
    recommendation_prerequisites: ''
    recommendation_type: Migrate EBS Volume from GP2 to GP3
    resource_type: EBS Volume
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: コスト削減とパフォーマンス向上のために GP3 へアップグレード可能な IO1 の EBS ボリューム。
    recommendation_prerequisites: ''
    recommendation_type: Migrate EBS Volume from IO1 to GP3
    resource_type: EBS Volume
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: AWS のコストと使用状況レポートにアイドル料金が記載されている Elastic IP アドレス。
    recommendation_prerequisites: ''
    recommendation_type: Release Idle Elastic IP
    resource_type: Elastic IP
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: CPU とメモリの使用量が、同じファミリー内で次に小さいインスタンスの利用可能なリソース量を下回っている
      EC2 インスタンス。Datadog Agent がない場合、この推奨事項は CloudWatch メトリクスを使用して生成されます。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize EC2 Instance
    resource_type: EC2 Instance
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: より新しいインスタンスタイプにアップグレード可能な旧世代の EC2 インスタンス。
    recommendation_prerequisites: ''
    recommendation_type: Migrate EC2 Instance
    resource_type: EC2 Instance
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: 同等の Graviton インスタンスタイプに移行可能な EC2 インスタンス。
    recommendation_prerequisites: ''
    recommendation_type: Migrate EC2 Instance to Graviton Type
    resource_type: EC2 Instance
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 保留中のフェーズから進まない Kubernetes ノードをホストしている EC2 インスタンス。これはノードが正常に機能していないことを示します。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Terminate EC2 Instance with Stuck Node
    resource_type: EC2 Instance
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: CPU とメモリの使用率がカスタマイズ可能なしきい値を下回っている EC2 インスタンス。Datadog
      Agent がない場合、この推奨事項は CloudWatch メトリクスを使用して生成されます。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Terminate Unused EC2 Instance
    resource_type: EC2 Instance
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: コスト削減のために削除可能な、プルアクティビティのない ECR リポジトリ。
    recommendation_prerequisites: ''
    recommendation_type: Delete ECR Repository
    resource_type: ECR Repository
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 要求された CPU またはメモリの 50% 未満しか使用していない ECS タスク。
    recommendation_prerequisites: '[Container Monitoring](/containers/)'
    recommendation_type: Downsize ECS Task Size
    resource_type: ECS Task Definition
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: キャッシュヒットがなく、レプリケーションもない ElastiCache Redis クラスター、またはキャッシュヒットがない
      Memcached クラスター。
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused ElastiCache Cluster
    resource_type: ElastiCache Cluster
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: リクエストアクティビティがない OpenSearch ドメイン。
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused OpenSearch Domain
    resource_type: OpenSearch Domain
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: アクティブな接続がなく、EC2 インスタンスに接続されていない Classic Elastic Load
      Balancer。
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused Classic Load Balancer
    resource_type: Classic Load Balancer
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: トラフィックが処理されていないアプリケーションロードバランサー。
    recommendation_prerequisites: ''
    recommendation_type: Delete Application Load Balancer
    resource_type: Load Balancer
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 処理されたバイト数が 0 のネットワークロードバランサー。
    recommendation_prerequisites: ''
    recommendation_type: Delete Network Load Balancer
    resource_type: Load Balancer
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: プロビジョニングされた同時実行数が過剰に割り当てられている AWS Lambda 関数。
    recommendation_prerequisites: ''
    recommendation_type: Downsize Lambda Provisioned Concurrency
    resource_type: Lambda
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 適切な保持ポリシーを設定して、CloudWatch Logs のストレージコストを削減します。
    recommendation_prerequisites: ''
    recommendation_type: Set CloudWatch Logs Retention Policy
    resource_type: CloudWatch Log Group
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 接続数が 0 の MQ ブローカー。
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused MQ Broker
    resource_type: MQ Broker
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: クライアント接続がなく、レプリカの遅延もない RDS インスタンス。
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused RDS Instance
    resource_type: RDS Instance
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: AWS Compute Optimizer がより小さいインスタンスタイプへの変更を推奨している RDS
      インスタンス。
    recommendation_prerequisites: '[AWS Cost Optimization Hub permissions](/cloud_cost_management/setup/aws/#permissions-for-aws-cost-optimization-hub-recommendations)'
    recommendation_type: Downsize RDS Instance
    resource_type: RDS Instance
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 過去 2 週間でプロビジョニングされた IOPS の 80% 未満しか使用していない RDS インスタンス。プロビジョニングされた
      IOPS の設定ができない Amazon Aurora インスタンスには適用されません。
    recommendation_prerequisites: ''
    recommendation_type: Downsize RDS Instance Provisioned IOPS
    resource_type: RDS Instance
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: サポートが終了したエンジンバージョンを実行し、[拡張サポート料金](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/extended-support-charges.html)が発生している
      RDS インスタンス。
    recommendation_prerequisites: ''
    recommendation_type: Migrate RDS Instance Engine
    resource_type: RDS Instance
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: 同等の Graviton インスタンスタイプに移行可能な RDS インスタンス。
    recommendation_prerequisites: ''
    recommendation_type: Migrate RDS Instance to Graviton
    resource_type: RDS Instance
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: データベース接続数が 0 の Redshift クラスター。
    recommendation_prerequisites: ''
    recommendation_type: Delete Redshift Cluster
    resource_type: Redshift Cluster
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: バージョニングが有効なバケットで、古いオブジェクトバージョンによる多額のストレージコストが発生しているもの。
    recommendation_prerequisites: ''
    recommendation_type: Clean up old versions to reduce storage costs
    resource_type: S3 Bucket
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: ストレージコストが最小限で、オブジェクト API の実質的な利用 (Get、Put、Copy、Head、またはマルチパートアップロードのアクティビティ)
      がない S3 バケット。
    recommendation_prerequisites: ''
    recommendation_type: Delete S3 Bucket
    resource_type: S3 Bucket
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 非現行バージョンの有効期限を設定するライフサイクルルールがなく、ウェブサイトを提供しておらず、30
      日を超えて保存されている非現行バージョンのデータを含む標準 S3 バケット。
    recommendation_prerequisites: '[Storage Lens](/integrations/amazon_s3_storage_lens/)'
    recommendation_type: Delete S3 noncurrent version objects
    resource_type: S3 Bucket
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: ストレージ容量を消費している、7 日以上経過した不完全なマルチパートアップロードがある S3 バケット。
    recommendation_prerequisites: '[Storage Lens](/integrations/amazon_s3_storage_lens/)'
    recommendation_type: Delete abandoned S3 multipart uploads
    resource_type: S3 Bucket
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: バケット内に低頻度アクセスストレージクラスの小さなファイルがかなりの割合で存在しており、最小課金サイズによってストレージコストが増加しています。
    recommendation_prerequisites: ''
    recommendation_type: Reduce small file count to reduce storage costs
    resource_type: S3 Bucket
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: バケットに高額な早期削除料金が発生しています。
    recommendation_prerequisites: ''
    recommendation_type: Transition S3 IA and Glacier objects to Intelligent-Tiering
    resource_type: S3 Bucket
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: バケットのコストはほぼすべて GB あたりの標準ストレージ料金によるものですが、GET リクエストから、アクセスされているオブジェクトは少ないことがわかります。
    recommendation_prerequisites: ''
    recommendation_type: Transition S3 Standard objects to Intelligent Tiering
    resource_type: S3 Bucket
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: バケットプレフィックスのコストはほぼすべて GB あたりの標準ストレージ料金によるものですが、GET
      リクエストから、プレフィックス内でアクセスされているオブジェクトは少ないことがわかります。
    recommendation_prerequisites: ''
    recommendation_type: Transition S3 objects to Infrequent Access by Prefix
    resource_type: S3 Bucket
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: バケットプレフィックスに古い Standard クラスのデータが存在しますが、より安価なストレージへ移行するためのライフサイクル移行ルールが設定されていません。
    recommendation_prerequisites: ''
    recommendation_type: Transition old Standard-class data
    resource_type: S3 Bucket
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 呼び出し数が 0 の SageMaker エンドポイント。
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle SageMaker Endpoint
    resource_type: SageMaker Endpoint
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: CPU とメモリの使用量が、同じファミリー内で次に小さいインスタンスのリソース範囲内に収まる SageMaker
      リアルタイム推論エンドポイント。GPU またはアクセラレータインスタンスを使用するエンドポイント、またはマネージドスケーリングを使用するエンドポイントは除外されます。
    recommendation_prerequisites: ''
    recommendation_type: Downsize SageMaker Endpoint
    resource_type: SageMaker Endpoint
  - category: Configure
    cloud_provider: AWS
    recommendation_description: トレーニングスクリプトがチェックポイントをサポートしている場合に、マネージドスポットトレーニングを使用してコストを削減できる
      SageMaker トレーニングジョブ。
    recommendation_prerequisites: ''
    recommendation_type: Enable SageMaker Managed Spot Training
    resource_type: SageMaker Training Job
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: データが送信されていない NAT ゲートウェイ。
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused NAT Gateway
    resource_type: VPC NAT Gateway
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: NAT ゲートウェイを必要とするリソースは同じアベイラビリティゾーンにあるものを使用する必要があり、そうしないと不要なゾーン間転送料金が発生する可能性があります。
    recommendation_prerequisites: ''
    recommendation_type: Reduce NAT Gateway Cross-Zone Transfers
    resource_type: VPC NAT Gateway
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 同じ VPC 内のリソースは、不要な NAT ゲートウェイ処理料金が発生するため、NAT ゲートウェイを介した相互通信を避ける必要があります。
    recommendation_prerequisites: '[NPM](/network_monitoring/performance/setup/)'
    recommendation_type: Reduce NAT Gateway Within-VPC Transfers
    resource_type: VPC NAT Gateway
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: CPU 使用率が 5% 未満の AKS クラスター。
    recommendation_prerequisites: ''
    recommendation_type: Delete AKS Cluster
    resource_type: AKS Cluster
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: GPU を搭載した AKS ノードプールで、最も負荷の高い日であってもポッドが GPU 容量の一部しか要求していないものを特定し、ノード数を減らすことを推奨します。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize AKS Node Pool
    resource_type: AKS Cluster
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 少なくとも 2 週間アプリをホストしていない専用の Azure App Service プランを特定し、その削除を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Delete Empty Azure App Service Plan
    resource_type: App Service Plan
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 関数の実行や HTTP リクエストがない Azure Functions Premium プランを特定し、そのプランと関数アプリの削除を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle Azure Functions Premium Plan
    resource_type: App Service Plan
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Azure Advisor が削除を推奨している、デプロイ済みアプリがない App Service
      プラン
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused App Service Plan
    resource_type: App Service Plan
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: ピーク時の CPU とメモリの使用率が 1 つ下のサイズでも低く収まる App Service プランを特定し、オンデマンドプランの料金を削減するため、そのサイズへの移行を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Downsize App Service Plan
    resource_type: App Service Plan
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: Standard または Premium v2 サイズの App Service プランのうち、同等以上の
      vCPU とメモリを備えた Premium v3 サイズの方が安価なものを特定し、アップグレードを推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Upgrade Azure App Service Plan
    resource_type: App Service Plan
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: スナップショットは Premium ストレージに保存されています。Standard ストレージへの移行により、データの耐久性を変えずにコストを
      60% 削減できます。
    recommendation_prerequisites: ''
    recommendation_type: Migrate Disk Snapshot to Standard Storage
    resource_type: Managed Disk Snapshot
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Container App の最小レプリカ数が必要以上に多く設定されています。
    recommendation_prerequisites: ''
    recommendation_type: Downsize Container App
    resource_type: Container App
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Azure Container App には、設定されたルックバック期間中にリクエストがありません。
    recommendation_prerequisites: ''
    recommendation_type: Scale to Zero Azure Container App Replicas
    resource_type: Container App
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 正常なプルが一度も行われていない Container Registry
    recommendation_prerequisites: ''
    recommendation_type: Delete Container Registry
    resource_type: Container Registry
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: ピーク時のリクエストユニット消費量が、より低いプロビジョニング済みスループットでも収まるコンテナを持つ
      Cosmos DB アカウントを特定し、オンデマンド料金を削減するために手動スループットの引き下げを推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Downsize Cosmos DB Throughput
    resource_type: Cosmos DB Account
  - category: Configure
    cloud_provider: Azure
    recommendation_description: 課金対象のコンピューティングリソースがほとんど使用されていないアクティブな Microsoft Fabric
      容量を特定し、ワークロードで必要とされないときは一時停止することを推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Pause Idle Microsoft Fabric Capacity
    resource_type: Microsoft Fabric Capacity
  - category: Configure
    cloud_provider: Azure
    recommendation_description: プロンプトキャッシュをすでに使用しているものの、キャッシュヒット率が目標を下回っている Azure
      Foundry アカウントを特定し、入力トークンのコストを削減するためにキャッシュ設定の改善を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Optimize Prompt Caching
    resource_type: Foundry Account
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: クラスターが 60 日間以上停止している場合、未使用かつ停止状態とみなされます。コスト削減のためにクラスターを削除することを推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Terminate Unused Stopped Data Explorer Cluster
    resource_type: Data Explorer Cluster
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 転送量が 0 バイトのロードバランサー
    recommendation_prerequisites: ''
    recommendation_type: Delete Load Balancer
    resource_type: Load Balancer
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 課金対象のデータ量、取り込みデータ、ユーザーによるクエリがいずれもなく、保持料金が発生し続けている
      Log Analytics ワークスペースを特定し、削除を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle Log Analytics Workspace
    resource_type: Log Analytics Workspace
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: すべてのログを Analytics プランに取り込んでいる Log Analytics ワークスペースを特定し、クエリされる頻度の低いテーブルを低コストの
      Basic プランへ移行することを推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Move Log Analytics Tables to the Basic Plan
    resource_type: Log Analytics Workspace
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 割り当て解除されたままの VM に接続され、引き続きストレージ料金が発生しているマネージドディスクを特定し、VM
      とそのディスク、またはデータディスクの削除を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Delete Managed Disk of Deallocated VM
    resource_type: Managed Disk
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: マネージドディスクが接続されておらず、削除可能です。
    recommendation_prerequisites: ''
    recommendation_type: Delete Unattached Managed Disk
    resource_type: Managed Disk
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 読み取り/書き込み操作が行われていないマネージドディスクであり、削除可能です。
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused Managed Disk
    resource_type: Managed Disk
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 設定されたプロビジョニング済み IOPS のしきい値を下回る使用量のマネージドディスクです。
    recommendation_prerequisites: ''
    recommendation_type: Downsize Managed Disk IOPS
    resource_type: Managed Disk
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 設定されたプロビジョニング済みスループットのしきい値を下回る使用量のマネージドディスクです。
    recommendation_prerequisites: ''
    recommendation_type: Downsize Managed Disk Throughput
    resource_type: Managed Disk
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: 測定されたピーク IOPS とスループットに合わせて Premium SSD v2 としてプロビジョニングすると低コストになる、接続済みの
      Premium SSD データディスクを特定し、変換を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Migrate Managed Disk from Premium SSD to Premium SSD v2
    resource_type: Managed Disk
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: 測定されたピーク IOPS とスループットが Standard SSD の制限内に収まる接続済みの
      Premium SSD ディスクを特定し、Standard SSD への移行を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Migrate Managed Disk from Premium SSD to Standard SSD
    resource_type: Managed Disk
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 接続がないデータベースサーバーであり、終了可能です。
    recommendation_prerequisites: ''
    recommendation_type: Delete Database for MySQL
    resource_type: MySQL Database
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: ピーク時の CPU、メモリ、接続数、IOPS が、より少ない vCore でも低水準にとどまる Azure
      Database for MySQL フレキシブルサーバーを特定し、コンピューティングのスケールダウンを推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Downsize Database for MySQL Compute
    resource_type: MySQL Database
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: ルックバック期間中にリクエストを処理しなかった Azure Application Gateway
      を特定し、削除を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle Azure Application Gateway
    resource_type: Azure Application Gateway
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: ルックバック期間中にデータを処理せず、許可されたネットワークルールやアプリケーションルールのヒットもなかった
      Azure Firewall を特定し、削除を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle Azure Firewall
    resource_type: Azure Firewall
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: ルックバック期間中にデータを処理しなかった Azure NAT Gateway を特定し、削除を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Delete NAT Gateway
    resource_type: Azure NAT Gateway
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 接続がなく、終了可能な Azure Database for PostgreSQL サーバー
    recommendation_prerequisites: ''
    recommendation_type: Delete Database for PostgreSQL
    resource_type: Database for PostgreSQL
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: ピーク時の CPU、メモリ、接続数、IOPS が、より少ない vCore でも低水準にとどまる Azure
      Database for PostgreSQL フレキシブルサーバーを特定し、コンピューティングのスケールダウンを推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Downsize Database for PostgreSQL Compute
    resource_type: Database for PostgreSQL
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: get 操作や set 操作がない Azure Managed Redis キャッシュ
    recommendation_prerequisites: ''
    recommendation_type: Delete Azure Managed Redis
    resource_type: Azure Managed Redis
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 成功した接続がなく、CPU 使用率が非常に低く、終了可能な SQL Server データベース
    recommendation_prerequisites: ''
    recommendation_type: Delete SQL Server Database
    resource_type: SQL Server Database
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: DTU 使用率が低く、サイズダウンが可能な SQL Server データベース
    recommendation_prerequisites: ''
    recommendation_type: Downsize SQL Server Database DTU
    resource_type: SQL Server Database
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: プロビジョニングされたストレージ容量の 20% 未満しか使用していない SQL Server データベース
    recommendation_prerequisites: ''
    recommendation_type: Downsize SQL Server Database Storage
    resource_type: SQL Server Database
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: ピーク時の CPU、ワーカー、ログ書き込み、データ IO が、より少ない vCore でも低水準にとどまるプロビジョニング済み
      vCore の SQL Server データベースを特定し、オンデマンドのコンピューティング料金と SQL ライセンス料金を削減するためにサイズダウンを推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Downsize SQL Server Database vCores
    resource_type: SQL Server Database
  - category: Configure
    cloud_provider: Azure
    recommendation_description: 自動一時停止が無効で、長時間アイドル状態が続いているサーバーレス SQL Server データベースを特定し、アイドル時のコンピューティング料金の発生を止めるため、自動一時停止の有効化を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Enable Auto-Pause on Serverless SQL Server Database
    resource_type: SQL Server Database
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 少なくとも 2 週間、データベースが 1 つも存在しない Azure SQL エラスティックプールを特定し、削除を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Delete Empty Azure SQL Elastic Pool
    resource_type: SQL Elastic Pool
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: ピーク時の使用率がより小さいサイズでも低水準にとどまる Azure SQL エラスティックプールを特定し、オンデマンドの
      eDTU または vCore 料金を削減するため、一度に最大 2 サイズまでのサイズダウンを推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Downsize Azure SQL Elastic Pool
    resource_type: SQL Elastic Pool
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: ルックバック期間中の CPU 使用率がほぼゼロで、I/O が低い実行中の SQL Managed Instance
      を特定し、削除を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle SQL Managed Instance
    resource_type: SQL Managed Instance
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: ピーク時の CPU 使用率がより小さい vCore サイズでも低水準にとどまる SQL Managed
      Instance を特定し、オンデマンドのコンピューティング料金と SQL ライセンス料金を削減するため、一度に最大 2 サイズまでのサイズダウンを推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Downsize SQL Managed Instance
    resource_type: SQL Managed Instance
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 以前の BLOB バージョンがストレージ容量の大きな割合を占めているストレージアカウントを特定し、それらの以前の
      BLOB バージョンの削除を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Delete Previous Blob Versions
    resource_type: Storage Account
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 過去 14 日間、トランザクションがなく、使用容量がごくわずかなストレージアカウント
    recommendation_prerequisites: ''
    recommendation_type: Delete Storage Account
    resource_type: Storage Account
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: 少なくとも 90 日間変更されていないホットティアのブロック BLOB データを持つストレージアカウントのプレフィックスを特定し、そのデータをクールティアへ移動することを推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Transition old Hot-tier data to Cool
    resource_type: Storage Account
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: ログインがなく、DWU 使用率が低いオンラインの Synapse 専用 SQL プールを特定し、削除を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle Synapse Dedicated SQL Pool
    resource_type: Synapse Dedicated SQL Pool
  - category: Configure
    cloud_provider: Azure
    recommendation_description: オンライン状態の時間の大部分でアイドル状態にある Synapse 専用 SQL プールを特定し、スケジュールに基づく一時停止を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Pause Idle Synapse Dedicated SQL Pool
    resource_type: Synapse Dedicated SQL Pool
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: ユーザー CPU 使用率が 5% 未満で、使用可能メモリが 90% を超える VM インスタンスDatadog
      Agent がない場合、この推奨事項は Azure Monitor の CPU メトリクスを使用して生成されます。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Delete Azure VM Instance
    resource_type: VM Instance
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 割り当て解除されずに停止している Azure VM を特定し (Azure は引き続きコンピューティング料金を請求します)、削除または割り当て解除を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Delete Stopped (Allocated) Azure VM Instance
    resource_type: VM Instance
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: より小さいインスタンスタイプにサイズダウンできる VM インスタンスDatadog Agent がない場合、この推奨事項は
      Azure Monitor の CPU メトリクスと、利用可能な場合はメモリメトリクスを使用して生成されます。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Azure VM Instance
    resource_type: VM Instance
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: より低価格の同等の Arm インスタンスタイプに移行できる VM インスタンス
    recommendation_prerequisites: ''
    recommendation_type: Migrate Azure VM Instance to Arm
    resource_type: VM Instance
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: 推奨される新しい代替シリーズがあるレガシー世代のシリーズで実行されている VM インスタンス
    recommendation_prerequisites: ''
    recommendation_type: Upgrade Azure VM Instance
    resource_type: VM Instance
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 使用率が低く、サイズダウンできる VM インスタンス
    recommendation_prerequisites: ''
    recommendation_type: Downsize Azure VM Scale Set
    resource_type: VM Scale Set
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 使用率が低く、シャットダウンできる VM インスタンス
    recommendation_prerequisites: ''
    recommendation_type: Shutdown Azure VM Scale Set
    resource_type: VM Scale Set
  - category: Configure
    cloud_provider: Grok Build
    recommendation_description: Auto Mode 以外のモデルへの支出が多い Grok Build シートを特定し、モデルの選択肢として
      Auto Mode の使用を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Enable Grok Build Auto Mode
    resource_type: Grok Build Seat
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 過剰にプロビジョニングされた汎用 Databricks クラスターを特定し、コスト削減のために小さいインスタンスタイプへの適正サイズ化を提案します。
    recommendation_prerequisites: ''
    recommendation_type: Downsize Databricks All-Purpose
    resource_type: Databricks Cluster
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 過剰にプロビジョニングされた汎用 Databricks クラスターを特定し、コスト削減のために小さいインスタンスタイプへの適正サイズ化を提案します。
    recommendation_prerequisites: ''
    recommendation_type: Downsize Databricks All-Purpose
    resource_type: Databricks Cluster
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: 過剰にプロビジョニングされた汎用 Databricks クラスターを特定し、コスト削減のために小さいインスタンスタイプへの適正サイズ化を提案します。
    recommendation_prerequisites: ''
    recommendation_type: Downsize Databricks All-Purpose
    resource_type: Databricks Cluster
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 過剰にプロビジョニングされた Databricks ジョブを特定し、コスト削減のために小さいインスタンスタイプへの適正サイズ化を提案します。
    recommendation_prerequisites: ''
    recommendation_type: Downsize Databricks Job
    resource_type: Databricks Cluster
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 過剰にプロビジョニングされた Databricks ジョブを特定し、コスト削減のために小さいインスタンスタイプへの適正サイズ化を提案します。
    recommendation_prerequisites: ''
    recommendation_type: Downsize Databricks Job
    resource_type: Databricks Cluster
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: 過剰にプロビジョニングされた Databricks ジョブを特定し、コスト削減のために小さいインスタンスタイプへの適正サイズ化を提案します。
    recommendation_prerequisites: ''
    recommendation_type: Downsize Databricks Job
    resource_type: Databricks Cluster
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: 長期ストレージ料金のみが請求されている BigQuery データセット (過去 90 日間にテーブルが変更されていないもの)
      を特定し、引き続きそれらを読み取る処理がないことを確認した上で削除することを推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle BigQuery Dataset
    resource_type: BigQuery Dataset
  - category: Migrate
    cloud_provider: GCP
    recommendation_description: オンデマンドの BigQuery クエリが使用するスロット時間に対して大量のバイトをスキャンしている
      Google Cloud プロジェクトを特定し、コミットメントなしでオートスケーリングする Enterprise エディションの容量で、これらのクエリを実行することを推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Migrate BigQuery Project to Capacity Pricing
    resource_type: BigQuery Project
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: 使用されていないコンピューティング IP アドレスは削除可能です。
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused Compute IP Address
    resource_type: Compute Address
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: 接続されておらず、削除可能なコンピューティングディスク。
    recommendation_prerequisites: ''
    recommendation_type: Delete Unattached Compute Disk
    resource_type: Compute Disk
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: 使用されておらず、削除可能なコンピューティングディスク。
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused Compute Disk
    resource_type: Compute Disk
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: 使用されていないコンピューティンググローバルIPアドレスは削除可能です。
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused Compute Global IP Address
    resource_type: Compute Global Address
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: CPU 使用率が低く、使用可能なメモリが多く、ネットワークアクティビティが最小限のコンピューティングインスタンス。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Delete Compute Instance
    resource_type: Compute Instance
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: CPU とメモリの使用率が低く、より小さいインスタンスタイプに縮小可能なコンピューティングインスタンス。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Compute Instance
    resource_type: Compute Instance
  - category: Migrate
    cloud_provider: GCP
    recommendation_description: スタンドアロンの N1 Compute Engine インスタンスを特定し、より安価な E2 または
      N2D マシンタイプへの移行を推奨します。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Migrate Old-Generation Compute Instance
    resource_type: Compute Instance
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: CPU とメモリの使用率が低く、スケーリング戦略を調整することで縮小可能な、コンテナ化されていないワークロードを持つコンピューティングインスタンスグループ。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Compute Instance Group
    resource_type: Compute Instance Group
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: 最小インスタンス数を削減できるコンピューティングインスタンスグループのオートスケーラー。
    recommendation_prerequisites: ''
    recommendation_type: Reduce Minimum Capacity
    resource_type: Compute Instance Group
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: ルックバック期間中に停止したか、ジョブまたは YARN のアクティビティがなかった Compute
      Engine Dataproc クラスタを特定し、削除を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle Dataproc Cluster
    resource_type: Dataproc Cluster
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: 最も負荷の高い日でも、ポッドが GPU 容量の一部しか要求しなかった GPU 搭載の GKE ノードプールを特定し、ノード数を減らすことを推奨します。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize GKE Node Pool
    resource_type: GKE Node Pool
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: 使用量がごく少なく、削除可能な CloudSQL インスタンス。
    recommendation_prerequisites: ''
    recommendation_type: Delete Cloud SQL Instance
    resource_type: CloudSQL Instance
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: 過剰にプロビジョニングされており、サイズを縮小できる CloudSQL インスタンス。
    recommendation_prerequisites: ''
    recommendation_type: Downsize CloudSQL Database
    resource_type: CloudSQL Instance
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: ライフサイクルルールを使って現行ではないオブジェクトのバージョンを自動削除すると、メリットが得られる
      Cloud Storage バケット。
    recommendation_prerequisites: ''
    recommendation_type: Delete Noncurrent Cloud Storage Objects
    resource_type: Storage Bucket
  - category: Migrate
    cloud_provider: GCP
    recommendation_description: ストレージバケット内のオブジェクトは、より安価なアーカイブ層へ自動的に移行できます。
    recommendation_prerequisites: ''
    recommendation_type: Transition Cloud Storage Bucket to Autoclass
    resource_type: Storage Bucket
  - category: Configure
    cloud_provider: GCP
    recommendation_description: Vertex AI のプロンプトキャッシュを既に使用しているものの、ヒット率が目標値を下回る Google
      Cloud プロジェクトを特定し、目標値を達成した場合の入力コストの削減額を見積もります。
    recommendation_prerequisites: ''
    recommendation_type: Optimize Prompt Caching
    resource_type: Vertex AI Project
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: クラスタの CPU またはメモリのアイドル率が高い Kubernetes クラスタ。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Reduce Cluster Idle
    resource_type: Kubernetes Cluster
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: クラスタの CPU またはメモリのアイドル率が高い Kubernetes クラスタ。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Reduce Cluster Idle
    resource_type: Kubernetes Cluster
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: クラスタの CPU またはメモリのアイドル率が高い Kubernetes クラスタ。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Reduce Cluster Idle
    resource_type: Kubernetes Cluster
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: コンテナが要求した CPU またはメモリの一部のみを使用しています。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Deployment
    resource_type: Kubernetes Deployment
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: コンテナが要求した CPU またはメモリの一部のみを使用しています。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Deployment
    resource_type: Kubernetes Deployment
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: コンテナが要求した CPU またはメモリの一部のみを使用しています。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Deployment
    resource_type: Kubernetes Deployment
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: ノード上で [Pending] または [Terminating] の状態から進まないか、正常に動作しておらず、有料のノード容量を確保し続けている
      Kubernetes ポッド。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Fix Stuck Kubernetes Pod
    resource_type: Kubernetes Pod
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: ノード上で [Pending] または [Terminating] の状態から進まないか、正常に動作しておらず、有料のノード容量を確保し続けている
      Kubernetes ポッド。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Fix Stuck Kubernetes Pod
    resource_type: Kubernetes Pod
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: ノード上で [Pending] または [Terminating] の状態から進まないか、正常に動作しておらず、有料のノード容量を確保し続けている
      Kubernetes ポッド。
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Fix Stuck Kubernetes Pod
    resource_type: Kubernetes Pod
  - category: Configure
    cloud_provider: OpenAI
    recommendation_description: 目標ヒット率を下回るプロンプトキャッシュを既に使用している OpenAI API キーを特定し、入力トークンのコストを削減するためにキャッシュ構成の改善を推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Optimize Prompt Caching
    resource_type: API Key
  - category: Configure
    cloud_provider: OpenAI
    recommendation_description: 優先処理への支出が多い OpenAI API キーを特定し、優先処理の割増料金をなくすために、レイテンシを許容できるトラフィックを標準処理に移行することを推奨します。
    recommendation_prerequisites: ''
    recommendation_type: Reduce OpenAI Priority Processing
    resource_type: API Key
  headers:
  - filter_by: true
    id: category
    name: 推奨カテゴリ
  - filter_by: true
    id: cloud_provider
    name: プロバイダー
  - filter_by: true
    id: resource_type
    name: リソースタイプ
  - id: recommendation_type
    name: 推奨タイプ
  - id: recommendation_description
    name: 推奨事項の説明
  - id: recommendation_prerequisites
    name: 推奨事項の前提条件
title: クラウドコスト推奨事項
---
## 概要 {#overview}

[Cloud Cost Recommendations][1] は、クラウドリソースと AI/LLM API の使用を最適化することで、クラウドと AI への支出を削減するための推奨事項を提供します。Datadog は、オブザーバビリティデータと基盤となるプロバイダーの請求データを組み合わせて一連の推奨事項を生成し、孤立した、旧式の、または過剰にプロビジョニングされたクラウドリソースや、最適化されていない AI の使用を特定します。

推奨事項は毎日生成され、公開され次第、アカウント内で自動的に更新されます。

- **すべてのリソース**について、そのリソースの [クラウドコストメトリクス][6] も取得されます
- Kubernetes および EC2 以外のすべての**AWS リソース**については、[AWS CloudWatch][7] からも AWS メトリクスが取得されます

{{< img src="cloud_cost/recommendations/cost_recommendations_1.png" alt="月間および年間の潜在的な節約額を表示している [Cloud Cost Recommendations](クラウドコスト推奨事項) ページの [Overview](概要) タブ。" style="width:100%;" >}}

各推奨事項タイプの詳細なロジックと、このページに表示されるオブザーバビリティメトリクスやコストデータを確認できます。

推奨事項は [Tag Pipelines][11] をサポートしており、組織の標準化されたタグを使用して推奨事項をフィルタリング、グループ化、分析できます。Tag Pipelines で構成されたタグルールは、推奨事項に自動的に適用され、[正規化されます][12]。

Datadog MCP Server の [`cost_recommendations`][17] ツールを使用して、AI エージェントから推奨事項をクエリすることもできます。

これらのルールベースの推奨事項以外の節約機会を見つけるには、Bits Chat で [節約分析][20] を実行します。フィルターバーの [{{< ui >}}Optimize{{< /ui >}}] をクリックし、フィルターで指定した範囲を分析します。Bits Chat は、その範囲のコストと使用状況のデータを調査します。その後、それぞれに担当者、推定削減額の範囲、裏付けとなる根拠を添えて、コスト削減の機会を提示します。{{< ui >}}Ask Bits for new savings opportunities{{< /ui >}} バナーから節約分析を開始することもできます。

## 推奨事項カテゴリ {#recommendation-categories}

以下は、利用可能なクラウドコスト推奨事項カテゴリとその説明です。

| 推奨事項カテゴリ | 説明 |
|----------|-------------|
| 終了 | リソースが未使用であるか、利用率が非常に低いことを示すシグナルがあるリソース。コスト削減のために、これらのリソースの終了または削除を検討します。|
| 移行 | 利用率がやや低いことを示すシグナルがある、またはその他の非効率性があるリソース。インスタンスタイプやその他のパラメータの調整を検討します。|
| サイズ縮小 | 利用率が低い、または過剰にプロビジョニングされているリソース。コスト削減のために、サイズやその他のパラメータの調整を検討します。|
| 購入 | オンデマンド料金が発生し、稼働時間が長いリソース。リザーベーションまたはSavings Planを購入することで、リソースの償却コストを削減できます。|
| 構成 | 容量を変更したりリソースを終了したりすることなく、コストを削減するために調整可能な構成オプションを持つリソース。|

## 前提条件 {#prerequisites}

クラウドコストの推奨事項を受け取るための要件は以下のとおりです: 

- プロバイダーアカウント (希望するすべてのクラウドコスト推奨事項で必要)
- [AWS 統合およびリソース収集][3] (AWS の推奨事項で必要)
- [Azure 統合およびリソース収集][8] (Azure の推奨事項で必要)
- [GCP 統合およびリソース収集][10] (GCP の推奨事項で必要)
- [OpenAI 統合][18] (OpenAI の推奨事項で必要)
- [Anthropic 統合][19] (Anthropic の推奨事項で必要)
- [Datadog Agent 統合][5] (Downsize の推奨事項で必要)

## セットアップ {#setup}

推奨事項を受け取りたい各クラウドアカウントについて: 

1. [Cloud Cost Management][2] を設定して、請求データを Datadog に送信します。
   - Azure の場合、請求データの収集には App Registration 方式を使用する必要があります。
1. 推奨事項のために[リソース収集][3]を有効にします。
   - AWS の場合、[AWS integration tile][4] の [{{< ui >}}Resource Collection{{< /ui >}}] タブでリソース収集を有効にします。
   - Azure の場合、適切なインテグレーションを使用してリソース収集を有効にします。組織が Datadog US3 サイトを使用している場合、[Azure Native Integration][9] により、メトリクス収集を通じてリソース収集が自動的に有効になります。その他のすべてのサイトでは、[Azure インテグレーションタイル][8]内でリソース収集を有効にする必要があります。
   - GCP(Google Cloud Platform) の場合、[Google Cloud Platform インテグレーションタイル][10]の {{< ui >}}Resource Collection{{< /ui >}} タブでリソース収集を有効にします。
1. [Datadog Agent][5] をインストールします(Downsize の推奨事項に必要です)。

**注**: Cloud Cost Recommendations は、お客様の米ドル以外の通貨での請求に対応しています。

## リスクと工数 {#risk-and-level-of-effort}

各推奨事項には、どの推奨事項から先に対応すべきかを優先順位付けするのに役立つ **リスク**スコアと **工数**スコアが含まれています。両方のスコアは、{{< ui >}}Low{{< /ui >}}、{{< ui >}}Medium{{< /ui >}}、{{< ui >}}High{{< /ui >}}のスケールを使用します。これらは {{< ui >}}Active Recommendations{{< /ui >}} テーブルの {{< ui >}}Risk{{< /ui >}} 列と {{< ui >}}Effort{{< /ui >}} 列、および各推奨事項のサイドパネルに表示されます。

| リスク | 説明 |
|--------|-------------|
| {{< ui >}}Low{{< /ui >}} | 安全で簡単に元に戻せます: データが失われるリスクがないか、完全に復旧可能であり、リソースは簡単に再作成でき、影響は他に及ばず、実行時への影響はありません。|
| {{< ui >}}Medium{{< /ui >}} | 復旧可能ですが手間がかかります: データやリソースはスナップショットや再プロビジョニングによって復元でき、影響は1つのアプリやワークロードに限定され、中断は短時間で済みます。|
| {{< ui >}}High{{< /ui >}} | 元に戻すのが難しいか、誤った場合の影響が大きくなります: データの不可逆的な損失、再作成できないリソース、広い影響範囲、稼働中のワークロードでのダウンタイムが考えられます。|


| 工数 | 説明 |
|--------|-------------|
| {{< ui >}}Low{{< /ui >}} | 数分で済む変更。通常はコンソールでの設定の切り替え1回か API 呼び出し1回で済み、完全に自動化できます。|
| {{< ui >}}Medium{{< /ui >}} | 数時間から数日で完了する中程度の工数。スクリプト作成、テスト、または他の1チームとの調整が必要です。|
| {{< ui >}}High{{< /ui >}} | 数週間かかる大規模な作業。アーキテクチャの変更や、複数チーム間での調整が必要です。|

{{< ui >}}Risk{{< /ui >}}列と{{< ui >}}Effort{{< /ui >}}列を使用して、リスクが低いか、工数が少ないか、またはその両方に当てはまる推奨事項に優先順位を付けます。

## 推奨事項のステータス {#recommendation-statuses}

各推奨事項にステータスを割り当て、チーム全体のコスト最適化の進捗状況を追跡します。推奨事項が毎日再生成されても、ステータスは保持されます。同じ推奨事項を再度トリアージする必要はありません。

Datadog Work Managementで推奨事項を追跡すると、そのステータスは作業項目のステータスと一致し、サードパーティのチケット管理ツールと双方向で同期できます。[推奨事項を作業項目として追跡する](#track-recommendations-as-work-items)セクションを参照してください。

| ステータス | 説明 |
|--------|-------------|
| {{< ui >}}Open{{< /ui >}} | （デフォルト）推奨事項はトリアージされていません。|
| {{< ui >}}In Progress{{< /ui >}} | この推奨事項に対処するための作業が進行中です。|
| {{< ui >}}Completed{{< /ui >}} | 推奨されたアクションが実行されたか、または関連性がなくなりました。|
| {{< ui >}}Dismissed{{< /ui >}} | この推奨事項については、却下時に指定された期間中、作業は計画されていません。|

### ステータスによる推奨事項のフィルタリング {#filter-recommendations-by-status}

[{{< ui >}}Cloud Cost Recommendations{{< /ui >}}][1]ページの上部にあるステータスタブを使用して、リストをステータス別にフィルタリングします。利用可能なタブは、{{< ui >}}Open{{< /ui >}}、{{< ui >}}In Progress{{< /ui >}}、{{< ui >}}Completed{{< /ui >}}、{{< ui >}}Dismissed{{< /ui >}}です。各タブには、そのステータスの推奨事項に対する推定節約額の合計が表示されます。

### ステータス別の節約額の追跡{#track-savings-by-status}

各ステータスタブには、そのステータスの推奨事項に対する推定節約額の合計が表示されます: 

- {{< ui >}}Open{{< /ui >}}: トリアージされていない推奨事項による潜在的な節約額。
- {{< ui >}}In Progress{{< /ui >}}: 作業が進行中の推奨事項による推定節約額。
- {{< ui >}}Completed{{< /ui >}}: 推奨されたアクションが実行された推奨事項による実現済みの節約額。
- {{< ui >}}Dismissed{{< /ui >}}: 却下された推奨事項による推定節約額。

### 推奨事項のステータスの変更{#change-a-recommendation-status}

推奨事項のステータスは、次の3つの方法で変更できます。

- **一括更新**: {{< ui >}}Active Recommendations{{< /ui >}} で1つ以上の推奨事項を選択し、テーブル上部のツールバーからステータスを選択して、選択したすべての推奨事項に適用します。
- **テーブルから**: {{< ui >}}Status{{< /ui >}} 列のステータスドロップダウンを使用して、推奨事項リストから直接新しいステータスを選択します。
- **サイドパネルから**: 推奨事項をクリックしてサイドパネルを開き、ステータスドロップダウンを使用して新しいステータスを選択します。

## 推奨事項への対応{#recommendation-action-taking}

以下のオプションを使用して推奨事項に対応し、コストを削減・最適化できます。

- **Work Management**: 作業項目やサードパーティのチケットを使用して推奨事項を追跡します。[推奨事項を作業項目として追跡する](#track-recommendations-as-work-items)セクションを参照します。
- **[Bits Code][14] のコード修正**: 該当する S3 および DynamoDB の推奨事項、ならびに Downsize Kubernetes Deployment の推奨事項に対して、コード修正を利用できます。これらの場合、Bits Code は、クラウドリソースの変更とコスト最適化をそれぞれ Terraform と Helm チャートで実装する、本番環境ですぐに使えるプルリクエストを作成します。この機能を使用するには、[Bits Code][13] を設定します。
- **[Copy Fix Prompt]**: 修正用プロンプトが用意されている推奨事項については、推奨事項のサイドパネルで {{< ui >}}Copy Fix Prompt{{< /ui >}} をクリックします。これにより、推奨事項、影響を受けるリソース、および提案された変更を説明する、すぐに使用できるプロンプトがクリップボードにコピーされます。Grok Build、GitHub Copilot、Claude Code など、既に使用している AI コーディングエージェントにプロンプトを貼り付けます。エージェントは、その変更をリポジトリに実装できます。これは、より限定された推奨事項タイプに対して自動的にプルリクエストを作成する [Bits Code][14] とは異なります。追加の設定は不要です。
- **[Bits Chat での節約分析][20]**: フィルターバーの {{< ui >}}Optimize{{< /ui >}} をクリックすると、Bits Chat がフィルタリングされた範囲内で節約の機会を見つけます。Bits Chat は Work Management の作業項目やノートブックを作成できるため、各担当チームがそれらに対応できます。
- **1 クリック Workflow Automation アクション**: 一部の推奨事項ではアクションを利用でき、Cloud Cost Management 内で {{< ui >}}Delete EBS Volume{{< /ui >}} をクリックするなどして、推奨されたアクションを直接実行できます。
- **[Cost Optimization Automations][15]**: 定期的なスケジュールで推奨事項に継続的に対応する自動化を設定します。自動化の対象は特定のアカウント、リージョン、タグに限定され、アクション前のスナップショットや、Slack または Microsoft Teams を介した人による承認を任意で求める機能などの保護機能が含まれています。
- **[Notifications][16]**: アクションを実行せずに、一致する推奨事項の概要を定期的に Slack または Microsoft Teams に送信する通知ルールを設定します。
[- **Dismiss**](非表示): 推奨事項のサイドパネルで {{< ui >}}Dismiss{{< /ui >}} を使用し、指定した期間、推奨事項を非表示にして理由を指定します。非表示にした推奨事項は {{< ui >}}Dismissed{{< /ui >}} タブに移動します。

## 推奨事項をワークアイテムとして追跡 {#track-recommendations-as-work-items}

[Datadog Work Management][21] で推奨事項を追跡し、修復作業を割り当てて、完了まで進捗を追跡します。追跡された各推奨事項には独自のワークアイテムがあり、完了したアイテムによる実現済みの節約額が {{< ui >}}Completed{{< /ui >}} タブに表示されます。Jira、Linear、ServiceNow チケットなどのサードパーティ製チケットをワークアイテムに追加することもできます。チームは、使い慣れたツールで作業を進めることができます。サポートされているツールと設定については、Work Management の通知とインテグレーションのページにある[サードパーティ製チケット][24]セクションを参照してください。

推奨事項のステータスは、常にそのワークアイテムのステータスと一致します。推奨事項のステータスを変更したり、推奨事項を非表示にしたりすると、Datadog はワークアイテムを更新し、逆の場合も同様に更新します。

ワークアイテムのサードパーティ製チケットでステータスの[双方向同期][24]が有効になっている統合テンプレートを使用している場合、そのツールでの変更も推奨事項のワークアイテムとステータスを更新します。

### 単一の推奨事項の追跡 {#track-a-single-recommendation}

1. 推奨事項をクリックしてサイドパネルを開きます。
1. 推奨事項にチケットがない場合は、{{< ui >}}Next Steps{{< /ui >}} セクションで {{< ui >}}Add Jira Issue{{< /ui >}} (Jira インテグレーションが設定されている場合に利用可能) または {{< ui >}}Create Work Item{{< /ui >}} をクリックします。その他のチケット管理ツールについては、そのボタンの横にある矢印をクリックし、{{< ui >}}Add Linear Issue{{< /ui >}} などのオプションを選択します。
1. フォームの {{< ui >}}Create New{{< /ui >}} タブからワークアイテムまたはチケットを作成します。サードパーティ製チケットの場合は、代わりに {{< ui >}}Add to Existing{{< /ui >}} タブから既存のチケットをリンクできます。

推奨事項にチケットが関連付けられると、{{< ui >}}Next Steps{{< /ui >}} セクションのボタンに `Work Item: <KEY>` や Jira の課題キーなどが表示されます。ボタンをクリックしてチケットを開きます。推奨事項のすべてのチケットを表示するには、ボタンの横にある矢印をクリックします。メニューには推奨事項のチケットが一覧表示され、その後に、まだチケットがない各ツールでチケットを追加するオプションが表示されます。

このメニューから Jira または Linear の課題のリンクを解除できます。ServiceNow の場合: 

- ServiceNow チケットのリンクは解除できません。
- 既存の Incidents のみリンクできます。
- 新しい ServiceNow チケットは Incidents になり、Work Management プロジェクトがワークアイテムを Security Incident Response に送信する場合は Security Incidents になります。

### 推奨事項の一括追跡 {#track-recommendations-in-bulk}

1. テーブル内で、追跡する推奨事項を選択します。
1. テーブルの上のツールバーで、{{< ui >}}Create Work Item{{< /ui >}} または {{< ui >}}Add Jira Issue{{< /ui >}} などのチケット管理ツールのオプションをクリックします。
1. フォームで、ワークアイテム用の Work Management {{< ui >}}Project{{< /ui >}} を選択します。サードパーティ製チケットの場合は、{{< ui >}}Create New{{< /ui >}} タブからチケットを作成するか、{{< ui >}}Add to Existing{{< /ui >}} タブから既存のチケットをリンクします。

Datadog は、選択した推奨事項をまとめる親ワークアイテムと、各推奨事項につき 1 つの子ワークアイテムを作成します。Datadog は、サードパーティ製チケットを親ワークアイテムにのみ添付します。推奨事項にすでにワークアイテムがある場合、Datadog はそのワークアイテムを新しい親の下に移動し、選択したプロジェクトに配置します。

**注**: 親ワークアイテムを完了しても、その子ワークアイテムは自動的に完了しません。

### リンクされたチケットの表示 {#view-linked-tickets}

- **{{< ui >}}Link{{< /ui >}} 列**: テーブルの {{< ui >}}Link{{< /ui >}} 列には、各推奨事項とその親ワークアイテムにリンクされたサードパーティ製チケットが表示されます。各ツールは、Jira のロゴなど、それぞれのロゴで表示されます。推奨事項に同じツールのチケットが複数ある場合は、そのツールのロゴをクリックして一覧表示します。
- **サイドパネル**: {{< ui >}}Next Steps{{< /ui >}} セクションのボタンの横にあるメニューには、まず推奨事項自体のチケットが表示され、続いて親ワークアイテムのチケットが `Parent: <KEY>` というラベル付きで表示されます。

リンクされたチケットで推奨事項をフィルタリングするには、{{< ui >}}+ Filter{{< /ui >}} をクリックし、`work item`、`jira`、`linear`、または `servicenow` を検索して、利用可能なフィルターを表示します。

## 推奨事項とリソースの説明 {#recommendation-and-resource-descriptions}

{{< multifilter-search >}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/recommendations
[2]: /ja/cloud_cost_management/setup/aws/#setup
[3]: /ja/integrations/amazon_web_services/#resource-collection
[4]: https://app.datadoghq.com/integrations/aws
[5]: /ja/agent/
[6]: /ja/cloud_cost_management/container_cost_allocation/?tab=aws#cost-metrics
[7]: /ja/integrations/amazon_s3_storage_lens/
[8]: https://app.datadoghq.com/integrations/azure
[9]: /ja/integrations/azure/
[10]: https://app.datadoghq.com/integrations/gcp
[11]: /ja/cloud_cost_management/allocation/tag_pipelines/
[12]: /ja/cloud_cost_management/tags/#how-tags-are-normalized
[13]: /ja/bits_ai/bits_code/setup
[14]: /ja/bits_ai/bits_code/
[15]: /ja/cloud_cost_management/recommendations/cost_optimization_automation/
[16]: /ja/cloud_cost_management/recommendations/notifications/
[17]: /ja/mcp_server/tools/#cost_recommendations
[18]: /ja/cloud_cost_management/setup/saas_costs/?tab=openai#configure-your-saas-accounts
[19]: /ja/cloud_cost_management/setup/saas_costs/?tab=anthropic#configure-your-saas-accounts
[20]: /ja/cloud_cost_management/cloud_cost_skill/#savings-analysis
[21]: /ja/incident_response/work_management/
[24]: /ja/incident_response/work_management/notifications_integrations/#third-party-tickets