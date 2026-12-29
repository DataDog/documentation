---
description: Lista de guías para la instalación y configuración del monitoreo de contenedores
disable_toc: true
private: true
title: Guías de Containers
---
{{< whatsnext desc="Guías generales de contenedores:" >}}
    {{< nextlink href="/containers/guide/kubernetes_daemonset" >}}Instalación y configuración manual del Datadog Agent en Kubernetes con DaemonSet{{< /nextlink >}}
    {{< nextlink href="/containers/guide/build-container-agent" >}}Creación de una imagen del Datadog Agent{{< /nextlink >}}
    {{< nextlink href="/containers/guide/autodiscovery-management" >}}Gestión del descubrimiento de contenedores{{< /nextlink >}}
    {{< nextlink href="/containers/guide/operator-advanced" >}}Configuración avanzada para Datadog Operator{{< /nextlink >}}
    {{< nextlink href="/containers/guide/container-images-for-docker-environments" >}}Container Images para entornos Docker{{< /nextlink >}}
    {{< nextlink href="/containers/guide/compose-and-the-datadog-agent" >}}Compose y el Datadog Agent{{< /nextlink >}}
    {{< nextlink href="/containers/guide/docker-deprecation" >}}Declarar obsoleto Docker en Kubernetes{{< /nextlink >}}
    {{< nextlink href="/containers/guide/podman-support-with-docker-integration" >}}Uso de la integración de Docker con el entorno de ejecución de contenedores Podman{{< /nextlink >}}
    {{< nextlink href="/containers/guide/readonly-root-filesystem" >}}Ejecución del Datadog Agent con un sistema de archivos raíz de solo lectura{{< /nextlink >}}
    {{< nextlink href="/containers/guide/changing_container_registry" >}}Cambio de su registro de contenedores{{< /nextlink >}}
    {{< nextlink href="/containers/guide/sync_container_images" >}}Sincronizar las imágenes de Datadog con un registro privado{{< /nextlink >}}
    {{< nextlink href="/containers/guide/how-to-import-datadog-resources-into-terraform/" >}}Cómo importar recursos de Datadog a Terraform{{< /nextlink >}}
    {{< nextlink href="/containers/guide/manage-datadogpodautoscaler-with-argocd/" >}}[Administrar DatadogPodAutoscaler con ArgoCD][12]{{< /nextlink >}}
    {{< nextlink href="/containers/guide/manage-datadogpodautoscaler-with-terraform/" >}}[Administrar DatadogPodAutoscaler con Terraform][13]{{< /nextlink >}}
    {{< nextlink href="/containers/guide/kubernetes-cluster-name-detection/" >}}Detección del nombre del clúster de Kubernetes{{< /nextlink >}}
    {{< nextlink href="/containers/guide/kubernetes-legacy/" >}}Kubernetes heredado{{< /nextlink >}}
    {{< nextlink href="/containers/guide/kubernetes-windows-deployments/" >}}Instalación del Datadog Agent en Kubernetes con nodos de Windows{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Guías de Autodiscovery:" >}}
    {{< nextlink href="/containers/guide/autodiscovery-with-jmx" >}}Autodiscovery con JMX{{< /nextlink >}}
    {{< nextlink href="/containers/guide/ad_identifiers" >}}Identificadores de contenedor: Aplique una plantilla de archivo de configuración de Autodiscovery a un contenedor específico{{< /nextlink >}}
    {{< nextlink href="/containers/guide/template_variables" >}}Variables de plantilla de Autodiscovery: Complete dinámicamente los ajustes de configuración{{< /nextlink >}}
    {{< nextlink href="/containers/guide/auto_conf" >}}Configuración automática de Autodiscovery: Configuración base predeterminada para integraciones comunes{{< /nextlink >}}
    {{< nextlink href="/containers/guide/configure-autodiscovery-with-the-datadoginstrumentation-crd" >}}Configure Autodiscovery con el CRD DatadogInstrumentation{{< /nextlink >}}
    {{< nextlink href="/containers/guide/autodiscovery-examples" >}}Ejemplos detallados de plantillas de Autodiscovery{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Guías del Cluster Agent:" >}}
    {{< nextlink href="/containers/guide/cluster_agent_autoscaling_metrics" >}}Escalamiento automático con métricas personalizadas y externas en el Cluster Agent{{< /nextlink >}}
    {{< nextlink href="/containers/guide/clustercheckrunners" >}}Cluster Check Runners{{< /nextlink >}}
    {{< nextlink href="/containers/guide/cluster_agent_disable_admission_controller" >}}Deshabilite el Datadog Admission Controller con el Cluster Agent{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Guías del operador:" >}}
    {{< nextlink href="/containers/guide/datadogoperator_migration" >}}Migración a la versión 1.0 del Datadog Operator{{< /nextlink >}}
    {{< nextlink href="/containers/guide/operator-eks-addon" >}}Instalación del Datadog Agent en Amazon EKS con el complemento Datadog Operator{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Guías de AWS:" >}}
    {{< nextlink href="/containers/guide/aws-batch-ecs-fargate" >}}AWS Batch con ECS Fargate y el Datadog Agent{{< /nextlink >}}
{{< /whatsnext >}}