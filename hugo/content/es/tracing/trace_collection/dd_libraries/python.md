---
aliases:
- /es/tracing/python/
- /es/tracing/languages/python/
- /es/agent/apm/python/
- /es/tracing/setup/python
- /es/tracing/setup_overview/python
- /es/tracing/setup_overview/setup/python
- /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/python
code_lang: python
code_lang_weight: 10
further_reading:
- link: https://github.com/DataDog/dd-trace-py
  tag: Código fuente
  text: Código fuente
- link: https://ddtrace.readthedocs.io/en/stable/
  tag: Sitio externo
  text: Documentación de la API
- link: tracing/glossary/
  tag: Documentación
  text: Explore sus servicios, recursos y trazas
- link: tracing/
  tag: Documentación
  text: Uso avanzado
- link: https://learn.datadoghq.com/courses/configure-manage-apm-sdk
  tag: Centro de aprendizaje
  text: Configure y administre el SDK de APM para sus aplicaciones
title: Trazas de aplicaciones Python
type: multi-code-lang
---
## Requisitos de compatibilidad {#compatibility-requirements}
Para obtener una lista completa de la compatibilidad de versiones y frameworks de Python de Datadog (incluidas las versiones heredadas y de mantenimiento), lea la página [Requisitos de compatibilidad][1].

## Primeros pasos {#getting-started}

<div class="alert alert-tip">Datadog recomienda <a href="/tracing/trace_collection/single-step-apm/">Single Step Instrumentation</a> (SSI), que instala el SDK de Python y gestiona su versión desde la configuración de su Datadog Agent, sin cambios en el código de su aplicación. Use la configuración manual en esta página si <a href="/tracing/trace_collection/single-step-apm/compatibility/">SSI no es compatible con su entorno</a> o si necesita gestionar el SDK en el código de su aplicación.</div>

Antes de comenzar, asegúrese de haber [instalado y configurado el Agent][13].

### Instrumente su aplicación {#instrument-your-application}

Después de instalar y configurar su Datadog Agent, el siguiente paso es agregar el SDK directamente en la aplicación para instrumentarla. Lea más sobre la [información de compatibilidad][1].

Para comenzar a realizar el seguimiento de aplicaciones escritas en Python, instale el SDK de Datadog, `ddtrace`, usando pip:

```python
pip install ddtrace
```

**Nota:** Este comando requiere la versión `18.0.0` de pip o superior. Para Ubuntu, Debian u otro gestor de paquetes, actualice su versión de pip con el siguiente comando:

```python
pip install --upgrade pip
```

Luego, para instrumentar su aplicación de Python, use el comando `ddtrace-run` incluido. Para usarlo, anteponga `ddtrace-run` a su comando de punto de entrada de Python.

Por ejemplo, si su aplicación se inicia con `python app.py`, entonces:

```shell
ddtrace-run python app.py
```

Una vez que haya terminado la configuración y esté ejecutando el SDK con su aplicación, puede ejecutar `ddtrace-run --info` para verificar que las configuraciones funcionen como se espera. Tenga en cuenta que la salida de este comando no refleja los cambios de configuración realizados durante el tiempo de ejecución en el código.

## Configuración {#configuration}

El SDK se puede configurar a través de variables de entorno. Este es el enfoque recomendado para establecer el servidor del Agent, el puerto y otros ajustes.

Para obtener una lista completa de las opciones de configuración, incluido Unified Service Tagging, consulte la documentación de [Configuración de la biblioteca][3].

## Actualización a dd-trace-py v4 {#upgrading-to-dd-trace-py-v4}

La versión 4.0.0 elimina la compatibilidad con Python 3.8, elimina las API obsoletas y cambia los comportamientos predeterminados de frameworks como Django.

Para obtener una guía de migración completa, consulte [Migrar a dd-trace-py v4][20].

## Actualización a dd-trace-py v3 {#upgrading-to-dd-trace-py-v3}

La versión 3.0.0 elimina la compatibilidad con Python 3.7, elimina las API obsoletas y depura los nombres de configuración.

Para obtener una guía de migración completa, consulte [Migrar a dd-trace-py v3][21].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/compatibility_requirements/python
[2]: https://app.datadoghq.com/apm/service-setup
[3]: /es/tracing/trace_collection/library_config/python/
[4]: https://ddtrace.readthedocs.io/en/stable/upgrading.html#upgrade-0-x
[5]: https://ddtrace.readthedocs.io/en/v1.0.0/release_notes.html
[11]: /es/tracing/trace_collection/library_injection_local/
[13]: /es/tracing/trace_collection/automatic_instrumentation/?tab=datadoglibraries#install-and-configure-the-agent
[14]: /es/tracing/trace_collection/compatibility/python/#releases
[15]: /es/tracing/trace_pipeline/ingestion_mechanisms/?tab=python
[16]: https://ddtrace.readthedocs.io/en/stable/configuration.html?highlight=dd_trace_methods#DD_TRACE_METHODS
[17]: /es/tracing/trace_pipeline/ingestion_mechanisms/?tab=python#in-tracing-libraries-user-defined-rules
[18]: https://github.com/DataDog/dd-trace-py
[19]: https://github.com/DataDog/dd-trace-py/releases
[20]: /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/migrate/python/v4
[21]: /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/migrate/python/v3