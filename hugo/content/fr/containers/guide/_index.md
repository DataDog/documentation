---
description: Liste de guides pour la configuration et le paramétrage de la surveillance
  des conteneurs
disable_toc: true
private: true
title: Guides Containers
---
{{< whatsnext desc="Guides généraux sur les Containers :" >}}
    {{< nextlink href="/containers/guide/kubernetes_daemonset" >}}Installer et configurer manuellement le Datadog Agent sur Kubernetes avec DaemonSet{{< /nextlink >}}
    {{< nextlink href="/containers/guide/build-container-agent" >}}Construire une image du Datadog Agent{{< /nextlink >}}
    {{< nextlink href="/containers/guide/autodiscovery-management" >}}Gestion de la découverte de conteneurs{{< /nextlink >}}
    {{< nextlink href="/containers/guide/operator-advanced" >}}Configuration avancée du Datadog Operator{{< /nextlink >}}
    {{< nextlink href="/containers/guide/container-images-for-docker-environments" >}}Container Images pour les environnements Docker{{< /nextlink >}}
    {{< nextlink href="/containers/guide/compose-and-the-datadog-agent" >}}Compose et le Datadog Agent{{< /nextlink >}}
    {{< nextlink href="/containers/guide/docker-deprecation" >}}Abandon progressif de Docker dans Kubernetes{{< /nextlink >}}
    {{< nextlink href="/containers/guide/podman-support-with-docker-integration" >}}Utilisation de l'intégration Docker avec l'environnement d'exécution de conteneurs Podman{{< /nextlink >}}
    {{< nextlink href="/containers/guide/readonly-root-filesystem" >}}Exécution du Datadog Agent avec un système de fichiers racine en lecture seule{{< /nextlink >}}
    {{< nextlink href="/containers/guide/changing_container_registry" >}}Modification de votre registre de conteneurs{{< /nextlink >}}
    {{< nextlink href="/containers/guide/sync_container_images" >}}Synchroniser les images de Datadog avec un registre privé{{< /nextlink >}}
    {{< nextlink href="/containers/guide/how-to-import-datadog-resources-into-terraform/" >}}Comment importer des ressources Datadog dans Terraform{{< /nextlink >}}
    {{< nextlink href="/containers/guide/manage-datadogpodautoscaler-with-argocd/" >}}Gérez DatadogPodAutoscaler avec ArgoCD{{< /nextlink >}}
    {{< nextlink href="/containers/guide/manage-datadogpodautoscaler-with-terraform/" >}}Gérez DatadogPodAutoscaler avec Terraform{{< /nextlink >}}
    {{< nextlink href="/containers/guide/kubernetes-cluster-name-detection/" >}}Détection du nom de cluster Kubernetes{{< /nextlink >}}
    {{< nextlink href="/containers/guide/kubernetes-legacy/" >}}Kubernetes hérité{{< /nextlink >}}
    {{< nextlink href="/containers/guide/kubernetes-windows-deployments/" >}}Installer le Datadog Agent sur Kubernetes avec des nœuds Windows{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Guides d'Autodiscovery :" >}}
    {{< nextlink href="/containers/guide/autodiscovery-with-jmx" >}}Autodiscovery avec JMX{{< /nextlink >}}
    {{< nextlink href="/containers/guide/ad_identifiers" >}}Identifiants de conteneur : appliquer un modèle de fichier de configuration Autodiscovery à un conteneur spécifique{{< /nextlink >}}
    {{< nextlink href="/containers/guide/template_variables" >}}Variables de modèle Autodiscovery : renseigner dynamiquement les paramètres de configuration{{< /nextlink >}}
    {{< nextlink href="/containers/guide/auto_conf" >}}Autoconfiguration d'Autodiscovery : configuration de base par défaut pour les intégrations courantes{{< /nextlink >}}
    {{< nextlink href="/containers/guide/configure-autodiscovery-with-the-datadoginstrumentation-crd" >}}Configurez Autodiscovery avec la CRD DatadogInstrumentation.{{< /nextlink >}}
    {{< nextlink href="/containers/guide/autodiscovery-examples" >}}Exemples détaillés de modèles Autodiscovery{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Guides du Cluster Agent :" >}}
    {{< nextlink href="/containers/guide/cluster_agent_autoscaling_metrics" >}}Mise à l'échelle automatique avec des métriques personnalisées et externes dans le Cluster Agent{{< /nextlink >}}
    {{< nextlink href="/containers/guide/clustercheckrunners" >}}Cluster Check Runners{{< /nextlink >}}
    {{< nextlink href="/containers/guide/cluster_agent_disable_admission_controller" >}}Désactiver le Datadog Admission Controller avec le Cluster Agent{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Guides de l'Operator :" >}}
    {{< nextlink href="/containers/guide/datadogoperator_migration" >}}Migration vers la version 1.0 du Datadog Operator{{< /nextlink >}}
    {{< nextlink href="/containers/guide/operator-eks-addon" >}}Installation du Datadog Agent sur Amazon EKS avec le module complémentaire Datadog Operator{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Guides AWS :" >}}
    {{< nextlink href="/containers/guide/aws-batch-ecs-fargate" >}}AWS Batch avec ECS Fargate et le Datadog Agent{{< /nextlink >}}
{{< /whatsnext >}}