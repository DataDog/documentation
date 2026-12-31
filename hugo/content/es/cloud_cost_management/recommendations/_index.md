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
- /es/cloud_cost_management/recommendations/savings
description: Aprenda a reducir el gasto de los recursos en la nube de su organización
  con las Recomendaciones de costos.
further_reading:
- link: /cloud_cost_management/
  tag: Documentación
  text: Obtenga información sobre Cloud Cost Management
- link: /cloud_cost_management/cloud_cost_skill/#savings-analysis
  tag: Documentación
  text: Encuentre oportunidades de ahorro con la skill Cloud Cost en Bits Chat
- link: /incident_response/work_management/
  tag: Documentación
  text: Obtenga información sobre Work Management.
- link: /integrations/guide/aws-integration-and-cloudwatch-faq/
  tag: Documentación
  text: Preguntas frecuentes sobre la integración de AWS y CloudWatch
- link: https://www.datadoghq.com/blog/finops-at-datadog/
  tag: Blog
  text: Cómo hemos creado una práctica de FinOps exitosa en Datadog
- link: https://www.datadoghq.com/blog/cloud-cost-recommendations/
  tag: Blog
  text: Elimine el desperdicio en la nube en AWS, Azure y Google Cloud con las recomendaciones
    de Cloud Cost
multifiltersearch:
  data:
  - category: Configure
    cloud_provider: Anthropic
    recommendation_description: Identifica claves de API de Anthropic sin uso de almacenamiento
      en caché de prompts y recomienda habilitar el almacenamiento en caché de prompts
      para reducir los costos de tokens de entrada.
    recommendation_prerequisites: ''
    recommendation_type: Enable Prompt Caching
    resource_type: API Key
  - category: Configure
    cloud_provider: Anthropic
    recommendation_description: Identifica claves de API de Anthropic que ya utilizan
      almacenamiento en caché de prompts por debajo de la tasa de aciertos objetivo
      y recomienda mejorar la configuración de caché para reducir los costos de tokens
      de entrada.
    recommendation_prerequisites: ''
    recommendation_type: Optimize Prompt Caching
    resource_type: API Key
  - category: Configure
    cloud_provider: Anthropic
    recommendation_description: Identifica a los usuarios empresariales cuyo gasto
      se concentra en los modelos más costosos y recomienda utilizar un modelo de
      menor costo.
    recommendation_prerequisites: ''
    recommendation_type: Reduce Top-Tier Model Usage
    resource_type: Enterprise User
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Grupos de Auto Scaling con cargas de trabajo no contenerizadas
      que tienen un bajo uso de CPU y memoria y que pueden reducirse ajustando sus
      estrategias de escalado.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Auto Scaling Group
    resource_type: Auto Scaling Group
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: Un grupo de Auto Scaling que incluye tipos de instancias
      heredadas.
    recommendation_prerequisites: ''
    recommendation_type: Migrate ASG Legacy Instances
    resource_type: Auto Scaling Group
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Un grupo de Auto Scaling con una capacidad mínima
      de instancias que puede reducirse.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Reduce Minimum Capacity
    resource_type: Auto Scaling Group
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Los registros de CloudTrail con eventos pagados pueden
      eliminarse para reducir costos.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unnecessary CloudTrail Trails
    resource_type: CloudTrail Trail
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Un índice secundario global (GSI) de una tabla de
      DynamoDB tiene 0 lecturas consumidas.
    recommendation_prerequisites: ''
    recommendation_type: Delete DynamoDB Global Secondary Index
    resource_type: DynamoDB Table
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Una tabla de DynamoDB tiene cargos por más de 2 copias
      de seguridad bajo demanda.
    recommendation_prerequisites: ''
    recommendation_type: Delete Extra DynamoDB On-Demand Backups
    resource_type: DynamoDB Table
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Una tabla de DynamoDB tiene 0 lecturas consumidas
      y 0 escrituras no replicadas consumidas.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused DynamoDB Table
    resource_type: DynamoDB Table
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Una tabla de DynamoDB aprovisionada que utiliza menos
      del 80% de su capacidad de lectura y escritura más del 80% del tiempo.
    recommendation_prerequisites: ''
    recommendation_type: Downsize DynamoDB Capacity
    resource_type: DynamoDB Table
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: La migración a la clase de tabla de acceso poco frecuente
      (IA) ofrece más ahorros potenciales en las tarifas de almacenamiento en comparación
      con los costos adicionales de las tarifas de capacidad.
    recommendation_prerequisites: ''
    recommendation_type: Migrate DynamoDB to Infrequent Access Table Class
    resource_type: DynamoDB Table
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: Una tabla de DynamoDB aprovisionada tiene un consumo
      de capacidad de lectura y escritura por hora inferior al 18% al menos una vez
      en las últimas dos semanas.
    recommendation_prerequisites: ''
    recommendation_type: Migrate DynamoDB to On-Demand Capacity Mode
    resource_type: DynamoDB Table
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: Una tabla de DynamoDB bajo demanda tiene un consumo
      de capacidad de lectura y escritura por hora que siempre es mayor al 18%.
    recommendation_prerequisites: ''
    recommendation_type: Migrate DynamoDB to Provisioned Capacity Mode
    resource_type: DynamoDB Table
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: La migración a la clase de tabla Standard ofrece ahorros
      potenciales en las tarifas de capacidad en comparación con los costos adicionales
      de las tarifas de almacenamiento, o utiliza la capa gratuita de la clase de
      tabla Standard para el almacenamiento.
    recommendation_prerequisites: ''
    recommendation_type: Migrate DynamoDB to Standard Table Class
    resource_type: DynamoDB Table
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Instantáneas de EBS que tienen al menos 90 días de
      antigüedad y pueden eliminarse.
    recommendation_prerequisites: ''
    recommendation_type: Delete Old EBS Snapshots
    resource_type: EBS Snapshot
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Volumen que no está adjunto a una instancia de EC2.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unattached EBS Volume
    resource_type: EBS Volume
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Volumen que no tiene actividad de lectura o escritura.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused EBS Volume
    resource_type: EBS Volume
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Un volumen de EBS que utiliza menos del 80% de las
      IOPS aprovisionadas para lecturas y escrituras.
    recommendation_prerequisites: '[Amazon EC2 integration](/integrations/amazon_ec2/)'
    recommendation_type: Downsize EBS Volume Provisioned IOPS
    resource_type: EBS Volume
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Un volumen de EBS que utiliza menos del umbral configurado
      del rendimiento aprovisionado para lecturas y escrituras.
    recommendation_prerequisites: '[Amazon EC2 integration](/integrations/amazon_ec2/)'
    recommendation_type: Downsize EBS Volume Provisioned Throughput
    resource_type: EBS Volume
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Un volumen de EBS con menos del 20% de su capacidad
      de almacenamiento utilizada.
    recommendation_prerequisites: '[Amazon EC2 integration](/integrations/amazon_ec2/)'
    recommendation_type: Downsize EBS Volume Storage Capacity
    resource_type: EBS Volume
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: Volúmenes de EBS que son GP2 y pueden actualizarse
      a GP3 para reducir costos y mejorar el rendimiento.
    recommendation_prerequisites: ''
    recommendation_type: Migrate EBS Volume from GP2 to GP3
    resource_type: EBS Volume
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: Volúmenes de EBS que son IO1 y pueden actualizarse
      a GP3 para reducir costos y mejorar el rendimiento.
    recommendation_prerequisites: ''
    recommendation_type: Migrate EBS Volume from IO1 to GP3
    resource_type: EBS Volume
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Direcciones IP elásticas con cargos por inactividad
      en su informe de costos y uso de AWS.
    recommendation_prerequisites: ''
    recommendation_type: Release Idle Elastic IP
    resource_type: Elastic IP
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Instancias de EC2 con una utilización de CPU y memoria
      menor a los recursos disponibles de la siguiente instancia más pequeña de la
      familia. Sin el Datadog Agent, esta recomendación se genera utilizando métricas
      de CloudWatch.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize EC2 Instance
    resource_type: EC2 Instance
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: Instancias de EC2 de una generación anterior que pueden
      actualizarse a un tipo de instancia más reciente.
    recommendation_prerequisites: ''
    recommendation_type: Migrate EC2 Instance
    resource_type: EC2 Instance
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: Instancias de EC2 que pueden migrarse a un tipo de
      instancia Graviton equivalente.
    recommendation_prerequisites: ''
    recommendation_type: Migrate EC2 Instance to Graviton Type
    resource_type: EC2 Instance
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Instancias de EC2 que alojan nodos de Kubernetes que
      están bloqueados en la fase pendiente, lo que indica que el nodo no funciona
      correctamente.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Terminate EC2 Instance with Stuck Node
    resource_type: EC2 Instance
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Instancias de EC2 con una utilización de CPU y memoria
      por debajo de un umbral personalizable. Sin el Datadog Agent, esta recomendación
      se genera utilizando métricas de CloudWatch.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Terminate Unused EC2 Instance
    resource_type: EC2 Instance
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Repositorio de ECR sin actividad de extracción que
      puede eliminarse para reducir costos.
    recommendation_prerequisites: ''
    recommendation_type: Delete ECR Repository
    resource_type: ECR Repository
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Una tarea de ECS que utiliza menos del 50% de su CPU
      o memoria solicitada.
    recommendation_prerequisites: '[Container Monitoring](/containers/)'
    recommendation_type: Downsize ECS Task Size
    resource_type: ECS Task Definition
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Un clúster de ElastiCache Redis sin aciertos de caché
      y sin replicación, o un clúster de Memcached sin aciertos de caché.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused ElastiCache Cluster
    resource_type: ElastiCache Cluster
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Dominio de OpenSearch sin actividad de solicitudes.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused OpenSearch Domain
    resource_type: OpenSearch Domain
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Classic Elastic Load Balancer sin conexiones activas
      que no está asociado a una instancia de EC2.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused Classic Load Balancer
    resource_type: Classic Load Balancer
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Un balanceador de carga de aplicaciones sin tráfico
      procesado.
    recommendation_prerequisites: ''
    recommendation_type: Delete Application Load Balancer
    resource_type: Load Balancer
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Un balanceador de carga de red con 0 bytes procesados.
    recommendation_prerequisites: ''
    recommendation_type: Delete Network Load Balancer
    resource_type: Load Balancer
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Función de AWS Lambda con concurrencia aprovisionada
      asignada en exceso.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Lambda Provisioned Concurrency
    resource_type: Lambda
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Reduzca los costos de almacenamiento de CloudWatch
      Logs estableciendo políticas de retención adecuadas.
    recommendation_prerequisites: ''
    recommendation_type: Set CloudWatch Logs Retention Policy
    resource_type: CloudWatch Log Group
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Un broker de MQ con 0 conexiones.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused MQ Broker
    resource_type: MQ Broker
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Instancia de RDS sin conexiones de cliente y sin retraso
      de réplica.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused RDS Instance
    resource_type: RDS Instance
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Instancias de RDS que AWS Compute Optimizer sugiere
      reducir a un tipo de instancia más pequeño.
    recommendation_prerequisites: '[AWS Cost Optimization Hub permissions](/cloud_cost_management/setup/aws/#permissions-for-aws-cost-optimization-hub-recommendations)'
    recommendation_type: Downsize RDS Instance
    resource_type: RDS Instance
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Instancias de RDS que utilizan menos del 80% de las
      IOPS aprovisionadas durante las últimas dos semanas. No es aplicable a las instancias
      de Amazon Aurora, que no disponen de una opción configurable de IOPS aprovisionadas.
    recommendation_prerequisites: ''
    recommendation_type: Downsize RDS Instance Provisioned IOPS
    resource_type: RDS Instance
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: Una instancia de RDS que ejecuta una versión de motor
      que ya no es compatible y que genera [cargos por soporte extendido](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/extended-support-charges.html).
    recommendation_prerequisites: ''
    recommendation_type: Migrate RDS Instance Engine
    resource_type: RDS Instance
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: Instancias de RDS que pueden migrarse a un tipo de
      instancia Graviton equivalente.
    recommendation_prerequisites: ''
    recommendation_type: Migrate RDS Instance to Graviton
    resource_type: RDS Instance
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Clúster de Redshift con 0 conexiones a la base de
      datos.
    recommendation_prerequisites: ''
    recommendation_type: Delete Redshift Cluster
    resource_type: Redshift Cluster
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: Un bucket con el versionado habilitado tiene costos
      de almacenamiento significativos debido a versiones de objetos antiguas.
    recommendation_prerequisites: ''
    recommendation_type: Clean up old versions to reduce storage costs
    resource_type: S3 Bucket
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Un bucket de S3 con costos de almacenamiento mínimos
      y sin uso significativo de la API de objetos (actividad de Get, Put, Copy, Head
      o carga multipartes).
    recommendation_prerequisites: ''
    recommendation_type: Delete S3 Bucket
    resource_type: S3 Bucket
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Un bucket de S3 estándar sin un ciclo de vida de expiración
      de versiones no actuales y que no aloja un sitio web contiene bytes de almacenamiento
      de versiones no actuales con más de 30 días de antigüedad.
    recommendation_prerequisites: '[Storage Lens](/integrations/amazon_s3_storage_lens/)'
    recommendation_type: Delete S3 noncurrent version objects
    resource_type: S3 Bucket
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Buckets de S3 con cargas multipartes incompletas de
      más de 7 días de antigüedad que consumen espacio de almacenamiento.
    recommendation_prerequisites: '[Storage Lens](/integrations/amazon_s3_storage_lens/)'
    recommendation_type: Delete abandoned S3 multipart uploads
    resource_type: S3 Bucket
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: Un bucket tiene un porcentaje significativo de archivos
      pequeños en clases de almacenamiento de acceso poco frecuente, lo que aumenta
      los costos de almacenamiento debido al tamaño mínimo de facturación.
    recommendation_prerequisites: ''
    recommendation_type: Reduce small file count to reduce storage costs
    resource_type: S3 Bucket
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: Un bucket tiene cargos elevados por eliminación anticipada.
    recommendation_prerequisites: ''
    recommendation_type: Transition S3 IA and Glacier objects to Intelligent-Tiering
    resource_type: S3 Bucket
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: Los costos de un bucket se deben casi en su totalidad
      al almacenamiento estándar por GB, pero las solicitudes GET indican que se accede
      a pocos objetos.
    recommendation_prerequisites: ''
    recommendation_type: Transition S3 Standard objects to Intelligent Tiering
    resource_type: S3 Bucket
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: Los costos del prefijo de un bucket se deben casi
      en su totalidad al almacenamiento estándar por GB, pero las solicitudes GET
      indican que se accede a pocos objetos en el prefijo.
    recommendation_prerequisites: ''
    recommendation_type: Transition S3 objects to Infrequent Access by Prefix
    resource_type: S3 Bucket
  - category: Migrate
    cloud_provider: AWS
    recommendation_description: Un prefijo de bucket tiene datos antiguos de clase
      Standard sin una regla de transición de ciclo de vida para moverlos a un almacenamiento
      más económico.
    recommendation_prerequisites: ''
    recommendation_type: Transition old Standard-class data
    resource_type: S3 Bucket
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Un punto de conexión de SageMaker con cero invocaciones.
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle SageMaker Endpoint
    resource_type: SageMaker Endpoint
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Endpoints de inferencia en tiempo real de SageMaker
      con una utilización de CPU y memoria que se ajusta a los recursos de la siguiente
      instancia más pequeña de la familia. Se excluyen los puntos de conexión que
      utilizan instancias de GPU o acelerador, o escalado administrado.
    recommendation_prerequisites: ''
    recommendation_type: Downsize SageMaker Endpoint
    resource_type: SageMaker Endpoint
  - category: Configure
    cloud_provider: AWS
    recommendation_description: Trabajos de entrenamiento de SageMaker que pueden
      utilizar entrenamiento spot administrado para reducir costos cuando los scripts
      de entrenamiento admiten puntos de control.
    recommendation_prerequisites: ''
    recommendation_type: Enable SageMaker Managed Spot Training
    resource_type: SageMaker Training Job
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Una puerta de enlace NAT que no tiene bytes enviados
      a través de ella.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused NAT Gateway
    resource_type: VPC NAT Gateway
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Los recursos que necesitan una puerta de enlace NAT
      deben usar una que esté en la misma zona de disponibilidad, o pueden incurrir
      en cargos innecesarios por transferencia entre zonas.
    recommendation_prerequisites: ''
    recommendation_type: Reduce NAT Gateway Cross-Zone Transfers
    resource_type: VPC NAT Gateway
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Los recursos en la misma VPC deben evitar comunicarse
      entre sí a través de una puerta de enlace NAT porque eso incurre en cargos innecesarios
      de procesamiento de puerta de enlace NAT.
    recommendation_prerequisites: '[NPM](/network_monitoring/performance/setup/)'
    recommendation_type: Reduce NAT Gateway Within-VPC Transfers
    resource_type: VPC NAT Gateway
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Un clúster de AKS con menos del 5% de uso de CPU.
    recommendation_prerequisites: ''
    recommendation_type: Delete AKS Cluster
    resource_type: AKS Cluster
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Identifica grupos de nodos de AKS con GPU donde los
      pods solicitaron solo una parte de la capacidad de la GPU, incluso en su día
      de mayor actividad, y recomienda ejecutar menos nodos.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize AKS Node Pool
    resource_type: AKS Cluster
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Identifica planes de Azure App Service dedicados que
      no han alojado aplicaciones durante al menos dos semanas y recomienda eliminarlos.
    recommendation_prerequisites: ''
    recommendation_type: Delete Empty Azure App Service Plan
    resource_type: App Service Plan
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Identifica planes Premium de Azure Functions sin ejecuciones
      de funciones ni solicitudes HTTP y recomienda eliminar el plan y sus aplicaciones
      de funciones.
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle Azure Functions Premium Plan
    resource_type: App Service Plan
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Planes de App Service sin aplicaciones implementadas
      que Azure Advisor recomienda eliminar.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused App Service Plan
    resource_type: App Service Plan
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Identifica planes de App Service cuya CPU y memoria
      pico se mantendrían bajas en el siguiente tamaño más pequeño y recomienda moverlos
      a él para reducir los cargos de planes bajo demanda.
    recommendation_prerequisites: ''
    recommendation_type: Downsize App Service Plan
    resource_type: App Service Plan
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: Identifica planes de App Service en tamaños Standard
      o Premium v2 donde un tamaño Premium v3 con al menos la misma vCPU y memoria
      cuesta menos y recomienda actualizarlos.
    recommendation_prerequisites: ''
    recommendation_type: Upgrade Azure App Service Plan
    resource_type: App Service Plan
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: La instantánea se almacena en almacenamiento Premium.
      Migrar al almacenamiento estándar reduce el costo en un 60% sin cambios en la
      durabilidad de los datos.
    recommendation_prerequisites: ''
    recommendation_type: Migrate Disk Snapshot to Standard Storage
    resource_type: Managed Disk Snapshot
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Una aplicación de contenedor tiene más réplicas mínimas
      de las necesarias.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Container App
    resource_type: Container App
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Una aplicación de contenedor de Azure no tiene solicitudes
      en el período de retrospectiva configurado.
    recommendation_prerequisites: ''
    recommendation_type: Scale to Zero Azure Container App Replicas
    resource_type: Container App
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Un registro de contenedor que nunca ha recibido extracciones
      exitosas.
    recommendation_prerequisites: ''
    recommendation_type: Delete Container Registry
    resource_type: Container Registry
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Identifica cuentas de Cosmos DB con contenedores cuyo
      consumo pico de unidades de solicitud se ajusta a un rendimiento aprovisionado
      menor y recomienda reducir su rendimiento manual para reducir los cargos bajo
      demanda.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Cosmos DB Throughput
    resource_type: Cosmos DB Account
  - category: Configure
    cloud_provider: Azure
    recommendation_description: Identifica capacidades activas de Microsoft Fabric
      cuyo cómputo facturado permanece mayormente sin uso y recomienda pausarlas cuando
      ninguna carga de trabajo las necesite.
    recommendation_prerequisites: ''
    recommendation_type: Pause Idle Microsoft Fabric Capacity
    resource_type: Microsoft Fabric Capacity
  - category: Configure
    cloud_provider: Azure
    recommendation_description: Identifica cuentas de Azure Foundry que ya utilizan
      la caché de prompts por debajo de la tasa de aciertos objetivo y recomienda
      mejorar la configuración de caché para reducir los costos de tokens de entrada.
    recommendation_prerequisites: ''
    recommendation_type: Optimize Prompt Caching
    resource_type: Foundry Account
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Un clúster se considera no utilizado y detenido si
      ha estado detenido durante al menos 60 días. La recomendación es eliminar el
      clúster para reducir costos.
    recommendation_prerequisites: ''
    recommendation_type: Terminate Unused Stopped Data Explorer Cluster
    resource_type: Data Explorer Cluster
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Balanceador de carga con 0 bytes transferidos.
    recommendation_prerequisites: ''
    recommendation_type: Delete Load Balancer
    resource_type: Load Balancer
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Identifica áreas de trabajo de Log Analytics sin volumen
      de datos facturados, datos ingeridos ni consultas de usuario que aún incurren
      en cargos de retención y recomienda eliminarlas.
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle Log Analytics Workspace
    resource_type: Log Analytics Workspace
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: Identifica áreas de trabajo de Log Analytics que ingieren
      todos sus registros en el plan Analytics y recomienda mover las tablas que rara
      vez se consultan al plan Basic de menor costo.
    recommendation_prerequisites: ''
    recommendation_type: Move Log Analytics Tables to the Basic Plan
    resource_type: Log Analytics Workspace
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Identifica discos administrados de VM que permanecieron
      desasignadas y por los que aún se cobra almacenamiento, y recomienda eliminar
      la VM con sus discos o el disco de datos.
    recommendation_prerequisites: ''
    recommendation_type: Delete Managed Disk of Deallocated VM
    resource_type: Managed Disk
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: El disco administrado no está conectado y se puede
      eliminar.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unattached Managed Disk
    resource_type: Managed Disk
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Disco administrado sin operaciones de lectura/escritura,
      el cual puede eliminarse.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused Managed Disk
    resource_type: Managed Disk
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Disco administrado que utiliza menos del umbral configurado
      de IOPS aprovisionadas.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Managed Disk IOPS
    resource_type: Managed Disk
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Disco administrado que utiliza menos del umbral configurado
      de rendimiento aprovisionado.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Managed Disk Throughput
    resource_type: Managed Disk
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: Identifica discos de datos Premium SSD adjuntos que
      costarían menos como Premium SSD v2 aprovisionados para sus IOPS y rendimiento
      pico medidos y recomienda convertirlos.
    recommendation_prerequisites: ''
    recommendation_type: Migrate Managed Disk from Premium SSD to Premium SSD v2
    resource_type: Managed Disk
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: Identifica discos Premium SSD adjuntos cuyas IOPS
      y rendimiento pico medidos se ajustan a los límites de Standard SSD y recomienda
      migrarlos a Standard SSD.
    recommendation_prerequisites: ''
    recommendation_type: Migrate Managed Disk from Premium SSD to Standard SSD
    resource_type: Managed Disk
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Servidor de base de datos sin conexiones, el cual
      puede terminarse.
    recommendation_prerequisites: ''
    recommendation_type: Delete Database for MySQL
    resource_type: MySQL Database
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Identifica servidores flexibles de Azure Database
      for MySQL cuya CPU, memoria, conexiones e IOPS pico se mantendrían bajos con
      menos vCores y recomienda reducir la escala de cómputo.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Database for MySQL Compute
    resource_type: MySQL Database
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Identifica Azure Application Gateways que no atendieron
      solicitudes durante el período de revisión y recomienda eliminarlos.
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle Azure Application Gateway
    resource_type: Azure Application Gateway
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Identifica Azure Firewalls que no procesaron datos
      y no tuvieron coincidencias de reglas de red o aplicación permitidas durante
      el período de revisión y recomienda eliminarlos.
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle Azure Firewall
    resource_type: Azure Firewall
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Identifica Azure NAT Gateways que no procesaron datos
      durante el período de revisión y recomienda eliminarlos.
    recommendation_prerequisites: ''
    recommendation_type: Delete NAT Gateway
    resource_type: Azure NAT Gateway
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Servidor de Azure Database for PostgreSQL sin conexiones,
      el cual puede terminarse.
    recommendation_prerequisites: ''
    recommendation_type: Delete Database for PostgreSQL
    resource_type: Database for PostgreSQL
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Identifica servidores flexibles de Azure Database
      for PostgreSQL cuya CPU, memoria, conexiones e IOPS pico se mantendrían bajos
      con menos vCores y recomienda reducir la escala de cómputo.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Database for PostgreSQL Compute
    resource_type: Database for PostgreSQL
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Caché de Azure Managed Redis sin operaciones de obtención
      o establecimiento.
    recommendation_prerequisites: ''
    recommendation_type: Delete Azure Managed Redis
    resource_type: Azure Managed Redis
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Base de datos de SQL Server sin conexiones exitosas
      y con CPU muy mínima, la cual puede terminarse.
    recommendation_prerequisites: ''
    recommendation_type: Delete SQL Server Database
    resource_type: SQL Server Database
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Base de datos de SQL Server con bajo uso de DTU que
      puede reducirse.
    recommendation_prerequisites: ''
    recommendation_type: Downsize SQL Server Database DTU
    resource_type: SQL Server Database
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Base de datos de SQL Server que utiliza menos del
      20% de la capacidad de almacenamiento aprovisionada.
    recommendation_prerequisites: ''
    recommendation_type: Downsize SQL Server Database Storage
    resource_type: SQL Server Database
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Identifica bases de datos de SQL Server con vCores
      aprovisionados cuyos valores máximos de uso de CPU, procesos de trabajo, escritura
      de registros y E/S de datos se mantendrían bajos con menos vCores, y recomienda
      reducir su tamaño para disminuir los cargos de cómputo bajo demanda y de licencias
      de SQL.
    recommendation_prerequisites: ''
    recommendation_type: Downsize SQL Server Database vCores
    resource_type: SQL Server Database
  - category: Configure
    cloud_provider: Azure
    recommendation_description: Identifica bases de datos SQL Server sin servidor
      con la pausa automática deshabilitada que permanecieron inactivas durante largos
      periodos, y recomienda habilitar la pausa automática para que el cómputo deje
      de facturarse mientras están inactivas.
    recommendation_prerequisites: ''
    recommendation_type: Enable Auto-Pause on Serverless SQL Server Database
    resource_type: SQL Server Database
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Identifica grupos elásticos de Azure SQL que no han
      tenido bases de datos durante al menos dos semanas, y recomienda eliminarlos.
    recommendation_prerequisites: ''
    recommendation_type: Delete Empty Azure SQL Elastic Pool
    resource_type: SQL Elastic Pool
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Identifica grupos elásticos de Azure SQL cuya utilización
      máxima se mantendría baja en un tamaño menor, y recomienda reducirlos, como
      máximo dos tamaños a la vez, para reducir los cargos de eDTU o vCore bajo demanda.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Azure SQL Elastic Pool
    resource_type: SQL Elastic Pool
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Identifica instancias administradas de SQL en ejecución
      con CPU cercana a cero y baja E/S durante el periodo de análisis, y recomienda
      eliminarlas.
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle SQL Managed Instance
    resource_type: SQL Managed Instance
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Identifica instancias administradas de SQL cuya CPU
      máxima se mantendría baja en un tamaño de vCore menor, y recomienda reducirlas,
      como máximo dos tamaños a la vez, para reducir los cargos de cómputo y licencia
      de SQL bajo demanda.
    recommendation_prerequisites: ''
    recommendation_type: Downsize SQL Managed Instance
    resource_type: SQL Managed Instance
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Identifica cuentas de almacenamiento cuyas versiones
      anteriores de blobs ocupan una gran parte de su espacio de almacenamiento, y
      recomienda eliminar esas versiones.
    recommendation_prerequisites: ''
    recommendation_type: Delete Previous Blob Versions
    resource_type: Storage Account
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Cuenta de almacenamiento sin transacciones y con capacidad
      utilizada insignificante en los últimos 14 días.
    recommendation_prerequisites: ''
    recommendation_type: Delete Storage Account
    resource_type: Storage Account
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: Identifica prefijos de cuentas de almacenamiento con
      datos de block blobs en el nivel Hot que no se han modificado en al menos 90
      días y recomienda mover esos datos al nivel Cool.
    recommendation_prerequisites: ''
    recommendation_type: Transition old Hot-tier data to Cool
    resource_type: Storage Account
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Identifica grupos de SQL dedicados de Synapse en línea
      sin inicios de sesión y con bajo uso de DWU, y recomienda eliminarlos.
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle Synapse Dedicated SQL Pool
    resource_type: Synapse Dedicated SQL Pool
  - category: Configure
    cloud_provider: Azure
    recommendation_description: Identifica grupos de SQL dedicados de Synapse en línea
      que permanecen inactivos durante la mayor parte de las horas que están en línea,
      y recomienda pausarlos según un horario.
    recommendation_prerequisites: ''
    recommendation_type: Pause Idle Synapse Dedicated SQL Pool
    resource_type: Synapse Dedicated SQL Pool
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Instancia de VM con menos del 5% de CPU de usuario
      y más del 90% de memoria utilizable. Sin el Datadog Agent, esta recomendación
      se genera utilizando métricas de CPU de Azure Monitor.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Delete Azure VM Instance
    resource_type: VM Instance
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Identifica VM de Azure detenidas sin desasignar, por
      las que Azure sigue cobrando el cómputo, y recomienda eliminarlas o desasignarlas.
    recommendation_prerequisites: ''
    recommendation_type: Delete Stopped (Allocated) Azure VM Instance
    resource_type: VM Instance
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Instancia de VM que puede reducirse a un tipo de instancia
      más pequeño. Sin el Datadog Agent, esta recomendación se genera utilizando métricas
      de CPU y, cuando están disponibles, de memoria de Azure Monitor.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Azure VM Instance
    resource_type: VM Instance
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: Instancia de VM que puede migrarse a un tipo de instancia
      Arm equivalente por un precio menor.
    recommendation_prerequisites: ''
    recommendation_type: Migrate Azure VM Instance to Arm
    resource_type: VM Instance
  - category: Migrate
    cloud_provider: Azure
    recommendation_description: Instancia de VM que se ejecuta en una serie de generación
      heredada que tiene un reemplazo moderno recomendado.
    recommendation_prerequisites: ''
    recommendation_type: Upgrade Azure VM Instance
    resource_type: VM Instance
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Instancias de VM con bajo uso que pueden reducirse.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Azure VM Scale Set
    resource_type: VM Scale Set
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Instancias de VM con bajo uso que pueden apagarse.
    recommendation_prerequisites: ''
    recommendation_type: Shutdown Azure VM Scale Set
    resource_type: VM Scale Set
  - category: Configure
    cloud_provider: Grok Build
    recommendation_description: Identifica licencias de Grok Build con un gasto significativo
      en modelos distintos de Auto Mode y recomienda elegir Auto Mode como modelo.
    recommendation_prerequisites: ''
    recommendation_type: Enable Grok Build Auto Mode
    resource_type: Grok Build Seat
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Identifica clústeres de Databricks de propósito general
      sobreaprovisionados y sugiere ajustar el tamaño a tipos de instancia más pequeños
      para reducir costos.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Databricks All-Purpose
    resource_type: Databricks Cluster
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Identifica clústeres de Databricks de propósito general
      sobreaprovisionados y sugiere ajustar el tamaño a tipos de instancia más pequeños
      para reducir costos.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Databricks All-Purpose
    resource_type: Databricks Cluster
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: Identifica clústeres de Databricks de propósito general
      sobreaprovisionados y sugiere ajustar el tamaño a tipos de instancia más pequeños
      para reducir costos.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Databricks All-Purpose
    resource_type: Databricks Cluster
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Identifica trabajos de Databricks sobreaprovisionados
      y sugiere ajustar el tamaño a tipos de instancia más pequeños para reducir costos.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Databricks Job
    resource_type: Databricks Cluster
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Identifica trabajos de Databricks sobreaprovisionados
      y sugiere ajustar el tamaño a tipos de instancia más pequeños para reducir costos.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Databricks Job
    resource_type: Databricks Cluster
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: Identifica trabajos de Databricks sobreaprovisionados
      y sugiere ajustar el tamaño a tipos de instancia más pequeños para reducir costos.
    recommendation_prerequisites: ''
    recommendation_type: Downsize Databricks Job
    resource_type: Databricks Cluster
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: Identifica conjuntos de datos de BigQuery facturados
      solo por almacenamiento a largo plazo, lo que significa que ninguna tabla fue
      modificada en los últimos 90 días, y recomienda eliminarlos después de confirmar
      que nada los sigue leyendo.
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle BigQuery Dataset
    resource_type: BigQuery Dataset
  - category: Migrate
    cloud_provider: GCP
    recommendation_description: Identifica proyectos de Google Cloud cuyas consultas
      de BigQuery bajo demanda escanean muchos bytes para el tiempo de ranura que
      utilizan y recomienda ejecutarlas en capacidad de edición Enterprise con escalado
      automático y sin compromiso.
    recommendation_prerequisites: ''
    recommendation_type: Migrate BigQuery Project to Capacity Pricing
    resource_type: BigQuery Project
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: Las direcciones IP de cómputo no utilizadas se pueden
      eliminar.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused Compute IP Address
    resource_type: Compute Address
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: Discos de cómputo que no están conectados y se pueden
      eliminar.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unattached Compute Disk
    resource_type: Compute Disk
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: Discos de cómputo que no se utilizan y se pueden eliminar.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused Compute Disk
    resource_type: Compute Disk
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: Las direcciones IP globales de cómputo no utilizadas
      se pueden eliminar.
    recommendation_prerequisites: ''
    recommendation_type: Delete Unused Compute Global IP Address
    resource_type: Compute Global Address
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: Instancia de cómputo con bajo uso de CPU, alta memoria
      disponible y actividad de red mínima.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Delete Compute Instance
    resource_type: Compute Instance
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: Instancia de cómputo con bajo uso de CPU y memoria
      que se puede reducir a un tipo de instancia más pequeño.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Compute Instance
    resource_type: Compute Instance
  - category: Migrate
    cloud_provider: GCP
    recommendation_description: Identifica instancias independientes de N1 Compute
      Engine y recomienda migrarlas a un tipo de máquina E2 o N2D más económico.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Migrate Old-Generation Compute Instance
    resource_type: Compute Instance
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: Grupos de instancias de cómputo con cargas de trabajo
      no contenerizadas que tienen bajo uso de CPU y memoria y se pueden reducir ajustando
      sus estrategias de escalado.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Compute Instance Group
    resource_type: Compute Instance Group
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: Un escalador automático de grupos de instancias de
      cómputo con una capacidad mínima de instancias que se puede reducir.
    recommendation_prerequisites: ''
    recommendation_type: Reduce Minimum Capacity
    resource_type: Compute Instance Group
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: Identifica clústeres de Dataproc de Compute Engine
      que han estado detenidos o no han tenido actividad de trabajo o YARN durante
      el periodo de análisis y recomienda eliminarlos.
    recommendation_prerequisites: ''
    recommendation_type: Delete Idle Dataproc Cluster
    resource_type: Dataproc Cluster
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: Identifica grupos de nodos de GKE con GPU donde los
      pods solicitaron solo una parte de la capacidad de la GPU, incluso en su día
      de mayor actividad, y recomienda ejecutar menos nodos.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize GKE Node Pool
    resource_type: GKE Node Pool
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: Instancias de CloudSQL con uso mínimo que se pueden
      eliminar.
    recommendation_prerequisites: ''
    recommendation_type: Delete Cloud SQL Instance
    resource_type: CloudSQL Instance
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: Instancias de CloudSQL que están sobreaprovisionadas
      y se pueden reducir.
    recommendation_prerequisites: ''
    recommendation_type: Downsize CloudSQL Database
    resource_type: CloudSQL Instance
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: Buckets de Cloud Storage que se benefician de reglas
      de ciclo de vida para eliminar automáticamente versiones de objetos no actuales.
    recommendation_prerequisites: ''
    recommendation_type: Delete Noncurrent Cloud Storage Objects
    resource_type: Storage Bucket
  - category: Migrate
    cloud_provider: GCP
    recommendation_description: Los objetos en el bucket de almacenamiento se pueden
      migrar automáticamente a niveles de archivo para obtener mejores tarifas.
    recommendation_prerequisites: ''
    recommendation_type: Transition Cloud Storage Bucket to Autoclass
    resource_type: Storage Bucket
  - category: Configure
    cloud_provider: GCP
    recommendation_description: Identifica proyectos de Google Cloud que ya utilizan
      el almacenamiento en caché de prompts de Vertex AI, pero cuya tasa de aciertos
      está por debajo del objetivo, y estima el ahorro en costos de entrada que se
      obtendría al alcanzarlo.
    recommendation_prerequisites: ''
    recommendation_type: Optimize Prompt Caching
    resource_type: Vertex AI Project
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Clústeres de Kubernetes con una elevada inactividad
      en CPU o memoria.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Reduce Cluster Idle
    resource_type: Kubernetes Cluster
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Clústeres de Kubernetes con una elevada inactividad
      en CPU o memoria.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Reduce Cluster Idle
    resource_type: Kubernetes Cluster
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: Clústeres de Kubernetes con una elevada inactividad
      en CPU o memoria.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Reduce Cluster Idle
    resource_type: Kubernetes Cluster
  - category: Downsize
    cloud_provider: AWS
    recommendation_description: Los containers están utilizando solo una fracción
      de su CPU o memoria solicitada.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Deployment
    resource_type: Kubernetes Deployment
  - category: Downsize
    cloud_provider: Azure
    recommendation_description: Los containers están utilizando solo una fracción
      de su CPU o memoria solicitada.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Deployment
    resource_type: Kubernetes Deployment
  - category: Downsize
    cloud_provider: GCP
    recommendation_description: Los containers están utilizando solo una fracción
      de su CPU o memoria solicitada.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Downsize Deployment
    resource_type: Kubernetes Deployment
  - category: Terminate
    cloud_provider: AWS
    recommendation_description: Pods de Kubernetes que permanecen bloqueados en Pending,
      unhealthy o Terminating en un nodo y siguen reservando capacidad de nodo pagada.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Fix Stuck Kubernetes Pod
    resource_type: Kubernetes Pod
  - category: Terminate
    cloud_provider: Azure
    recommendation_description: Pods de Kubernetes que permanecen bloqueados en Pending,
      unhealthy o Terminating en un nodo y siguen reservando capacidad de nodo pagada.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Fix Stuck Kubernetes Pod
    resource_type: Kubernetes Pod
  - category: Terminate
    cloud_provider: GCP
    recommendation_description: Pods de Kubernetes que permanecen bloqueados en Pending,
      unhealthy o Terminating en un nodo y siguen reservando capacidad de nodo pagada.
    recommendation_prerequisites: '[Datadog Agent](/agent/)'
    recommendation_type: Fix Stuck Kubernetes Pod
    resource_type: Kubernetes Pod
  - category: Configure
    cloud_provider: OpenAI
    recommendation_description: Identifica las claves de API de OpenAI que ya utilizan
      almacenamiento en caché de prompts por debajo de la tasa de aciertos objetivo
      y recomienda mejorar la configuración de caché para reducir los costos de tokens
      de entrada.
    recommendation_prerequisites: ''
    recommendation_type: Optimize Prompt Caching
    resource_type: API Key
  - category: Configure
    cloud_provider: OpenAI
    recommendation_description: Identifica las claves de API de OpenAI con un gasto
      significativo en procesamiento prioritario y recomienda mover el tráfico tolerante
      a la latencia al estándar para eliminar la prima de prioridad.
    recommendation_prerequisites: ''
    recommendation_type: Reduce OpenAI Priority Processing
    resource_type: API Key
  headers:
  - filter_by: true
    id: category
    name: Categoría de recomendación
  - filter_by: true
    id: cloud_provider
    name: Proveedor
  - filter_by: true
    id: resource_type
    name: Tipo de recurso
  - id: recommendation_type
    name: Tipo de recomendación
  - id: recommendation_description
    name: Descripción de la recomendación
  - id: recommendation_prerequisites
    name: Requisitos previos de la recomendación
title: Recomendaciones de Cloud Cost
---
## Descripción general {#overview}

[Cloud Cost Recommendations][1] proporciona recomendaciones sobre cómo reducir su gasto en la nube y en IA optimizando el uso de sus recursos en la nube y el uso de la API de IA/LLM. Datadog genera un conjunto de recomendaciones combinando sus datos de observabilidad con los datos de facturación de su proveedor subyacente para identificar recursos en la nube huérfanos, heredados o sobreaprovisionados, así como el uso no optimizado de IA.

Las recomendaciones se ejecutan diariamente y se actualizan automáticamente en su cuenta tan pronto como se publican.

- Para **todos los recursos**, también se obtienen [Cloud Cost métricas][6] para ese recurso
- Para todos los **recursos de AWS** además de Kubernetes y EC2, las métricas de AWS también se obtienen de [AWS CloudWatch][7]

{{< img src="cloud_cost/recommendations/cost_recommendations_1.png" alt="Pestaña Overview de la página Cloud Cost Recommendations, que muestra los posibles ahorros mensuales y anuales." style="width:100%;" >}}

Puede ver la lógica detallada para cada tipo de recomendación, junto con las métricas de observabilidad o los datos de costos que se muestran en esta página.

Las recomendaciones admiten [Tag Pipelines][11], lo que le permite filtrar, agrupar y analizar recomendaciones utilizando las etiquetas estandarizadas de su organización. Cualquier regla de etiquetas configurada en Tag Pipelines se aplica automáticamente a las recomendaciones y [se normaliza][12].

También puede consultar sus recomendaciones desde un agente de IA con la herramienta [`cost_recommendations`][17] en el Datadog MCP Server.

Para encontrar ahorros más allá de estas recomendaciones basadas en reglas, ejecute un [análisis de ahorros][20] en Bits Chat. Haga clic en {{< ui >}}Optimize{{< /ui >}} en la barra de filtros para analizar el contexto definido por sus filtros. Bits Chat investiga los datos de costo y uso del contexto. Luego, redacta oportunidades de ahorro, cada una con un propietario, un rango de ahorro estimado y evidencia de respaldo. También puede iniciar un análisis de ahorros desde el banner {{< ui >}}Ask Bits for new savings opportunities{{< /ui >}}.

## Categorías de recomendaciones {#recommendation-categories}

A continuación se presentan las categorías de recomendaciones de Cloud Cost disponibles y sus descripciones.

| Categoría de recomendación | Descripción |
|----------|-------------|
| Terminar | Recursos con señales de que el recurso no se utiliza o tiene una utilización muy baja. Considere terminar o eliminar estos recursos para reducir sus costos. |
| Migre | los recursos con señales de utilización moderadamente bajas u otras ineficiencias. Considere ajustar el tipo de instancia u otros parámetros. |
| Reduzca | los recursos que están subutilizados o sobreaprovisionados. Considere ajustar el tamaño u otros parámetros para reducir costos. |
| Adquiera | recursos con cargos bajo demanda y tiempo de actividad extendido. La compra de una reserva o un Savings Plan puede reducir el costo amortizado del recurso. |
| Configure | los recursos con opciones de configuración que se puedan ajustar para reducir costos sin cambiar la capacidad ni terminar el recurso. |

## Requisitos previos {#prerequisites}

Los siguientes son los requisitos necesarios para recibir recomendaciones de Cloud Cost:

- Cuentas de proveedor (para todas las recomendaciones de Cloud Cost deseadas)
- [Integración y recopilación de recursos de AWS][3] (para recomendaciones de AWS)
- [Integración y recopilación de recursos de Azure][8] (para recomendaciones de Azure)
- [Integración y recopilación de recursos de GCP][10] (para recomendaciones de GCP)
- [Integración de OpenAI][18] (para recomendaciones de OpenAI)
- [Integración de Anthropic][19] (para recomendaciones de Anthropic)
- [Datadog Agent integration][5] (para recomendaciones de reducción de tamaño)

## Configuración {#setup}

Para cada cuenta de nube de la que desee recibir recomendaciones:

1. Configure [Cloud Cost Management][2] para enviar datos de facturación a Datadog.
   - Para Azure, esto requiere utilizar el método de registro de aplicaciones para recopilar datos de facturación.
1. Habilite la [recopilación de recursos][3] para obtener recomendaciones.
   - Para AWS, habilite la recopilación de recursos en la pestaña {{< ui >}}Resource Collection{{< /ui >}} del [mosaico de integración de AWS][4].
   - Para Azure, habilite la recopilación de recursos con la integración adecuada. Si su organización se encuentra en el sitio US3 de Datadog, el [Azure Native Integration][9] habilita esto automáticamente a través de la recopilación de métricas. Para todos los demás sitios, es necesario habilitar la recopilación de recursos dentro del [Azure integration tile][8].
   - Para GCP, habilite la recopilación de recursos en la pestaña {{< ui >}}Resource Collection{{< /ui >}} del [Google Cloud Platform integration tile][10].
1. Instale el [Datadog Agent][5] (necesario para las recomendaciones de reducción de tamaño).

**Nota**: Cloud Cost Recommendations admite la facturación en las monedas que no sean USD de los clientes.

## Riesgo y nivel de esfuerzo {#risk-and-level-of-effort}

Cada recomendación incluye una puntuación de **Riesgo** y una puntuación de **Nivel de esfuerzo** para ayudarle a priorizar qué recomendaciones aplicar primero. Ambas puntuaciones utilizan una escala de {{< ui >}}Low{{< /ui >}}, {{< ui >}}Medium{{< /ui >}} y {{< ui >}}High{{< /ui >}}. Aparecen como las columnas {{< ui >}}Risk{{< /ui >}} y {{< ui >}}Effort{{< /ui >}} en la tabla {{< ui >}}Active Recommendations{{< /ui >}} y en el panel lateral de cada recomendación.

| Riesgo | Descripción |
|--------|-------------|
| {{< ui >}}Low{{< /ui >}} | Seguro y fácil de deshacer: sin datos en riesgo o totalmente recuperables, recurso fácilmente recreable, aislado, sin impacto en el tiempo de ejecución. |
| {{< ui >}}Medium{{< /ui >}} | Recuperable pero requiere esfuerzo: datos o recursos restaurables mediante instantánea o reaprovisionamiento, impacto limitado a una aplicación o carga de trabajo, solo una breve interrupción. |
| {{< ui >}}High{{< /ui >}} | Difícil de deshacer o de alto impacto si es incorrecto: pérdida de datos irreversible, un recurso que no se puede recrear, amplio radio de impacto o posible tiempo de inactividad en una carga de trabajo activa. |


| Nivel de esfuerzo | Descripción |
|--------|-------------|
| {{< ui >}}Low{{< /ui >}} | Un cambio rápido que toma minutos. Generalmente un solo interruptor de consola o llamada a API, y totalmente automatizable. |
| {{< ui >}}Medium{{< /ui >}} | Un esfuerzo moderado que toma de horas a días. Requiere algo de scripting, pruebas o coordinación con otro equipo. |
| {{< ui >}}High{{< /ui >}} | Un esfuerzo importante que toma semanas. Un cambio arquitectónico o coordinación entre varios equipos.|

Utilice las columnas {{< ui >}}Risk{{< /ui >}} y {{< ui >}}Effort{{< /ui >}} para priorizar las recomendaciones que son de bajo riesgo, bajo esfuerzo, o ambas. 

## Estados de las recomendaciones {#recommendation-statuses}

Asigne un estado a cada recomendación para realizar un seguimiento del progreso de la optimización de costos en sus equipos. Los estados persisten cuando las recomendaciones se regeneran diariamente. No necesita volver a clasificar las mismas recomendaciones.

Cuando realiza el seguimiento de una recomendación en Datadog Work Management, su estado coincide con el estado del elemento de trabajo y puede sincronizarse en ambas direcciones con herramientas de emisión de tickets de terceros. Consulte la sección [Realizar el seguimiento de recomendaciones como elementos de trabajo](#track-recommendations-as-work-items).

| Estado | Descripción |
|--------|-------------|
| {{< ui >}}Open{{< /ui >}} | (Predeterminado) La recomendación no ha sido clasificada. |
| {{< ui >}}In Progress{{< /ui >}} | Se está trabajando para abordar esta recomendación. |
| {{< ui >}}Completed{{< /ui >}} | La acción recomendada ha sido tomada o ya no es relevante. |
| {{< ui >}}Dismissed{{< /ui >}} | No se planea realizar ningún trabajo para esta recomendación durante el período de tiempo especificado al descartarla. |

### Filtrar recomendaciones por estado {#filter-recommendations-by-status}

Utilice las pestañas de estado en la parte superior de la página [{{< ui >}}Cloud Cost Recommendations{{< /ui >}}][1] para filtrar la lista por estado. Las pestañas disponibles son {{< ui >}}Open{{< /ui >}}, {{< ui >}}In Progress{{< /ui >}}, {{< ui >}}Completed{{< /ui >}} y {{< ui >}}Dismissed{{< /ui >}}. Cada pestaña muestra el ahorro total estimado para las recomendaciones en ese estado.

### Seguimiento de ahorros por estado {#track-savings-by-status}

Cada pestaña de estado muestra el ahorro total estimado para las recomendaciones en ese estado:

- {{< ui >}}Open{{< /ui >}}: Ahorros potenciales de las recomendaciones que no han sido clasificadas.
- {{< ui >}}In Progress{{< /ui >}}: Ahorros estimados de las recomendaciones con trabajo en curso.
- {{< ui >}}Completed{{< /ui >}}: Ahorros realizados de las recomendaciones donde se ha tomado la acción recomendada.
- {{< ui >}}Dismissed{{< /ui >}}: Ahorros estimados de las recomendaciones que han sido descartadas.

### Cambiar el estado de una recomendación {#change-a-recommendation-status}

Puede cambiar el estado de una recomendación de tres maneras:

- **Actualización masiva**: Seleccione una o más recomendaciones en {{< ui >}}Active Recommendations{{< /ui >}}, luego elija un estado de la barra de herramientas sobre la tabla para aplicarlo a todas las recomendaciones seleccionadas.
- **Desde la tabla**: Utilice el menú desplegable de estado en la columna {{< ui >}}Status{{< /ui >}} para seleccionar un nuevo estado directamente de la lista de recomendaciones.
- **Desde el panel lateral**: Haga clic en una recomendación para abrir el panel lateral, luego utilice el menú desplegable de estado para seleccionar un nuevo estado.

## Ejecución de acciones de recomendación {#recommendation-action-taking}

Puede actuar sobre las recomendaciones para ahorrar dinero y optimizar los costos con las siguientes opciones:

- **Work Management**: Realice el seguimiento de las recomendaciones con elementos de trabajo y tickets de terceros. Consulte la sección [Seguimiento de recomendaciones como elementos de trabajo](#track-recommendations-as-work-items).
- **[Bits Code][14] correcciones de código**: Las correcciones de código están disponibles para las recomendaciones de S3 y DynamoDB aplicables, así como para la recomendación de reducir el tamaño de la implementación de Kubernetes. En estas situaciones, Bits Code crea pull requests listos para producción para implementar cambios en los recursos de la nube y optimizaciones de costos en Terraform o Helm charts, respectivamente. [Configure Bits Code][13] para usar esta función.
- **Copy Fix Prompt**: Para las recomendaciones que cuentan con un prompt de corrección, haga clic en {{< ui >}}Copy Fix Prompt{{< /ui >}} en el panel lateral de la recomendación. Esto copia un prompt listo para usar en su portapapeles, el cual describe la recomendación, el recurso afectado y el cambio sugerido. Pegue el prompt en el agente de codificación de IA que ya utiliza, como Grok Build, GitHub Copilot o Claude Code. El agente puede entonces implementar el cambio en su repositorio. Esto difiere de [Bits Code][14], que abre automáticamente una solicitud de extracción para un conjunto más limitado de tipos de recomendación. No se requiere configuración adicional.
- **[Análisis de ahorros en Bits Chat][20]**: Haga clic en {{< ui >}}Optimize{{< /ui >}} en la barra de filtros para que Bits Chat encuentre oportunidades de ahorro en el contexto filtrado. Bits Chat puede crear elementos de trabajo de Work Management o Notebooks para que cada equipo propietario pueda actuar sobre ellos.
- **1-click Workflow Automation actions**: Las acciones están disponibles para un conjunto limitado de recomendaciones, lo que permite a los usuarios ejecutar las acciones sugeridas, como hacer clic en {{< ui >}}Delete EBS Volume{{< /ui >}}, directamente dentro de Cloud Cost Management.
- **[Automatizaciones de optimización de costos][15]**: Configure automatizaciones que actúen sobre las recomendaciones de forma continua en un horario recurrente. Las automatizaciones tienen un alcance limitado a cuentas, regiones y etiquetas específicas, e incluyen medidas de seguridad como instantáneas previas a la acción y aprobación humana opcional a través de Slack o Microsoft Teams.
- **[Notifications][16]**: Configure reglas de notificación que envíen un resumen recurrente por Slack o Microsoft Teams de las recomendaciones coincidentes, sin realizar ninguna acción.
- **Descartar**: Utilice {{< ui >}}Dismiss{{< /ui >}} en el panel lateral de recomendaciones para ocultar una recomendación durante un período de tiempo elegido y proporcionar un motivo. Las recomendaciones descartadas se mueven a la pestaña {{< ui >}}Dismissed{{< /ui >}}.

## Seguimiento de recomendaciones como elementos de trabajo {#track-recommendations-as-work-items}

Realice el seguimiento de las recomendaciones en [Datadog Work Management][21] para asignar el trabajo de remediación y seguirlo hasta su finalización. Cada recomendación con seguimiento tiene su propio elemento de trabajo, y los elementos completados aparecen como ahorros realizados en la pestaña {{< ui >}}Completed{{< /ui >}}. También puede agregar un ticket de terceros, como un ticket de Jira, Linear o ServiceNow, al elemento de trabajo. Los equipos pueden trabajar entonces en la herramienta que ya utilizan. Para conocer las herramientas compatibles y la configuración, consulte la sección [Third-party tickets][24] de la página Notifications and Integrations de Work Management.

El estado de una recomendación siempre coincide con el estado de su elemento de trabajo. Cuando cambia el estado de una recomendación o la descarta, Datadog actualiza el elemento de trabajo, y viceversa.

Si el ticket de terceros del elemento de trabajo utiliza una plantilla de integración con [two-way sync][24] habilitada para el estado, los cambios en esa herramienta también actualizan el elemento de trabajo y el estado de la recomendación.

### Seguimiento de una sola recomendación {#track-a-single-recommendation}

1. Haga clic en una recomendación para abrir su panel lateral.
1. Si la recomendación no tiene ticket, haga clic en {{< ui >}}Add Jira Issue{{< /ui >}} (disponible cuando la integración de Jira está configurada) o en {{< ui >}}Create Work Item{{< /ui >}} en la sección {{< ui >}}Next Steps{{< /ui >}}. Para otras herramientas de tickets, haga clic en la flecha junto a ese botón y seleccione una opción, como {{< ui >}}Add Linear Issue{{< /ui >}}.
1. En el formulario, cree un elemento de trabajo o ticket desde la pestaña {{< ui >}}Create New{{< /ui >}}. Para un ticket de terceros, puede vincular uno existente desde la pestaña {{< ui >}}Add to Existing{{< /ui >}}.

Una vez que una recomendación tiene un ticket, el botón en la sección {{< ui >}}Next Steps{{< /ui >}} lo muestra, como `Work Item: <KEY>` o una clave de incidencia de Jira. Haga clic en el botón para abrir el ticket. Para ver todos los tickets de una recomendación, haga clic en la flecha junto al botón. El menú enumera los tickets de la recomendación, seguidos de opciones para agregar un ticket en cada herramienta que aún no tenga uno.

Puede desvincular una incidencia de Jira o Linear desde este menú. Para ServiceNow:

- No puede desvincular tickets de ServiceNow.
- Solo puede vincular incidentes existentes.
- Los nuevos tickets de ServiceNow son Incidents, o Security Incidents cuando el proyecto de Work Management envía elementos de trabajo a Security Incident Response.

### Seguimiento masivo de recomendaciones {#track-recommendations-in-bulk}

1. En la tabla, seleccione las recomendaciones a las que desea hacer seguimiento.
1. En la barra de herramientas sobre la tabla, haga clic en {{< ui >}}Create Work Item{{< /ui >}} o en una opción para una herramienta de tickets, como {{< ui >}}Add Jira Issue{{< /ui >}}.
1. En el formulario, seleccione en Work Management el {{< ui >}}Project{{< /ui >}} para los elementos de trabajo. Para un ticket de terceros, cree un ticket desde la pestaña {{< ui >}}Create New{{< /ui >}} o vincule uno existente desde la pestaña {{< ui >}}Add to Existing{{< /ui >}}.

Datadog crea un elemento de trabajo principal que agrupa las recomendaciones seleccionadas, con un elemento de trabajo secundario para cada recomendación. Datadog adjunta el ticket de terceros únicamente al elemento de trabajo principal. Si una recomendación ya tiene un elemento de trabajo, Datadog mueve ese elemento de trabajo bajo el nuevo elemento principal y dentro del proyecto seleccionado.

**Nota**: Completar un elemento de trabajo principal no completa automáticamente sus elementos de trabajo secundarios.

### Ver tickets vinculados {#view-linked-tickets}

- **{{< ui >}}Link{{< /ui >}} columna**: En la tabla, la columna {{< ui >}}Link{{< /ui >}} muestra los tickets de terceros vinculados a cada recomendación y a su elemento de trabajo principal. Cada herramienta se muestra con su logotipo, como el logotipo de Jira. Cuando una recomendación tiene varios tickets en la misma herramienta, haga clic en el logotipo de esa herramienta para verlos en una lista.
- **Panel lateral**: El menú junto al botón en la sección {{< ui >}}Next Steps{{< /ui >}} enumera los tickets propios de la recomendación y, a continuación, los tickets de su elemento principal, etiquetados como `Parent: <KEY>`.

Para filtrar las recomendaciones por ticket vinculado, haga clic en {{< ui >}}+ Filter{{< /ui >}} y busque `work item`, `jira`, `linear` o `servicenow` para ver los filtros disponibles.

## Descripciones de recomendaciones y recursos {#recommendation-and-resource-descriptions}

{{< multifilter-search >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/recommendations
[2]: /es/cloud_cost_management/setup/aws/#setup
[3]: /es/integrations/amazon_web_services/#resource-collection
[4]: https://app.datadoghq.com/integrations/aws
[5]: /es/agent/
[6]: /es/cloud_cost_management/container_cost_allocation/?tab=aws#cost-metrics
[7]: /es/integrations/amazon_s3_storage_lens/
[8]: https://app.datadoghq.com/integrations/azure
[9]: /es/integrations/azure/
[10]: https://app.datadoghq.com/integrations/gcp
[11]: /es/cloud_cost_management/allocation/tag_pipelines/
[12]: /es/cloud_cost_management/tags/#how-tags-are-normalized
[13]: /es/bits_ai/bits_code/setup
[14]: /es/bits_ai/bits_code/
[15]: /es/cloud_cost_management/recommendations/cost_optimization_automation/
[16]: /es/cloud_cost_management/recommendations/notifications/
[17]: /es/mcp_server/tools/#cost_recommendations
[18]: /es/cloud_cost_management/setup/saas_costs/?tab=openai#configure-your-saas-accounts
[19]: /es/cloud_cost_management/setup/saas_costs/?tab=anthropic#configure-your-saas-accounts
[20]: /es/cloud_cost_management/cloud_cost_skill/#savings-analysis
[21]: /es/incident_response/work_management/
[24]: /es/incident_response/work_management/notifications_integrations/#third-party-tickets