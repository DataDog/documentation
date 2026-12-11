---
aliases:
- /es/developers/ide_integrations/idea/
- /es/developers/ide_plugins/idea/
- /es/developers/ide_plugins/idea/continuous_profiler/
- /es/developers/ide_plugins/idea/logs/
- /es/ide_plugins/idea/logs/
disable_toc: false
further_reading:
- link: /security/code_security/
  tag: Documentación
  text: Más información sobre Code Security
- link: /integrations/guide/source-code-integration/
  tag: Documentación
  text: Obtenga más información sobre Source Code Integration
is_beta: true
title: Complemento de Datadog para IDEs de JetBrains
---
## Descripción general {#overview}

El complemento de Datadog para IDEs de JetBrains ayuda a mejorar el rendimiento del software al proporcionar información sobre el código en el IDE basada en datos de observabilidad en tiempo real. El complemento es para desarrolladores que utilizan productos de Datadog, como [Code Security][24], para monitorear sus servicios. Está disponible para IntelliJ IDEA, GoLand, PyCharm, RubyMine, WebStorm y PhpStorm.

{{< img src="/ide_plugins/idea/overview1.png" alt="La ventana de herramientas de Datadog abierta en IDEA" style="width:100%;" >}}

## Requisitos {#requirements}

- **Una cuenta de Datadog**: El complemento requiere una cuenta de Datadog. Si es nuevo en Datadog, vaya al [sitio web de Datadog][3] para obtener información sobre las herramientas de observabilidad de Datadog. Puede registrarse para una prueba gratuita allí.

## Configuración {#setup}

### Instale el complemento de Datadog {#install-the-datadog-plugin}

1. En el IDE, vaya a **Settings**, seleccione **Plugins** y busque `Datadog` en la pestaña **Marketplace**.
1. Haga clic en **Install** para descargar e instalar el complemento en su IDE.
1. Haga clic en **Restart IDE**.

Alternativamente, puede instalar el complemento desde [JetBrains Marketplace][4].

<span id="datadog_plugin_install_button"></span>

### Inicie sesión en Datadog {#log-in-to-datadog}

Después de instalar el complemento de Datadog y reiniciar el IDE, inicie sesión en Datadog:
1. Con un archivo o proyecto abierto en el IDE, haga clic en la ventana de herramientas **Datadog**.
1. Haga clic en **Log in...**.
1. En la ventana del navegador que se abre, seleccione su sitio y organización, luego autorice el acceso a la plataforma.

**Nota**: Para la mayoría de los usuarios, un inicio de sesión es todo lo que se requiere. Si utiliza una configuración de múltiples organizaciones, verifique que la cuenta correcta esté activa. Para averiguar qué inicio de sesión está utilizando su IDE, haga clic en **Settings** -> **Tools** -> **Datadog** y verifique qué cuenta está activa.

### Vincular un servicio {#link-a-service}

Para proporcionar datos relevantes de la plataforma Datadog, agregue servicios relacionados a su proyecto:
1. Con su proyecto abierto en el IDE, abra la ventana de herramientas **Datadog** y seleccione **Manage Linked Services...** desde el menú **Options**.
1. Se abre un cuadro de diálogo de configuración; haga clic en el ícono de más (**+**).
1. Busque y seleccione los servicios que desea agregar al proyecto actual.

Para eliminar un servicio, selecciónelo en la tabla **Services** y haga clic en el icono de menos (**-**).

<div class="alert alert-info">Los nombres de los servicios vinculados se conservan en el proyecto cuando lo cierra.</div>

## Características principales {#core-features}

### Code Security {#code-security}
La integración [**Code Security**][24] promueve una mejor seguridad al marcar vulnerabilidades de bibliotecas y vulnerabilidades de código en tiempo de ejecución. El analizador de código local verifica sus cambios de código mientras edita para detectar problemas de calidad y seguridad antes de confirmar los cambios.

{{< img src="/ide_plugins/idea/code_security/library-vulnerability.png" alt="Una vulnerabilidad de biblioteca resaltada en el editor de código fuente." style="width:80%;" >}}

Obtenga más información en la subsección [Code Security][24].

### Ver en el IDE {#view-in-ide}

La función **View in IDE** proporciona un enlace desde la plataforma Datadog directamente a los archivos fuente en su IDE. Busque el botón junto a los frames de las trazas de pila que se muestran en la plataforma (por ejemplo, en [Error Tracking][6]):

{{< img src="/ide_plugins/idea/view-in-idea.png" alt="Una traza de pila en la plataforma Datadog que muestra el botón View in IntelliJ." style="width:100%;" >}}

<div class="alert alert-info">Para aprovechar al máximo esta función, configure Source Code Integration para su servicio.</div>

## Otras funciones {#other-features}

### Code Origin para tramos {#code-origin-for-spans}

<div class="alert alert-info">Esta función tiene soporte limitado.</div>

La integración [**Code Origin para tramos**][22] le muestra las métricas de los tramos de entrada en la ubicación correspondiente de su código fuente.

{{< img src="/ide_plugins/idea/apm-span.png" alt="Tramos de APM en el editor de código fuente" style="width:80%;" >}}

Haga clic en el inlay para abrir la ventana de herramientas de Datadog e inspeccionar los detalles del tramo.

### Pruebas inestables {#flaky-tests}

<div class="alert alert-info">Esta función tiene soporte limitado.</div>

La integración [**Pruebas inestables**][7] le muestra las pruebas inestables detectadas por [Test Optimization][2].

{{< img src="/ide_plugins/idea/flaky-test-in-editor.png" alt="Tramos de APM en el editor de código fuente" style="width:80%;" >}}

Haga clic en el inlay para abrir la ventana de herramientas de Datadog e inspeccionar los detalles de la prueba.

### Ejecuciones de prueba de CI {#ci-test-runs}

<div class="alert alert-info">Esta función tiene soporte limitado.</div>

Puede ver las ejecuciones de prueba recientes en [CI Visibility Explorer][12] navegando directamente desde sus archivos fuente. Busque los inlays **CI Test Run** sobre las declaraciones de métodos de prueba en su código fuente:

{{< img src="/ide_plugins/idea/ci-test-in-editor.png" alt="Un archivo fuente que muestra un inlay CI Test Run." style="width:80%;" >}}

Al hacer clic en el enlace se abre la pestaña **Test Runs**, que muestra el historial reciente de un caso de prueba.

## Datos y telemetría {#data-and-telemetry}
Datadog recopila información sobre su uso de este IDE. Esto incluye cómo interactúa con él, si ocurrieron errores y qué causó esos errores. La recopilación sigue la [Política de privacidad de Datadog][16] y el [EULA de Datadog][17].

Si no desea enviar estos datos a Datadog, desactive la recopilación en la configuración. Vaya a `Settings > Tools > Datadog > Data Sharing` y deshabilite `Send usage statistics`.

## Comentarios {#feedback}

Puede enviar comentarios en el [foro de discusión][1] o enviar un correo electrónico a [team-ide-integration@datadoghq.com][11].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<script src="https://plugins.jetbrains.com/assets/scripts/mp-widget.js"></script>
<script>
  // Please, replace #yourelement with a real element id on your webpage
  MarketplaceWidget.setupMarketplaceWidget('install', 19495, "#datadog_plugin_install_button");
</script>

[1]: https://github.com/DataDog/datadog-for-intellij/discussions
[2]: /es/tests/
[3]: https://www.datadoghq.com/
[4]: https://plugins.jetbrains.com/plugin/19495-datadog
[6]: /es/tracing/error_tracking/
[7]: /es/tests/flaky_tests
[8]: /es/security/code_security/software_composition_analysis/
[9]: /es/continuous_integration/explorer/
[11]: mailto:team-ide-integration@datadoghq.com
[12]: /es/continuous_integration/explorer/?tab=testruns
[13]: /es/static_analysis/?tab=githubactions
[14]: /es/static_analysis/rules/#python-rules
[16]: https://www.datadoghq.com/legal/privacy/
[17]: https://www.datadoghq.com/legal/eula/
[18]: /es/tests/
[19]: /es/continuous_integration/
[22]: /es/tracing/code_origin?tab=java
[24]: /es/ide_plugins/idea/code_security/