---
title: Containers Guides
description: List of guides for container monitoring setup and configuration
private: true
disable_toc: true
---

{{< whatsnext desc="General containers guides:" >}}
    {{< nextlink href="/containers/guide/kubernetes_daemonset" >}}Manually install and configure the Datadog Agent on Kubernetes with DaemonSet{{< /nextlink >}}
    {{< nextlink href="/containers/guide/build-container-agent" >}}Build a Datadog Agent image{{< /nextlink >}}
    {{< nextlink href="/containers/guide/autodiscovery-management" >}}Container discovery management{{< /nextlink >}}
    {{< nextlink href="/containers/guide/operator-advanced" >}}Advanced setup for Datadog Operator{{< /nextlink >}}
    {{< nextlink href="/containers/guide/container-images-for-docker-environments" >}}Container Images for Docker Environments{{< /nextlink >}}
    {{< nextlink href="/containers/guide/compose-and-the-datadog-agent" >}}Compose and the Datadog Agent{{< /nextlink >}}
    {{< nextlink href="/containers/guide/docker-deprecation" >}}Deprecating Docker in Kubernetes{{< /nextlink >}}
    {{< nextlink href="/containers/guide/podman-support-with-docker-integration" >}}Using the Docker integration with Podman container runtime{{< /nextlink >}}
    {{< nextlink href="/containers/guide/readonly-root-filesystem" >}}Running the Datadog Agent with a Read-Only Root Filesystem{{< /nextlink >}}
    {{< nextlink href="/containers/guide/changing_container_registry" >}}Changing Your Container Registry{{< /nextlink >}}
    {{< nextlink href="/containers/guide/sync_container_images" >}}Synchronize Datadog's images with a private registry{{< /nextlink >}}
    {{< nextlink href="/containers/guide/how-to-import-datadog-resources-into-terraform/" >}}How to Import Datadog Resources into Terraform{{< /nextlink >}}
    {{< nextlink href="/containers/guide/manage-datadogpodautoscaler-with-argocd/" >}}Manage DatadogPodAutoscaler with ArgoCD{{< /nextlink >}}
    {{< nextlink href="/containers/guide/manage-datadogpodautoscaler-with-terraform/" >}}Manage DatadogPodAutoscaler with Terraform{{< /nextlink >}}
    {{< nextlink href="/containers/guide/kubernetes-cluster-name-detection/" >}}Kubernetes Cluster Name Detection{{< /nextlink >}}
    {{< nextlink href="/containers/guide/kubernetes-legacy/" >}}Kubernetes Legacy{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Autodiscovery guides:" >}}
    {{< nextlink href="/containers/guide/autodiscovery-with-jmx" >}}Autodiscovery with JMX{{< /nextlink >}}
    {{< nextlink href="/containers/guide/ad_identifiers" >}}Container identifiers: Apply an Autodiscovery configuration file template to a specific container{{< /nextlink >}}
    {{< nextlink href="/containers/guide/template_variables" >}}Autodiscovery template variables: Dynamically populate configuration settings{{< /nextlink >}}
    {{< nextlink href="/containers/guide/auto_conf" >}}Autodiscovery auto-configuration: Default base configuration for common integrations{{< /nextlink >}}
    {{< nextlink href="/containers/guide/configure-autodiscovery-with-the-datadoginstrumentation-crd" >}}Configure Autodiscovery with DatadogInstrumentation CRD{{< /nextlink >}}
    {{< nextlink href="/containers/guide/autodiscovery-examples" >}}Detailed Autodiscovery template examples{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Cluster Agent guides:" >}}
    {{< nextlink href="/containers/guide/cluster_agent_autoscaling_metrics" >}}Autoscaling with custom and external metrics in the Cluster Agent{{< /nextlink >}}
    {{< nextlink href="/containers/guide/clustercheckrunners" >}}Cluster Check Runners{{< /nextlink >}}
    {{< nextlink href="/containers/guide/cluster_agent_disable_admission_controller" >}}Disable the Datadog Admission Controller with the Cluster Agent{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Operator guides:" >}}
    {{< nextlink href="/containers/datadog_operator/advanced_install" >}}Install the Datadog Operator{{< /nextlink >}}
    {{< nextlink href="/containers/datadog_operator/configuration" >}}Configure the Datadog Operator{{< /nextlink >}}
    {{< nextlink href="/containers/datadog_operator/providers" >}}Configure providers with the Datadog Operator{{< /nextlink >}}
    {{< nextlink href="/containers/datadog_operator/datadog_agent_profiles" >}}Manage multiple Agent configurations with Datadog Agent Profiles{{< /nextlink >}}
    {{< nextlink href="/containers/datadog_operator/migration" >}}Migrate to the Datadog Operator from the Datadog Helm chart{{< /nextlink >}}
    {{< nextlink href="/containers/datadog_operator/untaint_controller" >}}Delay scheduling on new nodes until the Agent is ready{{< /nextlink >}}
    {{< nextlink href="/containers/guide/datadogoperator_migration" >}}Migration to version 1.0 of the Datadog Operator{{< /nextlink >}}
    {{< nextlink href="/containers/guide/operator-eks-addon" >}}Installing the Datadog Agent on Amazon EKS with the Datadog Operator add-on{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="AWS guides:" >}}
    {{< nextlink href="/containers/guide/aws-batch-ecs-fargate" >}}AWS Batch with ECS Fargate and the Datadog Agent{{< /nextlink >}}
{{< /whatsnext >}}
