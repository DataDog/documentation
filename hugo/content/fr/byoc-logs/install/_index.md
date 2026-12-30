---
aliases:
- /fr/cloudprem/install/
description: Découvrez comment déployer BYOC Logs sur diverses plateformes et dans
  divers environnements.
title: Installer BYOC Logs
---
## Présentation {#overview}

BYOC (Bring Your Own Cloud) Logs nécessite **Kubernetes** pour les déploiements en production. BYOC Logs est pris en charge sur Amazon EKS, Google GKE et Azure AKS. Une [installation Docker][2] est également disponible pour l'évaluation et les tests locaux uniquement.

<div class="alert alert-warning">
<strong>Docker est destiné à l'évaluation uniquement.</strong> La méthode d'installation Docker est conçue pour explorer les fonctionnalités de BYOC Logs localement. Pour les charges de travail en production, déployez sur une plateforme Kubernetes prise en charge.
</div>

## Prérequis {#prerequisites}

Choisissez une méthode de déploiement avant de préparer votre environnement :

| Méthode | Plateformes | Connexion à Datadog | Périmètre |
|---|---|---|---|
| [Datadog Operator][3] | AWS EKS | Connexion inversée | Nouveaux déploiements avec l'Operator v1.33.0 ou version ultérieure. Gère le moteur et les Workers pour les Observability Pipelines existants. |
| [Charts Helm BYOC et Worker][4] | Amazon EKS, Google GKE, Azure AKS | Connexion inversée ; Ingress là où le guide de la plateforme le permet | Installez et configurez le moteur et les Workers séparément. |
| [Docker][2] | Environnement local | Connexion inversée | Évaluation uniquement. |

L'Operator ne provisionne pas le stockage d'objets, PostgreSQL, les rôles IAM ou les définitions d'Observability Pipeline. L'Operator prend uniquement en charge Amazon EKS. Les exigences de plateforme suivantes s'appliquent à toutes les méthodes de déploiement.

<div class="alert alert-info">
Si vous ne voyez pas l'entrée BYOC Logs dans le menu Logs, contactez votre équipe de compte Datadog pour activer BYOC Logs sur votre compte.
</div>

### ID du cluster {#cluster-id}

Définissez `config.cluster_id` dans les valeurs Helm de BYOC Logs sur un identifiant significatif et stable pour le cluster. L'ID du cluster fait partie de chaque nom d'index BYOC Logs :

```
byoc--<cluster_id>--<index_name>
```

Ces noms d'index apparaissent sous {{< ui >}}BYOC INDEXES{{< /ui >}} dans Log Explorer et peuvent être utilisés dans les requêtes de surveillance et de dashboard.

Configurez l'ID du cluster dans les valeurs Helm :

```yaml
config:
  cluster_id: <CLUSTER_ID>
```

Modifier l'ID du cluster après l'installation change les noms d'index BYOC Logs et peut interrompre l'ingestion et la recherche. Pour le modifier, suivez [Renommer un cluster BYOC Logs][5].

### Exigences du cluster Kubernetes {#kubernetes-cluster-requirements}

| Exigence            | Détails                                                                                  |
|------------------------|------------------------------------------------------------------------------------------|
| **Version de Kubernetes** | 1.25 ou supérieure                                                                           |
| **Plateformes prises en charge** | - AWS EKS<br>- Google GKE<br>- Azure AKS |
| **Stockage des métadonnées**   | Base de données PostgreSQL                                                                      |
| **Options PostgreSQL recommandées** | - AWS : RDS PostgreSQL<br>- GCP : Cloud SQL for PostgreSQL<br>- Azure : Azure Database for PostgreSQL<br>- Auto-hébergement : PostgreSQL avec stockage persistant |

### Stockage d'objets {#object-storage}
BYOC Logs prend en charge les types de stockage d'objets suivants :
- Amazon S3
- Google Cloud Storage (GCS)
- Azure Blob Storage

## Kubernetes géré par le cloud {#cloud-managed-kubernetes}

{{< whatsnext desc="Sélectionnez le guide d'installation qui correspond à votre environnement :">}}
  {{< nextlink href="/byoc-logs/install/datadog_operator/" >}}Installer sur AWS EKS avec le Datadog Operator{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/aws_eks" >}}Installer sur AWS EKS{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/azure_aks" >}}Installer sur Azure AKS{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/gcp_gke" >}}Installer sur GCP GKE{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/docker" >}}Installer localement avec Docker pour effectuer des tests{{< /nextlink >}}
{{< /whatsnext >}}

[2]: /fr/byoc-logs/install/docker/
[3]: /fr/byoc-logs/install/datadog_operator/
[4]: /fr/byoc-logs/install/aws_eks/
[5]: /fr/byoc-logs/operate/rename_cluster/