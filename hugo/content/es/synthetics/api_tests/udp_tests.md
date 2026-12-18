---
algolia:
  category: Documentation
  rank: 70
  subcategory: Synthetic API Tests
  tags:
  - udp
  - udp test
  - udp tests
description: Simule conexiones UDP en sus servidores
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: Blog
  text: Introducción a Datadog Synthetic Monitoring
- link: https://www.datadoghq.com/blog/udp-websocket-api-tests/
  tag: Blog
  text: Ejecute pruebas UDP y WebSocket para monitorear aplicaciones sensibles a la
    latencia
- link: /getting_started/synthetics/api_test/
  tag: Documentación
  text: Comience con las pruebas de API
- link: /synthetics/guide/synthetic-test-monitors
  tag: Documentación
  text: Obtenga información sobre los monitores de prueba Synthetic
title: Pruebas UDP
---
## Descripción general {#overview}

Las pruebas UDP le permiten monitorear si se pueden establecer conexiones UDP de bajo nivel en los puertos de servidores determinados, asegurando la disponibilidad de cualquier servicio que resida en puertos UDP. Con datos de tiempo de respuesta integrados, puede hacer un seguimiento del rendimiento de sus aplicaciones de red y recibir alertas en caso de lentitud inesperada.

En el tráfico UDP normal, usted transmite información de una fuente a un destino sin solicitar confirmación. Para monitorear sus servicios UDP, Datadog recomienda tener un proceso en el servidor receptor que escuche en el puerto UDP y responda. Después de configurar este proceso, puede crear una prueba UDP y establecer una aserción sobre la respuesta esperada.

Las pruebas UDP pueden ejecutarse desde ubicaciones [administradas](#select-locations) y [ubicaciones privadas][1], según prefiera ejecutar la prueba desde fuera o dentro de su red. Las pruebas UDP pueden ejecutarse según un horario, bajo demanda o directamente dentro de sus [canalizaciones de CI/CD][2].

## Configuración {#configuration}

Puede crear una prueba utilizando una de las siguientes opciones:

   - **Cree una prueba a partir de una plantilla**:

     1. Pase el cursor sobre una de las plantillas precargadas y haga clic en {{< ui >}}View Template{{< /ui >}}. Esto abre un panel lateral que muestra información de configuración precargada, incluyendo: {{< ui >}}Test Details{{< /ui >}}, {{< ui >}}Request Details{{< /ui >}}, {{< ui >}}Assertions{{< /ui >}}, {{< ui >}}Alert Conditions{{< /ui >}} y {{< ui >}}Monitor Settings{{< /ui >}}.
     2. Haga clic en {{< ui >}}\+ Create Test{{< /ui >}} para abrir la página {{< ui >}}Define Request{{< /ui >}}, donde puede revisar y editar las opciones de configuración prellenadas. Los campos presentados son idénticos a los disponibles al crear una prueba desde cero.
     3. Haga clic en {{< ui >}}Save Details{{< /ui >}} para enviar su prueba de API.<br /><br>
        {{< img src="getting_started/synthetics/synthetics_templates_api_video.mp4" alt="Video de la página de inicio de la prueba de API de Synthetics con plantillas" video="true" >}}

  - **Cree una prueba desde cero**:

    1. Para crear una prueba desde cero, haga clic en la plantilla {{< ui >}}\+ Start from scratch{{< /ui >}}, luego seleccione el tipo de solicitud `UDP`.
    1. Especifique el {{< ui >}}Host{{< /ui >}} y el {{< ui >}}Port{{< /ui >}} para ejecutar su prueba.
    1. Ingrese la cadena que desea enviar en su prueba. 
    1. Especifique la cantidad de tiempo en segundos antes de que la prueba agote el tiempo de espera (opcional).
    1. {{< ui >}}Name{{< /ui >}} su prueba UDP.
    1. Agregue {{< ui >}}Tags{{< /ui >}} de entorno, así como cualquier otra etiqueta a su prueba UDP. Luego puede usar estas etiquetas para filtrar sus pruebas Synthetic en la [{{< ui >}}Synthetic Monitoring & Continuous Testing{{< /ui >}} página][3].
    1. Haga clic en {{< ui >}}Test Host{{< /ui >}} para probar la configuración de la solicitud. Se muestra una vista previa de la respuesta en el lado derecho de su pantalla. <br /><br>

       {{< img src="synthetics/api_tests/udp_test_config_2.png" alt="Definir solicitud UDP" style="width:90%;" >}}

    8. Click {{< ui >}}Save Test{{< /ui >}} to submit your API test.

### Fragmentos {#snippets}

{{% synthetics-api-tests-snippets %}}

### Defina aserciones {#define-assertions}

Las aserciones definen cuál es el resultado esperado de una prueba. Cuando hace clic en {{< ui >}}Test URL{{< /ui >}}, se agrega una aserción básica en `response time`. Debe definir al menos una aserción para que su prueba haga un seguimiento.

| Tipo            | Operador                                                                        | Tipo de valor                        |
|-----------------|---------------------------------------------------------------------------------|-----------------------------------|
| tiempo de respuesta   | `is less than`                                                                  | *Entero (ms)*                    |
| respuesta de cadena | `contains`, `does not contain`, `is`, `is not`, <br> `matches`, `does not match`| *Cadena* <br> *[Regex][4]*        |

Seleccione la vista previa de la respuesta directamente o haga clic en {{< ui >}}New Assertion{{< /ui >}} para crear una aserción. Puede crear hasta 20 aserciones por prueba UDP.

{{< img src="synthetics/api_tests/udp_assertions.png" alt="Defina las aserciones que determinarán si su prueba UDP pasa o falla" style="width:90%;" >}}

Para realizar lógica `OR` en una aserción, use los comparadores `matches regex` o `does not match regex` para definir una expresión regular con múltiples valores esperados para el mismo tipo de aserción, como `(0|100)`. El resultado de la prueba es exitoso si el valor de la aserción de respuesta de cadena es 0 o 100.

Si una prueba no contiene una aserción sobre el cuerpo de la respuesta, la carga útil del cuerpo se descarta y devuelve un tiempo de respuesta asociado para la solicitud dentro del límite de tiempo de espera establecido por el Synthetics Worker.

Si una prueba contiene una aserción en el cuerpo de la respuesta y se alcanza el límite de tiempo de espera, aparece un error `Assertions on the body/response cannot be run beyond this limit`.

### Seleccione ubicaciones {#select-locations}

Seleccione la {{< ui >}}Locations{{< /ui >}} desde la cual ejecutar su prueba UDP. Las pruebas UDP pueden ejecutarse tanto desde ubicaciones administradas como desde [ubicaciones privadas][1], según prefiera ejecutar la prueba desde fuera o dentro de su red.

{{% managed-locations %}}

### Especifique la frecuencia de la prueba {#specify-test-frequency}

Las pruebas UDP pueden ejecutarse:

- {{< ui >}}On a schedule{{< /ui >}} para garantizar que sus servicios más importantes estén siempre accesibles para sus usuarios. Seleccione la frecuencia con la que desea que Datadog ejecute su prueba UDP.
- [**Dentro de sus canalizaciones de CI/CD**][2].
- **Bajo demanda** para ejecutar sus pruebas cuando tenga más sentido para su equipo.

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### Usar variables {#use-variables}

Puede usar las [variables globales definidas en la página {{< ui >}}Settings{{< /ui >}}][7] en la URL y las aserciones de sus pruebas UDP.

Para mostrar su lista de variables, escriba `{{` en el campo deseado.

## Falla de prueba {#test-failure}

Una prueba se considera `FAILED` si no cumple con una o más aserciones o si la solicitud falló prematuramente. En algunos casos, la prueba puede fallar sin probar las aserciones contra el punto de conexión.

Para obtener una lista completa de los códigos de error, consulte [API Testing Errors][11].

## Permisos {#permissions}

De forma predeterminada, solo los usuarios con los roles Datadog Admin y Datadog Standard pueden crear, editar y eliminar pruebas UDP de Synthetic. Para obtener acceso para crear, editar y eliminar pruebas UDP de Synthetic, asigne a su usuario uno de esos dos [roles predeterminados][9].

Si está utilizando la función de rol personalizado [custom role feature][10], agregue su usuario a cualquier rol personalizado que incluya los permisos `synthetics_read` y `synthetics_write`.

### Restringir acceso {#restrict-access}

{{% synthetics_grace_permissions %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/synthetics/private_locations/
[2]: /es/synthetics/cicd_integrations
[3]: /es/synthetics/search/#search
[4]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions
[5]: /es/monitors/notify/#configure-notifications-and-automations
[6]: https://www.markdownguide.org/basic-syntax/
[7]: /es/synthetics/settings/#global-variables
[8]: /es/synthetics/guide/synthetic-test-monitors
[9]: /es/account_management/rbac/
[10]: /es/account_management/rbac#custom-roles
[11]: /es/synthetics/api_tests/errors/#udp-errors