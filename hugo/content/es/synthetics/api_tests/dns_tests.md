---
algolia:
  category: Documentation
  rank: 70
  subcategory: Synthetic API Tests
  tags:
  - dns
  - dns test
  - dns tests
aliases:
- /es/synthetics/dns_test
- /es/synthetics/dns_check
description: Monitoree la capacidad de resolución y los tiempos de búsqueda de sus
  registros DNS
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: Blog
  text: Introducción a Datadog Synthetic Monitoring
- link: https://www.datadoghq.com/blog/monitor-dns-with-datadog/
  tag: Blog
  text: Monitoreo de DNS con Datadog
- link: /getting_started/synthetics/api_test
  tag: Documentación
  text: Comience con las pruebas de API
- link: /synthetics/private_locations
  tag: Documentación
  text: Pruebe la resolución DNS de sus endpoints internos
- link: /synthetics/guide/synthetic-test-monitors
  tag: Documentación
  text: Obtenga información sobre los monitores de prueba Synthetic
title: Pruebas de DNS
---
## Descripción general {#overview}

Las pruebas de DNS le permiten monitorear de forma proactiva la capacidad de resolución y los tiempos de búsqueda de sus registros DNS utilizando cualquier servidor de nombres. Si la resolución es inesperadamente lenta o un servidor DNS responde con entradas A, AAAA, CNAME, TXT o MX inesperadas, Datadog le envía una alerta con detalles sobre el fallo, lo que le permite identificar rápidamente la causa raíz del problema y solucionarlo.

Las pruebas de DNS pueden ejecutarse tanto desde ubicaciones [administradas](#select-locations) como desde [ubicaciones privadas][1], según prefiera ejecutar la prueba desde fuera o dentro de su red. Las pruebas de DNS pueden ejecutarse según un horario, bajo demanda o directamente dentro de sus [canalizaciones de CI/CD][2].

## Configuración {#configuration}

Puede crear una prueba utilizando una de las siguientes opciones:

- **Cree una prueba a partir de una plantilla**:
   
     1. Pase el cursor sobre una de las plantillas precargadas y haga clic en {{< ui >}}View Template{{< /ui >}}. Esto abre un panel lateral que muestra información de configuración precargada, incluyendo: {{< ui >}}Test Details{{< /ui >}}, {{< ui >}}Request Details{{< /ui >}}, {{< ui >}}Assertions{{< /ui >}}, {{< ui >}}Alert Conditions{{< /ui >}} y {{< ui >}}Monitor Settings{{< /ui >}}.
     2. Haga clic en {{< ui >}}\+ Create Test{{< /ui >}} para abrir la página {{< ui >}}Define Request{{< /ui >}}, donde puede revisar y editar las opciones de configuración prellenadas. Los campos presentados son idénticos a los disponibles al crear una prueba desde cero.
     3. Haga clic en {{< ui >}}Save Details{{< /ui >}} para enviar su prueba de API.<br /><br>

        {{< img src="getting_started/synthetics/synthetics_templates_api_video.mp4" alt="Video de la página de inicio de la prueba de API de Synthetics con plantillas" video="true" >}}

- **Cree una prueba desde cero**:

   1. Para crear una prueba desde cero, haga clic en la plantilla {{< ui >}}\+ Start from scratch{{< /ui >}}, luego seleccione el tipo de solicitud DNS.
   1. Especifique el {{< ui >}}Domain{{< /ui >}} que desea que su prueba consulte. Por ejemplo, `www.example.com`.
   1. Especifique el {{< ui >}}DNS Server{{< /ui >}} que utilizará (opcional). Puede ser un nombre de dominio o una dirección IP. Si no se especifica, su prueba DNS realiza la resolución utilizando `8.8.8.8`, con `1.1.1.1` y un servidor DNS interno de AWS como alternativas de respaldo.
   1. Especifique el {{< ui >}}Port{{< /ui >}} de su servidor DNS (opcional). Si no se especifica, el puerto del servidor DNS es 53 de forma predeterminada.
   1. Especifique la cantidad de tiempo en segundos antes de que la prueba agote el tiempo de espera (opcional).
   1. {{< ui >}}Name{{< /ui >}} su prueba DNS.
   1. Agregue etiquetas de entorno {{< ui >}}Tags{{< /ui >}}, así como cualquier otra etiqueta, a su prueba DNS. Luego puede usar estas etiquetas para filtrar sus pruebas Synthetic en la [página de Synthetic Monitoring y Continuous Testing][3].
   1. Haga clic en {{< ui >}}Test Domain{{< /ui >}} para probar la configuración de la solicitud. Se muestra una vista previa de la respuesta en el lado derecho de su pantalla.<br /><br>

   {{< img src="synthetics/api_tests/synthetics_dns_test_domain.png" alt="Definir consulta DNS" style="width:90%;" >}}
   
   1. Haga clic en {{< ui >}}Save Test{{< /ui >}} para enviar su prueba de API.

### Fragmentos {#snippets}

{{% synthetics-api-tests-snippets %}}

### Defina aserciones {#define-assertions}

Las aserciones definen cuál es el resultado esperado de una prueba. Después de hacer clic en {{< ui >}}Test URL{{< /ui >}}, se añaden aserciones básicas sobre `response time` y los registros disponibles. Debe definir al menos una aserción para que su prueba haga un seguimiento.

| Tipo                | Tipo de registro                                                     | Operador                                           | Tipo de valor                 |
|---------------------|-----------------------------------------------------------------|----------------------------------------------------|----------------------------|
| tiempo de respuesta       |                                                                 | `is less than`                                     | _Entero (ms)_             |
| cada registro disponible        | de tipo A, de tipo AAAA, de tipo CNAME, de tipo MX, de tipo NS, de tipo TXT | `is`, `contains`, <br> `matches`, `does not match` | _Cadena_ <br> _[Regex][4]_ |
| al menos un registro | de tipo A, de tipo AAAA, de tipo CNAME, de tipo MX, de tipo NS, de tipo TXT | `is`, `contains`, <br> `matches`, `does not match` | _Cadena_ <br> _[Regex][4]_ |

**Nota**: los registros SOA no están disponibles para las pruebas Synthetic.

Puede crear hasta 20 aserciones por prueba de API haciendo clic en {{< ui >}}New Assertion{{< /ui >}} o haciendo clic directamente en la vista previa de la respuesta:

{{< img src="synthetics/api_tests/assertions_dns.png" alt="Defina aserciones para que su prueba DNS tenga éxito o falle" style="width:90%;" >}}

Para realizar lógica `OR` en una aserción, utilice el comparador `matches regex` para definir una expresión regular con múltiples valores esperados para el mismo tipo de aserción como `(0|100)`. El resultado de la prueba es exitoso si el valor de las aserciones de cada registro disponible o al menos un registro es 0 o 100.

Si una prueba no contiene una aserción sobre el cuerpo de la respuesta, la carga útil del cuerpo se descarta y devuelve un tiempo de respuesta asociado para la solicitud dentro del límite de tiempo de espera establecido por el Synthetics Worker.

Si una prueba contiene una aserción en el cuerpo de la respuesta y se alcanza el límite de tiempo de espera, aparece un error `Assertions on the body/response cannot be run beyond this limit`.

### Seleccione ubicaciones {#select-locations}

Seleccione la {{< ui >}}Locations{{< /ui >}} desde la cual ejecutar su prueba DNS. Las pruebas DNS pueden ejecutarse tanto desde ubicaciones administradas como desde [ubicaciones privadas][1], según prefiera monitorear un dominio público o privado.

{{% managed-locations %}}

### Especifique la frecuencia de la prueba {#specify-test-frequency}

Las pruebas DNS pueden ejecutarse:

* **Según un horario** para garantizar que sus servicios más importantes estén siempre accesibles para sus usuarios. Seleccione la frecuencia con la que desea que Datadog ejecute su prueba DNS.
* [**Dentro de sus pipelines de CI/CD**][2].
* **Bajo demanda** para ejecutar sus pruebas cuando tenga más sentido para su equipo.

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### Usar variables {#use-variables}

Puede usar las [variables globales definidas en la página {{< ui >}}Settings{{< /ui >}}][9] en la URL, las opciones avanzadas y las aserciones de sus pruebas DNS.

Para mostrar su lista de variables, escriba `{{` en el campo deseado.

## Falla de prueba {#test-failure}

Una prueba se considera `FAILED` si no cumple con una o más aserciones o si la solicitud falló prematuramente. En algunos casos, la prueba puede fallar sin probar las aserciones contra el punto de conexión.

Para obtener una lista completa de los códigos de error DNS, consulte [API Testing Errors][12].

## Permisos {#permissions}

De forma predeterminada, solo los usuarios con los roles [Datadog Admin y Datadog Standard][10] pueden crear, editar y eliminar pruebas Synthetic de DNS. Para obtener acceso para crear, editar y eliminar pruebas Synthetic de DNS, asigne a su usuario uno de esos dos [roles predeterminados][10].

Si utiliza la [función de roles personalizados][11], agregue a su usuario a cualquier rol personalizado que incluya los permisos `synthetics_read` y `synthetics_write`.

### Restringir acceso {#restrict-access}

{{% synthetics_grace_permissions %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/synthetics/private_locations
[2]: /es/synthetics/cicd_integrations
[3]: /es/synthetics/search/#search
[4]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions
[5]: /es/monitors/notify/#configure-notifications-and-automations
[6]: https://www.markdownguide.org/basic-syntax/
[7]: /es/monitors/notify/?tab=is_recoveryis_alert_recovery#conditional-variables
[8]: /es/synthetics/guide/synthetic-test-monitors
[9]: /es/synthetics/settings/#global-variables
[10]: /es/account_management/rbac/
[11]: /es/account_management/rbac#custom-roles
[12]: /es/synthetics/api_tests/errors/