---
aliases:
- /es/security/vulnerabilities/troubleshooting/
further_reading:
- link: /containers/monitoring/container_images/#enable-sbom-collection
  tag: Documentación
  text: Habilitar la recopilación de SBOM en Cloud Security Vulnerabilities
- link: /security/cloud_security_management/setup/agent/
  tag: Documentación
  text: Configuración de vulnerabilidades de servidor
- link: https://www.datadoghq.com/blog/datadog-container-image-view/
  tag: Blog
  text: Mejore su flujo de trabajo de solución de problemas con Container Images en
    Datadog Container Monitoring
title: Solución de problemas de Cloud Security Vulnerabilities
---
## Descripción general {#overview}

Si experimenta problemas con Cloud Security Vulnerabilities, utilice las siguientes pautas de solución de problemas. Si necesita más asistencia, comuníquese con [soporte de Datadog][1].

## Mensajes de error {#error-messages}

### Requisitos de espacio en disco {#disk-space-requirements}

Antes de escanear una imagen de contenedor, el Datadog Agent verifica que el disco tenga al menos el espacio libre mínimo establecido por `DD_SBOM_CONTAINER_IMAGE_MIN_AVAILABLE_DISK`. El valor predeterminado es 10 MB en el Agent 7.82 y versiones posteriores, y 1 GB en versiones anteriores. Cuando el Agent exporta la imagen al disco para escanearla, como con Docker o con containerd en su modo predeterminado, el disco también debe tener un espacio libre de al menos el 120 % del tamaño de la imagen.

El error resultante aparece como:

```sh
Error: failed to check current disk usage: not enough disk space to safely collect sbom, 5242880 available, 10485760 required
```

O, para una exportación de imagen:

```sh
not enough disk space to export the image, 524288000 available, 1258291200 required
```

Solución alternativa:

- Aumente el espacio en disco disponible al menos al valor de `DD_SBOM_CONTAINER_IMAGE_MIN_AVAILABLE_DISK`. Para exportaciones de imágenes, auméntelo también al menos al 120 % del tamaño de su imagen de contenedor más grande.
- Si su disco tiene menos espacio libre que el mínimo pero suficiente para sus imágenes, disminuya el mínimo con la variable de entorno `DD_SBOM_CONTAINER_IMAGE_MIN_AVAILABLE_DISK`.

### Capas de imagen de contenedor sin comprimir {#uncompressed-container-image-layers}

El escaneo SBOM solo funciona con capas de imagen de contenedor sin comprimir. Ciertas distribuciones de Kubernetes (como AWS EKS, minikube y kind) configuran su entorno de ejecución de contenedores para descartar las capas sin comprimir, lo que provoca que el escaneo falle.

El error resultante aparece como:

```sh
ERROR | (pkg/workloadmeta/collectors/internal/containerd/image_sbom_trivy.go:80 in func2) | Failed to generate SBOM for containerd image: unable to marshal report to sbom format, err: analyze error: failed to analyze layer:  : unable to get uncompressed layer
```

La solución alternativa para este problema es establecer la opción de configuración:
- Para containerd: establezca `discard_unpacked_layers=false` en el archivo de configuración de containerd.
- Para Helm: establezca `datadog.sbom.containerImage.uncompressedLayersSupport: true` en su archivo `values.yaml`.
- Para Datadog Operator: establezca `features.sbom.containerImage.uncompressedLayersSupport` en `true` en su CRD de DatadogAgent.

### Transmisión de imágenes de GKE {#gke-image-streaming}

Datadog no admite la transmisión de imágenes con Google Kubernetes Engine (GKE). Si tiene esa opción habilitada en GKE, su Agent no puede generar SBOM de contenedores.

El error resultante aparece como:

```sh
unable to mount containerd image, err: unable to scan image named: {image-name}, image is not unpacked
```

La solución alternativa para este problema es deshabilitar la transmisión de imágenes en GKE. Para obtener más información, consulte la sección [Deshabilitar la transmisión de imágenes][5] de la documentación de GKE.

## Deshabilitar Cloud Security Vulnerabilities {#disable-cloud-security-vulnerabilities}

En el archivo `datadog-values.yaml` para el Agent, establezca los siguientes ajustes de configuración en `false`:

```
# datadog-values.yaml file
datadog:
  sbom:
    # Disables Cloud Security Vulnerabilities for container images
    containerImage:
      enabled: false

      # Uncomment the following line if you are using Google Kubernetes Engine (GKE) or Amazon Elastic Kubernetes (EKS)
      # uncompressedLayersSupport: true

    # Disables Cloud Security Vulnerabilities for hosts
    host:
      enabled: false

  # Disables container image collection
  # Datadog Helm chart 3.46.0 and later enables image collection by default
  containerImageCollection:
    enabled: false
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/help/
[5]: https://cloud.google.com/kubernetes-engine/docs/how-to/image-streaming#disable