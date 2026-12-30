{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiling_tab_in_explorer.png" 
alt="Pestaña de perfilado del navegador en el Explorador de sesiones." 
style="width:100%;" /%}

El perfilado del navegador proporciona visibilidad sobre cómo se comporta su aplicación en los navegadores de sus usuarios, lo que le ayuda a comprender las causas raíz de la falta de respuesta de las aplicaciones al cargar la página o durante su ciclo de vida. Utilice los datos de perfilado junto con la información de RUM para identificar qué código se ejecuta durante un [Long Animation Frame (LoAF)][1] y cómo la ejecución de JavaScript y las tareas de renderizado afectan el rendimiento percibido por el usuario.

Para comenzar, habilite el perfilado del navegador en la configuración de su SDK de RUM. Después de habilitarlo, haga clic en una muestra de evento perfilado para ver datos de perfilado detallados.

### Configuración {% #setup %}

#### Paso 1 - Configure RUM {% #step-1-set-up-rum %}

{% alert %}
La versión 7.17 o posterior del SDK de navegador es *recomendada* (se requiere la versión 6.12 o posterior).
{% /alert %}

Para comenzar a recopilar datos, configure [RUM Browser Monitoring][2].

#### Paso 2 - Configure la tasa de muestreo de perfilado {% #step-2-configure-the-profiling-sampling-rate %}

1. Inicialice el SDK de RUM y configure `profilingSampleRate`, lo cual determina el porcentaje de sesiones que se perfilan (por ejemplo, 25% significa que el perfilado se ejecuta en 25 de cada 100 sesiones ingeridas).
    ```javascript
    import { datadogRum } from '@datadog/browser-rum'

    datadogRum.init({
      clientToken: '<CLIENT_TOKEN>',
      applicationId: '<APPLICATION_ID>',
      site: 'datadoghq.com',
      //  service: 'my-web-application',
      //  env: 'production',
      //  version: '1.0.0',
      profilingSampleRate: 25,
      trackLongTasks: true,
      trackUserInteractions: true,
    })
    ```

2. Configure sus servidores web para servir páginas HTML con el encabezado de respuesta HTTP `Document-Policy: js-profiling`:
    ```javascript
        app.get("/", (request, response) => {
            … 
            response.set("Document-Policy", "js-profiling");
            …
        });
    ```

3. **Verificación de cuota**: Antes de iniciar una sesión perfilada, el SDK realiza una solicitud a una API de cuota para determinar si la sesión de RUM actual recibe datos de perfilado.

    Si utiliza un [proxy][3] o [CSP][4], también debe permitir el subdominio `quota.` del origen de ingesta estándar de su sitio (por ejemplo, `https://quota.browser-intake-datadoghq.com` para US1, que sirve el punto de conexión `/api/v2/profiling/quota`). Consulte la lista completa de puntos de conexión de cuota por sitio en la sección [Puntos de conexión compatibles][5] y consulte la [documentación de configuración de proxy][3] para obtener detalles sobre el enrutamiento de solicitudes específicas de subdominios.

4. Configure el Intercambio de Recursos de Origen Cruzado (CORS) si es necesario.

      Este paso es necesario solo si sus archivos JavaScript se sirven desde un origen diferente al de su HTML. Por ejemplo, si su HTML se sirve desde `cdn.com` y los archivos JavaScript desde `static.cdn.com`, debe habilitar CORS para que los archivos JavaScript sean visibles para el perfilador. Para obtener más información, consulte la sección [Perfilado de navegador y CORS](#cors).
    
    Para habilitar CORS:

    - Agregue un atributo `crossorigin="anonymous"` a las etiquetas `<script/>`
    - Asegúrese de que la respuesta de JavaScript incluya el encabezado HTTP `Access-Control-Allow-Origin: *` (o el valor de origen adecuado)
    
       ```javascript
       app.get("/", (request, response) => {
           … 
           response.header("Access-Control-Allow-Origin", "*");
           response.header("Access-Control-Allow-Headers",
           …
       });
       ```

{% collapse-content title="Perfilado de navegador y CORS" id="cors"%}

##### Requisitos para scripts de origen cruzado (CORS) {% #requirements-for-cross-origin-scripts-cors %}

Si la información de ejecución o atribución de un script debe mostrarse en las entradas de rendimiento (y, por lo tanto, capturarse en el perfilado del navegador), el recurso (por ejemplo, un archivo JavaScript) debe obtenerse con encabezados CORS que permitan explícitamente que se comparta con el origen que realiza la medición (su aplicación).

En resumen:

- Si un script se carga desde una fuente del mismo origen, se permite la atribución y puede ver los datos de perfilado atribuidos a este script.
- Si un script se carga desde un origen cruzado _sin_ una política CORS permisiva (como `Access-Control-Allow-Origin` que permita el origen de la página), la atribución se bloquea y no verá los datos de perfilado atribuidos a este script.

Esta política CORS restringe el perfilado solo a los scripts que están explícitamente destinados a ser perfilados por otros orígenes.

##### ¿Cómo se relaciona CORS con el perfilado del navegador? {% #how-does-cors-relate-to-browser-profiling %}

Cuando inicia el perfilador de navegador de Datadog (que utiliza la [JS Self-Profiling API][6]), el perfilador puede capturar trazas de pila de la ejecución de JavaScript, pero solo incluye _atribución_ (nombres de funciones, URL, etc.) para los siguientes scripts:

- Scripts que tienen el mismo origen que la página que inicia el perfilado
- Scripts de origen cruzado que autorizan explícitamente el perfilado mediante CORS

Esto protege el contenido de terceros y a los usuarios de la filtración de detalles de ejecución a través de los límites de seguridad.

##### ¿Por qué es necesario el atributo crossorigin="anonymous"? {% #why-is-the-crossoriginanonymous-attribute-needed %}

Sin el atributo `crossorigin="anonymous"`, el navegador no realiza una solicitud habilitada para CORS para el script. El navegador recupera el script sin CORS, lo que significa:

- No se aplica ninguna política de CORS.
- No se envían credenciales (cookies, autenticación HTTP, etc.).
- El script recuperado no es elegible para una atribución detallada en entradas de rendimiento o seguimientos de pila. Estos marcos de pila se muestran como "(anonymous)" o sin atribución.

Para proteger la privacidad de los scripts de origen cruzado, _ambas_ partes deben aceptar compartir información:
- La página debe solicitar explícitamente una recuperación habilitada para CORS, con `crossorigin="anonymous"`.
- El servidor debe permitir esto, con un encabezado `Access-Control-Allow-Origin` en la respuesta.

Un script es elegible para la atribución en la JS Self-Profiling API solo cuando se cumplen ambas condiciones.

{% /collapse-content %}

#### Paso 3 - Cargue sus mapas del código fuente {% #step-3-upload-your-source-maps %}

Los perfiles recopilados del código de producción contienen nombres de funciones, rutas de archivos y números de línea y columna minificados. Datadog utiliza mapas del código fuente de JavaScript para resolverlos en su código fuente original en gráficos de llama, jerarquías de llamadas y listas de funciones.

Cargue sus mapas del código fuente con [`datadog-ci`][11] o un [complemento de compilación de Datadog][12] como parte de su compilación o canalización de CI. Sin los mapas del código fuente cargados, los perfiles muestran los nombres de funciones minificados y sus ubicaciones.

Datadog recomienda hacer coincidir los mapas del código fuente con los Debug IDs. Un Debug ID asocia un paquete de JavaScript con su mapa del código fuente sin depender de la URL del paquete, el servicio o la versión. La versión 7.16.0 o posterior del SDK de navegador envía Debug IDs con los perfiles. Este mínimo es posterior al requerido para desminificar los seguimientos de pila de errores, el cual se describe en [Cargar mapas del código fuente de JavaScript][11].

Para hacer coincidir los mapas del código fuente con los Debug IDs, ejecute los siguientes comandos después de su compilación. Esto requiere la versión 5.24.0 o posterior de `@datadog/datadog-ci`:

```shell
# Inject Debug IDs into your bundles and source maps after the build
datadog-ci sourcemaps inject /path/to/dist

# Upload the source maps and the corresponding JavaScript bundles
datadog-ci sourcemaps upload /path/to/dist --debug-id
```

No pase `--service`, `--release-version` o `--minified-path-prefix` con `--debug-id`.

Si utiliza una versión anterior del SDK de navegador, cargue sus mapas del código fuente por servicio y versión en su lugar. Los valores `--service` y `--release-version` deben coincidir con los valores `service` y `version` establecidos en la inicialización de su SDK de RUM. Para ambos métodos, y para las opciones del complemento de compilación, consulte [Cargar mapas del código fuente de JavaScript][11].

#### Paso 4 - Recopile perfiles durante la carga de la página (opcional) {% #step-4-collect-profiles-during-page-load-optional %}

De forma predeterminada, el SDK de navegador inicia el perfilador cuando llama a `datadogRum.init()`. Todo lo que ocurre entre la carga de la página y ese punto no se captura.

Para generar un perfil de toda la carga de la página, agregue el script de recopilación temprana a su página. Es un script muy pequeño (alrededor de 250 bytes comprimidos con gzip) que inicia el perfilador antes de que se ejecute cualquier otra cosa. Cuando el SDK se inicia, toma el control del perfilador en ejecución, por lo que el primer perfil cubre el tiempo desde el inicio de la página.

{% alert %}
La recopilación temprana requiere la versión 7.20.0 o posterior del SDK de navegador y la configuración descrita en [Paso 1](#step-1---set-up-rum) y [Paso 2](#step-2---configure-the-profiling-sampling-rate), incluido el encabezado de respuesta HTTP `Document-Policy: js-profiling`. Es compatible con los navegadores que implementan la [JS Self-Profiling API][6] (navegadores basados en Chromium como Chrome y Edge).
{% /alert %}

Agregue el script de recopilación temprana como el primer script de su página, antes de cualquier script de la aplicación y antes del paquete del SDK de RUM:

```html
<head>
  <script src="https://www.datadoghq-browser-agent.com/us1/v7/datadog-early-collection.js"></script>

  <!-- Your RUM SDK bundle and other scripts come after -->
  <script src="https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js"></script>
  <script>
    window.DD_RUM.init({ /* ... */ profilingSampleRate: 25 })
  </script>
</head>
```

No agregue los atributos `async` o `defer`: el script debe ejecutarse de forma sincrónica, antes de que se ejecuten los demás scripts. El script se sirve desde la CDN de Datadog, con la misma ruta de centro de datos y versión principal que el paquete del SDK de RUM (`us1/v7` en este ejemplo), y recibe actualizaciones automáticamente dentro de esa versión principal. El navegador lo almacena en caché, por lo que solo se descarga una vez y las cargas de página posteriores utilizan la copia almacenada en caché.

No modifique el script. No tiene ninguna opción de configuración.

{% collapse-content title="Incluir el script de recopilación temprana en línea" id="early-collection-inline" %}

En lugar de cargar el script desde la CDN, puede copiar el contenido de `https://www.datadoghq-browser-agent.com/us1/v7/datadog-early-collection.js` y pegarlo en una etiqueta `<script>` en línea, como el primer script de su página. Esto evita tener que solicitar el script, pero su copia no recibe actualizaciones. Cargar el script desde la CDN es la opción más preparada para el futuro.

```html
<head>
  <script>
    /* Content of datadog-early-collection.js */
  </script>
  <!-- Your RUM SDK bundle and other scripts come after -->
</head>
```

{% /collapse-content %}

##### Qué esperar {% #what-to-expect %}

- **El script no envía ningún dato**: solo inicia el generador de perfiles. El perfil recopilado es enviado por el SDK, como cualquier otro perfil.
- **Respaldo silencioso**: si falta el encabezado `Document-Policy: js-profiling` o el navegador no es compatible con la JS Self-Profiling API, el script no hace nada ni registra ningún error. El SDK comienza a generar el perfil cuando usted llama a `init()`, tal como lo hace sin la recopilación temprana.
- **Es seguro incluirlo más de una vez**: si el script se evalúa más de una vez (por ejemplo, desde un diseño compartido y una plantilla de página), se utiliza la primera evaluación y las demás no hacen nada.

### Explorar la generación de perfiles {% #explore-profiling %}

#### Dentro de Sessions Explorer {% #within-the-sessions-explorer %}

Los datos de generación de perfiles se capturan en tareas largas y se acumulan en acciones, vistas, métricas vitales y sesiones. Use `@profiling.has_profile` para filtrar los eventos con perfiles y comprender qué código se ejecutó y cómo afectó la experiencia del usuario. Esto está disponible para sesiones, vistas, acciones, métricas vitales y tareas largas.
- **Panel View**: Datos de perfilado en una pestaña nueva.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer_view_panel.png" alt="Pestaña de perfilado del navegador en el panel View." style="width:100%;" /%}

- **Panel Long Task**: Datos de perfilado en la pestaña de rendimiento.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer.png" alt="Datos de perfilado del navegador en el panel Long Task." style="width:100%;" /%}

- **Panel Vitals**: Datos de perfilado en una pestaña nueva.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer_vitals_panel.png" alt="Pestaña de perfilado del navegador en el panel Vitals." style="width:100%;" /%}

- **Panel Action**: Datos de perfilado en una pestaña nueva.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer_action_panel.png" alt="Pestaña de perfilado del navegador en el panel Action." style="width:100%;" /%}

#### Dentro de la página Profiling {% #within-the-profiling-page %}
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience.png" alt="Experiencia agregada de perfilado de navegador." style="width:100%;" /%}

La página Profiling, en [**Real User Monitoring > Investigate > Profiles**][10], le permite analizar y comparar datos de perfilado entre sesiones en un solo lugar. Úsela para detectar patrones a nivel de sistema, comparar las funciones de mayor consumo y priorizar optimizaciones en lugar de inspeccionar las sesiones perfiladas una por una. La experiencia guiada lo orienta en los siguientes pasos:

1. **Enfocarse en vistas**: Elija las vistas que desea analizar.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_1.png" alt="Paso 1 de la experiencia agregada de perfilado del navegador, que muestra qué vistas seleccionar." style="width:100%;" /%}

2. **Seleccione una medición**: Elija una métrica Core Web Vital, una métrica vital personalizada o una acción de RUM para analizarla en detalle. Si lo desea, filtre por atributos de RUM, como la versión o el sistema operativo, o limite los resultados a una distribución específica, como p95.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_2.png" alt="Paso 2 de la experiencia agregada de perfilado del navegador, que muestra en qué medición enfocarse." style="width:100%;" /%}

3. **Comparar (opcional)**: Defina dos grupos para compararlos uno al lado del otro, por ejemplo, distintas versiones, tipos de sistema operativo o rangos de percentiles, y así identificar las diferencias de rendimiento entre ellos.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_3.png" alt="Paso 3 de la experiencia agregada de perfilado del navegador, que muestra cómo comparar." style="width:100%;" /%}

4. **Investigue las funciones más lentas**: Revise qué funciones consumen más tiempo en el perfil agregado para que pueda priorizar qué optimizar primero. Explore la jerarquía de llamadas para ver cómo se relacionan esas funciones y dónde se emplea el tiempo en toda la pila, o, si eligió comparar, vea las diferencias entre el grupo A y el grupo B.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_4a.png" alt="Paso 4 de la experiencia agregada de perfilado del navegador, que muestra los resultados para comparar entre grupos." style="width:100%;" /%}
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_4b.png" alt="Paso 4 de la experiencia agregada de perfilado del navegador, que muestra un gráfico de llamas y una lista de los métodos principales." style="width:100%;" /%}


#### Dentro de la página Optimization {% #within-the-optimization-page %}

La **página Optimization** muestra datos de perfilado en varios contextos:

- En la **sección Troubleshoot**, Datadog toma muestras de tareas largas en varias vistas para identificar las funciones que más contribuyen a su duración. Utilice esta descripción general para encontrar dónde se emplea el tiempo de ejecución de JavaScript y qué funciones bloquean el hilo principal, luego optimice esas funciones para mejorar la capacidad de respuesta.

{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_troubleshoot_section.png" alt="Ejemplo de la sección Troubleshoot de perfilado del navegador dentro de la página Optimization." style="width:100%;" /%}

- Dentro de **Event Waterfall**, cualquier tarea larga que incluya datos de perfilado se marca con un icono de perfilado amarillo. Haga clic en uno de estos eventos de tarea larga para abrir un panel Long Task con datos de perfilado detallados. Utilice este panel para identificar las funciones que bloquean el hilo principal, rastrear sus pilas de llamadas y comprender cómo la ejecución de scripts contribuye a una mala capacidad de respuesta.

{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_event_waterfall.png" alt="Ejemplo de Event Waterfall de perfilado del navegador dentro de la página Optimization." style="width:100%;" /%}

#### Analice los datos de perfilado con IA {% #analyze-profiling-data-with-ai %}

- **[Bits Chat][7]**: Desde el panel lateral de una vista, acción, métrica vital o tarea larga, pregunte a Bits Chat qué hizo que el evento fuera lento. En la página Profiling, pida a Bits Chat que identifique los cuellos de botella a nivel del sistema en todas las sesiones.
- **[Datadog MCP Server][8]**: Desde sus agentes de IA e IDE, busque eventos de RUM y analice sus datos de perfilado. Requiere el [`profiling` conjunto de herramientas][9].

[1]: /es/real_user_monitoring/guide/browser-sdk-upgrade/#collect-long-animation-frames-as-long-tasks
[2]: /es/real_user_monitoring/setup/install/?platform=browser
[3]: /es/real_user_monitoring/guide/proxy-rum-data
[4]: /es/integrations/content_security_policy_logs
[5]: /es/real_user_monitoring/setup/#supported-endpoints-for-sdk-domains
[6]: https://developer.mozilla.org/en-US/docs/Web/API/JS_Self-Profiling_API
[7]: /es/real_user_monitoring/investigate_problems/troubleshoot_with_ai/bits_chat/
[8]: /es/mcp_server/tools/#profiling
[9]: /es/mcp_server/setup/#toolsets
[10]: https://app.datadoghq.com/rum/profiling
[11]: /es/real_user_monitoring/guide/upload-javascript-source-maps/
[12]: /es/real_user_monitoring/setup/additional_plugins/?platform=browser#source-maps
