---
title: Cloud Cost Recommendations
description: Learn how to reduce the spending of your organization's cloud resources with Cost Recommendations.
aliases:
    - /cloud_cost_management/recommendations/savings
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
further_reading:
  - link: "/cloud_cost_management/"
    tag: "Documentation"
    text: "Learn about Cloud Cost Management"
  - link: "/cloud_cost_management/cloud_cost_skill/#savings-analysis"
    tag: "Documentation"
    text: "Find savings opportunities with the Cloud Cost skill in Bits Chat"
  - link: "/incident_response/work_management/"
    tag: "Documentation"
    text: "Learn about Work Management"
  - link: "/integrations/guide/aws-integration-and-cloudwatch-faq/"
    tag: "Documentation"
    text: "AWS Integration and CloudWatch FAQ"
  - link: "https://www.datadoghq.com/blog/finops-at-datadog/"
    tag: "Blog"
    text: "How we've created a successful FinOps practice at Datadog"
  - link: "https://www.datadoghq.com/blog/cloud-cost-recommendations/"
    tag: "Blog"
    text: "Eliminate cloud waste across AWS, Azure, and Google Cloud with Cloud Cost Recommendations"


multifiltersearch:
  # "id" must match the corresponding key in the "data" object
  headers:
    - name: Recommendation Category
      id: category
      filter_by: true
    - name: Provider
      id: cloud_provider
      filter_by: true
    - name: Resource Type
      id: resource_type
      filter_by: true
    - name: Recommendation Type
      id: recommendation_type
    - name: Recommendation Description
      id: recommendation_description
    - name: Recommendation Prerequisites
      id: recommendation_prerequisites
    - name: Copy Fix Prompt
      id: copy_fix_prompt
      filter_by: true
    - name: Fix with Bits
      id: fix_with_bits
      filter_by: true
  data:
    - category: Configure
      cloud_provider: Anthropic
      resource_type: API Key
      recommendation_type: Enable Prompt Caching
      recommendation_description: Identifies Anthropic API keys with no prompt caching usage and recommends enabling prompt caching to reduce input token costs.
      recommendation_prerequisites: ""
      copy_fix_prompt: "No"
      fix_with_bits: "No"
    - category: Configure
      cloud_provider: Anthropic
      resource_type: API Key
      recommendation_type: Optimize Prompt Caching
      recommendation_description: Identifies Anthropic API keys already using prompt caching below the target hit rate and recommends improving cache configuration to reduce input token costs.
      recommendation_prerequisites: ""
      copy_fix_prompt: "No"
      fix_with_bits: "No"
    - category: Configure
      cloud_provider: Anthropic
      resource_type: Enterprise User
      recommendation_type: Reduce Top-Tier Model Usage
      recommendation_description: Identifies Enterprise Users where spend is concentrated on the most expensive models and recommends using a lower-cost model.
      recommendation_prerequisites: ""
      copy_fix_prompt: "No"
      fix_with_bits: "No"
    - category: Downsize
      cloud_provider: AWS
      resource_type: Auto Scaling Group
      recommendation_type: Downsize Auto Scaling Group
      recommendation_description: Auto Scaling groups with non-containerized workloads that have low CPU and memory usage and can be downsized by adjusting their scaling strategies.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: AWS
      resource_type: Auto Scaling Group
      recommendation_type: Migrate ASG Legacy Instances
      recommendation_description: An Auto Scaling group that includes legacy instance types.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: AWS
      resource_type: Auto Scaling Group
      recommendation_type: Reduce Minimum Capacity
      recommendation_description: An Auto Scaling group with a minimum capacity of instances that can be reduced.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: CloudTrail Trail
      recommendation_type: Delete Unnecessary CloudTrail Trails
      recommendation_description: CloudTrail trails with paid events can be deleted to reduce costs.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: DynamoDB Table
      recommendation_type: Delete DynamoDB Global Secondary Index
      recommendation_description: A DynamoDB table's Global Secondary Index (GSI) has 0 consumed reads.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: DynamoDB Table
      recommendation_type: Delete Extra DynamoDB On-Demand Backups
      recommendation_description: A DynamoDB table has charges for more than 2 on-demand backups.
      recommendation_prerequisites: ""
      copy_fix_prompt: "No"
      fix_with_bits: "No"
    - category: Terminate
      cloud_provider: AWS
      resource_type: DynamoDB Table
      recommendation_type: Delete Unused DynamoDB Table
      recommendation_description: A DynamoDB table has 0 consumed reads and 0 consumed non-replica writes.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: AWS
      resource_type: DynamoDB Table
      recommendation_type: Downsize DynamoDB Capacity
      recommendation_description: A provisioned DynamoDB table using less than 80% of its read and write capacity more than 80% of the time.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: AWS
      resource_type: DynamoDB Table
      recommendation_type: Migrate DynamoDB to Infrequent Access Table Class
      recommendation_description: Migrating to the Infrequent Access (IA) table class offers more potential savings from storage rates compared to the additional costs from capacity rates.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: AWS
      resource_type: DynamoDB Table
      recommendation_type: Migrate DynamoDB to On-Demand Capacity Mode
      recommendation_description: A provisioned DynamoDB table has an hourly read and write capacity consumption below 18% at least once in the last two weeks.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: AWS
      resource_type: DynamoDB Table
      recommendation_type: Migrate DynamoDB to Provisioned Capacity Mode
      recommendation_description: An on-demand DynamoDB table has an hourly read and write capacity consumption that is always greater than 18%.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: AWS
      resource_type: DynamoDB Table
      recommendation_type: Migrate DynamoDB to Standard Table Class
      recommendation_description: Migrating to the Standard table class offers potential savings from capacity rates compared to the additional costs from storage rates, or it uses the Standard table class' free tier for storage.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: EBS Snapshot
      recommendation_type: Delete Old EBS Snapshots
      recommendation_description: EBS Snapshots that are at least 90 days old and can be deleted.
      recommendation_prerequisites: ""
      copy_fix_prompt: "No"
      fix_with_bits: "No"
    - category: Terminate
      cloud_provider: AWS
      resource_type: EBS Volume
      recommendation_type: Delete Unattached EBS Volume
      recommendation_description: Volume that is not attached to an EC2 instance.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: EBS Volume
      recommendation_type: Delete Unused EBS Volume
      recommendation_description: Volume that has no read or write activity.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: AWS
      resource_type: EBS Volume
      recommendation_type: Downsize EBS Volume Provisioned IOPS
      recommendation_description: An EBS volume using less than 80% of the provisioned IOPS for reads and writes.
      recommendation_prerequisites: '[Amazon EC2 integration](/integrations/amazon_ec2/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: AWS
      resource_type: EBS Volume
      recommendation_type: Downsize EBS Volume Provisioned Throughput
      recommendation_description: An EBS volume using less than the configured threshold of the provisioned throughput for reads and writes.
      recommendation_prerequisites: '[Amazon EC2 integration](/integrations/amazon_ec2/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: AWS
      resource_type: EBS Volume
      recommendation_type: Downsize EBS Volume Storage Capacity
      recommendation_description: An EBS volume with less than 20% of its storage capacity used.
      recommendation_prerequisites: '[Amazon EC2 integration](/integrations/amazon_ec2/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: AWS
      resource_type: EBS Volume
      recommendation_type: Migrate EBS Volume from GP2 to GP3
      recommendation_description: EBS volumes that are GP2 and can be upgraded to GP3 for cost reduction and performance improvement.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: AWS
      resource_type: EBS Volume
      recommendation_type: Migrate EBS Volume from IO1 to GP3
      recommendation_description: EBS volumes that are IO1 and can be upgraded to GP3 for cost reduction and performance improvement.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: Elastic IP
      recommendation_type: Release Idle Elastic IP
      recommendation_description: Elastic IP addresses with idle charges in your AWS cost and usage report.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Downsize
      cloud_provider: AWS
      resource_type: EC2 Instance
      recommendation_type: Downsize EC2 Instance
      recommendation_description: EC2 instances with CPU and memory utilization less than the available resources of the next smallest instance in the family. Without the Datadog Agent, this recommendation is generated using CloudWatch metrics.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: AWS
      resource_type: EC2 Instance
      recommendation_type: Migrate EC2 Instance
      recommendation_description: EC2 Instances of a previous generation that can be upgraded to a newer instance type.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: AWS
      resource_type: EC2 Instance
      recommendation_type: Migrate EC2 Instance to Graviton Type
      recommendation_description: EC2 Instances that can be migrated to an equivalent Graviton instance type.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: EC2 Instance
      recommendation_type: Terminate EC2 Instance with Stuck Node
      recommendation_description: EC2 instances hosting Kubernetes nodes that are stuck in the pending phase, indicating the node is not functioning properly.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "No"
      fix_with_bits: "No"
    - category: Terminate
      cloud_provider: AWS
      resource_type: EC2 Instance
      recommendation_type: Terminate Unused EC2 Instance
      recommendation_description: EC2 instances with CPU and memory utilization under a customizable threshold. Without the Datadog Agent, this recommendation is generated using CloudWatch metrics.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: ECR Repository
      recommendation_type: Delete ECR Repository
      recommendation_description: ECR repository with no pull activity that can be deleted to reduce costs.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: AWS
      resource_type: ECS Task Definition
      recommendation_type: Downsize ECS Task Size
      recommendation_description: An ECS task using less than 50% of its requested CPU or memory.
      recommendation_prerequisites: '[Container Monitoring](/containers/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: ElastiCache Cluster
      recommendation_type: Delete Unused ElastiCache Cluster
      recommendation_description: An ElastiCache Redis cluster with no cache hits and no replication or a Memcached cluster with no cache hits.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: OpenSearch Domain
      recommendation_type: Delete Unused OpenSearch Domain
      recommendation_description: OpenSearch domain with no request activity.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: Classic Load Balancer
      recommendation_type: Delete Unused Classic Load Balancer
      recommendation_description: Classic Elastic Load Balancer with no active connections that is not attached to an EC2 instance.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: Load Balancer
      recommendation_type: Delete Application Load Balancer
      recommendation_description: An application load balancer with no traffic being processed.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: Load Balancer
      recommendation_type: Delete Network Load Balancer
      recommendation_description: A network load balancer with 0 processed bytes.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: AWS
      resource_type: Lambda
      recommendation_type: Downsize Lambda Provisioned Concurrency
      recommendation_description: AWS Lambda function with over-allocated provisioned concurrency.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: AWS
      resource_type: CloudWatch Log Group
      recommendation_type: Set CloudWatch Logs Retention Policy
      recommendation_description: Reduce CloudWatch Logs storage costs by setting appropriate retention policies.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: MQ Broker
      recommendation_type: Delete Unused MQ Broker
      recommendation_description: An MQ broker with 0 connections.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: RDS Instance
      recommendation_type: Delete Unused RDS Instance
      recommendation_description: RDS instance with no client connections and no replica lag.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: AWS
      resource_type: RDS Instance
      recommendation_type: Downsize RDS Instance
      recommendation_description: RDS instances that AWS Compute Optimizer suggests downsizing to a smaller instance type.
      recommendation_prerequisites: '[AWS Cost Optimization Hub permissions](/cloud_cost_management/setup/aws/#permissions-for-aws-cost-optimization-hub-recommendations)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: AWS
      resource_type: RDS Instance
      recommendation_type: Downsize RDS Instance Provisioned IOPS
      recommendation_description: RDS instances using less than 80% of provisioned IOPS over the past two weeks. Not applicable to Amazon Aurora instances, which do not have a configurable provisioned IOPS setting.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: AWS
      resource_type: RDS Instance
      recommendation_type: Migrate RDS Instance Engine
      recommendation_description: An RDS running an engine version that is no longer supported and incurring [extended support charges](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/extended-support-charges.html).
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: AWS
      resource_type: RDS Instance
      recommendation_type: Migrate RDS Instance to Graviton
      recommendation_description: RDS Instances that can be migrated to an equivalent Graviton instance type.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: Redshift Cluster
      recommendation_type: Delete Redshift Cluster
      recommendation_description: Redshift cluster with 0 database connections.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: AWS
      resource_type: S3 Bucket
      recommendation_type: Clean up old versions to reduce storage costs
      recommendation_description: A bucket with versioning enabled has significant storage costs from old object versions.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: S3 Bucket
      recommendation_type: Delete S3 Bucket
      recommendation_description: An S3 bucket with minimal storage costs and no meaningful object API usage (Get, Put, Copy, Head, or multipart upload activity).
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: S3 Bucket
      recommendation_type: Delete S3 noncurrent version objects
      recommendation_description: A standard S3 bucket without a noncurrent version expiration lifecycle and that does not serve a website contains noncurrent version storage bytes older than 30 days.
      recommendation_prerequisites: '[Storage Lens](/integrations/amazon_s3_storage_lens/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: S3 Bucket
      recommendation_type: Delete abandoned S3 multipart uploads
      recommendation_description: S3 buckets with incomplete multipart uploads older than 7 days that are consuming storage space.
      recommendation_prerequisites: '[Storage Lens](/integrations/amazon_s3_storage_lens/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: AWS
      resource_type: S3 Bucket
      recommendation_type: Reduce small file count to reduce storage costs
      recommendation_description: A bucket has a significant percentage of small files in infrequent access storage classes, increasing storage costs due to minimum billing size.
      recommendation_prerequisites: ""
      copy_fix_prompt: "No"
      fix_with_bits: "No"
    - category: Migrate
      cloud_provider: AWS
      resource_type: S3 Bucket
      recommendation_type: Transition S3 IA and Glacier objects to Intelligent-Tiering
      recommendation_description: A bucket has large early deletion charges.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: AWS
      resource_type: S3 Bucket
      recommendation_type: Transition S3 Standard objects to Intelligent Tiering
      recommendation_description: A bucket's costs are almost entirely in per-GB standard storage, but GET requests indicate few objects are accessed.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: AWS
      resource_type: S3 Bucket
      recommendation_type: Transition S3 objects to Infrequent Access by Prefix
      recommendation_description: A bucket prefix's costs are almost entirely in per-GB standard storage, but GET requests indicate few objects in the prefix are accessed.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: AWS
      resource_type: S3 Bucket
      recommendation_type: Transition old Standard-class data
      recommendation_description: A bucket prefix has old Standard-class data with no lifecycle transition rule to move it to cheaper storage.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: SageMaker Endpoint
      recommendation_type: Delete Idle SageMaker Endpoint
      recommendation_description: A SageMaker endpoint with zero invocations.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Downsize
      cloud_provider: AWS
      resource_type: SageMaker Endpoint
      recommendation_type: Downsize SageMaker Endpoint
      recommendation_description: SageMaker real-time inference endpoints with CPU and memory utilization that fits within the resources of the next smallest instance in the family. Endpoints using GPU or accelerator instances, or managed scaling, are excluded.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Configure
      cloud_provider: AWS
      resource_type: SageMaker Training Job
      recommendation_type: Enable SageMaker Managed Spot Training
      recommendation_description: SageMaker training jobs that can use managed spot training to reduce costs when the training scripts support checkpointing.
      recommendation_prerequisites: ""
      copy_fix_prompt: "No"
      fix_with_bits: "No"
    - category: Terminate
      cloud_provider: AWS
      resource_type: VPC NAT Gateway
      recommendation_type: Delete Unused NAT Gateway
      recommendation_description: A NAT Gateway that has no bytes sent through it.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: AWS
      resource_type: VPC NAT Gateway
      recommendation_type: Reduce NAT Gateway Cross-Zone Transfers
      recommendation_description: Resources that need a NAT gateway should use one that is in the same availability zone, or they can incur unnecessary cross-zone transfer charges.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: AWS
      resource_type: VPC NAT Gateway
      recommendation_type: Reduce NAT Gateway Within-VPC Transfers
      recommendation_description: Resources in the same VPC should avoid communicating with each other through a NAT gateway because that incurs unnecessary NAT gateway processing charges.
      recommendation_prerequisites: '[NPM](/network_monitoring/performance/setup/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: AKS Cluster
      recommendation_type: Delete AKS Cluster
      recommendation_description: An AKS cluster with less than 5% CPU usage.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: Azure
      resource_type: AKS Cluster
      recommendation_type: Downsize AKS Node Pool
      recommendation_description: Identifies AKS node pools with GPUs where pods requested only part of the GPU capacity, even on their busiest day, and recommends running fewer nodes.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: App Service Plan
      recommendation_type: Delete Empty Azure App Service Plan
      recommendation_description: Identifies dedicated Azure App Service Plans that have hosted no apps for at least two weeks, and recommends deleting them.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: App Service Plan
      recommendation_type: Delete Idle Azure Functions Premium Plan
      recommendation_description: Identifies Azure Functions Premium plans with no function executions or HTTP requests, and recommends deleting the plan and its function apps.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: App Service Plan
      recommendation_type: Delete Unused App Service Plan
      recommendation_description: App Service Plans with no deployed apps that Azure Advisor recommends deleting.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: Azure
      resource_type: App Service Plan
      recommendation_type: Downsize App Service Plan
      recommendation_description: Identifies App Service Plans whose peak CPU and memory would stay low on the next smaller size, and recommends moving them to it to cut on-demand plan charges.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: Azure
      resource_type: App Service Plan
      recommendation_type: Upgrade Azure App Service Plan
      recommendation_description: Identifies App Service Plans on Standard or Premium v2 sizes where a Premium v3 size with at least the same vCPU and memory costs less, and recommends upgrading them.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: Azure
      resource_type: Managed Disk Snapshot
      recommendation_type: Migrate Disk Snapshot to Standard Storage
      recommendation_description: Snapshot is stored on Premium storage. Migrating to Standard storage reduces cost by 60% with no change in data durability.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Downsize
      cloud_provider: Azure
      resource_type: Container App
      recommendation_type: Downsize Container App
      recommendation_description: A Container App has higher than necessary minimum replicas.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: Container App
      recommendation_type: Scale to Zero Azure Container App Replicas
      recommendation_description: An Azure Container App has no requests in the configured lookback period.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: Container Registry
      recommendation_type: Delete Container Registry
      recommendation_description: A Container Registry that has never received successful pulls.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: Azure
      resource_type: Cosmos DB Account
      recommendation_type: Downsize Cosmos DB Throughput
      recommendation_description: Identifies Cosmos DB accounts with containers whose peak request unit consumption fits within less provisioned throughput, and recommends lowering their manual throughput to cut on-demand charges.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Configure
      cloud_provider: Azure
      resource_type: Microsoft Fabric Capacity
      recommendation_type: Pause Idle Microsoft Fabric Capacity
      recommendation_description: Identifies active Microsoft Fabric capacities whose billed compute mostly goes unused, and recommends pausing them when no workload needs them.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Configure
      cloud_provider: Azure
      resource_type: Foundry Account
      recommendation_type: Optimize Prompt Caching
      recommendation_description: Identifies Azure Foundry accounts already using prompt caching below the target hit rate and recommends improving cache configuration to reduce input token costs.
      recommendation_prerequisites: ""
      copy_fix_prompt: "No"
      fix_with_bits: "No"
    - category: Terminate
      cloud_provider: Azure
      resource_type: Data Explorer Cluster
      recommendation_type: Terminate Unused Stopped Data Explorer Cluster
      recommendation_description: A cluster is considered unused and stopped if it has been stopped for at least 60 days. The recommendation is to delete the cluster to reduce cost.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Terminate
      cloud_provider: Azure
      resource_type: Load Balancer
      recommendation_type: Delete Load Balancer
      recommendation_description: Load Balancer with 0 bytes transferred.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: Log Analytics Workspace
      recommendation_type: Delete Idle Log Analytics Workspace
      recommendation_description: Identifies Log Analytics workspaces with no billed data volume, ingested data, or user queries that still incur retention charges, and recommends deleting them.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Migrate
      cloud_provider: Azure
      resource_type: Log Analytics Workspace
      recommendation_type: Move Log Analytics Tables to the Basic Plan
      recommendation_description: Identifies Log Analytics workspaces that ingest all their logs into the Analytics plan and recommends moving rarely queried tables to the lower-cost Basic plan.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Terminate
      cloud_provider: Azure
      resource_type: Managed Disk
      recommendation_type: Delete Managed Disk of Deallocated VM
      recommendation_description: Identifies managed disks of VMs that stayed deallocated, which still bill for storage, and recommends deleting the VM with its disks or the data disk.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: Managed Disk
      recommendation_type: Delete Unattached Managed Disk
      recommendation_description: Managed disk is unattached and can be deleted.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: Managed Disk
      recommendation_type: Delete Unused Managed Disk
      recommendation_description: Managed disk with no read/write operations, which can be deleted.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: Azure
      resource_type: Managed Disk
      recommendation_type: Downsize Managed Disk IOPS
      recommendation_description: Managed disk using less than the configured threshold of provisioned IOPS.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: Azure
      resource_type: Managed Disk
      recommendation_type: Downsize Managed Disk Throughput
      recommendation_description: Managed disk using less than the configured threshold of provisioned throughput.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: Azure
      resource_type: Managed Disk
      recommendation_type: Migrate Managed Disk from Premium SSD to Premium SSD v2
      recommendation_description: Identifies attached Premium SSD data disks that would cost less as Premium SSD v2 provisioned for their measured peak IOPS and throughput, and recommends converting them.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: Azure
      resource_type: Managed Disk
      recommendation_type: Migrate Managed Disk from Premium SSD to Standard SSD
      recommendation_description: Identifies attached Premium SSD disks whose measured peak IOPS and throughput fit within Standard SSD limits, and recommends migrating them to Standard SSD.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: MySQL Database
      recommendation_type: Delete Database for MySQL
      recommendation_description: Database server with no connections, which can be terminated.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: Azure
      resource_type: MySQL Database
      recommendation_type: Downsize Database for MySQL Compute
      recommendation_description: Identifies Azure Database for MySQL flexible servers whose peak CPU, memory, connections, and IOPS would stay low on fewer vCores, and recommends scaling compute down.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: Azure Application Gateway
      recommendation_type: Delete Idle Azure Application Gateway
      recommendation_description: Identifies Azure Application Gateways that served no requests over the lookback, and recommends deleting them.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: Azure Firewall
      recommendation_type: Delete Idle Azure Firewall
      recommendation_description: Identifies Azure Firewalls that processed no data and had no allowed network or application rule hits over the lookback, and recommends deleting them.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Terminate
      cloud_provider: Azure
      resource_type: Azure NAT Gateway
      recommendation_type: Delete NAT Gateway
      recommendation_description: Identifies Azure NAT Gateways that processed no data over the lookback, and recommends deleting them.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Terminate
      cloud_provider: Azure
      resource_type: Database for PostgreSQL
      recommendation_type: Delete Database for PostgreSQL
      recommendation_description: Azure Database for PostgreSQL server with no connections, which can be terminated.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: Azure
      resource_type: Database for PostgreSQL
      recommendation_type: Downsize Database for PostgreSQL Compute
      recommendation_description: Identifies Azure Database for PostgreSQL flexible servers whose peak CPU, memory, connections, and IOPS would stay low on fewer vCores, and recommends scaling compute down.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: Azure Managed Redis
      recommendation_type: Delete Azure Managed Redis
      recommendation_description: Azure Managed Redis cache with no get or set operations.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: SQL Server Database
      recommendation_type: Delete SQL Server Database
      recommendation_description: SQL Server Database with no successful connections and very minimal CPU, which can be terminated.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: Azure
      resource_type: SQL Server Database
      recommendation_type: Downsize SQL Server Database DTU
      recommendation_description: SQL Server database with low DTU usage that can be downsized.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: Azure
      resource_type: SQL Server Database
      recommendation_type: Downsize SQL Server Database Storage
      recommendation_description: SQL Server Database using less than 20% of provisioned storage capacity.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: Azure
      resource_type: SQL Server Database
      recommendation_type: Downsize SQL Server Database vCores
      recommendation_description: Identifies provisioned vCore SQL Server Databases whose peak CPU, workers, log write and data IO would stay low on fewer vCores, and recommends downsizing them to cut on-demand compute and SQL license charges.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Configure
      cloud_provider: Azure
      resource_type: SQL Server Database
      recommendation_type: Enable Auto-Pause on Serverless SQL Server Database
      recommendation_description: Identifies serverless SQL Server Databases with auto-pause disabled that sat idle for long stretches, and recommends enabling auto-pause so compute stops billing while they are idle.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: SQL Elastic Pool
      recommendation_type: Delete Empty Azure SQL Elastic Pool
      recommendation_description: Identifies Azure SQL elastic pools that have held no databases for at least two weeks, and recommends deleting them.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Downsize
      cloud_provider: Azure
      resource_type: SQL Elastic Pool
      recommendation_type: Downsize Azure SQL Elastic Pool
      recommendation_description: Identifies Azure SQL elastic pools whose peak utilization would stay low on a smaller size, and recommends downsizing them, at most two sizes at a time, to cut on-demand eDTU or vCore charges.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Terminate
      cloud_provider: Azure
      resource_type: SQL Managed Instance
      recommendation_type: Delete Idle SQL Managed Instance
      recommendation_description: Identifies running SQL Managed Instances with near-zero CPU and low I/O over the lookback, and recommends deleting them.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: Azure
      resource_type: SQL Managed Instance
      recommendation_type: Downsize SQL Managed Instance
      recommendation_description: Identifies SQL Managed Instances whose peak CPU would stay low on a smaller vCore size, and recommends downsizing them, at most two sizes at a time, to cut on-demand compute and SQL license charges.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: Storage Account
      recommendation_type: Delete Previous Blob Versions
      recommendation_description: Identifies storage accounts whose previous blob versions hold a large share of their storage, and recommends deleting them.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: Storage Account
      recommendation_type: Delete Storage Account
      recommendation_description: Storage Account with no transactions and negligible used capacity over the last 14 days.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: Azure
      resource_type: Storage Account
      recommendation_type: Transition old Hot-tier data to Cool
      recommendation_description: Identifies storage account prefixes with Hot-tier block blob data that hasn't been modified in at least 90 days, and recommends moving that data to the Cool tier.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: Synapse Dedicated SQL Pool
      recommendation_type: Delete Idle Synapse Dedicated SQL Pool
      recommendation_description: Identifies online Synapse dedicated SQL pools with no logins and low DWU usage, and recommends deleting them.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Configure
      cloud_provider: Azure
      resource_type: Synapse Dedicated SQL Pool
      recommendation_type: Pause Idle Synapse Dedicated SQL Pool
      recommendation_description: Identifies online Synapse dedicated SQL pools that sit idle for most of the hours they are online, and recommends pausing them on a schedule.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Terminate
      cloud_provider: Azure
      resource_type: VM Instance
      recommendation_type: Delete Azure VM Instance
      recommendation_description: VM instance with less than 5% user CPU and over 90% usable memory. Without the Datadog Agent, this recommendation is generated using Azure Monitor CPU metrics.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: VM Instance
      recommendation_type: Delete Stopped (Allocated) Azure VM Instance
      recommendation_description: Identifies Azure VMs stopped without being deallocated, which Azure still bills for compute, and recommends deleting or deallocating them.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: Azure
      resource_type: VM Instance
      recommendation_type: Downsize Azure VM Instance
      recommendation_description: VM instance that can be downsized to a smaller instance type. Without the Datadog Agent, this recommendation is generated using Azure Monitor CPU and, when available, memory metrics.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: Azure
      resource_type: VM Instance
      recommendation_type: Migrate Azure VM Instance to Arm
      recommendation_description: VM instance that can be migrated to an equivalent Arm instance type for a lower price.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: Azure
      resource_type: VM Instance
      recommendation_type: Upgrade Azure VM Instance
      recommendation_description: VM instance running on a legacy generation series that has a recommended modern replacement.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: Azure
      resource_type: VM Scale Set
      recommendation_type: Downsize Azure VM Scale Set
      recommendation_description: VM instances with low usage that can be downsized
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Terminate
      cloud_provider: Azure
      resource_type: VM Scale Set
      recommendation_type: Shutdown Azure VM Scale Set
      recommendation_description: VM instances with low usage that can be shutdown.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Configure
      cloud_provider: Grok Build
      resource_type: Grok Build Seat
      recommendation_type: Enable Grok Build Auto Mode
      recommendation_description: Identifies Grok Build seats with significant non-auto model spend and recommends using Auto Mode as the model choice.
      recommendation_prerequisites: ""
      copy_fix_prompt: "No"
      fix_with_bits: "No"
    - category: Downsize
      cloud_provider: AWS
      resource_type: Databricks Cluster
      recommendation_type: Downsize Databricks All-Purpose
      recommendation_description: Identifies overprovisioned all-purpose Databricks clusters and suggests rightsizing to smaller instance types to reduce costs.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Downsize
      cloud_provider: Azure
      resource_type: Databricks Cluster
      recommendation_type: Downsize Databricks All-Purpose
      recommendation_description: Identifies overprovisioned all-purpose Databricks clusters and suggests rightsizing to smaller instance types to reduce costs.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Downsize
      cloud_provider: GCP
      resource_type: Databricks Cluster
      recommendation_type: Downsize Databricks All-Purpose
      recommendation_description: Identifies overprovisioned all-purpose Databricks clusters and suggests rightsizing to smaller instance types to reduce costs.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Downsize
      cloud_provider: AWS
      resource_type: Databricks Cluster
      recommendation_type: Downsize Databricks Job
      recommendation_description: Identifies overprovisioned Databricks jobs and suggests rightsizing to smaller instance types to reduce costs.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Downsize
      cloud_provider: Azure
      resource_type: Databricks Cluster
      recommendation_type: Downsize Databricks Job
      recommendation_description: Identifies overprovisioned Databricks jobs and suggests rightsizing to smaller instance types to reduce costs.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Downsize
      cloud_provider: GCP
      resource_type: Databricks Cluster
      recommendation_type: Downsize Databricks Job
      recommendation_description: Identifies overprovisioned Databricks jobs and suggests rightsizing to smaller instance types to reduce costs.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Terminate
      cloud_provider: GCP
      resource_type: BigQuery Dataset
      recommendation_type: Delete Idle BigQuery Dataset
      recommendation_description: Identifies BigQuery datasets billed only for long-term storage, meaning no table was modified in the last 90 days, and recommends deleting them after confirming nothing still reads them.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: GCP
      resource_type: BigQuery Project
      recommendation_type: Migrate BigQuery Project to Capacity Pricing
      recommendation_description: Identifies Google Cloud projects whose on-demand BigQuery queries scan many bytes for the slot time they use and recommends running them on Enterprise edition capacity with autoscaling and no commitment.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Terminate
      cloud_provider: GCP
      resource_type: Compute Address
      recommendation_type: Delete Unused Compute IP Address
      recommendation_description: Unused compute IP addresses can be deleted.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Terminate
      cloud_provider: GCP
      resource_type: Compute Disk
      recommendation_type: Delete Unattached Compute Disk
      recommendation_description: Compute disks that are unattached and can be deleted.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: GCP
      resource_type: Compute Disk
      recommendation_type: Delete Unused Compute Disk
      recommendation_description: Compute disks that are unused and can be deleted.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: GCP
      resource_type: Compute Global Address
      recommendation_type: Delete Unused Compute Global IP Address
      recommendation_description: Unused compute global IP addresses can be deleted.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: GCP
      resource_type: Compute Instance
      recommendation_type: Delete Compute Instance
      recommendation_description: Compute instance with low CPU usage, high available memory, and minimal network activity.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: GCP
      resource_type: Compute Instance
      recommendation_type: Downsize Compute Instance
      recommendation_description: Compute instance with low CPU and memory usage that can be downsized to a smaller instance type.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: GCP
      resource_type: Compute Instance
      recommendation_type: Migrate Old-Generation Compute Instance
      recommendation_description: Identifies standalone N1 Compute Engine instances and recommends migrating them to a cheaper E2 or N2D machine type.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: GCP
      resource_type: Compute Instance Group
      recommendation_type: Downsize Compute Instance Group
      recommendation_description: Compute Instance Groups with non-containerized workloads that have low CPU and memory usage and can be downsized by adjusting their scaling strategies.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Downsize
      cloud_provider: GCP
      resource_type: Compute Instance Group
      recommendation_type: Reduce Minimum Capacity
      recommendation_description: A Compute Instance Group Autoscaler with a minimum capacity of instances that can be reduced.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Terminate
      cloud_provider: GCP
      resource_type: Dataproc Cluster
      recommendation_type: Delete Idle Dataproc Cluster
      recommendation_description: Identifies Compute Engine Dataproc clusters that have been stopped or had no job or YARN activity over the lookback period and recommends deleting them.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: GCP
      resource_type: GKE Node Pool
      recommendation_type: Downsize GKE Node Pool
      recommendation_description: Identifies GKE node pools with GPUs where pods requested only part of the GPU capacity, even on their busiest day, and recommends running fewer nodes.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: GCP
      resource_type: CloudSQL Instance
      recommendation_type: Delete Cloud SQL Instance
      recommendation_description: CloudSQL instances with minimal usage that can be deleted.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: GCP
      resource_type: CloudSQL Instance
      recommendation_type: Downsize CloudSQL Database
      recommendation_description: CloudSQL instances that are over-provisioned and can be downsized.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: GCP
      resource_type: Storage Bucket
      recommendation_type: Delete Noncurrent Cloud Storage Objects
      recommendation_description: Cloud Storage buckets that benefit from lifecycle rules to automatically delete noncurrent object versions.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Migrate
      cloud_provider: GCP
      resource_type: Storage Bucket
      recommendation_type: Transition Cloud Storage Bucket to Autoclass
      recommendation_description: Objects in the storage bucket can be automatically migrated to archival tiers for better rates.
      recommendation_prerequisites: ""
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Configure
      cloud_provider: GCP
      resource_type: Vertex AI Project
      recommendation_type: Optimize Prompt Caching
      recommendation_description: Identifies Google Cloud projects already using Vertex AI prompt caching below the target hit rate and estimates the input cost savings from reaching the target.
      recommendation_prerequisites: ""
      copy_fix_prompt: "No"
      fix_with_bits: "No"
    - category: Downsize
      cloud_provider: AWS
      resource_type: Kubernetes Cluster
      recommendation_type: Reduce Cluster Idle
      recommendation_description: Kubernetes clusters with high CPU or memory cluster idle.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Downsize
      cloud_provider: Azure
      resource_type: Kubernetes Cluster
      recommendation_type: Reduce Cluster Idle
      recommendation_description: Kubernetes clusters with high CPU or memory cluster idle.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Downsize
      cloud_provider: GCP
      resource_type: Kubernetes Cluster
      recommendation_type: Reduce Cluster Idle
      recommendation_description: Kubernetes clusters with high CPU or memory cluster idle.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "No"
    - category: Downsize
      cloud_provider: AWS
      resource_type: Kubernetes Deployment
      recommendation_type: Downsize Deployment
      recommendation_description: Containers are using only a fraction of their requested CPU or memory.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: Azure
      resource_type: Kubernetes Deployment
      recommendation_type: Downsize Deployment
      recommendation_description: Containers are using only a fraction of their requested CPU or memory.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Downsize
      cloud_provider: GCP
      resource_type: Kubernetes Deployment
      recommendation_type: Downsize Deployment
      recommendation_description: Containers are using only a fraction of their requested CPU or memory.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: AWS
      resource_type: Kubernetes Pod
      recommendation_type: Fix Stuck Kubernetes Pod
      recommendation_description: Kubernetes pods that are stuck Pending, unhealthy, or Terminating on a node and still reserve paid node capacity.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: Azure
      resource_type: Kubernetes Pod
      recommendation_type: Fix Stuck Kubernetes Pod
      recommendation_description: Kubernetes pods that are stuck Pending, unhealthy, or Terminating on a node and still reserve paid node capacity.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Terminate
      cloud_provider: GCP
      resource_type: Kubernetes Pod
      recommendation_type: Fix Stuck Kubernetes Pod
      recommendation_description: Kubernetes pods that are stuck Pending, unhealthy, or Terminating on a node and still reserve paid node capacity.
      recommendation_prerequisites: '[Datadog Agent](/agent/)'
      copy_fix_prompt: "Yes"
      fix_with_bits: "Yes"
    - category: Configure
      cloud_provider: OpenAI
      resource_type: API Key
      recommendation_type: Optimize Prompt Caching
      recommendation_description: Identifies OpenAI API keys already using prompt caching below the target hit rate and recommends improving cache configuration to reduce input token costs.
      recommendation_prerequisites: ""
      copy_fix_prompt: "No"
      fix_with_bits: "No"
    - category: Configure
      cloud_provider: OpenAI
      resource_type: API Key
      recommendation_type: Reduce OpenAI Priority Processing
      recommendation_description: Identifies OpenAI API keys with significant priority-processing spend and recommends moving latency-tolerant traffic to standard to drop the priority premium.
      recommendation_prerequisites: ""
      copy_fix_prompt: "No"
      fix_with_bits: "No"
---


## Overview

[Cloud Cost Recommendations][1] provides recommendations on reducing your cloud and AI spend by optimizing the usage of your cloud resources and AI/LLM API usage. Datadog generates a set of recommendations by combining your observability data with your underlying provider billing data to identify orphaned, legacy, or over-provisioned cloud resources, as well as unoptimized AI usage.

Recommendations are run on a daily basis and are automatically refreshed in your account as soon as the recommendations are released.

- For **all resources**, [cloud cost metrics][6] are also pulled for that resource
- For all **AWS resources** besides Kubernetes and EC2, AWS metrics are also pulled from [AWS CloudWatch][7]

{{< img src="cloud_cost/recommendations/cost_recommendations_1.png" alt="Overview tab of the Cloud Cost Recommendations page, showing potential monthly and annual savings." style="width:100%;" >}}

You can see the detailed logic for each recommendation type, along with observability metrics or cost data shown on this page.

Recommendations support [Tag Pipelines][11], allowing you to filter, group, and analyze recommendations using your organization's standardized tags. Any tag rules configured in Tag Pipelines are automatically applied to recommendations and [are normalized][12].

You can also query your recommendations from an AI agent with the [`cost_recommendations`][17] tool in the Datadog MCP Server.

To find savings beyond these rule-based recommendations, run a [savings analysis][20] in Bits Chat. Click {{< ui >}}Optimize{{< /ui >}} in the filter bar to analyze the scope that your filters describe. Bits Chat investigates the scope's cost and usage data. It then writes savings opportunities, each with an owner, an estimated savings range, and supporting evidence. You can also start a savings analysis from the {{< ui >}}Ask Bits for new savings opportunities{{< /ui >}} banner.

## Recommendation categories

Below are the available cloud cost recommendation categories and their descriptions.

| Recommendation Category | Description |
|----------|-------------|
| Terminate | Resources with signals that the resource is unused or very low utilization signals. Consider terminating or deleting these resources to reduce your costs. |
| Migrate | Resources with moderately low utilization signals or other inefficiencies. Consider adjusting the instance type or other parameters. |
| Downsize | Resources that are under-utilized or over-provisioned. Consider adjusting the size or other parameters to reduce costs. |
| Purchase | Resources with on-demand charges and extended uptime. Purchasing a reservation or Savings Plan can reduce the amortized cost of the resource. |
| Configure | Resources with configuration options that can be adjusted to reduce costs without changing capacity or terminating the resource. |

## Prerequisites

The following are requirements necessary to receive Cloud Cost recommendations:

- Provider accounts (for all desired Cloud Cost recommendations)
- [AWS integration and resource collection][3] (for AWS recommendations)
- [Azure integration and resource collection][8] (for Azure recommendations)
- [GCP integration and resource collection][10] (for GCP recommendations)
- [OpenAI integration][18] (for OpenAI recommendations)
- [Anthropic integration][19] (for Anthropic recommendations)
- [Datadog Agent integration][5] (for Downsize recommendations)

## Setup

For each cloud account that you would like to receive recommendations for:

1. Configure [Cloud Cost Management][2] to send billing data to Datadog.
   - For Azure, this requires using the App Registration method to collect billing data.
1. Enable [resource collection][3] for recommendations.
   - For AWS, enable resource collection in the {{< ui >}}Resource Collection{{< /ui >}} tab on the [AWS integration tile][4].
   - For Azure, enable resource collection with the appropriate integration. If your organization is on the Datadog US3 site, the [Azure Native Integration][9] enables this automatically through metrics collection. For all other sites, enabling resource collection within the [Azure integration tile][8] is required.
   - For GCP, enable resource collection in the {{< ui >}}Resource Collection{{< /ui >}} tab on the [Google Cloud Platform integration tile][10].
1. Install the [Datadog Agent][5] (required for Downsize recommendations).

**Note**: Cloud Cost Recommendations supports billing in customers' non-USD currencies.

## Risk and level of effort

Each recommendation includes a **Risk** score and a **Level of Effort** score to help you prioritize which recommendations to act on first. Both scores use a scale of {{< ui >}}Low{{< /ui >}}, {{< ui >}}Medium{{< /ui >}}, and {{< ui >}}High{{< /ui >}}. They appear as the {{< ui >}}Risk{{< /ui >}} and {{< ui >}}Effort{{< /ui >}} columns in the {{< ui >}}Active Recommendations{{< /ui >}} table and in each recommendation's side panel.

| Risk | Description |
|--------|-------------|
| {{< ui >}}Low{{< /ui >}} | Safe and easily undone: no data at stake or fully recoverable, resource trivially recreatable, isolated, no runtime impact. |
| {{< ui >}}Medium{{< /ui >}} | Recoverable but takes effort: data or resources restorable via snapshot or re-provisioning, impact scoped to one app or workload, only brief disruption. |
| {{< ui >}}High{{< /ui >}} | Hard to undo or high-impact if wrong: irreversible data loss, a resource that can't be recreated, wide blast radius, or possible downtime to a live workload. |


| Level of Effort | Description |
|--------|-------------|
| {{< ui >}}Low{{< /ui >}} | A quick change that takes minutes. Usually a single console toggle or API call, and fully automatable. |
| {{< ui >}}Medium{{< /ui >}} | A moderate effort that takes hours to days. Needs some scripting, testing, or coordination with one other team. |
| {{< ui >}}High{{< /ui >}} | A major effort that takes weeks. An architectural change or multi-team coordination.|

Use the {{< ui >}}Risk{{< /ui >}} and {{< ui >}}Effort{{< /ui >}} columns to prioritize recommendations that are low risk, low effort, or both. 

## Recommendation statuses

Assign a status to each recommendation to track cost optimization progress across your teams. Statuses persist when recommendations regenerate daily. You don't need to re-triage the same recommendations.

When you track a recommendation in Datadog Work Management, its status matches the work item's status and can sync in both directions with third-party ticketing tools. See the [Track recommendations as work items](#track-recommendations-as-work-items) section.

| Status | Description |
|--------|-------------|
| {{< ui >}}Open{{< /ui >}} | (Default) The recommendation has not been triaged. |
| {{< ui >}}In Progress{{< /ui >}} | Work is underway to address this recommendation. |
| {{< ui >}}Completed{{< /ui >}} | The recommended action has been taken or is no longer relevant. |
| {{< ui >}}Dismissed{{< /ui >}} | No work is planned for this recommendation over the time frame specified when dismissing. |

### Filter recommendations by status

Use the status tabs at the top of the [{{< ui >}}Cloud Cost Recommendations{{< /ui >}}][1] page to filter the list by status. The available tabs are {{< ui >}}Open{{< /ui >}}, {{< ui >}}In Progress{{< /ui >}}, {{< ui >}}Completed{{< /ui >}}, and {{< ui >}}Dismissed{{< /ui >}}. Each tab displays the total estimated savings for recommendations in that status.

### Track savings by status

Each status tab displays the total estimated savings for recommendations in that status:

- {{< ui >}}Open{{< /ui >}}: Potential savings from recommendations that have not been triaged.
- {{< ui >}}In Progress{{< /ui >}}: Estimated savings from recommendations with work underway.
- {{< ui >}}Completed{{< /ui >}}: Realized savings from recommendations where the recommended action has been taken.
- {{< ui >}}Dismissed{{< /ui >}}: Estimated savings from recommendations that have been dismissed.

### Change a recommendation status

You can change a recommendation status in three ways:

- **Bulk update**: Select one or more recommendations in {{< ui >}}Active Recommendations{{< /ui >}}, then choose a status from the toolbar above the table to apply it to all selected recommendations.
- **From the table**: Use the status dropdown in the {{< ui >}}Status{{< /ui >}} column to select a new status directly from the recommendation list.
- **From the side panel**: Click a recommendation to open the side panel, then use the status dropdown to select a new status.

## Recommendation action-taking

You can act on recommendations to save money and optimize costs with the following options:

- **Work Management**: Track recommendations with work items and third-party tickets. See the [Track recommendations as work items](#track-recommendations-as-work-items) section.
- **[Bits Code][14] code fixes**: Code fixes are available for recommendations marked **Fix with Bits** in the [table below](#recommendation-and-resource-descriptions). Datadog needs to find the resource's Terraform or Helm code. Bits Code then creates production-ready pull requests to implement the change. [Set up Bits Code][13] to use this feature.
- **Copy Fix Prompt**: For recommendations where a prompt fix is available, click {{< ui >}}Copy Fix Prompt{{< /ui >}} in the recommendation side panel. This copies a ready-to-use prompt to your clipboard, describing the recommendation, the affected resource, and the suggested change. Paste the prompt into the AI coding agent you already use, such as Grok Build, GitHub Copilot, or Claude Code. The agent can then implement the change in your repository. This differs from [Bits Code][14], which makes the change for you and opens a pull request. No additional setup is required.
- **[Savings analysis in Bits Chat][20]**: Click {{< ui >}}Optimize{{< /ui >}} in the filter bar to have Bits Chat find savings opportunities in the filtered scope. Bits Chat can create Work Management work items or Notebooks so that each owning team can act on them.
- **1-click Workflow Automation actions**: Actions are available for a limited set of recommendations, allowing users to execute suggested actions, such as clicking {{< ui >}}Delete EBS Volume{{< /ui >}}, directly within Cloud Cost Management.
- **[Cost Optimization Automations][15]**: Set up automations that act on recommendations continuously on a recurring schedule. Automations are scoped to specific accounts, regions, and tags and include safeguards such as pre-action snapshots and optional human approval through Slack or Microsoft Teams.
- **[Notifications][16]**: Set up notification rules that send a recurring Slack or Microsoft Teams summary of matching recommendations, without taking any action.
- **Dismiss**: Use {{< ui >}}Dismiss{{< /ui >}} in the recommendation side panel to hide a recommendation for a chosen time frame and provide a reason. Dismissed recommendations move to the {{< ui >}}Dismissed{{< /ui >}} tab.

## Track recommendations as work items

Track recommendations in [Datadog Work Management][21] to assign remediation work and follow it to completion. Each tracked recommendation has its own work item, and completed items surface as realized savings under the {{< ui >}}Completed{{< /ui >}} tab. You can also add a third-party ticket, such as a Jira, Linear, or ServiceNow ticket, to the work item. Teams can then work in the tool they already use. For supported tools and setup, see the [Third-party tickets][24] section of the Work Management Notifications and Integrations page.

A recommendation's status always matches its work item's status. When you change a recommendation's status or dismiss it, Datadog updates the work item, and vice versa.

If the work item's third-party ticket uses an integration template with [two-way sync][24] enabled for status, changes in that tool also update the recommendation's work item and status.

### Track a single recommendation

1. Click a recommendation to open its side panel.
1. If the recommendation has no ticket, click {{< ui >}}Add Jira Issue{{< /ui >}} (available when the Jira integration is set up) or {{< ui >}}Create Work Item{{< /ui >}} in the {{< ui >}}Next Steps{{< /ui >}} section. For other ticketing tools, click the arrow next to that button and select an option, such as {{< ui >}}Add Linear Issue{{< /ui >}}.
1. In the form, create a work item or ticket from the {{< ui >}}Create New{{< /ui >}} tab. For a third-party ticket, you can instead link an existing one from the {{< ui >}}Add to Existing{{< /ui >}} tab.

After a recommendation has a ticket, the button in the {{< ui >}}Next Steps{{< /ui >}} section shows it, such as `Work Item: <KEY>` or a Jira issue key. Click the button to open the ticket. To see all of a recommendation's tickets, click the arrow next to the button. The menu lists the recommendation's tickets, followed by options to add a ticket in each tool that doesn't have one yet.

You can unlink a Jira or Linear issue from this menu. For ServiceNow:

- You can't unlink ServiceNow tickets.
- You can link only existing Incidents.
- New ServiceNow tickets are Incidents, or Security Incidents when the Work Management project sends work items to Security Incident Response.

### Track recommendations in bulk

1. In the table, select the recommendations to track.
1. In the toolbar above the table, click {{< ui >}}Create Work Item{{< /ui >}} or an option for a ticketing tool, such as {{< ui >}}Add Jira Issue{{< /ui >}}.
1. In the form, select the Work Management {{< ui >}}Project{{< /ui >}} for the work items. For a third-party ticket, create a ticket from the {{< ui >}}Create New{{< /ui >}} tab, or link an existing one from the {{< ui >}}Add to Existing{{< /ui >}} tab.

Datadog creates a parent work item that groups the selected recommendations, with one child work item for each recommendation. Datadog attaches the third-party ticket to the parent work item only. If a recommendation already has a work item, Datadog moves that work item under the new parent and into the selected project.

**Note**: Completing a parent work item does not automatically complete its child work items.

### View linked tickets

- **{{< ui >}}Link{{< /ui >}} column**: In the table, the {{< ui >}}Link{{< /ui >}} column shows the third-party tickets linked to each recommendation and its parent work item. Each tool shows as its logo, such as the Jira logo. When a recommendation has several tickets in the same tool, click that tool's logo to list them.
- **Side panel**: The menu next to the button in the {{< ui >}}Next Steps{{< /ui >}} section lists the recommendation's own tickets, then its parent's tickets, labeled `Parent: <KEY>`.

To filter recommendations by linked ticket, click {{< ui >}}+ Filter{{< /ui >}} and search for `work item`, `jira`, `linear`, or `servicenow` to see the available filters.

## Recommendation and resource descriptions

Use the **Copy Fix Prompt** and **Fix with Bits** filters to list the recommendations that support each action.

{{< multifilter-search >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/recommendations
[2]: /cloud_cost_management/setup/aws/#setup
[3]: /integrations/amazon_web_services/#resource-collection
[4]: https://app.datadoghq.com/integrations/aws
[5]: /agent/
[6]: /cloud_cost_management/container_cost_allocation/?tab=aws#cost-metrics
[7]: /integrations/amazon_s3_storage_lens/
[8]: https://app.datadoghq.com/integrations/azure
[9]: /integrations/azure/
[10]: https://app.datadoghq.com/integrations/gcp
[11]: /cloud_cost_management/allocation/tag_pipelines/
[12]: /cloud_cost_management/tags/#how-tags-are-normalized
[13]: /bits_ai/bits_code/setup
[14]: /bits_ai/bits_code/
[15]: /cloud_cost_management/recommendations/cost_optimization_automation/
[16]: /cloud_cost_management/recommendations/notifications/
[17]: /mcp_server/tools/#cost_recommendations
[18]: /cloud_cost_management/setup/saas_costs/?tab=openai#configure-your-saas-accounts
[19]: /cloud_cost_management/setup/saas_costs/?tab=anthropic#configure-your-saas-accounts
[20]: /cloud_cost_management/cloud_cost_skill/#savings-analysis
[21]: /incident_response/work_management/
[24]: /incident_response/work_management/notifications_integrations/#third-party-tickets
