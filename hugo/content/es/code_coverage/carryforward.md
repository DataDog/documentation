---
description: Reutilice los datos de cobertura de las confirmaciones anteriores cuando
  no se ejecuten todos los trabajos de CI, para que la cobertura total se mantenga
  precisa en cada solicitud de extracción.
further_reading:
- link: /code_coverage
  tag: Documentación
  text: Code Coverage
- link: /code_coverage/setup
  tag: Documentación
  text: Configure Code Coverage
- link: /code_coverage/configuration
  tag: Documentación
  text: Configure Code Coverage
- link: /code_coverage/flags
  tag: Documentación
  text: Organice los datos de cobertura con indicadores
title: Transferencia de Code Coverage
---
## Descripción general {#overview}

En repositorios grandes, las canalizaciones de CI a menudo ejecutan solo el subconjunto de trabajos de prueba que son relevantes para los archivos modificados en una solicitud de extracción. Por ejemplo, una PR que solo afecta al código del frontend puede omitir las pruebas unitarias y de integración del backend. Cuando eso sucede, solo se cargan algunos de los informes de cobertura para la confirmación, y la métrica de cobertura total cae porque faltan los datos de los trabajos omitidos.

La transferencia resuelve este problema. Cuando falta un informe de cobertura para una confirmación, Datadog reutiliza el informe coincidente más reciente de una confirmación anterior para que la cobertura total refleje cuál habría sido el resultado si se hubiera ejecutado cada trabajo de CI.

La transferencia funciona a nivel de [indicador][1]. Para cada indicador que no tenga un informe cargado en la confirmación de destino, Datadog busca en los ancestros de la confirmación y reutiliza el último informe etiquetado con ese indicador.

{{< img src="code_coverage/carryforward_overview.png" alt="Diagrama que muestra la confirmación A con dos informes cargados, y la confirmación B con un informe cargado y uno transferido desde la confirmación A." style="width:80%" >}}

## Requisitos previos {#prerequisites}

La transferencia se basa en los [indicadores de Code Coverage][1]. Haga lo siguiente antes de habilitar la transferencia:

- Etiquete cada informe de cobertura con uno o más indicadores usando la opción `--flags` en `datadog-ci coverage upload`. Consulte [Agregar indicadores a los informes de cobertura][2].
- Use un conjunto estable de indicadores en todas las ejecuciones de CI. Se deben producir los mismos indicadores siempre que cambien las pruebas correspondientes o el código probado. Si su CI distribuye las pruebas aleatoriamente entre los trabajadores o genera un conjunto diferente de informes en cada ejecución, los resultados de la transferencia no son significativos.

Para el requisito de consistencia, asigne un trabajo de CI por informe de cobertura. Por ejemplo, use trabajos separados para pruebas unitarias, pruebas de integración de backend y pruebas de interfaz de usuario, con cada trabajo etiquetando su informe con un indicador estable.

## Habilitar transferencia {#enable-carryforward}

La transferencia se configura en el archivo `code-coverage.datadog.yml` en la raíz de su repositorio.

### Habilitar la transferencia para todos los indicadores {#enable-carryforward-for-all-flags}

Establezca el campo de nivel superior `carryforward` en `true` para habilitar la transferencia para cada indicador en el repositorio:

{{< code-block lang="yaml" filename="code-coverage.datadog.yml" >}}
schema-version: v1
carryforward: true
{{< /code-block >}}

### Habilitar la transferencia para indicadores específicos {#enable-carryforward-for-specific-flags}

Para habilitar la transferencia solo para un subconjunto de indicadores, deje el campo de nivel superior `carryforward` sin establecer (o `false`) y habilítela para cada indicador mediante el mapa `flags`:

{{< code-block lang="yaml" filename="code-coverage.datadog.yml" >}}
schema-version: v1
flags:
  unit-tests:
    carryforward: true
  integration-tests:
    carryforward: true
{{< /code-block >}}

### Deshabilitar la transferencia para indicadores específicos {#disable-carryforward-for-specific-flags}

Cuando la transferencia está habilitada a nivel de repositorio, puede deshabilitarla para indicadores individuales. Esto es útil para suites de pruebas inestables o tipos de informes en los que no conviene reutilizar datos de confirmaciones anteriores:

{{< code-block lang="yaml" filename="code-coverage.datadog.yml" >}}
schema-version: v1
carryforward: true
flags:
  nightly-tests:
    carryforward: false
{{< /code-block >}}

En este ejemplo, la transferencia se aplica a todos los indicadores excepto `nightly-tests`.

## Cómo funciona la transferencia {#how-carryforward-works}

Cuando se envía una nueva confirmación a un repositorio donde la transferencia está habilitada, Datadog sigue estos pasos:

1. Busca en los ancestros de la confirmación.
2. Para cada indicador con la transferencia habilitada, encuentra el informe más reciente etiquetado con ese indicador.
3. Reutiliza los datos de cobertura de esos informes de confirmaciones anteriores para la nueva confirmación hasta que se cargue un informe nuevo para el indicador.

Los datos transferidos se reemplazan automáticamente tan pronto como se carga un informe real para el mismo indicador en la nueva confirmación. La cobertura total combinada de la confirmación siempre refleja una combinación de lo siguiente:

- Informes nuevos cargados para la confirmación
- Informes transferidos para los indicadores para los que no se cargó ningún informe nuevo

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/code_coverage/flags
[2]: /es/code_coverage/flags#add-flags-to-coverage-reports