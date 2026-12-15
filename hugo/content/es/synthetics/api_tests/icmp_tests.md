---
algolia:
  category: Documentation
  rank: 70
  subcategory: Synthetic API Tests
  tags:
  - icmp
  - icmp test
  - icmp tests
aliases:
- /es/synthetics/icmp_test
- /es/synthetics/icmp_check
description: Monitoree la disponibilidad de sus servidores y diagnostique problemas
  de red.
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: Blog
  text: Introducción a Datadog Synthetic Monitoring
- link: /getting_started/synthetics/api_test
  tag: Documentación
  text: Comience con las pruebas de API
- link: /synthetics/private_locations
  tag: Documentación
  text: Ejecute pings ICMP en puntos de conexión internos
- link: /synthetics/guide/synthetic-test-monitors
  tag: Documentación
  text: Obtenga información sobre los monitores de prueba Synthetic
title: Pruebas ICMP
---
## Descripción general {#overview}

Las pruebas ICMP le permiten monitorear la disponibilidad de sus servidores y diagnosticar problemas de comunicación de red. Al realizar aserciones sobre los valores recibidos de uno o más pings ICMP a su punto de conexión, Datadog puede ayudar a detectar problemas de conectividad, latencia de ida y vuelta que supera el límite establecido y cambios inesperados en la configuración del firewall de seguridad. Las pruebas también pueden rastrear el número de saltos de red (TTL) necesarios para conectarse a su servidor y mostrar los resultados de traceroute para descubrir detalles sobre cada salto de red a lo largo de la ruta.

Las pruebas ICMP pueden ejecutarse desde [ubicaciones administradas](#select-locations) y [ubicaciones privadas][1] dependiendo de si desea activar pings ICMP a sus puntos de conexión desde fuera o dentro de su red. Puede ejecutar pruebas ICMP en un horario definido, bajo demanda o desde sus [canalizaciones de CI/CD][2].

## Configuración {#configuration}

Puede crear una prueba utilizando una de las siguientes opciones:

   - **Cree una prueba a partir de una plantilla**:

       1. Pase el cursor sobre una de las plantillas precargadas y haga clic en {{< ui >}}View Template{{< /ui >}}. Esto abre un panel lateral que muestra información de configuración precargada, incluyendo: {{< ui >}}Test Details{{< /ui >}}, {{< ui >}}Request Details{{< /ui >}}, {{< ui >}}Assertions{{< /ui >}}, {{< ui >}}Alert Conditions{{< /ui >}} y {{< ui >}}Monitor Settings{{< /ui >}}.
       2. Haga clic en {{< ui >}}\+ Create Test{{< /ui >}} para abrir la página {{< ui >}}Define Request{{< /ui >}}, donde puede revisar y editar las opciones de configuración prellenadas. Los campos presentados son idénticos a los disponibles al crear una prueba desde cero.
       3. Haga clic en {{< ui >}}Save Details{{< /ui >}} para enviar su prueba de API.<br /><br>
          {{< img src="getting_started/synthetics/synthetics_templates_api_video.mp4" alt="Video de la página de inicio de la prueba de API de Synthetics con plantillas" video="true" >}}

   - **Cree una prueba desde cero**:

      1. Para crear una prueba desde cero, haga clic en la plantilla {{< ui >}}\+ Start from scratch{{< /ui >}}, luego seleccione el tipo de solicitud `ICMP`.
      1. Especifique el {{< ui >}}Domain Name{{< /ui >}} o {{< ui >}}IP address{{< /ui >}} en el que ejecutar su prueba.
      1. Seleccione o deseleccione {{< ui >}}Track number of network hops (TTL){{< /ui >}}. Cuando se selecciona, esta opción activa una sonda de "traceroute" para descubrir todas las puertas de enlace a lo largo de la ruta hacia el servidor de destino.
      1. Seleccione la {{< ui >}}Number of Pings{{< /ui >}} que se activará por sesión de prueba. De forma predeterminada, el número de pings se establece en cuatro. Puede optar por disminuir este número o aumentarlo hasta diez.
      1. {{< ui >}}Name{{< /ui >}} su prueba ICMP.
      1. Agregue {{< ui >}}Tags{{< /ui >}} de entorno, así como cualquier otra etiqueta a su prueba ICMP. Luego puede usar estas etiquetas para filtrar sus pruebas Synthetic en la [página de Synthetic Monitoring y Continuous Testing][3].
      1. Haga clic en {{< ui >}}Test Host{{< /ui >}} para probar la configuración de la solicitud. Se muestra una vista previa de la respuesta en el lado derecho de su pantalla.<br /><br>

        {{< img src="synthetics/api_tests/icmp_test_config_2.png" alt="Definir solicitud ICMP" style="width:90%;" >}}
      8. Click {{< ui >}}Save Test{{< /ui >}} to submit your API test.


      

### Fragmentos {#snippets}

{{% synthetics-api-tests-snippets %}}

### Defina aserciones {#define-assertions}

Las aserciones definen cuál es el resultado esperado de una prueba. Después de hacer clic en {{< ui >}}Test URL{{< /ui >}}, se añaden aserciones básicas sobre `latency`, `packet loss` y `packet received`. Debe definir al menos una aserción para que su prueba haga un seguimiento.

| Tipo          | Agregación    |Operador                                                                               | Tipo de valor       |
|-----------------|----------------|------------------------------------------------------------------------|------------------|
| latencia         | `avg`, `max`, `min` o `stddev` (también conocida como `jitter`) |`is less than`, `is less than or equal`, <br> `is`, `is more than`, `is more than or equal` | _entero (ms)_    |
| pérdida de paquetes     | - |`is less than`, `is less than or equal`, `is`, `is more than`, `is more than or equal` | _porcentaje (%)_ |
| paquete recibido | - |`is less than`, `is less than or equal`, `is`, `is more than`, `is more than or equal` | _entero_        |
| saltos de red    | - |`is less than`, `is less than or equal`, `is`, `is more than`, `is more than or equal` | _entero_        |

Puede crear hasta 20 aserciones por prueba de API seleccionando {{< ui >}}New Assertion{{< /ui >}} o seleccionando directamente la vista previa de la respuesta:

{{< img src="synthetics/api_tests/icmp_assertion.png" alt="Defina las aserciones en función de las cuales su prueba ICMP tendrá éxito o fallará" style="width:90%;" >}}

Si una prueba no contiene una aserción sobre el cuerpo de la respuesta, la carga útil del cuerpo se descarta y devuelve un tiempo de respuesta asociado para la solicitud dentro del límite de tiempo de espera establecido por el Synthetics Worker.

Si una prueba contiene una aserción en el cuerpo de la respuesta y se alcanza el límite de tiempo de espera, aparece un error `Assertions on the body/response cannot be run beyond this limit`.

### Seleccione ubicaciones {#select-locations}

Seleccione la {{< ui >}}Locations{{< /ui >}} desde la cual ejecutar su prueba ICMP. Las pruebas ICMP pueden ejecutarse desde ubicaciones administradas y [ubicaciones privadas][1] según prefiera activar los pings ICMP desde fuera o dentro de su red.

{{% managed-locations %}}

### Especifique la frecuencia de la prueba {#specify-test-frequency}

Las pruebas ICMP pueden ejecutarse:

* **Según un horario** para garantizar que sus servicios más importantes estén siempre accesibles para sus usuarios. Seleccione la frecuencia con la que desea que Datadog ejecute su prueba ICMP.
* [**Dentro de sus pipelines de CI/CD**][2].
* **Bajo demanda** para ejecutar sus pruebas cuando tenga más sentido para su equipo.

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### Usar variables {#use-variables}

Puede usar las [variables globales definidas en la página {{< ui >}}Settings{{< /ui >}}][8] en la URL y las aserciones de sus pruebas ICMP.

Para mostrar su lista de variables, escriba `{{` en el campo deseado.

## Falla de prueba {#test-failure}

Una prueba se considera `FAILED` si no cumple con una o más aserciones o si la solicitud falló prematuramente. En algunos casos, la prueba puede fallar sin probar las aserciones contra el punto de conexión.

Para obtener una lista completa de los códigos de error, consulte [API Testing Errors][11].

## Permisos {#permissions}

De forma predeterminada, solo los usuarios con los roles [Datadog Admin y Datadog Standard][9] pueden crear, editar y eliminar pruebas ICMP sintéticas. Para obtener acceso para crear, editar y eliminar pruebas ICMP sintéticas, actualice su usuario a uno de esos dos [roles predeterminados][9].

Si está utilizando la función de rol personalizado [custom role feature][10], agregue su usuario a cualquier rol personalizado que incluya los permisos `synthetics_read` y `synthetics_write`.

### Restringir acceso {#restrict-access}

{{% synthetics_grace_permissions %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/synthetics/private_locations
[2]: /es/synthetics/cicd_integrations
[3]: /es/synthetics/search/#search
[4]: /es/monitors/notify/#configure-notifications-and-automations
[5]: https://www.markdownguide.org/basic-syntax/
[6]: /es/monitors/notify/?tab=is_recoveryis_alert_recovery#conditional-variables
[7]: /es/synthetics/guide/synthetic-test-monitors
[8]: /es/synthetics/settings/#global-variables
[9]: /es/account_management/rbac/
[10]: /es/account_management/rbac#custom-roles
[11]: /es/synthetics/api_tests/errors/#icmp-errors