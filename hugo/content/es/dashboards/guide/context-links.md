---
description: Conecte widgets de panel a páginas de Datadog y aplicaciones de terceros
  mediante enlaces de contexto personalizables con variables.
further_reading:
- link: https://www.datadoghq.com/blog/datadog-executive-dashboards
  tag: Blog
  text: Diseñe dashboards ejecutivos efectivos con Datadog
- link: /dashboards/widgets
  tag: Documentación
  text: Lista de widgets de panel
- link: /metrics/units
  tag: Documentación
  text: Unidades de métricas
title: Enlaces de contexto
---
## Descripción general {#overview}

Los Dashboards recopilan datos de múltiples fuentes y muestran estos datos como visualizaciones. 

Puede adjuntar paneles a [notificaciones de monitorización][1], usarlos como screenboards para observar indicadores técnicos o de negocio clave, o hacer referencia a ellos en [runbooks][2] para proporcionar contexto adicional. Con los Dashboards, puede ver instantáneas del estado actual de su plataforma, así como interacciones, para que pueda ver problemas de forma preventiva y analizarlos más a fondo en páginas especializadas.

El video a continuación muestra a un usuario consultando un panel de resumen de una aplicación web. El usuario identifica un pico en una métrica técnica, hace zoom para obtener detalles y accede al panel del servidor subyacente para verificar posibles causas raíz.

{{< img src="dashboards/guide/context_links/overview.mp4" alt="Flujo de trabajo de resolución de problemas desde un gráfico de una métrica de un panel, utilizando enlaces de contexto para encontrar la causa raíz del problema" video="true" style="width:80%;" >}}

Esta guía presenta los **enlaces de contexto** en sus paneles y cubre lo siguiente:

1. [Cómo funcionan los enlaces de contexto y cómo adaptarlos a sus necesidades exactas](#introduction-to-context-links).
2. [Ejemplos de casos de uso de la configuración de enlaces de contexto](#example-use-cases).

## Introducción a los enlaces de contexto {#introduction-to-context-links}

Los enlaces de contexto conectan los widgets de panel con otras páginas de Datadog, así como con las aplicaciones de terceros que haya integrado en sus flujos de trabajo.

Los usuarios con [permisos de edición][3] en los paneles pueden configurar qué enlaces son accesibles en la lista de enlaces.

### Enlaces de contexto predeterminados {#default-context-links}
 
 {{< img src="dashboards/guide/context_links/default-links.png" alt="Enlaces predeterminados" style="width:75%;" >}}

De forma predeterminada, el menú del widget muestra enlaces a su servidor, [trazas][4] y [registros][5], junto con enlaces que corresponden a las fuentes de datos del widget. Por ejemplo, el menú muestra un enlace al [**RUM Explorer**][6] si su widget utiliza [datos de RUM][7]. Haga clic en {{< ui >}}More Related Data Actions{{< /ui >}} para ver enlaces adicionales en el menú desplegable. 

El widget contiene enlaces a las siguientes páginas:

| Enlace           | Descripción                                                                           |
|----------------|---------------------------------------------------------------------------------------|
| {{< ui >}}Hosts{{< /ui >}}          | Enlaza al [mapa de servidores][8] si la serie consta de más de un servidor. Enlaza al [Host Dashboard][9] si la serie consta de un solo servidor.|
| {{< ui >}}Containers{{< /ui >}}     | Enlaza a la página [Live Container][10].                                                |
| {{< ui >}}Processeses{{< /ui >}}    | Enlaza a la página [Live Process][11].                                                 |
| {{< ui >}}APM Traces{{< /ui >}}     | Abre un panel lateral que muestra las trazas subyacentes que enlazan al [Trace Explorer][12].|
| {{< ui >}}RUM Events{{< /ui >}}     | Enlaza al [RUM Explorer][13].                                                      |
| {{< ui >}}Profiles{{< /ui >}}       | Enlaza al [Profile Explorer][14] de APM.                                              |
| {{< ui >}}Logs{{< /ui >}}           | Abre un panel lateral que muestra los registros subyacentes que enlazan al [Log Explorer][15].    |

Cuando corresponda, los enlaces de contexto incluyen:

* Un **filtro** que combina el o los filtros del widget con variables de plantilla (si las hay) y, para consultas agrupadas, la serie en la que hacen clic los usuarios. 
* Un **rango de tiempo**. Para los widgets de series temporales y mapas de calor, el rango de tiempo corresponde al segmento de tiempo del punto de datos. Para otros widgets, el rango de tiempo es el rango de tiempo completo del widget.


### Personalizar enlaces de contexto {#customize-context-links}

Para cualquier [widget genérico][16], ingrese a su modo de edición para acceder a su sección {{< ui >}}Context Links{{< /ui >}}. Puede crear sus propios enlaces de contexto, anular enlaces predeterminados y promover u ocultar enlaces.

{{< img src="dashboards/guide/context_links/edit-links.png" alt="Editar enlaces" style="width:75%;" >}}

Para definir enlaces personalizados o anular los enlaces predeterminados, especifique el nombre del enlace en el campo {{< ui >}}Label{{< /ui >}} y la ruta del enlace en el campo {{< ui >}}URL{{< /ui >}}. Haga clic en {{< ui >}}\+ Add URL Parameter{{< /ui >}} para usar el asistente de clave-valor.


#### Variables de enlaces de contexto {#context-links-variables}

{{< img src="dashboards/guide/context_links/custom-link.png" alt="Establezca un par clave-valor para un parámetro de URL en la URL" style="width:75%;" >}}

Los tipos de variables disponibles para los enlaces de contexto incluyen:

* **Variables de rango de tiempo** `{{timestamp_start}}` and `{{timestamp_end}}`. Estas variables corresponden al rango de tiempo del widget. 
* **Variables de consulta** (`{{@MerchantTier}}` and `{{@MerchantTier.value}}` en el ejemplo anterior). Estas variables son para widgets con consultas agrupadas e identifican el grupo específico en el que hace clic un usuario.
* **Variables de plantilla del Dashboard** (`{{$env}}` and `{{$env.value}}` en el ejemplo anterior). Estas variables identifican el valor actual en uso para la variable de plantilla cuando el usuario hace clic.
* **`{{tags}}`**, la combinación predeterminada de todas las variables anteriores.

Cuando tenga que elegir entre `{{something}}` and `{{something.value}}":

* `{{something}}` returns the value prefixed by its key. For example, `env:prod`.
* `{{something.value}}` returns the raw value. For example, `prod`.
* Vea el [caso de uso de ejemplo para configurar múltiples variables](#configure-multiple-variables).


En este ejemplo, cuando hace clic en {{< ui >}}View in Acme{{< /ui >}}, el enlace lo dirige a `https://prod.acme.io/search?what=basic&when=1643021787564`.

{{< img src="dashboards/guide/context_links/view-in-acme.png" alt="Enlace de contexto de ejemplo a Acme" style="width:60%;" >}}

El enlace de contexto:

* Reemplaza `{{env.value}}` with `prod`
* Reemplaza `{{@MerchantTier.value}}` with `basic`
* Y reemplaza `{{timestamp_end}}` with `1643021787564`.


#### Enlace de contexto para iniciar la configuración mediante copiar y pegar {#bootstrap-context-link-with-copy-paste}

{{< img src="dashboards/guide/context_links/override-link.mp4" alt="Copiar y pegar enlaces para iniciar la configuración" video="true" style="width:75%;" >}}

Para un enlace de contexto complejo que codifica una amplia variedad de parámetros, puede ser más conveniente copiar y pegar la URL completa en el campo {{< ui >}}URL{{</ ui >}} para iniciar la configuración y modificar las variables desde allí.


#### Codificación de URL {#url-encoding}

{{< img src="dashboards/guide/context_links/url-encoding.png" alt="Captura de pantalla de una URL y parámetros de clave-valor" style="width:75%;" >}}

Datadog maneja la codificación de URL en los enlaces de contexto.

El ejemplo anterior muestra un enlace con un parámetro de consulta, `status:error source:nginx {{@shopist.webstore.merchant.tier}}`. Here, `{{@shopist.webstore.merchant.tier}}` is interpreted as `@shopist.webstore.merchant.tier:basic`. The full query parameter is then translated into `&query=status%3Aerror%20source%3Anginx%20%40shopist.webstore.merchant.tier%3Abasic`.


## Ejemplos de casos de uso {#example-use-cases}

Esta sección contiene ejemplos que demuestran cómo puede aprovechar los enlaces de contexto para integrar sus paneles en sus flujos de trabajo.

### Enlaces de Dashboards a una solución de atención al cliente {#dashboards-links-to-a-customer-support-solution}

El siguiente ejemplo explica cómo crear un enlace desde un usuario en un panel hacia su página de usuario correspondiente en Zendesk.

#### Contexto {#context}

Usted utiliza Datadog para monitorear el sitio web de su comercio. Su equipo de atención al cliente utiliza un panel que sus equipos de [Frontend][17] y [Security][18] configuraron para identificar de manera proactiva a sus clientes más comprometidos, o a aquellos con una experiencia problemática, y potencialmente contactarlos.

Para acelerar este flujo de trabajo de resolución de problemas, el equipo de atención al cliente desea una conexión directa entre los paneles y una solución de soporte, por ejemplo: Zendesk.

#### Enfoque {#approach}

El ID principal que rastrea a los usuarios registrados en su plataforma en Datadog es el correo electrónico del usuario, el cual es una faceta que aparece en algunos widgets de los paneles.

{{< img src="dashboards/guide/context_links/zendesk_query.png" alt="Consulta de Zendesk" style="width:90%;">}}

Un enlace típico de Zendesk para buscar usuarios es `https://acme.zendesk.com/agent/search/1?type=user&q=email%3Ashane%40doe.com`, donde el correo electrónico del usuario es un parámetro de búsqueda.

Agregue una variable en la URL y el enlace con plantilla se convierte en `https://acme.zendesk.com/agent/search/1?type=user&q=email:{{@usr.email.value}}`.

{{< img src="dashboards/guide/context_links/zendesk_link.png" alt="Enlace de contexto de la página de usuario de Zendesk" style="width:80%;">}}

#### Resultado {#result}

El widget del panel de su equipo de atención al cliente contiene un enlace de contexto que lo lleva a la plataforma de atención al cliente con el contexto apropiado.

{{< img src="dashboards/guide/context_links/zendesk_interaction.png" alt="Enlace de contexto de la página de usuario de Zendesk" style="width:80%;">}}

Al hacer clic en el enlace {{< ui >}}Zendesk User Page{{< /ui >}} lo dirige a la página de este usuario en Zendesk.

{{< img src="dashboards/guide/context_links/zendesk_result.png" alt="Resultado de Zendesk" style="width:80%;">}}

### Enlaces del Dashboard a AWS Console {#dashboard-links-to-the-aws-console}

El siguiente ejemplo explica cómo crear un enlace desde un servidor en un widget de panel hacia la página de su instancia correspondiente de Amazon EC2 en AWS Console.

#### Contexto {#context-1}

Su plataforma está alojada en instancias de [Amazon EC2][19], y los procedimientos para aumentar y reducir la escala de su plataforma son mayormente manuales.

Usted tiene un panel donde ha consolidado métricas clave del estado de su infraestructura en Datadog. 

Para acelerar este flujo de trabajo de operaciones, usted desea una conexión directa entre este panel y su [AWS Console][20]; por ejemplo, para actualizar de `t2.micro` a `t2.large`.

#### Enfoque {#approach-1}

Un enlace típico de resumen de una instancia de Amazon EC2 es `https://eu-west-3.console.aws.amazon.com/ec2/v2/home?region=eu-west-3#InstanceDetails:instanceId=i-04b737b9f8bf94a94`, donde puede ver:

* `eu-west-3`: La región del centro de datos mostrada como un subdominio y un parámetro de URL.
* `i-04b737b9f8bf94a94`: El ID del servidor mostrado como un parámetro hash.

Si su plataforma solo se ejecuta en una región, inserte el ID del servidor en la plantilla de enlace de contexto para que `https://eu-west-3.console.aws.amazon.com/ec2/v2/home?region=eu-west-3#InstanceDetails:instanceId={{host.value}}`.

Si sus plataformas se ejecutan en varias regiones, la configuración de su widget depende de lo siguiente:

* Si la región es parte de la agregación de consultas (por ejemplo, en la captura de pantalla a continuación), el enlace con plantilla es `https://{{region.value}}.console.aws.amazon.com/ec2/v2/home?region={{region.value}}#InstanceDetails:instanceId={{host.value}}`, where `{{region.value}}` es una variable de **consulta**.

{{< img src="dashboards/guide/context_links/ec2_query.png" alt="Consulta de Amazon EC2" style="width:90%;" >}}

* Si la región es parte de la agregación de consultas (por ejemplo, en la captura de pantalla a continuación), el enlace con plantilla es `https://{{$region.value}}.console.aws.amazon.com/ec2/v2/home?region={{$region.value}}#InstanceDetails:instanceId={{host.value}}`, where `{{region.value}}` es una variable de **plantilla**. 

{{< img src="dashboards/guide/context_links/ec2_query2.png" alt="Consulta de Amazon EC2" style="width:90%;" >}}

#### Resultado {#result-1}

El widget de su panel contiene un enlace que lo lleva al servidor correspondiente en AWS Console.

{{< img src="dashboards/guide/context_links/ec2_interaction.png" alt="Enlace de contexto de consulta de Amazon EC2" style="width:90%;" >}}

Al hacer clic en el enlace {{< ui >}}Amazon EC2 Instance Summary{{< /ui >}}, se abre la página de la instancia de Amazon EC2 en AWS Console.

{{< img src="dashboards/guide/context_links/ec2_result.png" alt="Resultado de consulta de Amazon EC2" style="width:70%;" >}}

### Enlaces del Dashboard a Saved Views y atributos reasignados en Datadog {#dashboard-links-to-saved-views-and-remapped-attributes-in-datadog}

El siguiente ejemplo explica cómo crear un enlace desde un evento de RUM en un widget de un panel hacia sus registros correspondientes.

#### Contexto {#context-2}

Monitorea su sitio web corporativo con Datadog. Puede usar [RUM][17] para entender a sus usuarios y [Logs][21] para [supervisar sus API Gateways][22] desde una perspectiva más técnica.

Sus ingenieros de frontend normalmente usan paneles con información de alto nivel de RUM. Su equipo de API Gateways mantiene una [vista guardada][23] en el Log Explorer, una perspectiva optimizada que el equipo de monitoreo de frontend utiliza para monitorear la información relevante para su trabajo. 

{{< img src="dashboards/guide/context_links/logs-saved-view_result.jpg" alt="Resultado de la vista guardada de registros" style="width:90%;" >}}

Para acelerar este flujo de trabajo de resolución de problemas, los equipos de monitoreo de frontend desean acceder a la vista guardada con el contexto actual del panel.

#### Enfoque para Saved Views {#approach-to-saved-views}

Las [Saved Views][23] definen la consulta, la visualización y las opciones de configuración predeterminadas en el Log Explorer. Un enlace típico de una vista guardada es `https://app.datadoghq.com/logs?saved_view=305130`, el cual codifica la URL del Log Explorer internamente. 

Puede añadir el enlace corto de la vista guardada para anular cualquier parámetro en la URL resultante del Log Explorer.

Por ejemplo, `https://app.datadoghq.com/logs?saved_view=305130&query=@source:nginx @network.client.ip:123.123.12.1` lo lleva al [Log Explorer][15] como si hubiera abierto primero la vista guardada, pero el filtro de consulta predeterminado se reemplaza por `@source:nginx @network.client.ip:123.123.12.1`.

#### Enfoque para reasignar atributos {#approach-to-remapping-attributes}

Si la navegación en su sitio web es anónima, puede usar una dirección IP como proxy para identificar a sus usuarios.

Puede asociar el atributo `@session.ip` de sus eventos de RUM con el atributo `@network.client.ip` de sus registros. Los dos atributos tienen nombres diferentes porque generalmente tienen significados distintos, pero en este contexto de registros de autenticación puede considerarlos equivalentes.

Para hacerlo, inserte el `@session.ip` en un filtro basado en `@network.client.ip` y construya el filtro correspondiente `@network.client.ip:{{@session.ip.value}}`.

{{< img src="dashboards/guide/context_links/logs-saved-view_query.png" alt="Ejemplo de consulta de búsqueda para Saved Views" style="width:70%;">}}

Para un widget de un panel de RUM que muestra información por IP de sesión y para países específicos, siga esta configuración de enlace.

{{< img src="dashboards/guide/context_links/logs-saved-view_link.png" alt="Ejemplo de configuración de URL para Saved Views" style="width:70%;">}}

#### Resultado {#result-2}

A medida que el equipo de API Gateways actualiza la vista guardada para tener en cuenta las últimas actualizaciones en los registros entrantes, el enlace de contexto permanece actualizado. 

Reasignar la dirección IP crea un enlace de contexto que conecta sus eventos de RUM con los registros correspondientes.

### Configurar varias variables {#configure-multiple-variables}

El siguiente ejemplo explica cómo configurar varias variables y condiciones en la consulta de su enlace de contexto.

#### Contexto {#context-3}

Agregue enlaces de contexto para investigar registros o condiciones específicos. 
- Tiene varios valores de etiqueta con el mismo contexto (por ejemplo, `env:production OR env:prod`). 
- Desea filtrar los registros según varias condiciones (por ejemplo, `env:prod AND service:backend`)

#### Enfoque {#approach-2}

Después de seleccionar las variables de plantilla cuyos problemas desea solucionar, la configuración del enlace de contexto toma esas variables de plantilla y las inserta en la consulta. **Nota**: La sintaxis y el uso de paréntesis afectan la consulta. 

Por ejemplo, si desea configurar un enlace de contexto con `service:backend` AND (`env:production` OR `env:prod`), utilice la siguiente configuración:

```
service:backend (env:{{$env.value}})
```

#### Resultado {#result-3}

El paréntesis traduce el `(env:{{$env.value}})` to `(env:*)`, lo que le permite ingresar varias variables en la consulta de sus enlaces de contexto.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /es/monitors/notify/
[2]: /es/notebooks/
[3]: /es/dashboards/configure/#permissions
[4]: https://app.datadoghq.com/apm/traces/
[5]: https://app.datadoghq.com/logs
[6]: https://app.datadoghq.com/rum/explorer/
[7]: /es/real_user_monitoring/setup/data_collected/
[8]: /es/infrastructure/hostmap/#overview
[9]: /es/getting_started/dashboards/#explore-out-of-the-box-dashboards
[10]: /es/infrastructure/livecontainers/
[11]: /es/infrastructure/process/?tab=linuxwindows
[12]: /es/tracing/trace_explorer/?tab=listview
[13]: /es/real_user_monitoring/investigate_problems/explore_retained_data/
[14]: /es/profiler/profile_visualizations/
[15]: /es/logs/explorer/
[16]: /es/dashboards/widgets/
[17]: /es/real_user_monitoring/
[18]: /es/security/cloud_siem/
[19]: /es/integrations/amazon_ec2/
[20]: https://aws.amazon.com/console/
[21]: /es/logs/
[22]: /es/integrations/#cat-log-collection
[23]: /es/logs/explorer/saved_views/