---
aliases:
- /es/cloudprem/install/
description: Aprenda a implementar BYOC Logs en diversas plataformas y entornos
title: Instalar BYOC Logs
---
## Descripción general {#overview}

BYOC (Bring Your Own Cloud) Logs requiere **Kubernetes** para implementaciones en producción. Es compatible con Amazon EKS, Google GKE y Azure AKS. También hay disponible una [instalación de Docker][2] solo para evaluación y pruebas locales.

<div class="alert alert-warning">
<strong>Docker es solo para evaluación.</strong> El método de instalación de Docker está diseñado para explorar las funciones de BYOC Logs de forma local. Para cargas de trabajo en producción, implemente en una plataforma de Kubernetes compatible.
</div>

## Requisitos previos {#prerequisites}

Elija un método de implementación antes de preparar su entorno:

| Método | Plataformas | Conexión a Datadog | Contexto |
|---|---|---|---|
| [Datadog Operator][3] | AWS EKS | Conexión inversa | Nuevas implementaciones con Operator v1.33.0 o posterior. Administra el motor y los Workers para las Observability Pipelines existentes. |
| [Charts de Helm de BYOC y Worker][4] | Amazon EKS, Google GKE, Azure AKS | Conexión inversa; Ingress donde sea compatible según la guía de la plataforma | Instale y configure el motor y los Workers por separado. |
| [Docker][2] | Entorno local | Conexión inversa | Solo para evaluación. |

Datadog Operator no aprovisiona almacenamiento de objetos, PostgreSQL, roles de IAM ni definiciones de Observability Pipelines. Datadog Operator solo es compatible con Amazon EKS. Los siguientes requisitos de plataforma se aplican a todos los métodos de implementación.

<div class="alert alert-info">
Si no ve la entrada BYOC Logs en el menú Logs, comuníquese con su equipo de cuenta de Datadog para activar BYOC Logs en su cuenta.
</div>

### ID del clúster {#cluster-id}

Establezca `config.cluster_id` en los valores de Helm de BYOC Logs como un identificador significativo y estable para el clúster. El ID del clúster forma parte de cada nombre de índice de BYOC Logs:

```
byoc--<cluster_id>--<index_name>
```

Estos nombres de índice aparecen bajo {{< ui >}}BYOC INDEXES{{< /ui >}} en Log Explorer y se pueden usar en consultas de monitores y paneles.

Configure el ID del clúster en los valores de Helm:

```yaml
config:
  cluster_id: <CLUSTER_ID>
```

Cambiar el ID del clúster después de la instalación modifica los nombres de índice de BYOC Logs y puede interrumpir la ingesta y la búsqueda. Para cambiarlo, siga [Cambiar el nombre de un clúster de BYOC Logs][5].

### Requisitos del clúster de Kubernetes {#kubernetes-cluster-requirements}

| Requisito            | Detalles                                                                                  |
|------------------------|------------------------------------------------------------------------------------------|
| **Versión de Kubernetes** | 1.25 o superior                                                                           |
| **Plataformas compatibles** | - AWS EKS<br>- Google GKE<br>- Azure AKS |
| **Almacenamiento de metadatos**   | Base de datos PostgreSQL                                                                      |
| **Opciones de PostgreSQL recomendadas** | - AWS: RDS PostgreSQL<br>- GCP: Cloud SQL for PostgreSQL<br>- Azure: Azure Database for PostgreSQL<br>- Autohospedado: PostgreSQL con almacenamiento persistente |

### Almacenamiento de objetos {#object-storage}
BYOC Logs admite los siguientes tipos de almacenamiento de objetos:
- Amazon S3
- Google Cloud Storage (GCS)
- Azure Blob Storage

## Kubernetes administrado en la nube {#cloud-managed-kubernetes}

{{< whatsnext desc="Seleccione la guía de instalación que coincida con su entorno:">}}
  {{< nextlink href="/byoc-logs/install/datadog_operator/" >}}Instale en AWS EKS con Datadog Operator{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/aws_eks" >}}Instale en AWS EKS{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/azure_aks" >}}Instale en Azure AKS{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/gcp_gke" >}}Instale en GCP GKE{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/docker" >}}Instale localmente con Docker para realizar pruebas{{< /nextlink >}}
{{< /whatsnext >}}

[2]: /es/byoc-logs/install/docker/
[3]: /es/byoc-logs/install/datadog_operator/
[4]: /es/byoc-logs/install/aws_eks/
[5]: /es/byoc-logs/operate/rename_cluster/