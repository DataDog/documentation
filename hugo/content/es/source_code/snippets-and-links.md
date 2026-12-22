---
aliases:
- /es/source_code/features/
description: Vea fragmentos de código en línea y enlaces a su código fuente desde
  trazas de pila, perfiles, ejecuciones de prueba y hallazgos de código en los productos
  de Datadog.
further_reading:
- link: /tracing/error_tracking/
  tag: Documentación
  text: Obtenga información sobre Error Tracking para servicios backend
- link: /logs/error_tracking/
  tag: Documentación
  text: Obtenga información sobre Error Tracking para Logs
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: Documentación
  text: Obtenga información sobre Error Tracking para RUM
- link: /profiler/
  tag: Documentación
  text: Obtenga información sobre Continuous Profiler
- link: /serverless/aws_lambda/configuration/?tab=datadogcli#link-errors-to-your-source-code
  tag: Documentación
  text: Obtenga información sobre Serverless Monitoring
- link: /tests/developer_workflows/
  tag: Documentación
  text: Aprenda sobre Test Optimization
- link: /security/code_security/
  tag: Documentación
  text: Obtenga información sobre Code Security
- link: /security/application_security/
  tag: Documentación
  text: Obtenga información sobre Application Security Monitoring
- link: /dynamic_instrumentation/
  tag: Documentación
  text: Obtenga información sobre Dynamic Instrumentation
- link: https://www.datadoghq.com/blog/live-debugging/
  tag: Blog
  text: Corrija errores de producción de manera eficiente con Datadog Live Debugging
title: Fragmentos de código y enlaces de contexto
---
Los fragmentos de código y los enlaces de contexto conectan lo que ve en Datadog con el código fuente correspondiente:

- **Los fragmentos de código** muestran las líneas de código relevantes en línea en Datadog, para que pueda leer el código sin salir de la página.
- **Los enlaces de contexto** lo llevan desde un marco de pila, gráfico de llama, ejecución de prueba o hallazgo de código en Datadog al archivo, Git blame o commit en su repositorio.

Por ejemplo, en [Error Tracking][9], puede obtener una vista previa de los fragmentos de código en una traza de pila o hacer clic en {{< ui >}}View{{< /ui >}} en un marco para abrir el archivo en su repositorio.

Para usar fragmentos de código y enlaces de contexto, conecte sus repositorios de Git con una [integración de proveedor de gestión de código fuente][10]. La mayoría de los productos también necesitan información de Git adjunta a sus datos. Por ejemplo, los productos basados en APM utilizan [mapeo de servicios][11], y RUM utiliza mapas de origen cargados con metadatos de Git.

## Vea fragmentos de código y enlaces de contexto por producto {#view-code-snippets-and-context-links-by-product}

Seleccione un producto para ver cómo visualizar fragmentos de código y enlaces de contexto:

{{< tabs >}}
{{% tab "App and API Protection Monitoring" %}}

Puede ver enlaces desde errores en las trazas de pila asociadas a sus señales de seguridad hacia su repositorio de origen en [App and API Protection Monitoring][102].

1. Navegue a [{{< ui >}}Security{{< /ui >}} > {{< ui >}}App and API Protection{{< /ui >}}][101] y seleccione una señal de seguridad.
2. Desplácese hacia abajo hasta la sección {{< ui >}}Traces{{< /ui >}} en la pestaña {{< ui >}}Related Signals{{< /ui >}} y haga clic en una traza de pila asociada.
3. Si está utilizando una integración de gestión de código fuente, haga clic en {{< ui >}}Connect to preview{{< /ui >}} en los marcos de pila. Puede ver fragmentos de código en línea directamente en la traza de pila. De lo contrario, puede hacer clic en el botón {{< ui >}}View{{< /ui >}} a la derecha de un marco o seleccionar {{< ui >}}View file{{< /ui >}}, {{< ui >}}View Git blame{{< /ui >}} o {{< ui >}}View commit{{< /ui >}} para que se le redirija a su herramienta de gestión de código fuente.

{{< img src="source_code_integration/asm-signal-trace-blur.png" alt="Enlazar a GitHub desde App and API Protection Monitoring" style="width:100%;">}}

[101]: https://app.datadoghq.com/security/appsec
[102]: /es/security/application_security/

{{% /tab %}}
{{% tab "Code Security" %}}

Puede ver enlaces desde análisis fallidos de Static Analysis y Software Composition Analysis hacia su repositorio de origen en [Code Security][102].

1. Navegue a [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Code Security{{< /ui >}}][101] y seleccione un repositorio.
2. En la vista {{< ui >}}Code Vulnerabilities{{< /ui >}} o {{< ui >}}Code Quality{{< /ui >}}, haga clic en una vulnerabilidad o infracción de código. En la sección {{< ui >}}Details{{< /ui >}}, si está utilizando una integración de gestión de código fuente, haga clic en {{< ui >}}Connect to preview{{< /ui >}}. Puede ver fragmentos de código en línea que resaltan las líneas exactas de código que provocaron la vulnerabilidad o infracción. De lo contrario, puede hacer clic en el botón {{< ui >}}View{{< /ui >}} a la derecha de un marco o seleccionar {{< ui >}}View file{{< /ui >}}, {{< ui >}}View Git blame{{< /ui >}} o {{< ui >}}View commit{{< /ui >}} para que se le redirija a su herramienta de gestión de código fuente.

{{< img src="source_code_integration/code-analysis-scan.png" alt="Enlazar a GitHub desde la vista de vulnerabilidades de código de Code Security" style="width:100%;">}}

Para obtener más información, consulte la [documentación de Code Security][102].

[101]: https://app.datadoghq.com/ci/code-analysis
[102]: /es/security/code_security/

{{% /tab %}}
{{% tab "Continuous Profiler" %}}

Puede ver vistas previas de código fuente directamente en los gráficos de llama de [Continuous Profiler][1].

1. Navegue a [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Profiles{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][2].
2. Seleccione el servicio que desea investigar.
3. Pase el cursor sobre un método en el gráfico de llama.
4. Presione `Opt` (en macOS) o `Ctrl` (en otros sistemas operativos) para bloquear la información sobre herramientas y así poder interactuar con su contenido.
5. Si se le solicita, haga clic en {{< ui >}}Connect to preview{{< /ui >}}. La primera vez que haga esto para un repositorio, es posible que se le redirija a su proveedor de gestión de código fuente para {{< ui >}}Authorize{{< /ui >}} la aplicación Datadog.
6. Después de autorizar, la vista previa del código fuente aparece en la información sobre herramientas.
7. Haga clic en el enlace del archivo en la información sobre herramientas para abrir el archivo de código fuente completo en su repositorio.

{{< img src="source_code_integration/profiler-source-code-preview-2.png" alt="Vista previa del código fuente en el Continuous Profiler" style="width:100%;">}}

[1]: /es/profiler/
[2]: https://app.datadoghq.com/profiling/explorer
{{% /tab %}}
{{% tab "Dynamic Instrumentation" %}}

Puede ver archivos de código fuente completos en [Dynamic Instrumentation][102] al crear o editar una instrumentación (registro dinámico, métrica, tramo o etiquetas de tramo).

### Crear nueva instrumentación {#create-new-instrumentation}

1. Navegue a [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Dynamic Instrumentation{{< /ui >}}][101].
2. Seleccione {{< ui >}}Create New Instrumentation{{< /ui >}} y elija un servicio para instrumentar.
3. Busque y seleccione un nombre de archivo de código fuente o un método.

### Ver o editar la instrumentación {#view-or-edit-instrumentation}

1. Navegue a [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Dynamic Instrumentation{{< /ui >}}][101].
2. Seleccione una instrumentación existente de la lista y, a continuación, haga clic en {{< ui >}}View Events{{< /ui >}}.
3. Seleccione la tarjeta de instrumentación para ver su ubicación en el código fuente.

{{< img src="source_code_integration/dynamic-instrumentation-create-new.png" alt="Un archivo de código fuente mostrado en Dynamic Instrumentation mientras se crea una nueva instrumentación" style="width:100%;">}}

Para obtener más información, consulte la [documentación de Dynamic Instrumentation][102].

[101]: https://app.datadoghq.com/dynamic-instrumentation/events
[102]: /es/dynamic_instrumentation/

{{% /tab %}}
{{% tab "Error Tracking" %}}
Puede ver enlaces desde los marcos de pila hasta su repositorio de código fuente en [Error Tracking][1].

1. Navegue a [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Error Tracking{{< /ui >}}][2].
2. Haga clic en un problema. El panel {{< ui >}}Issue Details{{< /ui >}} aparece a la derecha.
3. En {{< ui >}}Latest Event{{< /ui >}}, si está utilizando una integración de gestión de código fuente, haga clic en {{< ui >}}Connect to preview{{< /ui >}} en los marcos de pila. Puede ver fragmentos de código en línea directamente en la traza de pila. De lo contrario, puede hacer clic en el botón {{< ui >}}View{{< /ui >}} a la derecha de un marco o seleccionar {{< ui >}}View file{{< /ui >}}, {{< ui >}}View Git blame{{< /ui >}} o {{< ui >}}View commit{{< /ui >}} para que se le redirija a su herramienta de gestión de código fuente.

{{< img src="source_code_integration/error-tracking-panel-full.png" alt="Un botón para ver el repositorio con tres opciones (view file, view blame y view commit) disponible a la derecha de una traza de pila de errores en Error Tracking, junto con fragmentos de código en línea en la traza de pila" style="width:100%;">}}

[1]: /es/tracing/error_tracking/
[2]: https://app.datadoghq.com/apm/error-tracking

{{% /tab %}}
{{% tab "RUM" %}}

Puede ver enlaces desde los marcos de pila a su repositorio de código fuente en [Error Tracking para RUM][1].

La integración de código fuente es compatible con las siguientes plataformas de RUM cuando se cargan mapas de origen o símbolos de depuración con metadatos de Git:

- **Navegador**: Requiere que se carguen [mapas de código fuente de JavaScript][3] con información de Git utilizando el comando [`datadog-ci sourcemaps upload`][4]
- **React Native**: Requiere que se carguen [mapas de código fuente y símbolos de depuración][5] con información de Git
- **Android**: Requiere que se carguen [archivos de mapeo de Proguard][6] con información de Git
- **Electron**: Requiere que se carguen [mapas de código fuente][7] con información de Git

**Nota**: La integración de código fuente no es compatible con errores de RUM en iOS.

1. Navegue a [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Error Tracking{{< /ui >}}][2].
2. Haga clic en un problema. El {{< ui >}}Issue Details{{< /ui >}} panel aparece a la derecha.
3. En {{< ui >}}Latest Available Errors{{< /ui >}} o en las muestras de errores, si está utilizando una integración de gestión de código fuente, haga clic en {{< ui >}}Connect to preview{{< /ui >}} en los marcos de pila. Puede ver fragmentos de código en línea directamente en la traza de pila. De lo contrario, puede hacer clic en el botón {{< ui >}}View{{< /ui >}} a la derecha de un marco o seleccionar {{< ui >}}View file{{< /ui >}}, {{< ui >}}View Git blame{{< /ui >}} o {{< ui >}}View commit{{< /ui >}} para ir a su herramienta de gestión de código fuente.

{{< img src="source_code_integration/error-tracking-panel-full.png" alt="Un botón para ver el repositorio, con opciones para ver el archivo, el historial de cambios por línea y el commit, disponible a la derecha de una traza de pila de un error de RUM en Error Tracking, junto con fragmentos de código en línea" style="width:100%;">}}

[1]: /es/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[2]: https://app.datadoghq.com/rum/error-tracking
[3]: /es/real_user_monitoring/guide/upload-javascript-source-maps/
[4]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/sourcemaps#link-errors-with-your-source-code
[5]: /es/real_user_monitoring/application_monitoring/react_native/error_tracking/#get-deobfuscated-stack-traces
[6]: /es/error_tracking/frontend/mobile/android/
[7]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=electron#upload-source-maps

{{% /tab %}}
{{% tab "Serverless Monitoring" %}}

Puede ver enlaces desde los errores en las trazas de pila asociadas a sus funciones Lambda hasta el repositorio de código fuente en [Serverless Monitoring][102].

1. Vaya a [{{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Serverless{{< /ui >}}][101] y haga clic en la pestaña {{< ui >}}AWS{{< /ui >}}.
2. Haga clic en una función Lambda y luego en el botón {{< ui >}}Open Trace{{< /ui >}} para una invocación con una traza de pila asociada.
3. Si está utilizando una integración de gestión de código fuente, haga clic en {{< ui >}}Connect to preview{{< /ui >}} en los marcos de pila. Puede ver fragmentos de código en línea directamente en la traza de pila. De lo contrario, puede hacer clic en el botón {{< ui >}}View{{< /ui >}} a la derecha de un marco o seleccionar {{< ui >}}View file{{< /ui >}}, {{< ui >}}View Git blame{{< /ui >}} o {{< ui >}}View commit{{< /ui >}} para ir a su herramienta de gestión de código fuente.

{{< img src="source_code_integration/serverless-aws-function-errors.mp4" alt="Enlace a GitHub desde Serverless Monitoring" video="true" >}}

[101]: https://app.datadoghq.com/functions?cloud=aws&entity_view=lambda_functions
[102]: /es/serverless/

{{% /tab %}}
{{% tab "Test Optimization" %}}

Puede ver enlaces desde ejecuciones de prueba fallidas a su repositorio de código fuente en [Test Optimization][103].

1. Vaya a [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Test Optimization{{< /ui >}} > {{< ui >}}Test Runs{{< /ui >}}][101] y seleccione una ejecución de prueba fallida.
2. Si está utilizando una integración de gestión de código fuente, haga clic en {{< ui >}}Connect to preview{{< /ui >}} en los marcos de la pila. Puede ver fragmentos de código en línea directamente en la traza de pila. De lo contrario, puede hacer clic en el botón {{< ui >}}View{{< /ui >}} a la derecha de un marco o seleccionar {{< ui >}}View file{{< /ui >}}, {{< ui >}}View Git blame{{< /ui >}} o {{< ui >}}View commit{{< /ui >}} para ir a su herramienta de gestión de código fuente.

{{< img src="source_code_integration/test_run_blurred.png" alt="Enlace a GitHub desde CI Visibility Explorer" style="width:100%;">}}

Para obtener más información, consulte [Mejora de los flujos de trabajo de los desarrolladores con Datadog][102].

[101]: https://app.datadoghq.com/ci/test-runs
[102]: /es/tests/developer_workflows/#open-tests-in-github-and-your-ide
[103]: /es/tests/

{{% /tab %}}
{{< /tabs >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[9]: /es/error_tracking/
[10]: /es/source_code/source-code-management/
[11]: /es/source_code/service-mapping/