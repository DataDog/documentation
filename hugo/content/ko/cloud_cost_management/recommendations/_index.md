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
- /ko/cloud_cost_management/recommendations/savings
description: Cost Recommendations를 사용하여 조직의 클라우드 리소스 비용을 절감하는 방법을 알아보세요.
further_reading:
- link: /cloud_cost_management/
  tag: 설명서
  text: Learn about Cloud Cost Management
- link: /cloud_cost_management/cloud_cost_skill/#savings-analysis
  tag: 설명서
  text: Bits Chat의 Cloud Cost 스킬을 통한 비용 절감 기회 탐색
- link: /incident_response/work_management/
  tag: 설명서
  text: Work Management에 대해 알아보기
- link: /integrations/guide/aws-integration-and-cloudwatch-faq/
  tag: 설명서
  text: AWS 통합 및 CloudWatch FAQ
- link: https://www.datadoghq.com/blog/finops-at-datadog/
  tag: 블로그
  text: Datadog에서 성공적인 FinOps 사례를 구축한 방법
- link: https://www.datadoghq.com/blog/cloud-cost-recommendations/
  tag: 블로그
  text: Cloud Cost Recommendations을 통해 AWS, Azure 및 Google Cloud 전반의 클라우드 낭비를 제거합니다.
multifiltersearch:
  data:
  - category: Configure
    cloud_provider: Anthropic
    recommendation_description: 프롬프트 캐싱을 사용하지 않는 Anthropic API 키를 식별하고 입력 토큰 비용 절감을
      위해 프롬프트 캐싱 활성화를 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Enable Prompt Caching
    resource_type: API Key
  - category: Configure
    cloud_provider: Anthropic
    recommendation_description: 목표 적중률 미만으로 프롬프트 캐싱을 사용 중인 Anthropic API 키를 식별하고,
      입력 토큰 비용을 절감하기 위해 캐시 구성을 개선할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Optimize Prompt Caching
    resource_type: API Key
  - category: Configure
    cloud_provider: Anthropic
    recommendation_description: 지출이 가장 비싼 모델에 집중된 엔터프라이즈 사용자를 식별하고 더 저렴한 모델을 사용할 것을
      권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Reduce Top-Tier Model Usage
    resource_type: Enterprise User
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: CPU 및 메모리 사용량이 낮아 확장 전략을 조정하여 축소할 수 있는 컨테이너화되지 않은
      워크로드가 있는 Auto Scaling 그룹.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Auto Scaling Group
    resource_type: Auto Scaling Group
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: 레거시 인스턴스 유형이 포함된 Auto Scaling 그룹.
    recommendation_prerequisites: ''
    recommendation_type: Migrate ASG Legacy Instances
    resource_type: Auto Scaling Group
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 인스턴스 최소 용량을 줄일 수 있는 Auto Scaling 그룹.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Reduce Minimum Capacity
    resource_type: Auto Scaling Group
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 비용 절감을 위해 유료 이벤트가 포함된 CloudTrail 트레일을 삭제할 수 있습니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unnecessary CloudTrail Trails
    resource_type: CloudTrail Trail
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: DynamoDB 표의 글로벌 보조 인덱스(GSI)가 읽기 사용량 0을 기록하는 경우.
    recommendation_prerequisites: ''
    recommendation_type: Delete DynamoDB Global Secondary Index
    resource_type: DynamoDB Table
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: DynamoDB 표에 2개를 초과하는 온디맨드 백업 비용이 발생하는 경우.
    recommendation_prerequisites: ''
    recommendation_type: Delete Extra DynamoDB On-Demand Backups
    resource_type: DynamoDB Table
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: DynamoDB 표의 읽기 사용량과 비복제 쓰기 사용량이 모두 0인 경우.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused DynamoDB Table
    resource_type: DynamoDB Table
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 프로비저닝된 DynamoDB 표가 80% 이상의 기간 동안 읽기 및 쓰기 용량의 80% 미만만
      사용하는 경우.
    recommendation_prerequisites: ''
    recommendation_type: Downsize DynamoDB Capacity
    resource_type: DynamoDB Table
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: Infrequent Access(IA) 표 클래스로 마이그레이션하면 용량 비용 증가보다 스토리지
      비용 절감 효과가 더 큰 경우.
    recommendation_prerequisites: ''
    recommendation_type: Migrate DynamoDB to Infrequent Access Table Class
    resource_type: DynamoDB Table
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: 프로비저닝된 DynamoDB 표의 시간당 읽기 및 쓰기 용량 사용률이 지난 2주 동안 한
      번 이상 18% 미만인 경우.
    recommendation_prerequisites: ''
    recommendation_type: Migrate DynamoDB to On-Demand Capacity Mode
    resource_type: DynamoDB Table
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: 온디맨드 DynamoDB 표의 시간당 읽기 및 쓰기 용량 사용률이 항상 18%를 초과하는
      경우.
    recommendation_prerequisites: ''
    recommendation_type: Migrate DynamoDB to Provisioned Capacity Mode
    resource_type: DynamoDB Table
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: Standard 표 클래스로 마이그레이션하면 스토리지 비용 증가보다 용량 비용 절감 효과가
      더 크거나, Standard 표 클래스의 무료 스토리지 계층을 활용할 수 있는 경우.
    recommendation_prerequisites: ''
    recommendation_type: Migrate DynamoDB to Standard Table Class
    resource_type: DynamoDB Table
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 90일 이상 경과하여 삭제 가능한 EBS 스냅샷.
    recommendation_prerequisites: ''
    recommendation_type: Delete Old EBS Snapshots
    resource_type: EBS Snapshot
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: EC2 인스턴스에 연결되지 않은 볼륨.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unattached EBS Volume
    resource_type: EBS Volume
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 읽기 또는 쓰기 활동이 없는 볼륨.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused EBS Volume
    resource_type: EBS Volume
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 읽기 및 쓰기 작업에서 프로비저닝된 IOPS의 80% 미만만 사용하는 EBS 볼륨.
    recommendation_prerequisites: '[Amazon EC2 integration](/integrations/amazon_ec2/)'
    recommendation_type: Downsize EBS Volume Provisioned IOPS
    resource_type: EBS Volume
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 읽기 및 쓰기 작업에서 프로비저닝된 처리량의 구성된 임계값 미만만 사용하는 EBS 볼륨.
    recommendation_prerequisites: '[Amazon EC2 integration](/integrations/amazon_ec2/)'
    recommendation_type: Downsize EBS Volume Provisioned Throughput
    resource_type: EBS Volume
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 스토리지 용량의 20% 미만만 사용 중인 EBS 볼륨.
    recommendation_prerequisites: '[Amazon EC2 integration](/integrations/amazon_ec2/)'
    recommendation_type: Downsize EBS Volume Storage Capacity
    resource_type: EBS Volume
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: 비용 절감 및 성능 향상을 위해 GP3로 업그레이드할 수 있는 GP2 EBS 볼륨.
    recommendation_prerequisites: ''
    recommendation_type: Migrate EBS Volume from GP2 to GP3
    resource_type: EBS Volume
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: 비용 절감 및 성능 향상을 위해 GP3로 업그레이드할 수 있는 IO1 EBS 볼륨.
    recommendation_prerequisites: ''
    recommendation_type: Migrate EBS Volume from IO1 to GP3
    resource_type: EBS Volume
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: AWS 비용 및 사용량 보고서에서 유휴 요금이 발생하는 Elastic IP 주소.
    recommendation_prerequisites: ''
    recommendation_type: Release Idle Elastic IP
    resource_type: Elastic IP
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: CPU 및 메모리 사용률이 동일 계열의 다음으로 작은 인스턴스의 가용 리소스보다 낮은 EC2
      인스턴스. Datadog Agent가 없는 경우 이 권장 사항은 CloudWatch 메트릭을 사용하여 생성됩니다.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize EC2 Instance
    resource_type: EC2 Instance
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: 최신 인스턴스 유형으로 업그레이드할 수 있는 이전 세대 EC2 인스턴스.
    recommendation_prerequisites: ''
    recommendation_type: Migrate EC2 Instance
    resource_type: EC2 Instance
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: 동등한 Graviton 인스턴스 유형으로 마이그레이션할 수 있는 EC2 인스턴스.
    recommendation_prerequisites: ''
    recommendation_type: Migrate EC2 Instance to Graviton Type
    resource_type: EC2 Instance
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 보류 상태에 머물러 있어 노드가 정상적으로 작동하지 않는 Kubernetes 노드를 호스팅하는
      EC2 인스턴스.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Terminate EC2 Instance with Stuck Node
    resource_type: EC2 Instance
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: CPU 및 메모리 사용률이 사용자 지정 가능한 임계값 미만인 EC2 인스턴스. Datadog
      Agent가 없는 경우 이 권장 사항은 CloudWatch 메트릭을 사용하여 생성됩니다.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Terminate Unused EC2 Instance
    resource_type: EC2 Instance
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 비용 절감을 위해 삭제 가능한, Pull 활동이 없는 ECR 리포지토리.
    recommendation_prerequisites: ''
    recommendation_type: Delete ECR Repository
    resource_type: ECR Repository
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 요청된 CPU 또는 메모리의 50% 미만만 사용하는 ECS 작업.
    recommendation_prerequisites: '[Container Monitoring](/containers/)'
    recommendation_type: Downsize ECS Task Size
    resource_type: ECS Task Definition
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 캐시 적중이 없고 복제도 없는 ElastiCache Redis 클러스터 또는 캐시 적중이
      없는 Memcached 클러스터.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused ElastiCache Cluster
    resource_type: ElastiCache Cluster
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 요청 활동이 없는 OpenSearch 도메인.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused OpenSearch Domain
    resource_type: OpenSearch Domain
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 활성 연결이 없고 EC2 인스턴스에도 연결되지 않은 Classic Elastic Load
      Balancer.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused Classic Load Balancer
    resource_type: Classic Load Balancer
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 트래픽을 처리하지 않는 Application Load Balancer.
    recommendation_prerequisites: ''
    recommendation_type: Delete Application Load Balancer
    resource_type: Load Balancer
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 처리된 바이트 수가 0인 Network Load Balancer.
    recommendation_prerequisites: ''
    recommendation_type: Delete Network Load Balancer
    resource_type: Load Balancer
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 프로비저닝된 동시성이 과도하게 할당된 AWS Lambda 함수.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Lambda Provisioned Concurrency
    resource_type: Lambda
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 적절한 보존 정책을 설정하여 CloudWatch Logs 스토리지 비용 절감.
    recommendation_prerequisites: ''
    recommendation_type: Set CloudWatch Logs Retention Policy
    resource_type: CloudWatch Log Group
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 연결 수가 0인 MQ 브로커.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused MQ Broker
    resource_type: MQ Broker
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 클라이언트 연결이 없고 복제본 지연이 없는 RDS 인스턴스입니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused RDS Instance
    resource_type: RDS Instance
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: AWS Compute Optimizer가 더 작은 인스턴스 유형으로 축소할 것을 제안하는
      RDS 인스턴스.
    recommendation_prerequisites: '[AWS Cost Optimization Hub permissions](/cloud_cost_management/setup/aws/#permissions-for-aws-cost-optimization-hub-recommendations)'
    recommendation_type: Downsize RDS Instance
    resource_type: RDS Instance
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 지난 2주 동안 프로비저닝된 IOPS의 80% 미만만 사용한 RDS 인스턴스. 프로비저닝된
      IOPS를 별도로 설정할 수 없는 Amazon Aurora 인스턴스에는 적용되지 않습니다.
    recommendation_prerequisites: ''
    recommendation_type: Downsize RDS Instance Provisioned IOPS
    resource_type: RDS Instance
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: 더 이상 지원되지 않는 엔진 버전을 사용하여 [확장 지원 요금](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/extended-support-charges.html)이
      부과되는 RDS 인스턴스.
    recommendation_prerequisites: ''
    recommendation_type: Migrate RDS Instance Engine
    resource_type: RDS Instance
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: 동등한 Graviton 인스턴스 유형으로 마이그레이션할 수 있는 RDS 인스턴스.
    recommendation_prerequisites: ''
    recommendation_type: Migrate RDS Instance to Graviton
    resource_type: RDS Instance
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 데이터베이스 연결 수가 0인 Redshift 클러스터.
    recommendation_prerequisites: ''
    recommendation_type: Delete Redshift Cluster
    resource_type: Redshift Cluster
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: 버전 관리가 활성화되어 있으며 오래된 객체 버전으로 인해 상당한 스토리지 비용이 발생하는
      버킷.
    recommendation_prerequisites: ''
    recommendation_type: Clean up old versions to reduce storage costs
    resource_type: S3 Bucket
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 스토리지 비용이 최소이고 의미 있는 객체 API 사용(Get, Put, Copy, Head
      또는 멀티파트 업로드 활동)이 없는 S3 버킷.
    recommendation_prerequisites: ''
    recommendation_type: Delete S3 Bucket
    resource_type: S3 Bucket
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 웹사이트를 제공하지 않고 비최신 버전 만료 수명 주기 정책이 없는 표준 S3 버킷에 30일
      이상 된 비최신 버전 스토리지가 존재하는 경우.
    recommendation_prerequisites: '[Storage Lens](/integrations/amazon_s3_storage_lens/)'
    recommendation_type: Delete S3 noncurrent version objects
    resource_type: S3 Bucket
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 7일 이상 된 미완료 다중 파트 업로드로 인해 스토리지 공간을 소비하는 S3 버킷.
    recommendation_prerequisites: '[Storage Lens](/integrations/amazon_s3_storage_lens/)'
    recommendation_type: Delete abandoned S3 multipart uploads
    resource_type: S3 Bucket
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: 비정기 액세스 스토리지 클래스에 작은 파일이 과도하게 저장되어 최소 청구 단위로 인해 스토리지
      비용이 증가하는 버킷.
    recommendation_prerequisites: ''
    recommendation_type: Reduce small file count to reduce storage costs
    resource_type: S3 Bucket
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: 조기 삭제 비용이 큰 버킷.
    recommendation_prerequisites: ''
    recommendation_type: Transition S3 IA and Glacier objects to Intelligent-Tiering
    resource_type: S3 Bucket
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: 비용 대부분이 GB당 표준 스토리지 비용이지만 GET 요청 수가 적어 객체 접근이 거의 없는
      버킷.
    recommendation_prerequisites: ''
    recommendation_type: Transition S3 Standard objects to Intelligent Tiering
    resource_type: S3 Bucket
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: 비용 대부분이 GB당 표준 스토리지 비용이지만 GET 요청 수가 적어 해당 접두사 내 객체
      접근이 거의 없는 버킷 접두사.
    recommendation_prerequisites: ''
    recommendation_type: Transition S3 objects to Infrequent Access by Prefix
    resource_type: S3 Bucket
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: 더 저렴한 스토리지로 이동하기 위한 수명 주기 전환 규칙이 없는 오래된 표준 클래스 데이터가
      있는 버킷 접두사.
    recommendation_prerequisites: ''
    recommendation_type: Transition old Standard-class data
    resource_type: S3 Bucket
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 호출이 전혀 없는 SageMaker 엔드포인트.
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle SageMaker Endpoint
    resource_type: SageMaker Endpoint
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: CPU 및 메모리 사용량이 해당 제품군에서 다음으로 작은 인스턴스의 리소스 내에 적합한 SageMaker
      실시간 추론 엔드포인트. GPU 또는 가속기 인스턴스를 사용하거나 관리형 확장을 사용하는 엔드포인트는 제외됩니다.
    recommendation_prerequisites: ''
    recommendation_type: Downsize SageMaker Endpoint
    resource_type: SageMaker Endpoint
  - category: Configure
    cloud_provider: AWS
    recommendation_description: 학습 스크립트가 체크포인트를 지원하는 경우 비용 절감을 위해 관리형 스팟 학습을 사용할 수
      있는 SageMaker 학습 작업.
    recommendation_prerequisites: ''
    recommendation_type: Enable SageMaker Managed Spot Training
    resource_type: SageMaker Training Job
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 전송된 바이트가 없는 NAT Gateway.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused NAT Gateway
    resource_type: VPC NAT Gateway
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: NAT 게이트웨이가 필요한 리소스는 동일한 Availability Zone의 NAT 게이트웨이를
      사용해야 하며, 그렇지 않으면 불필요한 영역 간 전송 비용이 발생할 수 있습니다.
    recommendation_prerequisites: ''
    recommendation_type: Reduce NAT Gateway Cross-Zone Transfers
    resource_type: VPC NAT Gateway
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 동일한 VPC 내 리소스는 NAT 게이트웨이를 통해 서로 통신하지 않도록 해야 하며, 그렇지
      않으면 불필요한 NAT 게이트웨이 처리 비용이 발생합니다.
    recommendation_prerequisites: '[NPM](/network_monitoring/performance/setup/)'
    recommendation_type: Reduce NAT Gateway Within-VPC Transfers
    resource_type: VPC NAT Gateway
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: CPU 사용률이 5% 미만인 AKS 클러스터.
    recommendation_prerequisites: ''
    recommendation_type: Delete AKS Cluster
    resource_type: AKS Cluster
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 가장 바쁜 날에도 포드가 GPU 용량의 일부만 요청한 GPU 탑재 AKS 노드 풀을 식별하고,
      노드 수를 줄여 실행할 것을 권장합니다.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize AKS Node Pool
    resource_type: AKS Cluster
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 최소 2주 동안 앱을 호스팅하지 않은 전용 Azure App Service 플랜을 식별하고
      삭제를 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Empty Azure App Service Plan
    resource_type: App Service Plan
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 함수 실행이나 HTTP 요청이 없는 Azure Functions Premium 플랜을 식별하고,
      해당 플랜과 함수 앱을 삭제할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle Azure Functions Premium Plan
    resource_type: App Service Plan
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Azure Advisor가 삭제를 권장하는 배포된 앱이 없는 앱 서비스 플랜입니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused App Service Plan
    resource_type: App Service Plan
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 피크 CPU 및 메모리 사용률이 다음으로 작은 크기에서도 낮게 유지될 App Service
      플랜을 식별하고, 온디맨드 플랜 요금을 절감하기 위해 해당 크기로 변경할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Downsize App Service Plan
    resource_type: App Service Plan
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: 동일하거나 더 많은 vCPU와 메모리를 제공하는 Premium v3 크기의 비용이 더 저렴한
      Standard 또는 Premium v2 크기의 App Service 플랜을 식별하고, 업그레이드할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Upgrade Azure App Service Plan
    resource_type: App Service Plan
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: 스냅샷이 프리미엄 스토리지에 저장됩니다. 표준 스토리지로 마이그레이션하면 데이터 내구성 변경
      없이 비용이 60% 절감됩니다.
    recommendation_prerequisites: ''
    recommendation_type: Migrate Disk Snapshot to Standard Storage
    resource_type: Managed Disk Snapshot
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 필요 이상으로 최소 복제본 수가 높은 컨테이너 앱.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Container App
    resource_type: Container App
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 구성된 조회 기간 동안 요청이 없는 Azure 컨테이너 앱입니다.
    recommendation_prerequisites: ''
    recommendation_type: Scale to Zero Azure Container App Replicas
    resource_type: Container App
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 성공적인 풀 기록이 없는 컨테이너 레지스트리.
    recommendation_prerequisites: ''
    recommendation_type: Delete Container Registry
    resource_type: Container Registry
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 컨테이너의 피크 요청 단위 소비량을 현재보다 낮게 프로비저닝된 처리량으로도 감당할 수 있는
      Cosmos DB 계정을 식별하고, 온디맨드 요금을 절감하기 위해 수동 처리량을 낮출 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Cosmos DB Throughput
    resource_type: Cosmos DB Account
  - category: Configure
    cloud_provider: Azure
    recommendation_description: 청구된 컴퓨팅 리소스가 대부분 사용되지 않는 활성 Microsoft Fabric 용량을 식별하고,
      워크로드가 필요하지 않을 때 일시 중지할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Pause Idle Microsoft Fabric Capacity
    resource_type: Microsoft Fabric Capacity
  - category: Configure
    cloud_provider: Azure
    recommendation_description: 프롬프트 캐싱을 사용 중이지만 목표 적중률에 미치지 못하는 Azure Foundry 계정을
      식별하고, 캐시 구성을 개선하여 입력 토큰 비용을 절감하도록 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Optimize Prompt Caching
    resource_type: Foundry Account
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 클러스터가 최소 60일 동안 중지된 경우 사용되지 않는 것으로 간주되어 중지됩니다. 비용
      절감을 위해 클러스터를 삭제하는 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Terminate Unused Stopped Data Explorer Cluster
    resource_type: Data Explorer Cluster
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 전송된 바이트 수가 0인 로드 밸런서.
    recommendation_prerequisites: ''
    recommendation_type: Delete Load Balancer
    resource_type: Load Balancer
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 청구되는 데이터 볼륨, 수집된 데이터 또는 사용자 쿼리가 없는데도 보존 비용이 발생하는 Log
      Analytics 작업 영역을 식별하고 삭제를 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle Log Analytics Workspace
    resource_type: Log Analytics Workspace
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: 모든 로그를 Analytics 플랜으로 수집하는 Log Analytics 작업 영역을 식별하고,
      거의 쿼리하지 않는 표를 더 저렴한 Basic 플랜으로 이동할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Move Log Analytics Tables to the Basic Plan
    resource_type: Log Analytics Workspace
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 할당 해제 상태로 유지되어 스토리지 비용이 계속 청구되는 VM의 관리 디스크를 식별하고,
      VM과 해당 디스크 또는 데이터 디스크를 삭제할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Managed Disk of Deallocated VM
    resource_type: Managed Disk
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 연결되지 않아 삭제 가능한 관리형 디스크.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unattached Managed Disk
    resource_type: Managed Disk
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 읽기/쓰기 작업이 없어 삭제 가능한 관리형 디스크.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused Managed Disk
    resource_type: Managed Disk
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 프로비저닝된 IOPS 사용량이 구성된 임계값 미만인 관리형 디스크.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Managed Disk IOPS
    resource_type: Managed Disk
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 프로비저닝된 처리량 사용량이 구성된 임계값 미만인 관리형 디스크.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Managed Disk Throughput
    resource_type: Managed Disk
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: 측정된 최대 IOPS 및 처리량에 대해 Premium SSD v2로 프로비저닝하는 것이 더
      저렴한 연결된 Premium SSD 데이터 디스크를 식별하고, 변환할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Migrate Managed Disk from Premium SSD to Premium SSD v2
    resource_type: Managed Disk
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: 측정된 최대 IOPS 및 처리량이 Standard SSD 제한 내에 있는 연결된 Premium
      SSD 디스크를 식별하고, Standard SSD로 마이그레이션할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Migrate Managed Disk from Premium SSD to Standard SSD
    resource_type: Managed Disk
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 연결이 없어 종료 가능한 데이터베이스 서버.
    recommendation_prerequisites: ''
    recommendation_type: Delete Database for MySQL
    resource_type: MySQL Database
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 최대 CPU, 메모리, 연결 및 IOPS가 더 적은 vCore에서도 낮게 유지될 Azure
      Database for MySQL 유연한 서버를 식별하고, 컴퓨팅 규모를 축소할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Database for MySQL Compute
    resource_type: MySQL Database
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 조회 기간 동안 요청을 처리하지 않은 Azure Application Gateway를 식별하고
      삭제를 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle Azure Application Gateway
    resource_type: Azure Application Gateway
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 조회 기간 동안 데이터를 처리하지 않았고 허용된 네트워크 또는 애플리케이션 규칙 적중이 없는
      Azure Firewall을 식별하고 삭제를 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle Azure Firewall
    resource_type: Azure Firewall
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 조회 기간 동안 데이터를 처리하지 않은 Azure NAT Gateway를 식별하고 삭제를
      권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete NAT Gateway
    resource_type: Azure NAT Gateway
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 연결이 없어 종료 가능한 PostgreSQL용 Azure Database 서버.
    recommendation_prerequisites: ''
    recommendation_type: Delete Database for PostgreSQL
    resource_type: Database for PostgreSQL
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 최대 CPU, 메모리, 연결 및 IOPS가 더 적은 vCore에서도 낮게 유지될 Azure
      Database for PostgreSQL 유연한 서버를 식별하고, 컴퓨팅 규모를 축소할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Database for PostgreSQL Compute
    resource_type: Database for PostgreSQL
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: get 또는 set 작업이 없는 Azure Managed Redis 캐시.
    recommendation_prerequisites: ''
    recommendation_type: Delete Azure Managed Redis
    resource_type: Azure Managed Redis
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 정상 연결이 없고 CPU 사용량도 매우 낮아 종료 가능한 SQL Server 데이터베이스.
    recommendation_prerequisites: ''
    recommendation_type: Delete SQL Server Database
    resource_type: SQL Server Database
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: DTU 사용량이 낮아 축소 가능한 SQL Server 데이터베이스.
    recommendation_prerequisites: ''
    recommendation_type: Downsize SQL Server Database DTU
    resource_type: SQL Server Database
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 프로비저닝된 스토리지 용량의 20% 미만을 사용하는 SQL Server 데이터베이스.
    recommendation_prerequisites: ''
    recommendation_type: Downsize SQL Server Database Storage
    resource_type: SQL Server Database
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 최대 CPU, 작업자, 로그 쓰기 및 데이터 IO가 더 적은 vCore에서도 낮게 유지될
      프로비저닝된 vCore SQL Server 데이터베이스를 식별하고, 온디맨드 컴퓨팅 및 SQL 라이선스 비용을 절감하기 위해 규모를 축소할
      것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Downsize SQL Server Database vCores
    resource_type: SQL Server Database
  - category: Configure
    cloud_provider: Azure
    recommendation_description: 자동 일시 중지가 비활성화되어 있고 오랫동안 유휴 상태였던 서버리스 SQL Server 데이터베이스를
      식별하고, 유휴 상태일 때 컴퓨팅 비용 청구를 중단하도록 자동 일시 중지 활성화를 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Enable Auto-Pause on Serverless SQL Server Database
    resource_type: SQL Server Database
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 최소 2주 동안 데이터베이스가 없는 Azure SQL 탄력적 풀을 식별하고 삭제할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Empty Azure SQL Elastic Pool
    resource_type: SQL Elastic Pool
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 더 작은 크기에서도 최대 사용량이 낮게 유지될 Azure SQL 탄력적 풀을 식별하고, 온디맨드
      eDTU 또는 vCore 요금을 절감하기 위해 한 번에 최대 두 단계까지 크기를 축소할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Azure SQL Elastic Pool
    resource_type: SQL Elastic Pool
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 조회 기간 동안 CPU 사용량이 거의 0에 가깝고 I/O가 낮은 실행 중인 SQL Managed
      Instance를 식별하고 삭제할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle SQL Managed Instance
    resource_type: SQL Managed Instance
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 더 작은 vCore 크기에서도 최대 CPU 사용량이 낮게 유지될 SQL Managed Instance를
      식별하고, 온디맨드 컴퓨팅 및 SQL 라이선스 요금을 절감하기 위해 한 번에 최대 두 단계까지 크기를 축소할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Downsize SQL Managed Instance
    resource_type: SQL Managed Instance
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 이전 Blob 버전이 스토리지의 큰 비중을 차지하는 스토리지 계정을 식별하고, 해당 이전
      버전을 삭제할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Previous Blob Versions
    resource_type: Storage Account
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 지난 14일 동안 트랜잭션이 없고 사용 용량이 미미한 스토리지 계정.
    recommendation_prerequisites: ''
    recommendation_type: Delete Storage Account
    resource_type: Storage Account
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: 최소 90일 동안 수정되지 않은 핫 티어 블록 Blob 데이터가 있는 스토리지 계정 접두사를
      식별하고, 해당 데이터를 쿨 티어로 이동할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Transition old Hot-tier data to Cool
    resource_type: Storage Account
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 로그인이 없고 DWU 사용량이 낮은 온라인 Synapse 전용 SQL 풀을 식별하고 삭제할
      것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle Synapse Dedicated SQL Pool
    resource_type: Synapse Dedicated SQL Pool
  - category: Configure
    cloud_provider: Azure
    recommendation_description: 온라인 상태인 시간의 대부분 동안 유휴 상태인 온라인 Synapse 전용 SQL 풀을 식별하고,
      일정에 따라 일시 중지할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Pause Idle Synapse Dedicated SQL Pool
    resource_type: Synapse Dedicated SQL Pool
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 사용자 CPU 사용률이 5% 미만이고 사용 가능한 메모리가 90%를 초과하는 VM 인스턴스.
      Datadog Agent가 없는 경우 이 권장 사항은 Azure 모니터링 CPU 메트릭을 사용하여 생성됩니다.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Delete Azure VM Instance
    resource_type: VM Instance
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 할당 해제되지 않은 상태로 중지되어 Azure에서 여전히 컴퓨팅 비용을 청구하는 Azure
      VM을 식별하고, 삭제하거나 할당 해제할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Stopped (Allocated) Azure VM Instance
    resource_type: VM Instance
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 더 작은 인스턴스 유형으로 축소 가능한 VM 인스턴스. Datadog Agent가 없는 경우
      이 권장 사항은 Azure Monitor의 CPU 메트릭과, 사용 가능한 경우 메모리 메트릭을 사용하여 생성됩니다.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Azure VM Instance
    resource_type: VM Instance
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: 더 낮은 가격의 동급 Arm 인스턴스 유형으로 마이그레이션할 수 있는 VM 인스턴스.
    recommendation_prerequisites: ''
    recommendation_type: Migrate Azure VM Instance to Arm
    resource_type: VM Instance
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: 권장되는 최신 대체 항목이 있는 레거시 세대 시리즈에서 실행 중인 VM 인스턴스입니다.
    recommendation_prerequisites: ''
    recommendation_type: Upgrade Azure VM Instance
    resource_type: VM Instance
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 사용량이 적어 축소할 수 있는 VM 인스턴스.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Azure VM Scale Set
    resource_type: VM Scale Set
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 사용량이 적어 종료할 수 있는 VM 인스턴스.
    recommendation_prerequisites: ''
    recommendation_type: Shutdown Azure VM Scale Set
    resource_type: VM Scale Set
  - category: Configure
    cloud_provider: Grok Build
    recommendation_description: 비자동 모델에 대한 지출액이 많은 Grok Build 좌석을 식별하고, 모델로 Auto Mode를
      선택할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Enable Grok Build Auto Mode
    resource_type: Grok Build Seat
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 과도하게 프로비저닝된 범용 Databricks 클러스터를 식별하고 비용 절감을 위해 더 작은
      인스턴스 유형으로의 적정 규모 조정을 제안합니다.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Databricks All-Purpose
    resource_type: Databricks Cluster
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 과도하게 프로비저닝된 범용 Databricks 클러스터를 식별하고 비용 절감을 위해 더 작은
      인스턴스 유형으로의 적정 규모 조정을 제안합니다.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Databricks All-Purpose
    resource_type: Databricks Cluster
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: 과도하게 프로비저닝된 범용 Databricks 클러스터를 식별하고 비용 절감을 위해 더 작은
      인스턴스 유형으로의 적정 규모 조정을 제안합니다.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Databricks All-Purpose
    resource_type: Databricks Cluster
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: 과도하게 프로비저닝된 Databricks 작업을 식별하고 비용 절감을 위해 더 작은 인스턴스
      유형으로 적정 규모 조정을 제안합니다.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Databricks Job
    resource_type: Databricks Cluster
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: 과도하게 프로비저닝된 Databricks 작업을 식별하고 비용 절감을 위해 더 작은 인스턴스
      유형으로 적정 규모 조정을 제안합니다.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Databricks Job
    resource_type: Databricks Cluster
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: 과도하게 프로비저닝된 Databricks 작업을 식별하고 비용 절감을 위해 더 작은 인스턴스
      유형으로 적정 규모 조정을 제안합니다.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Databricks Job
    resource_type: Databricks Cluster
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: 장기 스토리지 비용만 청구되는 BigQuery 데이터 세트(즉, 지난 90일 동안 수정된
      테이블이 없음)를 식별하고, 해당 데이터 세트를 여전히 읽는 작업이 없는지 확인한 후 삭제할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle BigQuery Dataset
    resource_type: BigQuery Dataset
  - category: Migrate
    cloud_provider: GCP
    recommendation_description: 온디맨드 BigQuery 쿼리가 사용하는 슬롯 시간에 비해 많은 바이트를 스캔하는 Google
      Cloud 프로젝트를 식별하고, 자동 확장 기능이 있고 약정이 없는 Enterprise 에디션 용량에서 실행할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Migrate BigQuery Project to Capacity Pricing
    resource_type: BigQuery Project
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: 사용되지 않는 Compute IP 주소는 삭제할 수 있습니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused Compute IP Address
    resource_type: Compute Address
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: 연결되지 않은 Compute 디스크는 삭제할 수 있습니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unattached Compute Disk
    resource_type: Compute Disk
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: 사용되지 않는 Compute 디스크는 삭제할 수 있습니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused Compute Disk
    resource_type: Compute Disk
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: 사용되지 않는 Compute 전역 IP 주소는 삭제할 수 있습니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused Compute Global IP Address
    resource_type: Compute Global Address
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: CPU 사용량이 낮고 사용 가능한 메모리가 많으며 네트워크 활동이 거의 없는 Compute
      인스턴스입니다.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Delete Compute Instance
    resource_type: Compute Instance
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: CPU와 메모리 사용량이 낮은 Compute 인스턴스는 더 작은 인스턴스 유형으로 축소할
      수 있습니다.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Compute Instance
    resource_type: Compute Instance
  - category: Migrate
    cloud_provider: GCP
    recommendation_description: 독립형 N1 Compute Engine 인스턴스를 식별하고 더 저렴한 E2 또는 N2D 머신
      유형으로 마이그레이션할 것을 권장합니다.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Migrate Old-Generation Compute Instance
    resource_type: Compute Instance
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: CPU 및 메모리 사용량이 낮아 확장 전략을 조정하여 축소할 수 있는 컨테이너화되지 않은
      워크로드가 있는 Compute Instance 그룹.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Compute Instance Group
    resource_type: Compute Instance Group
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: 최소 인스턴스 수를 줄일 수 있는 Compute Instance Group Autoscaler입니다.
    recommendation_prerequisites: ''
    recommendation_type: Reduce Minimum Capacity
    resource_type: Compute Instance Group
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: 조회 기간 동안 중지되었거나 작업 또는 YARN 활동이 없는 Compute Engine Dataproc
      클러스터를 식별하고 삭제할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle Dataproc Cluster
    resource_type: Dataproc Cluster
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: 가장 바쁜 날에도 포드가 GPU 용량의 일부만 요청한 GPU가 있는 GKE 노드 풀을 식별하고,
      더 적은 수의 노드를 실행할 것을 권장합니다.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize GKE Node Pool
    resource_type: GKE Node Pool
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: 사용량이 매우 적어 삭제할 수 있는 CloudSQL 인스턴스입니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Cloud SQL Instance
    resource_type: CloudSQL Instance
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: 과도하게 프로비저닝되어 축소할 수 있는 CloudSQL 인스턴스입니다.
    recommendation_prerequisites: ''
    recommendation_type: Downsize CloudSQL Database
    resource_type: CloudSQL Instance
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: 비최신 객체 버전을 자동으로 삭제하는 수명 주기 규칙을 적용하면 비용 절감 효과를 얻을 수
      있는 Cloud Storage 버킷입니다.
    recommendation_prerequisites: ''
    recommendation_type: Delete Noncurrent Cloud Storage Objects
    resource_type: Storage Bucket
  - category: Migrate
    cloud_provider: GCP
    recommendation_description: 스토리지 버킷의 객체를 더 낮은 비용의 아카이브 계층으로 자동 마이그레이션할 수 있습니다.
    recommendation_prerequisites: ''
    recommendation_type: Transition Cloud Storage Bucket to Autoclass
    resource_type: Storage Bucket
  - category: Configure
    cloud_provider: GCP
    recommendation_description: 이미 Vertex AI 프롬프트 캐싱을 사용 중이지만 목표 적중률 미만인 Google Cloud
      프로젝트를 식별하고, 목표 달성 시 예상되는 입력 비용 절감액을 추정합니다.
    recommendation_prerequisites: ''
    recommendation_type: Optimize Prompt Caching
    resource_type: Vertex AI Project
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: CPU 또는 메모리 유휴 상태가 높은 Kubernetes 클러스터입니다.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Reduce Cluster Idle
    resource_type: Kubernetes Cluster
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: CPU 또는 메모리 유휴 상태가 높은 Kubernetes 클러스터입니다.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Reduce Cluster Idle
    resource_type: Kubernetes Cluster
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: CPU 또는 메모리 유휴 상태가 높은 Kubernetes 클러스터입니다.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Reduce Cluster Idle
    resource_type: Kubernetes Cluster
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Containers가 요청된 CPU 또는 메모리의 일부만 사용하고 있습니다.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Deployment
    resource_type: Kubernetes Deployment
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Containers가 요청된 CPU 또는 메모리의 일부만 사용하고 있습니다.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Deployment
    resource_type: Kubernetes Deployment
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: Containers가 요청된 CPU 또는 메모리의 일부만 사용하고 있습니다.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Deployment
    resource_type: Kubernetes Deployment
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: 노드에서 Pending, 비정상 또는 Terminating 상태로 멈춰 있고 여전히 유료
      노드 용량을 예약하고 있는 Kubernetes 포드입니다.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Fix Stuck Kubernetes Pod
    resource_type: Kubernetes Pod
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: 노드에서 Pending, 비정상 또는 Terminating 상태로 멈춰 있고 여전히 유료
      노드 용량을 예약하고 있는 Kubernetes 포드입니다.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Fix Stuck Kubernetes Pod
    resource_type: Kubernetes Pod
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: 노드에서 Pending, 비정상 또는 Terminating 상태로 멈춰 있고 여전히 유료
      노드 용량을 예약하고 있는 Kubernetes 포드입니다.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Fix Stuck Kubernetes Pod
    resource_type: Kubernetes Pod
  - category: Configure
    cloud_provider: OpenAI
    recommendation_description: 목표 적중률 미만으로 프롬프트 캐싱을 사용 중인 OpenAI API 키를 식별하고, 입력
      토큰 비용을 절감하기 위해 캐시 구성을 개선할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Optimize Prompt Caching
    resource_type: API Key
  - category: Configure
    cloud_provider: OpenAI
    recommendation_description: 우선순위 처리 비용이 높은 OpenAI API 키를 식별하고, 우선순위 프리미엄을 줄이기
      위해 지연 시간에 민감하지 않은 트래픽을 표준으로 이동할 것을 권장합니다.
    recommendation_prerequisites: ''
    recommendation_type: Reduce OpenAI Priority Processing
    resource_type: API Key
  headers:
  - filter_by: true
    id: category
    name: 권장 카테고리
  - filter_by: true
    id: cloud_provider
    name: 공급자
  - filter_by: true
    id: resource_type
    name: 리소스 유형
  - id: recommendation_type
    name: 권장 유형
  - id: recommendation_description
    name: 권장 내용
  - id: recommendation_prerequisites
    name: 권장 전제 조건
title: Cloud Cost Recommendations
---
## 개요 {#overview}

[Cloud Cost Recommendations][1]은 클라우드 리소스 및 AI/LLM API 사용을 최적화하여 클라우드 및 AI 지출을 줄이기 위한 권장 사항을 제공합니다. Datadog은 관측 가능성 데이터와 기본 공급자의 청구 데이터를 결합하여 고아 리소스, 레거시 리소스, 과도하게 프로비저닝된 클라우드 리소스 및 최적화되지 않은 AI 사용을 식별하고 권장 사항을 생성합니다.

권장 사항은 매일 실행되며, 새 권장 사항이 릴리스되는 즉시 계정에 자동으로 반영됩니다.

- **모든 리소스**에 대해 해당 리소스의 [클라우드 비용 메트릭][6]도 함께 수집됩니다.
- Kubernetes 및 EC2를 제외한 모든 **AWS 리소스**에 대해 [AWS CloudWatch][7]의 AWS 메트릭도 함께 수집됩니다.

{{< img src="cloud_cost/recommendations/cost_recommendations_1.png" alt="잠재적인 월간 및 연간 절감액을 보여주는 Cloud Cost Recommendations 페이지의 Overview 탭입니다." style="width:100%;" >}}

이 페이지에 표시되는 관측 가능성 메트릭 또는 비용 데이터와 함께 각 권장 사항 유형의 상세 로직을 확인할 수 있습니다.

권장 사항은 [Tag Pipelines][11]를 지원하므로 조직의 표준화된 태그를 사용하여 권장 사항을 필터링, 그룹화 및 분석할 수 있습니다. Tag Pipelines에 구성된 모든 태그 규칙은 권장 사항에 자동 적용되며 [정규화됩니다][12].

Datadog MCP Server의 [`cost_recommendations`][17] 도구를 사용하여 AI 에이전트에서 권장 사항을 쿼리할 수도 있습니다.

이러한 규칙 기반 권장 사항 외에 추가적인 절감 기회를 찾으려면 Bits Chat에서 [절감 분석][20]을 실행하세요. 필터 바에서 {{< ui >}}Optimize{{< /ui >}}를 클릭하여 필터에 지정된 범위를 분석합니다. Bits Chat은 해당 범위의 비용 및 사용량 데이터를 조사합니다. 그런 다음 각각 담당자, 예상 절감 범위 및 근거 자료가 포함된 절감 기회를 작성합니다. {{< ui >}}Ask Bits for new savings opportunities{{< /ui >}} 배너에서 절감 분석을 시작할 수도 있습니다.

## 권장 사항 범주 {#recommendation-categories}

다음은 사용 가능한 클라우드 비용 권장 사항 범주와 설명입니다.

| 권장 카테고리 | 설명 |
|----------|-------------|
| 종료 | 리소스가 사용되지 않거나 사용률이 매우 낮음을 나타내는 신호가 있는 리소스입니다. 비용 절감을 위해 해당 리소스를 종료하거나 삭제하는 것을 고려합니다. |
| 마이그레이션 | 사용률이 다소 낮거나 기타 비효율성이 있는 리소스입니다. 인스턴스 유형 또는 기타 파라미터 조정을 고려합니다. |
| 축소 | 사용률이 낮거나 과도하게 프로비저닝된 리소스입니다. 비용 절감을 위해 크기 또는 기타 파라미터 조정을 고려합니다. |
| 구매 | 온디맨드 요금이 발생하고 장기간 실행 중인 리소스입니다. 예약 인스턴스 또는 Savings Plan을 구매하면 리소스의 상각 비용을 줄일 수 있습니다. |
| 구성 | 용량을 변경하거나 리소스를 종료하지 않고도 비용을 줄일 수 있도록 설정 옵션을 조정할 수 있는 리소스입니다. |

## 전제 조건 {#prerequisites}

Cloud Cost 권장 사항을 받기 위해 필요한 요구 사항은 다음과 같습니다.

- 공급자 계정(원하는 모든 Cloud Cost 권장 사항에 필요)
- [AWS 통합 및 리소스 수집][3](AWS 권장 사항용)
- [Azure 통합 및 리소스 수집][8](Azure 권장 사항용)
- [GCP 통합 및 리소스 수집][10](GCP 권장 사항용)
- [OpenAI 통합][18](OpenAI 권장 사항용)
- [Anthropic 통합][19](Anthropic 권장 사항용)
- [Datadog Agent 통합][5](축소 권장 사항용)

## 설정 {#setup}

권장 사항을 받고자 하는 각 클라우드 계정에 대해 다음을 수행합니다.

1. [Cloud Cost Management][2]를 구성하여 청구 데이터를 Datadog으로 전송합니다.
   - Azure의 경우 청구 데이터를 수집하기 위해 App Registration 방식을 사용해야 합니다.
1. 권장 사항을 위해 [리소스 수집][3]을 활성화합니다.
   - AWS의 경우 [AWS 통합 타일][4]의 {{< ui >}}Resource Collection{{< /ui >}} 탭에서 리소스 수집을 활성화합니다.
   - Azure의 경우 적절한 통합을 사용하여 리소스 수집을 활성화합니다. 조직이 Datadog US3 사이트를 사용하는 경우 [Azure Native Integration][9]이 메트릭 수집을 통해 이를 자동으로 활성화합니다. 그 외 모든 사이트에서는 [Azure 통합 타일][8] 내에서 리소스 수집을 활성화해야 합니다.
   - GCP의 경우 [Google Cloud Platform 통합 타일][10]의 {{< ui >}}Resource Collection{{< /ui >}} 탭에서 리소스 수집을 활성화합니다.
1. [Datadog Agent][5]를 설치합니다(축소 권장 사항에 필요).

**참고**: Cloud Cost Recommendations는 고객의 USD 이외 통화로 된 청구도 지원합니다.

## 위험 및 작업 강도 {#risk-and-level-of-effort}

권장 사항에는 먼저 수행할 권장 사항의 우선순위를 정하는 데 도움이 되도록 **위험** 점수와 **작업 강도** 점수가 포함되어 있습니다. 두 점수 모두 {{< ui >}}Low{{< /ui >}}, {{< ui >}}Medium{{< /ui >}}, {{< ui >}}High{{< /ui >}} 척도를 사용합니다. 점수는 {{< ui >}}Active Recommendations{{< /ui >}} 표와 각 권장 사항 측면 패널의 {{< ui >}}Risk{{< /ui >}} 및 {{< ui >}}Effort{{< /ui >}} 열로 표시됩니다.

| 위험 | 설명 |
|--------|-------------|
| {{< ui >}}Low{{< /ui >}} | 안전하고 쉽게 되돌릴 수 있음: 데이터 손실 위험이 없거나 완전히 복구 가능하며, 리소스를 쉽게 다시 생성할 수 있고, 격리되어 있으며, 런타임에 영향이 없습니다. |
| {{< ui >}}Medium{{< /ui >}} | 복구 가능하지만 노력이 필요함: 스냅샷 또는 재프로비저닝을 통해 데이터나 리소스를 복원할 수 있으며, 영향 범위가 하나의 앱이나 워크로드로 제한되고, 짧은 중단만 발생합니다. |
| {{< ui >}}High{{< /ui >}} | 되돌리기 어렵거나 잘못될 경우 영향이 큼: 되돌릴 수 없는 데이터 손실, 다시 생성할 수 없는 리소스, 넓은 영향 범위 또는 라이브 워크로드가 가동 중지될 가능성이 있습니다. |


| 작업 강도 | 설명 |
|--------|-------------|
| {{< ui >}}Low{{< /ui >}} | 몇 분 안에 완료할 수 있는 빠른 변경 작업입니다. 일반적으로 단일 콘솔 토글 또는 API 호출로 가능하며 완전히 자동화할 수 있습니다. |
| {{< ui >}}Medium{{< /ui >}} | 몇 시간에서 며칠이 소요되는 중간 강도의 작업입니다. 어느 정도의 스크립팅, 테스트 또는 다른 팀과의 조정이 필요합니다. |
| {{< ui >}}High{{< /ui >}} | 몇 주가 소요되는 주요 작업입니다. 아키텍처 변경 또는 다중 팀 조정이 필요합니다.|

{{< ui >}}Risk{{< /ui >}} 및 {{< ui >}}Effort{{< /ui >}} 열을 사용하여 위험이 낮거나, 작업 강도가 낮거나, 둘 다에 해당하는 권장 사항의 우선순위를 지정하세요. 

## 권장 사항 상태 {#recommendation-statuses}

각 권장 사항에 상태를 할당하여 팀 전반의 비용 최적화 진행 상황을 추적할 수 있습니다. 권장 사항이 매일 다시 생성되더라도 상태는 유지됩니다. 동일한 권장 사항을 다시 분류할 필요가 없습니다.

Datadog Work Management에서 권장 사항을 추적하면 해당 상태가 작업 항목의 상태와 일치하며 타사 티켓팅 도구와 양방향으로 동기화될 수 있습니다. [권장 사항을 작업 항목으로 추적](#track-recommendations-as-work-items) 섹션을 참조하세요.

| 상태 | 설명 |
|--------|-------------|
| {{< ui >}}Open{{< /ui >}} | (기본값) 권장 사항이 아직 분류되지 않았습니다. |
| {{< ui >}}In Progress{{< /ui >}} | 해당 권장 사항을 처리하기 위한 작업이 진행 중입니다. |
| {{< ui >}}Completed{{< /ui >}} | 권장 액션이 취해졌거나 더 이상 관련이 없습니다. |
| {{< ui >}}Dismissed{{< /ui >}} | 권장 사항을 해제할 때 지정한 기간 동안 해당 권장 사항에 대한 작업 계획이 없습니다. |

### 상태별 권장 사항 필터링 {#filter-recommendations-by-status}

[{{< ui >}}Cloud Cost Recommendations{{< /ui >}}][1] 페이지 상단의 상태 탭을 사용하여 상태별로 목록을 필터링합니다. 사용 가능한 탭은 {{< ui >}}Open{{< /ui >}}, {{< ui >}}In Progress{{< /ui >}}, {{< ui >}}Completed{{< /ui >}}, {{< ui >}}Dismissed{{< /ui >}}입니다. 각 탭에는 해당 상태의 권장 사항에 대한 총 예상 절감액이 표시됩니다.

### 상태별 절감액 추적 {#track-savings-by-status}

각 상태 탭에는 해당 상태의 권장 사항에 대한 총 예상 절감액이 표시됩니다.

- {{< ui >}}Open{{< /ui >}}: 아직 분류되지 않은 권장 사항의 잠재 절감액.
- {{< ui >}}In Progress{{< /ui >}}: 작업이 진행 중인 권장 사항의 예상 절감액.
- {{< ui >}}Completed{{< /ui >}}: 권장 액션이 취해진 권장 사항의 실현 절감액.
- {{< ui >}}Dismissed{{< /ui >}}: 해제된 권장 사항의 예상 절감액.

### 권장 사항 상태 변경 {#change-a-recommendation-status}

다음 세 가지 방법으로 권장 사항 상태를 변경할 수 있습니다.

- **대량 업데이트**: {{< ui >}}Active Recommendations{{< /ui >}} 목록에서 하나 이상의 권장 사항을 선택한 후 표 위의 도구 모음에서 상태를 선택하여 선택한 모든 권장 사항에 적용합니다.
- **표에서 변경**: {{< ui >}}Status{{< /ui >}} 열의 상태 드롭다운을 사용하여 권장 사항 목록에서 직접 새 상태를 선택합니다.
- **사이드 패널에서 변경**: 권장 사항을 클릭하여 사이드 패널을 연 후 상태 드롭다운을 사용하여 새 상태를 선택합니다.

## 권장 사항 액션 수행 {#recommendation-action-taking}

다음 옵션을 사용하여 권장 사항에 대한 조치를 취하고 비용을 절감하며 최적화합니다.

- **Work Management**: 작업 항목 및 타사 티켓으로 권장 사항을 추적합니다. [권장 사항을 작업 항목으로 추적](#track-recommendations-as-work-items) 섹션을 참조하세요.
- **[Bits Code][14] 코드 수정**: 해당하는 S3 및 DynamoDB 권장 사항과 Kubernetes Deployment 축소 권장 사항에 대해 코드 수정 기능을 사용할 수 있습니다. 이 경우 Bits Code는 Terraform 또는 Helm 차트에서 클라우드 리소스 변경 및 비용 최적화를 구현하기 위한 프로덕션 준비 완료 Pull Request를 생성합니다. 이 기능을 사용하려면 [Bits Code를 설정][13]합니다.
- **Copy Fix Prompt**: 수정 프롬프트가 제공되는 권장 사항의 경우, 권장 사항 측면 패널에서 {{< ui >}}Copy Fix Prompt{{< /ui >}}를 클릭합니다. 그러면 권장 사항, 영향을 받는 리소스 및 제안된 변경 사항을 설명하는 즉시 사용 가능한 프롬프트가 클립보드에 복사됩니다. Grok Build, GitHub Copilot 또는 Claude Code와 같이 이미 사용 중인 AI 코딩 에이전트에 프롬프트를 붙여넣습니다. 그러면 에이전트가 리포지토리에서 변경 사항을 구현할 수 있습니다. 이는 더 제한된 권장 사항 유형에 대해 자동으로 풀 요청을 여는 [Bits Code][14]와는 다릅니다. 추가 설정이 필요하지 않습니다.
- **[Bits Chat의 절감 분석][20]**: 필터 바에서 {{< ui >}}Optimize{{< /ui >}}을 클릭하면 Bits Chat이 필터링된 범위에서 비용 절감 기회를 찾습니다. Bits Chat은 각 담당 팀이 조치를 취할 수 있도록 Work Management 작업 항목이나 Notebooks를 생성할 수 있습니다.
- **원클릭 Workflow Automation 액션**: 제한된 권장 사항 집합에 대해 액션을 사용할 수 있으며, 사용자는 {{< ui >}}Delete EBS Volume{{< /ui >}}를 클릭하는 것과 같은 권장 액션을 Cloud Cost Management 내에서 직접 실행할 수 있습니다.
- **[비용 최적화 자동화][15]**: 반복 일정에 따라 권장 사항에 지속적으로 조치를 수행하는 자동화를 설정합니다. 자동화는 특정 계정, 리전 및 태그 범위에 적용되며, 사전 액션 스냅샷과 Slack 또는 Microsoft Teams를 통한 선택적 인적 승인 등의 안전 장치를 포함합니다.
- **[Notifications][16]**: 조치를 취하지 않고 일치하는 권장 사항에 대한 반복적인 Slack 또는 Microsoft Teams 요약을 보내는 알림 규칙을 설정합니다.
- **해제**: 권장 사항 사이드 패널에서 {{< ui >}}Dismiss{{< /ui >}}를 사용하여 선택한 기간 동안 권장 사항을 숨기고 사유를 제공할 수 있습니다. 해제된 권장 사항은 {{< ui >}}Dismissed{{< /ui >}} 탭으로 이동합니다.

## 권장 사항을 작업 항목으로 추적 {#track-recommendations-as-work-items}

[Datadog Work Management][21]에서 권장 사항을 추적하여 수정 작업을 할당하고 완료될 때까지 진행 상황을 확인하세요. 각 추적된 권장 사항에는 고유한 작업 항목이 있으며, 완료된 항목은 {{< ui >}}Completed{{< /ui >}} 탭 아래에 실현된 절감액으로 표시됩니다. Jira, Linear 또는 ServiceNow 티켓과 같은 타사 티켓을 작업 항목에 추가할 수도 있습니다. 팀은 이미 사용 중인 도구에서 작업할 수 있습니다. 지원되는 도구와 설정은 Work Management Notifications and Integrations 페이지의 [타사 티켓][24] 섹션을 참조하세요.

권장 사항의 상태는 항상 작업 항목의 상태와 일치합니다. 권장 사항의 상태를 변경하거나 권장 사항을 무시하면 Datadog이 작업 항목을 업데이트하며, 그 반대의 경우도 마찬가지입니다.

작업 항목의 타사 티켓이 상태에 대해 [양방향 동기화][24]가 활성화된 통합 템플릿을 사용하는 경우, 해당 도구의 변경 사항도 권장 사항의 작업 항목 및 상태를 업데이트합니다.

### 단일 권장 사항 추적 {#track-a-single-recommendation}

1. 권장 사항을 클릭하여 측면 패널을 엽니다.
1. 권장 사항에 티켓이 없는 경우 {{< ui >}}Add Jira Issue{{< /ui >}} (Jira 통합이 설정된 경우 사용 가능) 또는 {{< ui >}}Create Work Item{{< /ui >}}을 {{< ui >}}Next Steps{{< /ui >}} 섹션에서 클릭합니다. 다른 티켓팅 도구의 경우, 해당 버튼 옆의 화살표를 클릭하고 {{< ui >}}Add Linear Issue{{< /ui >}}와 같은 옵션을 선택합니다.
1. 양식에서 {{< ui >}}Create New{{< /ui >}} 탭을 사용하여 작업 항목 또는 티켓을 생성합니다. 타사 티켓의 경우, 대신 {{< ui >}}Add to Existing{{< /ui >}} 탭에서 기존 티켓을 연결할 수 있습니다.

권장 사항에 티켓이 있으면 {{< ui >}}Next Steps{{< /ui >}} 섹션의 버튼에 `Work Item: <KEY>` 또는 Jira 이슈 키와 같이 해당 티켓이 표시됩니다. 버튼을 클릭하여 티켓을 엽니다. 권장 사항의 모든 티켓을 보려면 버튼 옆의 화살표를 클릭합니다. 메뉴에는 권장 사항의 티켓이 나열되며, 그 뒤에 아직 티켓이 없는 각 도구에 티켓을 추가하는 옵션이 표시됩니다.

이 메뉴에서 Jira 또는 Linear 이슈의 연결을 해제할 수 있습니다. ServiceNow의 경우:

- ServiceNow 티켓은 연결을 해제할 수 없습니다.
- 기존 Incidents만 연결할 수 있습니다.
- 새 ServiceNow 티켓은 Incidents이며, Work Management 프로젝트가 작업 항목을 Security Incident Response로 보내는 경우에는 Security Incidents입니다.

### 권장 사항을 대량으로 추적 {#track-recommendations-in-bulk}

1. 표에서 추적할 권장 사항을 선택합니다.
1. 표 위의 툴바에서 {{< ui >}}Create Work Item{{< /ui >}} 또는 {{< ui >}}Add Jira Issue{{< /ui >}}과 같은 티켓팅 도구 옵션을 클릭합니다.
1. 양식에서 작업 항목에 대한 Work Management {{< ui >}}Project{{< /ui >}}를 선택합니다. 타사 티켓의 경우 {{< ui >}}Create New{{< /ui >}} 탭에서 티켓을 생성하거나 {{< ui >}}Add to Existing{{< /ui >}} 탭에서 기존 티켓을 연결합니다.

Datadog은 선택한 권장 사항을 그룹화하는 상위 작업 항목을 생성하며, 각 권장 사항마다 하나의 하위 작업 항목이 생성됩니다. Datadog은 타사 티켓을 상위 작업 항목에만 첨부합니다. 권장 사항에 이미 작업 항목이 있는 경우, Datadog은 해당 작업 항목을 새 상위 항목 아래로 이동하고 선택한 프로젝트로 옮깁니다.

**참고**: 상위 작업 항목을 완료해도 하위 작업 항목이 자동으로 완료되지는 않습니다.

### 연결된 티켓 보기 {#view-linked-tickets}

- **{{< ui >}}Link{{< /ui >}} 열**: 표의 {{< ui >}}Link{{< /ui >}} 열에는 각 권장 사항 및 해당 상위 작업 항목에 연결된 타사 티켓이 표시됩니다. 각 도구는 Jira 로고와 같이 해당 로고로 표시됩니다. 권장 사항에 동일한 도구의 티켓이 여러 개 있는 경우 해당 도구의 로고를 클릭하여 목록을 확인합니다.
- **측면 패널**: {{< ui >}}Next Steps{{< /ui >}} 섹션의 버튼 옆에 있는 메뉴에는 권장 사항 자체의 티켓이 나열되며, 그 다음에는 `Parent: <KEY>`로 레이블이 지정된 상위 항목의 티켓이 나열됩니다.

연결된 티켓별로 권장 사항을 필터링하려면 {{< ui >}}+ Filter{{< /ui >}}을 클릭하고 `work item`, `jira`, `linear` 또는 `servicenow`를 검색하여 사용 가능한 필터를 확인합니다.

## 권장 사항 및 리소스 설명 {#recommendation-and-resource-descriptions}

{{< multifilter-search >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/recommendations
[2]: /ko/cloud_cost_management/setup/aws/#setup
[3]: /ko/integrations/amazon_web_services/#resource-collection
[4]: https://app.datadoghq.com/integrations/aws
[5]: /ko/agent/
[6]: /ko/cloud_cost_management/container_cost_allocation/?tab=aws#cost-metrics
[7]: /ko/integrations/amazon_s3_storage_lens/
[8]: https://app.datadoghq.com/integrations/azure
[9]: /ko/integrations/azure/
[10]: https://app.datadoghq.com/integrations/gcp
[11]: /ko/cloud_cost_management/allocation/tag_pipelines/
[12]: /ko/cloud_cost_management/tags/#how-tags-are-normalized
[13]: /ko/bits_ai/bits_code/setup
[14]: /ko/bits_ai/bits_code/
[15]: /ko/cloud_cost_management/recommendations/cost_optimization_automation/
[16]: /ko/cloud_cost_management/recommendations/notifications/
[17]: /ko/mcp_server/tools/#cost_recommendations
[18]: /ko/cloud_cost_management/setup/saas_costs/?tab=openai#configure-your-saas-accounts
[19]: /ko/cloud_cost_management/setup/saas_costs/?tab=anthropic#configure-your-saas-accounts
[20]: /ko/cloud_cost_management/cloud_cost_skill/#savings-analysis
[21]: /ko/incident_response/work_management/
[24]: /ko/incident_response/work_management/notifications_integrations/#third-party-tickets