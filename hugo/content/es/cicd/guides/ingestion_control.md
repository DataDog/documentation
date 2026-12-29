---
aliases:
- /es/continuous_integration/guides/ingestion_control/
description: Aprenda a definir las condiciones para excluir eventos específicos del
  procesamiento de CI Visibility.
further_reading:
- link: https://www.datadoghq.com/blog/streamline-ci-testing-with-datadog-intelligent-test-runner/
  tag: Blog
  text: Optimice sus pruebas de CI con Datadog Test Impact Analysis
- link: /continuous_integration/pipelines
  tag: Documentación
  text: Obtenga información sobre Pipeline Visibility
title: Configure Ingestion Control para CI Visibility
---
## Descripción general {#overview}

Los filtros de exclusión le permiten definir una o más condiciones para impedir que Datadog procese eventos específicos y así controlar con precisión su presupuesto de CI Visibility.

### Compatibilidad {#compatibility}
Los filtros están disponibles para Pipeline Visibility.

## Agregar un filtro de exclusión {#adding-an-exclusion-filter}
Los filtros de exclusión no son necesarios para configurar Pipeline Visibility. De forma predeterminada, todos los datos se ingieren y procesan.

Para crear filtros para su organización, su cuenta de usuario debe tener el `ci_ingestion_control_write` [permiso][1].

1. En Datadog, abra [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Ingestion{{< /ui >}}][6].
2. Seleccione {{< ui >}}Add an Exclusion Filter{{< /ui >}}.

{{< img src="ci/add-ci-exclusion-filter.png" alt="Botón Agregar un filtro de exclusión" style="width:90%;">}}

3. Asigne un nombre al filtro y defina una consulta. Después de definir una consulta, la vista previa sobre los campos de entrada muestra los datos ingeridos que coinciden con su consulta. Una vez que su filtro se crea y habilita, los eventos como los que se muestran en la vista previa se excluyen de la ingesta.

{{< img src="ci/exclusion-filter-pipeline.png" alt="Creación de un filtro de exclusión para una canalización específica" style="width:100%;">}}

Una vez que haya agregado un filtro, cada fila en esta página muestra:
- {{< ui >}}Filter name{{< /ui >}} - el nombre del filtro
- {{< ui >}}Exclusion query{{< /ui >}} - la consulta que se definió para ese filtro
- Use el interruptor para [activar/desactivar el filtro](#enabling-and-disabling-filters) - los filtros recién creados están activados de forma predeterminada

Datadog no ingiere ni procesa los spans que coinciden con uno o más filtros.

## Definición de consultas para un filtro de exclusión {#defining-queries-for-an-exclusion-filter}
Los filtros se definen de forma flexible a través de una interfaz de editor de consultas. Utilice [tags][3] y atributos para crear sus filtros.

### Ejemplos de filtros de exclusión {#example-exclusion-filters}
A continuación, se muestran ejemplos de cómo los filtros de exclusión pueden ayudarle a optimizar su uso y facturación de CI Visibility.

#### Filtrar por dirección de correo electrónico del autor de git {#filter-by-git-author-email-address}
Puede excluir del monitoreo a uno o más autores de commits específicos mediante un filtro con la dirección de correo electrónico del autor de git (`@git.commit.author.email`). La captura de pantalla a continuación muestra un filtro en el que no se ingiere ninguno de los spans asociados con commits de esta dirección de correo electrónico de autor de git en particular.

{{< img src="ci/exclusion-filter-email.png" alt="Filtro de exclusión de Ingestion Control para una dirección de correo electrónico" style="width:100%;">}}

#### Filtrar por dominio de correo electrónico del autor de git {#filter-by-git-author-email-domain}
También puede excluir a muchos colaboradores a la vez por dominio de correo electrónico (por ejemplo, es posible que desee excluir a colaboradores externos que realizan commits en repositorios monitoreados). La captura de pantalla a continuación muestra un filtro en el que no se ingiere ninguno de los spans asociados con commits de dominios de direcciones de correo electrónico que no coinciden con el de la consulta.

{{< img src="ci/exclusion-filter-domain.png" alt="Filtro de exclusión de Ingestion Control para un dominio de correo electrónico" style="width:100%;">}}

#### Filtrar por repositorio {#filter-by-repository}
Puede excluir repositorios específicos del monitoreo (por ejemplo, un repositorio de pruebas interno) definiendo un filtro con el nombre del repositorio (`@git.repository.name`) o el ID (`@git.repository.id`). La captura de pantalla a continuación muestra un filtro en el que no se ingiere ninguno de los spans asociados con commits a este repositorio.

{{< img src="ci/exclusion-filter-repo.png" alt="Filtro de exclusión de Ingestion Control para un repositorio" style="width:100%;">}}

## Actualización de filtros de exclusión {#updating-exclusion-filters}
Los usuarios con `ci_ingestion_control_write` [permisos][4] pueden habilitar/deshabilitar, actualizar y eliminar filtros de exclusión. Se aplican a nivel de organización. Puede ver información detallada sobre quién modificó los filtros de exclusión utilizando [Audit Trail][5] de Datadog.

### Habilitación y deshabilitación de filtros {#enabling-and-disabling-filters}
Un interruptor en el lado derecho de cada filtro le permite habilitar y deshabilitar el filtro en cualquier momento. Los filtros recién creados están activados de forma predeterminada.

**Nota**: En la mayoría de los escenarios, los filtros se aplican a los datos ingeridos en <1 segundo (p95) después de ser habilitados. Sin embargo, es posible que un filtro habilitado tarde hasta unos minutos en surtir efecto.

### Actualización de filtros {#updating-filters}
Puede cambiar el nombre de un filtro o modificar la consulta de un filtro de exclusión en cualquier momento en la página [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Ingestion{{< /ui >}}][6].

{{< img src="ci/exclusion-filter-edit.png" alt="Botón para editar el filtro de exclusión de Ingestion Control" style="width:90%;">}}

### Eliminación de filtros {#deleting-filters}
Puede eliminar un filtro haciendo clic en el icono de eliminación.

{{< img src="ci/exclusion-filter-delete.png" alt="Botón para eliminar el filtro de exclusión de Ingestion Control" style="width:90%;">}}

## Lecturas adicionales {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/rbac/permissions/#ci-visibility
[3]: /es/getting_started/tagging/
[4]: /es/account_management/rbac/permissions/#ci-visibility
[5]: /es/account_management/audit_trail/events/#ci-visibility-events
[6]: https://app.datadoghq.com/ci/settings/ci-cd/ingestion