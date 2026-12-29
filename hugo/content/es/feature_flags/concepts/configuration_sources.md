---
description: Comprenda cómo los SDK del lado del servidor de Feature Flags de Datadog
  reciben la configuración de los flags.
further_reading:
- link: /feature_flags/server/
  tag: Documentación
  text: Configure Feature Flags del lado del servidor
- link: /feature_flags/implementation_patterns/serverless/
  tag: Documentación
  text: Utilice Feature Flags en entornos serverless
- link: /remote_configuration/
  tag: Documentación
  text: Obtenga información sobre Remote Configuration
title: Fuentes de configuración del SDK del servidor
---
Los Feature Flags de Datadog [SDK de servidor][3] evalúan los marcadores localmente. La fuente de configuración determina cómo reciben la configuración de los marcadores. Los SDK de servidor admiten dos modelos de entrega:

- **Entrega Agentless**: El SDK consulta la red de entrega de contenido (CDN) gestionada por Datadog a través de HTTPS. La entrega Agentless siempre utiliza la CDN y no utiliza un Datadog Agent.
- **Entrega mediante el Agent**: El Datadog Agent recibe la configuración de los marcadores a través de [Remote Configuration][1] y la entrega al SDK.

## Elija una fuente de configuración {#choose-a-configuration-source}

| Fuente | Modelo de entrega | Requisitos |
|---|---|---|
| `agentless` | Entrega Agentless desde la CDN gestionada por Datadog. Esta es la configuración predeterminada para nuevas instalaciones. | Una clave de API en la aplicación y HTTPS saliente. PHP requiere configurar explícitamente la fuente. |
| `remote_config` | Entrega mediante el Agent a través de Remote Configuration. | Un Agent accesible con Remote Configuration habilitado y una clave de API. Java también requiere `-javaagent`. |

Utilice las [guías de inicio para cada lenguaje][3] para la configuración mínima. Reinicie la aplicación después de cambiar la fuente de configuración.

## Utilice la entrega Agentless {#use-agentless-delivery}

Utilice estas versiones o posteriores:

| SDK | Versión mínima para esta guía |
|---|---|
| Java `dd-openfeature` | 1.69.0 |
| Node.js `dd-trace` | 6.24.0 |
| Python `ddtrace` | 4.17.0 |
| .NET tracer y `Datadog.FeatureFlags.OpenFeature` | 3.57.0 y 2.3.2 |
| Ruby `datadog` | 2.49.0 |
| Go `dd-trace-go` | 2.12.0 |
| PHP `datadog/dd-trace` | 1.28.0 |

Configure la aplicación antes del inicio:

```bash
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
```

Si su organización utiliza un sitio distinto a `datadoghq.com`, configure `DD_SITE`. Para el sitio seleccionado, utilice {{< region-param key="dd_site" code="true" >}}. `DD_ENV` debe seleccionar el entorno del marcador deseado. `DD_SERVICE` y `DD_VERSION` son configuraciones de atribución opcionales.

Inicialice el proveedor de Datadog como se muestra en la página del lenguaje. No se requiere ninguna configuración de fuente o habilitación para una instalación nueva, excepto en PHP. Para PHP, configure esto antes de que inicie el proceso:

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
```

La entrega Agentless de Java utiliza el SDK `dd-openfeature` independiente. .NET requiere instrumentación automática y PHP requiere su extensión nativa.

La configuración de marcadores y la entrega de eventos utilizan conexiones separadas. Consulte [Enviar telemetría de marcadores][6] para ver las exposiciones y los eventos de evaluación agregados.

### Configure la entrega Agentless {#configure-agentless-delivery}

La entrega Agentless también admite estos ajustes operativos:

| Variable de entorno | Valor predeterminado | Descripción |
|---|---|---|
| `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_BASE_URL` | Punto de conexión administrado por Datadog | Anula el punto de conexión de configuración de flags sin agente o la URL base. Consulte [Uso de un punto de conexión personalizado sin agente](#use-a-custom-agentless-endpoint). |
| `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_POLL_INTERVAL_SECONDS` | `30` | Entero positivo que establece el tiempo entre intentos de sondeo completados. Java y Ruby no imponen un límite superior en este intervalo. Node.js, Python y .NET limitan los valores a 3600 segundos. Go acepta valores de hasta 3600 segundos y vuelve a 30 segundos para valores no válidos o fuera de rango. |
| `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_REQUEST_TIMEOUT_SECONDS` | `5` | Entero positivo que establece el tiempo de espera para una solicitud de configuración individual. Go acepta valores de hasta 300 segundos y vuelve a 5 segundos para valores no válidos o fuera de rango. |

El SDK obtiene la configuración en segundo plano y evalúa las flags localmente. Las evaluaciones de flags individuales no realizan solicitudes de red. Con la entrega Agentless, el SDK realiza lo siguiente:

- Realiza sondeos cada 30 segundos de forma predeterminada
- Utiliza un tiempo de espera de solicitud de 5 segundos de forma predeterminada
- Utiliza ETags para evitar la descarga de configuraciones sin cambios
- Conserva la última configuración aceptada durante errores temporales de red o de carga útil
- Evita sondeos superpuestos

La CDN administrada por Datadog utiliza puntos de presencia distribuidos globalmente, interconexión de redes y enrutamiento redundante. Por lo tanto, es probable que las ubicaciones de servicio estén geográficamente cerca de la mayoría de las cargas de trabajo de las aplicaciones.

Mantenga `DD_API_KEY` en un administrador de secretos y expóngalo solo al proceso de la aplicación que carga la configuración de flags. La entrega Agentless envía la clave de API directamente desde la aplicación a Datadog a través de HTTPS.

### Utilice un punto de conexión sin agente personalizado {#use-a-custom-agentless-endpoint}

Se recomienda el punto de conexión administrado por Datadog para implementaciones estándar. Para pruebas avanzadas, desarrollo local o un proxy administrado por el operador, sobrescríbalo con `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_BASE_URL`:

{{< code-block lang="bash" >}}
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_BASE_URL=http://localhost:8080
{{< /code-block >}}

La URL personalizada debe usar HTTP o HTTPS. Si solo contiene un origen o una ruta raíz, el SDK añade la ruta de configuración de flags estándar. Si contiene una ruta que no es raíz, el SDK utiliza esa ruta como el punto de conexión completo.

El SDK envía `DD_API_KEY` solo a través de HTTPS al punto de conexión predeterminado administrado por Datadog. Nunca reenvía la clave de API de Datadog a un punto de conexión personalizado. Los puntos de conexión personalizados pueden usar HTTP para el desarrollo local controlado; use HTTPS para cualquier punto de conexión fuera del entorno de desarrollo local.

Si la configuración del punto de conexión personalizado no es válida, el SDK mantiene el proveedor deshabilitado, registra el error de configuración y las evaluaciones devuelven los valores predeterminados proporcionados por el llamador.

La entrega Agentless no está disponible para Datadog for Government en las versiones de SDK compatibles. Las aplicaciones en ese sitio continúan usando los valores predeterminados proporcionados por el llamador a menos que utilicen la entrega mediante Agent.

### Migre una configuración de Remote Configuration existente {#migrate-an-existing-remote-configuration-setup}

Actualizar un SDK no cambia necesariamente la fuente de configuración de una aplicación existente. El ajuste `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true` obsoleto puede conservar Remote Configuration cuando no se selecciona ninguna fuente explícitamente.

#### Cambiar a la entrega Agentless {#switch-to-agentless-delivery}

1. Instale la versión del SDK de la [tabla de versiones Agentless](#use-agentless-delivery) o una posterior. Utilice el código de inicialización de su guía de lenguaje.
2. Agregue `DD_API_KEY` al proceso de la aplicación. Una clave de API configurada solo en el Agent no está disponible para el SDK.
3. Mantenga el mismo `DD_ENV` para seleccionar el entorno del marcador deseado. Si su organización utiliza un sitio distinto a `datadoghq.com`, configure `DD_SITE`.
4. Establezca `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless` explícitamente durante la migración.
5. Elimine `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED` de la configuración de implementación. Elimine la configuración de Ruby `config.open_feature.enabled` y Node.js `experimental.flaggingProvider.enabled` del código de la aplicación.
6. Reinicie la aplicación y sus procesos de trabajo. Inicialice el proveedor y espere la configuración inicial donde el SDK lo admita. PHP espera durante la primera evaluación.
7. Evalúe un marcador conocido con un valor configurado distinto del valor predeterminado proporcionado por quien realiza la llamada. Inspeccione los detalles de la evaluación en busca de errores. Cambie el marcador de forma remota y confirme que la aplicación reciba la actualización.
8. Si la aplicación utiliza exposiciones de experimentos o eventos de evaluación, verifíquelos por separado. Una evaluación exitosa de un marcador no demuestra que se hayan entregado los eventos.

Después de la migración, la fuente explícita es opcional, excepto en PHP. Consérvela cuando la implementación deba seleccionar explícitamente la entrega Agentless.

Para Java, utilice `com.datadog.openfeature.Provider` de `dd-openfeature` 1.69.0 o posterior. El SDK independiente no requiere `-javaagent`. Conserve el Agent de Java si la aplicación utiliza APM u otra función del Agent.

No deshabilite Remote Configuration de forma global ni elimine Datadog Agent si otros productos los utilizan. Cambiar la fuente de Feature Flags no cambia esos productos.

#### Mantener la entrega mediante el Agent o revertir {#remain-on-agent-delivery-or-roll-back}

Establezca la fuente explícitamente antes de eliminar la configuración de habilitación heredada:

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

Conserve la clave de API, el acceso a la red y la configuración de Remote Configuration del Agent. Java también necesita `dd-java-agent` cargado con `-javaagent`. Reinicie la aplicación y verifique las actualizaciones de los marcadores. El SDK no cambia automáticamente entre la entrega Agentless y la entrega mediante el Agent después de un error de entrega.

Si la configuración heredada era `false`, reemplácela con `DD_FEATURE_FLAGS_ENABLED=false` para mantener Feature Flags deshabilitadas.

<a id="use-agent-remote-configuration"></a>

## Usar la entrega mediante el Agent {#use-agent-delivery}

Utilice Datadog Agent 7.55 o superior. Habilite Remote Configuration para la organización y el Agent, y configure la clave de API en el Agent. Consulte [Remote Configuration][1] para conocer la configuración y los requisitos de red.

Establezca esto en la aplicación antes del inicio:

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

Para Java, utilice `dd-openfeature` y `dd-java-agent` 1.69.0 o superior. Cargue el Agent de Java en la JVM:

```bash
java -javaagent:/path/to/dd-java-agent.jar -jar your-application.jar
```

Consulte la [configuración de Java][4] para el registro del proveedor. El Agent de Java en proceso y el Datadog Agent independiente son necesarios para Remote Configuration en Java.

### Disponibilidad del Agent {#agent-availability}

Con la entrega mediante el Agent, el SDK recibe la configuración de los marcadores del Datadog Agent. El SDK también envía eventos de exposición a experimentos a través del Agent. La disponibilidad del Agent tiene estos efectos:

- **Inicie el Agent antes que la aplicación.** Si la aplicación se inicia antes de que el Agent esté disponible, reinicie la aplicación después de que el Agent esté disponible. Algunos SDK pueden no cargar la configuración de los marcadores o no enviar eventos de exposición a experimentos después de que el Agent esté disponible.
- **Antes de que llegue la primera configuración, las evaluaciones de marcadores devuelven los valores predeterminados.**
- **Si el Agent se detiene después de que el SDK recibe la configuración, el SDK mantiene la última configuración.** Las evaluaciones de flags continúan utilizando esta configuración.
- **El SDK puede perder eventos de exposición mientras el Agent no está disponible.** No asuma que el SDK envía estos eventos después de que el Agent esté disponible.

## Configuración avanzada {#advanced-configuration}

### Habilite o deshabilite marcadores {#enable-or-disable-feature-flags}

Establezca `DD_FEATURE_FLAGS_ENABLED=false` para deshabilitar el proveedor y ambas rutas de entrega. Una configuración nueva no necesita un valor `true` explícito. En PHP, `true` por sí solo no activa la entrega; seleccione la fuente explícitamente.

### Activación y facturación {#activation-and-billing}

Las solicitudes de configuración a través de la entrega sin agente o la entrega con Agent contribuyen a la facturación de Feature Flags del servidor.

- En Java, Go, Python, Ruby, Node.js y .NET, el sondeo sin agente comienza cuando el código de la aplicación inicializa o accede al proveedor.
- En PHP, la configuración explícita de la fuente activa la entrega durante el inicio del proceso. El registro del proveedor por sí solo no la activa.
- Seleccionar `remote_config` activa la suscripción de Remote Configuration para Feature Flags. Puede comenzar antes de la inicialización del proveedor.

### Precedencia de configuración {#configuration-precedence}

Utilice una fuente explícita durante la migración para evitar diferencias en cómo los SDK de los lenguajes interpretan las configuraciones heredadas.

| Configuración | Resultado |
|---|---|
| `DD_FEATURE_FLAGS_ENABLED=false` | Deshabilita Feature Flags independientemente de la fuente. |
| Explícito `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless` | Selecciona la entrega sin agente. PHP también lo utiliza para activar la entrega. |
| Explícito `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config` | Selecciona la entrega de Agent. |
| Habilitación heredada sin una fuente explícita | Puede preservar la entrega de Agent o el comportamiento deshabilitado. Elimínelo al migrar. |
| Sin fuente ni configuraciones heredadas | Utiliza la entrega sin agente cuando el proveedor se inicializa, excepto PHP, que requiere una selección de fuente explícita. |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/remote_configuration/
[3]: /es/feature_flags/server/
[4]: /es/feature_flags/server/java/#use-agent-delivery
[6]: /es/feature_flags/implementation_patterns/serverless/#send-feature-flag-telemetry