---
algolia:
  category: Documentation
  rank: 70
  subcategory: Synthetic API Tests
  tags:
  - websocket
  - websocket test
  - websocket tests
aliases: null
description: Simule solicitudes WebSocket para hacer un seguimiento de los puntos
  finales de API públicos e internos.
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: Blog
  text: Introducción a Datadog Synthetic Monitoring
- link: https://www.datadoghq.com/blog/udp-websocket-api-tests/
  tag: Blog
  text: Ejecute pruebas UDP y WebSocket para hacer un seguimiento de las aplicaciones
    para las que la latencia es crítica.
- link: https://learn.datadoghq.com/courses/intro-to-synthetic-tests
  tag: Centro de aprendizaje
  text: Introducción a las pruebas Synthetic
- link: /synthetics/guide/synthetic-test-monitors
  tag: Documentación
  text: Obtenga información sobre los monitores de prueba Synthetic
title: Pruebas de WebSocket
---
## Descripción general {#overview}

Las pruebas de WebSocket le permiten abrir de forma proactiva conexiones WebSocket en sus puntos finales para verificar las respuestas y las condiciones definidas, como los tiempos totales de respuesta o los encabezados esperados.

Las pruebas WebSocket pueden ejecutarse desde ubicaciones [administradas](#select-locations) y [ubicaciones privadas][1] según prefiera ejecutar la prueba desde fuera o dentro de su red. Las pruebas WebSocket pueden ejecutarse según un horario, bajo demanda o directamente dentro de sus [canalizaciones de CI/CD][2].

## Configuración {#configuration}

Puede crear una prueba utilizando una de las siguientes opciones:

- **Cree una prueba a partir de una plantilla**:
   
     1. Pase el cursor sobre una de las plantillas precargadas y haga clic en {{< ui >}}View Template{{< /ui >}}. Esto abre un panel lateral que muestra información de configuración precargada, incluyendo: Detalles de la prueba, Detalles de la solicitud, Aserciones, Condiciones de alerta y Configuración del monitor.
     2. Haga clic en {{< ui >}}\+ Create Test{{< /ui >}} para abrir la página {{< ui >}}Define Request{{< /ui >}}, donde puede revisar y editar las opciones de configuración prellenadas. Los campos presentados son idénticos a los disponibles al crear una prueba desde cero.
     3. Haga clic en {{< ui >}}Save Details{{< /ui >}} para enviar su prueba de API.<br /><br>
        {{< img src="getting_started/synthetics/synthetics_templates_api_video.mp4" alt="Video de la página de inicio de la prueba de API de Synthetics con plantillas" video="true" >}}

- **Cree una prueba desde cero**:

    1. Para crear una prueba desde cero, haga clic en la plantilla {{< ui >}}\+ Start from scratch{{< /ui >}}, luego seleccione el tipo de solicitud `WebSocket`.
    1. Especifique el {{< ui >}}URL{{< /ui >}} en el que ejecutar su prueba.
    1. Ingrese la cadena que desea enviar en su prueba. 
    1. Agregue {{< ui >}}Advanced Options{{< /ui >}} (opcional) a su prueba:<br /><br>

   {{< tabs >}}

   {{% tab "Opciones de solicitud" %}}
   * {{< ui >}}Timeout{{< /ui >}}: Especifique la cantidad de tiempo en segundos antes de que la prueba agote el tiempo de espera.
   * {{< ui >}}Request headers{{< /ui >}}: Defina los encabezados que se agregarán a la solicitud HTTP que inicia la conexión WebSocket. También puede anular los encabezados predeterminados (por ejemplo, el encabezado `user-agent`).
   * {{< ui >}}Cookies{{< /ui >}}: Defina las cookies que se agregarán a la solicitud HTTP que inicia la conexión WebSocket. Establezca varias cookies utilizando el formato `<COOKIE_NAME1>=<COOKIE_VALUE1>; <COOKIE_NAME2>=<COOKIE_VALUE2>`.

   {{% /tab %}}

   {{% tab "Autenticación" %}}

   * {{< ui >}}HTTP Basic Auth{{< /ui >}}: Agregue credenciales de autenticación básica HTTP.

   {{% /tab %}}

   {{< /tabs >}}

</br>

  5. {{< ui >}}Name{{< /ui >}} su prueba WebSocket.
  6. Agregue {{< ui >}}Tags{{< /ui >}} de entorno, así como cualquier otra etiqueta a su prueba WebSocket. Luego puede usar estas etiquetas para filtrar sus pruebas Synthetic en la [página de Synthetic Monitoring y Continuous Testing][3].
  7. Haga clic en {{< ui >}}Send{{< /ui >}} para probar la configuración de la solicitud. Se muestra una vista previa de la respuesta en el lado derecho de su pantalla.

     {{< img src="synthetics/api_tests/websocket_test_config_2.png" alt="Definir solicitud WebSocket" style="width:90%;" >}}

  8. Haga clic en {{< ui >}}Save Test{{< /ui >}} para enviar su prueba de API.

### Fragmentos {#snippets}

{{% synthetics-api-tests-snippets %}}

### Defina aserciones {#define-assertions}

Las aserciones definen cuál es el resultado esperado de una prueba. Cuando hace clic en {{< ui >}}Test URL{{< /ui >}}, se agrega una aserción básica en `response time`. Debe definir al menos una aserción para que su prueba haga un seguimiento.

| Tipo            | Operador                                                                         | Tipo de valor                        |
|-----------------|----------------------------------------------------------------------------------|-----------------------------------|
| tiempo de respuesta   | `is less than`                                                                   | _Entero (ms)_                    |
| respuesta de cadena | `contains`, `does not contain`, `is`, `is not`, <br> `matches`, `does not match` | _Cadena_ <br> _[Regex][4]_        |
| encabezado          | `contains`, `does not contain`, `is`, `is not`, <br> `matches`, `does not match` | _Cadena_ <br> _[Regex][4]_        |

Seleccione la vista previa de la respuesta directamente o haga clic en {{< ui >}}New Assertion{{< /ui >}} para crear una aserción. Puede crear hasta 20 aserciones por prueba WebSocket.

{{< img src="synthetics/api_tests/websocket_assertions.png" alt="Defina las aserciones según las cuales su prueba WebSocket tendrá éxito o fallará" style="width:90%;" >}}

Para realizar lógica `OR` en una aserción, utilice los comparadores `matches regex` o `does not match regex` para definir una expresión regular con múltiples valores esperados para el mismo tipo de aserción, como `(0|100)`. El resultado de la prueba es exitoso si el valor de las aserciones de respuesta de cadena o de encabezado es 0 o 100.

Si una prueba no contiene una aserción sobre el cuerpo de la respuesta, la carga útil del cuerpo se descarta y devuelve un tiempo de respuesta asociado para la solicitud dentro del límite de tiempo de espera establecido por el Synthetics Worker.

Si una prueba contiene una aserción en el cuerpo de la respuesta y se alcanza el límite de tiempo de espera, aparece un error `Assertions on the body/response cannot be run beyond this limit`.

### Seleccione ubicaciones {#select-locations}

Seleccione la {{< ui >}}Locations{{< /ui >}} desde la que ejecutar su prueba WebSocket. Las pruebas WebSocket pueden ejecutarse tanto desde ubicaciones administradas como desde [ubicaciones privadas][1], según prefiera ejecutar la prueba desde fuera o dentro de su red.

{{% managed-locations %}}

### Especifique la frecuencia de la prueba {#specify-test-frequency}

Las pruebas WebSocket pueden ejecutarse:

* **Según un horario** para garantizar que sus puntos de conexión más importantes estén siempre accesibles para sus usuarios. Seleccione la frecuencia con la que desea que Datadog ejecute su prueba WebSocket.
* [**Dentro de sus CI/CD pipelines**][2] para comenzar a realizar entregas sin temor a que un código defectuoso pueda afectar la experiencia de sus usuarios.
* **Bajo demanda** para ejecutar sus pruebas cuando tenga más sentido para su equipo.

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### Usar variables {#use-variables}

Puede usar las [variables globales definidas en la página {{< ui >}}Settings{{< /ui >}}][4] en la URL, las opciones avanzadas y las aserciones de sus pruebas WebSocket.

Para mostrar su lista de variables, escriba `{{` en el campo deseado.

## Falla de prueba {#test-failure}

Una prueba se considera `FAILED` si no cumple con una o más aserciones o si la solicitud falló prematuramente. En algunos casos, la prueba puede fallar sin probar las aserciones contra el punto de conexión.

Para obtener una lista completa de los códigos de error de WebSocket, consulte [API Testing Errors][9].

## Permisos {#permissions}

De forma predeterminada, solo los usuarios con los [roles Datadog Admin y Datadog Standard][10] pueden crear, editar y eliminar pruebas WebSocket sintéticas. Para obtener acceso para crear, editar y eliminar pruebas WebSocket sintéticas, cambie el rol de su usuario a uno de esos dos [roles predeterminados][10].

Si utiliza la [función de roles personalizados][11], agregue a su usuario a cualquier rol personalizado que incluya los permisos `synthetics_read` y `synthetics_write`.

### Restringir acceso {#restrict-access}

{{% synthetics_grace_permissions %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/synthetics/private_locations
[2]: /es/synthetics/cicd_integrations
[3]: /es/synthetics/search/#search
[4]: /es/synthetics/settings/#global-variables
[5]: /es/monitors/notify/#configure-notifications-and-automations
[6]: https://www.markdownguide.org/basic-syntax/
[7]: /es/monitors/notify/?tab=is_recoveryis_alert_recovery#conditional-variables
[8]: /es/synthetics/guide/synthetic-test-monitors
[9]: /es/synthetics/api_tests/errors/#websocket-errors
[10]: /es/account_management/rbac/
[11]: /es/account_management/rbac#custom-roles