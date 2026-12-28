---
description: 컨테이너 모니터링 설정 및 구성을 위한 가이드 목록
disable_toc: true
private: true
title: Containers 가이드
---
{{< whatsnext desc="일반 컨테이너 가이드:" >}}
    {{< nextlink href="/containers/guide/kubernetes_daemonset" >}}DaemonSet를 사용하여 Kubernetes에 Datadog Agent 수동 설치 및 구성{{< /nextlink >}}
    {{< nextlink href="/containers/guide/build-container-agent" >}}Datadog Agent 이미지 빌드{{< /nextlink >}}
    {{< nextlink href="/containers/guide/autodiscovery-management" >}}컨테이너 탐지 관리{{< /nextlink >}}
    {{< nextlink href="/containers/guide/operator-advanced" >}}Datadog Operator를 위한 고급 설정{{< /nextlink >}}
    {{< nextlink href="/containers/guide/container-images-for-docker-environments" >}}Docker 환경을 위한 Container Images{{< /nextlink >}}
    {{< nextlink href="/containers/guide/compose-and-the-datadog-agent" >}}Compose와 Datadog Agent{{< /nextlink >}}
    {{< nextlink href="/containers/guide/docker-deprecation" >}}Kubernetes에서 Docker 사용 중단{{< /nextlink >}}
    {{< nextlink href="/containers/guide/podman-support-with-docker-integration" >}}Podman 컨테이너 런타임에서 Docker 통합 사용{{< /nextlink >}}
    {{< nextlink href="/containers/guide/readonly-root-filesystem" >}}읽기 전용 루트 파일 시스템으로 Datadog Agent 실행{{< /nextlink >}}
    {{< nextlink href="/containers/guide/changing_container_registry" >}}컨테이너 레지스트리 변경하기{{< /nextlink >}}
    {{< nextlink href="/containers/guide/sync_container_images" >}}Datadog 이미지와 비공개 레지스트리의 동기화{{< /nextlink >}}
    {{< nextlink href="/containers/guide/how-to-import-datadog-resources-into-terraform/" >}}Datadog 리소스를 Terraform으로 가져오는 방법{{< /nextlink >}}
    {{< nextlink href="/containers/guide/manage-datadogpodautoscaler-with-argocd/" >}}ArgoCD로 DatadogPodAutoscaler 관리{{< /nextlink >}}
    {{< nextlink href="/containers/guide/manage-datadogpodautoscaler-with-terraform/" >}}Terraform으로 DatadogPodAutoscaler 관리{{< /nextlink >}}
    {{< nextlink href="/containers/guide/kubernetes-cluster-name-detection/" >}}Kubernetes 클러스터 이름 탐지{{< /nextlink >}}
    {{< nextlink href="/containers/guide/kubernetes-legacy/" >}}Kubernetes 레거시{{< /nextlink >}}
    {{< nextlink href="/containers/guide/kubernetes-windows-deployments/" >}}Windows 노드가 있는 Kubernetes에 Datadog Agent 설치{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Autodiscovery 가이드:" >}}
    {{< nextlink href="/containers/guide/autodiscovery-with-jmx" >}}JMX를 사용한 Autodiscovery{{< /nextlink >}}
    {{< nextlink href="/containers/guide/ad_identifiers" >}}컨테이너 식별자: 특정 컨테이너에 Autodiscovery 구성 파일 템플릿 적용{{< /nextlink >}}
    {{< nextlink href="/containers/guide/template_variables" >}}Autodiscovery 템플릿 변수: 구성 설정의 동적 입력{{< /nextlink >}}
    {{< nextlink href="/containers/guide/auto_conf" >}}Autodiscovery 자동 구성: 일반적인 통합을 위한 기본 구성{{< /nextlink >}}
    {{< nextlink href="/containers/guide/configure-autodiscovery-with-the-datadoginstrumentation-crd" >}}DatadogInstrumentation CRD로 Autodiscovery 구성{{< /nextlink >}}
    {{< nextlink href="/containers/guide/autodiscovery-examples" >}}상세 Autodiscovery 템플릿 예제{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Cluster Agent 가이드:" >}}
    {{< nextlink href="/containers/guide/cluster_agent_autoscaling_metrics" >}}Cluster Agent에서 사용자 지정 및 외부 메트릭을 사용한 자동 확장{{< /nextlink >}}
    {{< nextlink href="/containers/guide/clustercheckrunners" >}}Cluster Check 러너{{< /nextlink >}}
    {{< nextlink href="/containers/guide/cluster_agent_disable_admission_controller" >}}Cluster Agent를 사용하여 Datadog Admission Controller 비활성화{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Operator 가이드:" >}}
    {{< nextlink href="/containers/guide/datadogoperator_migration" >}}Datadog Operator 버전 1.0으로 마이그레이션{{< /nextlink >}}
    {{< nextlink href="/containers/guide/operator-eks-addon" >}}Datadog Operator 애드온을 사용해 Amazon EKS에 Datadog Agent 설치하기{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="AWS 가이드:" >}}
    {{< nextlink href="/containers/guide/aws-batch-ecs-fargate" >}}ECS Fargate와 Datadog Agent를 포함하는 AWS Batch{{< /nextlink >}}
{{< /whatsnext >}}