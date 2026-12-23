---
description: Agregue etiquetas de fuente de la imagen a sus Dockerfiles para que Datadog
  pueda rastrear las vulnerabilidades de las imágenes de contenedor hasta el repositorio
  y el Dockerfile que creó la imagen.
further_reading:
- link: /security/cloud_security_management/vulnerabilities
  tag: Documentación
  text: Cloud Security Vulnerabilities
- link: /security/cloud_security_management/setup/ci_cd
  tag: Documentación
  text: Escaneo de imágenes de contenedor en CI/CD
- link: /integrations/guide/source-code-integration
  tag: Documentación
  text: Source Code Integration de Datadog
- link: /integrations/github/
  tag: Documentación
  text: Integración con GitHub
title: Vincular Container Images a Dockerfiles
---
## Descripción general {#overview}

Cuando Datadog detecta una vulnerabilidad en una imagen de contenedor en ejecución, puede rastrear la vulnerabilidad hasta el repositorio y el Dockerfile que compiló la imagen. Para crear este vínculo, Datadog lee las etiquetas de fuente de la imagen de los metadatos de la imagen.

Con las etiquetas de fuente de la imagen implementadas, Datadog puede:
- Mostrar una vista previa del Dockerfile en el panel Container Image Vulnerabilities
- Habilitar la corrección basada en la fuente, para que pueda solucionar los problemas en el archivo que los introdujo

## Etiquetas de fuente de la imagen {#image-source-labels}

Datadog utiliza las siguientes etiquetas:

| Etiqueta | Valor | Ejemplo |
|-------|-------|---------|
| `org.opencontainers.image.source` | La URL del repositorio | `https://github.com/org/repo` |
| `com.datadoghq.image.source_path` | La ruta al Dockerfile relativa a la raíz del repositorio | `docker/api/Dockerfile` |

`org.opencontainers.image.source` es una [anotación de imagen OCI][3] estándar. `com.datadoghq.image.source_path` es específica de Datadog porque la especificación OCI no define un campo para el Dockerfile que compiló una imagen.

Datadog también admite las siguientes etiquetas opcionales:

- `org.opencontainers.image.revision` (opcional): El SHA del commit utilizado para compilar la imagen. Esto fija el enlace al Dockerfile en el commit con el que se compiló la imagen. Sin él, Datadog enlaza al Dockerfile en la rama predeterminada del repositorio.
- `org.opencontainers.image.base.name` (opcional): El nombre de la imagen base, por ejemplo `ubuntu:22.04`. Datadog lo utiliza para mejorar las sugerencias de remediación de la imagen base.
- `org.opencontainers.image.base.digest` (opcional): El digest de la imagen base.

## Elija un método de etiquetado {#choose-a-labeling-method}

| Método | Ideal para |
|--------|----------|
| [Solicitudes de extracción de Datadog](#add-labels-with-datadog-pull-requests) | Repositorios de GitHub. Datadog encuentra sus Dockerfiles y abre solicitudes de extracción que agregan las etiquetas. No se requieren cambios en CI/CD. |
| [Etiquetas en tiempo de compilación](#add-labels-at-build-time) | Cualquier proveedor de Git. Establezca las etiquetas en su Dockerfile o comando de compilación, incluida la revisión de confirmación. |

Puede combinar ambos métodos. Por ejemplo, fusione las solicitudes de extracción de Datadog para agregar las etiquetas de fuente y luego agregue `org.opencontainers.image.revision` en su compilación de CI.

## Agregar etiquetas con solicitudes de extracción de Datadog {#add-labels-with-datadog-pull-requests}

Datadog puede escanear sus repositorios de GitHub en busca de Dockerfiles y abrir solicitudes de extracción que agreguen las etiquetas de fuente de la imagen. Las solicitudes de extracción de Datadog solo están disponibles para repositorios de GitHub.

### Requisitos previos {#prerequisites}

- La [integración de GitHub][4] está configurada y la Datadog GitHub App está instalada en los repositorios que contienen sus Dockerfiles. La GitHub App necesita los siguientes permisos de repositorio:
  - **Contents**: Lectura y escritura
  - **Pull requests**: Lectura y escritura
- Su cuenta de usuario de GitHub está conectada a Datadog y tiene acceso de escritura a los repositorios. Datadog abre solicitudes de extracción en su nombre.

### Crear solicitudes de extracción de Datadog {#create-datadog-pull-requests}

1. En la [página de configuración de Cloud Security][5], busque su cuenta de GitHub y active {{< ui >}}Dockerfile scanning{{< /ui >}}.
1. Haga clic en {{< ui >}}Select Dockerfiles{{< /ui >}}. Un panel lateral enumera sus Dockerfiles, agrupados por repositorio, con uno de los siguientes estados:
   - {{< ui >}}Need label{{< /ui >}}: Al Dockerfile le falta una o ambas etiquetas de fuente de la imagen, o una etiqueta tiene un valor incorrecto.
   - {{< ui >}}In progress{{< /ui >}}: Hay una solicitud de extracción de Datadog abierta para el Dockerfile.
   - {{< ui >}}Labeled{{< /ui >}}: La etapa final de compilación tiene ambas etiquetas de fuente de la imagen.

   Para encontrar Dockerfiles específicos, búsquelos o fíltrelos por repositorio o estado.
1. Seleccione los Dockerfiles que desea etiquetar, haga clic en el botón para crear las solicitudes de extracción (por ejemplo, {{< ui >}}Create 1 PR{{< /ui >}}) y confirme.
1. Revise y fusione las solicitudes de extracción en GitHub. Datadog vincula las vulnerabilidades a los Dockerfiles de las imágenes compiladas después de la fusión.

<div class="alert alert-info">Datadog agrupa los Dockerfiles seleccionados por repositorio y abre solicitudes de extracción con hasta 20 Dockerfiles cada una. Un repositorio con más de 20 Dockerfiles seleccionados recibe más de una solicitud de extracción. Puede seleccionar hasta 100 Dockerfiles a la vez.</div>

## Agregar etiquetas en el momento de la compilación {#add-labels-at-build-time}

Puede configurar las etiquetas usted mismo con cualquier proveedor de Git.

### Configurar etiquetas en el Dockerfile {#set-labels-in-the-dockerfile}

Agregue instrucciones `LABEL` a la etapa de compilación final:

```dockerfile
FROM gcr.io/distroless/base-debian12
LABEL org.opencontainers.image.source="https://github.com/org/repo"
LABEL com.datadoghq.image.source_path="docker/api/Dockerfile"
```

### Configurar etiquetas con docker build {#set-labels-with-docker-build}

Pase etiquetas con `docker build --label`:

```bash
docker build \
  --file docker/api/Dockerfile \
  --label org.opencontainers.image.source="https://github.com/org/repo" \
  --label org.opencontainers.image.revision="$(git rev-parse HEAD)" \
  --label com.datadoghq.image.source_path="docker/api/Dockerfile" \
  -t myapp:latest .
```

La Datadog Security CLI también puede agregar estos metadatos al momento del escaneo con el indicador `--dockerfile`. Consulte [Vincular Dockerfile a vulnerabilidades][6].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[3]: https://specs.opencontainers.org/image-spec/annotations/
[4]: /es/integrations/github/
[5]: https://app.datadoghq.com/security/configuration/csm/setup
[6]: /es/security/cloud_security_management/setup/ci_cd/#link-dockerfile-to-vulnerabilities