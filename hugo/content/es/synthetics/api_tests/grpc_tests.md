---
algolia:
  category: Documentation
  rank: 70
  subcategory: Synthetic API Tests
  tags:
  - grpc
  - grpc test
  - grpc tests
description: Simule solicitudes gRPC para hacer un seguimiento de los puntos finales
  de API públicos e internos.
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: Blog
  text: Introducción a Datadog Synthetic Monitoring
- link: https://www.datadoghq.com/blog/grpc-health-check-datadog-synthetic-monitoring/
  tag: Blog
  text: Supervise sus API gRPC con Datadog
- link: https://learn.datadoghq.com/courses/intro-to-synthetic-tests
  tag: Centro de aprendizaje
  text: Introducción a las pruebas Synthetic
- link: /synthetics/multistep
  tag: Documentación
  text: Encadene solicitudes gRPC con pruebas de API de varios pasos
- link: /synthetics/private_locations
  tag: Documentación
  text: Ejecute pruebas gRPC en puntos finales internos
- link: /synthetics/guide/synthetic-test-monitors
  tag: Documentación
  text: Obtenga información sobre los monitores de prueba Synthetic
title: Pruebas gRPC
---
## Descripción general {#overview}

Las pruebas gRPC le permiten supervisar de forma proactiva sus servicios y servidores gRPC. Puede elegir entre dos tipos:

Verificaciones de comportamiento
: Envíe solicitudes gRPC a los puntos finales de API de sus aplicaciones para verificar las respuestas y las condiciones definidas, como el tiempo de respuesta general, el encabezado o el contenido del cuerpo.

Verificaciones de estado
: Las verificaciones de estado de gRPC son un estándar para informar sobre el estado de los servicios gRPC. Determine si sus servidores y servicios gRPC responden, están en ejecución y son capaces de manejar llamadas a procedimientos remotos (RPC).<br><br>Al implementar verificaciones de estado de gRPC, puede ejecutar pruebas de verificación de estado de gRPC sin tener que proporcionar un archivo `.proto` a Datadog. Para obtener más información, consulte el [archivo de ejemplo de verificaciones de estado `.proto`][1] compartido por la comunidad de gRPC.

Las pruebas gRPC pueden ejecutarse desde ubicaciones [administradas](#select-locations) y [privadas][2] según su preferencia para ejecutar la prueba desde fuera o dentro de su red. Las pruebas gRPC pueden ejecutarse según un horario, bajo demanda o directamente dentro de sus [canalizaciones de CI/CD][3].

## Configuración {#configuration}

Puede crear una prueba utilizando una de las siguientes opciones:

   - **Cree una prueba a partir de una plantilla**:

       1. Pase el cursor sobre una de las plantillas precargadas y haga clic en {{< ui >}}View Template{{< /ui >}}. Esto abre un panel lateral que muestra información de configuración precargada, incluyendo: Detalles de la prueba, Detalles de la solicitud, Aserciones, Condiciones de alerta y Configuración del monitor.
       2. Haga clic en {{< ui >}}\+ Create Test{{< /ui >}} para abrir la página {{< ui >}}Define Request{{< /ui >}}, donde puede revisar y editar las opciones de configuración prellenadas. Los campos presentados son idénticos a los disponibles al crear una prueba desde cero.
       3. Haga clic en {{< ui >}}Save Details{{< /ui >}} para enviar su prueba de API.<br /><br>
          {{< img src="getting_started/synthetics/synthetics_templates_api_video.mp4" alt="Video de la página de inicio de la prueba de API de Synthetics con plantillas" video="true" >}}

   - **Cree una prueba desde cero**:

       1. Para crear una prueba desde cero, haga clic en la plantilla {{< ui >}}\+ Start from scratch{{< /ui >}}, luego seleccione el tipo de solicitud `gRPC`.
       2. Especifique el {{< ui >}}Host{{< /ui >}} y {{< ui >}}Port{{< /ui >}} para ejecutar su prueba. El puerto gRPC predeterminado es `50051`.
       3. Seleccione {{< ui >}}Behavior Check{{< /ui >}} para realizar una llamada unaria o {{< ui >}}Health Check{{< /ui >}} para realizar una verificación de estado.<br /><br>

      {{< tabs >}}
      {{% tab "Verificación de comportamiento" %}}

Para una verificación de comportamiento, especifique el {{< ui >}}Server Reflection{{< /ui >}} o [cargue un {{< ui >}}Proto File{{< /ui >}}][101] que defina su servidor gRPC. Seleccione un método e incluya un mensaje de solicitud. Datadog no admite métodos de streaming.<br /><br>

{{< img src="synthetics/api_tests/grpc_behavior_check_test_2.png" alt="Definir solicitud gRPC" style="width:90%;" >}}

[101]: https://grpc.io/docs/what-is-grpc/introduction/#working-with-protocol-buffers

      {{% /tab %}}
      {{% tab "Verificación de estado" %}}

Para una verificación de estado, ingrese el nombre del servicio. Deje este campo en blanco si desea enviar una verificación de estado al servidor gRPC.<br /><br>

{{< img src="synthetics/api_tests/grpc_health_check_test_2.png" alt="Definir solicitud gRPC" style="width:90%;" >}}

      {{% /tab %}}
      {{< /tabs >}}

   4. Agregue {{< ui >}}Advanced Options{{< /ui >}} (opcional) a su prueba:

      {{< tabs >}}
      {{% tab "Opciones de solicitud" %}}

- {{< ui >}}Time out{{< /ui >}}: Especifique el tiempo en segundos que debe transcurrir antes de que se agote el tiempo de espera de la prueba.
- {{< ui >}}Ignore server certificate error{{< /ui >}}: Seleccione para que su prueba gRPC continúe con la conexión incluso si hay errores al validar el certificado SSL.
- {{< ui >}}gRPC metadata{{< /ui >}}: Agregue y defina metadatos en su solicitud gRPC para transmitirlos entre servicios.

      {{% /tab %}}
      {{% tab "Autenticación" %}}

- {{< ui >}}Client certificate{{< /ui >}}: Autentíquese mediante mTLS cargando su certificado de cliente (`.crt`) y la clave privada asociada (`.key`) en formato `PEM`.

<br/>

Puede utilizar la biblioteca `openssl` para convertir sus certificados. Por ejemplo, convierta un certificado `PKCS12` a claves privadas y certificados con formato `PEM`.

```bash
   openssl pkcs12 -in <CERT>.p12 -out <CERT_KEY>.key -nodes -nocerts
   openssl pkcs12 -in <CERT>.p12 -out <CERT>.cert -nokeys
```

      {{% /tab %}}
      {{< /tabs >}}

   5. {{< ui >}}Name{{< /ui >}} su prueba gRPC.

   6. Agregue etiquetas de entorno {{< ui >}}Tags{{< /ui >}}, así como cualquier otra etiqueta, a su prueba gRPC. Luego puede usar estas etiquetas para filtrar sus pruebas Synthetic en la [página de Synthetic Monitoring & Continuous Testing][4].

   7. Haga clic en {{< ui >}}Invoke{{< /ui >}} para probar la configuración de la solicitud. Se muestra una vista previa de la respuesta en el lado derecho de su pantalla.

   8. Haga clic en {{< ui >}}Save Test{{< /ui >}} para enviar su prueba de API.

### Fragmentos {#snippets}

{{% synthetics-api-tests-snippets %}}

### Defina aserciones {#define-assertions}

Las aserciones definen cuál es el resultado esperado de una prueba. Después de hacer clic en {{< ui >}}Send{{< /ui >}}, se agrega una aserción sobre el `response time` basada en la respuesta obtenida. Debe definir al menos una aserción para que su prueba haga un seguimiento.

{{< tabs >}}
{{% tab "Verificación de comportamiento" %}}

| Tipo | Operador | Tipo de valor |
|---|---|---|
| tiempo de respuesta | `is less than` | _Entero (ms)_ |
| respuesta de gRPC | `contains`, `does not contain`, `is`, `is not`, <br> `matches`, `does not match`, <br> [`jsonpath`][1], [`xpath`][2] | _Cadena_ <br> _[Regex][3]_ |
| metadatos de gRPC | `is`, `is not`, `contains`, `does not contain`, `matches regex`, `does not match regex`, `does not exist` | _Entero (ms)_ <br> _[Regex][3]_ |

Puede crear hasta 20 aserciones por prueba de API haciendo clic en {{< ui >}}New Assertion{{< /ui >}} o haciendo clic directamente en la vista previa de la respuesta:

{{< img src="synthetics/api_tests/assertions_grpc_behavior_check_blur.png" alt="Defina las aserciones que determinan si su prueba gRPC tiene éxito o falla" style="width:90%;" >}}

[1]: https://restfulapi.net/json-jsonpath/
[2]: https://www.w3schools.com/xml/xpath_syntax.asp
[3]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions

{{% /tab %}}
{{% tab "Verificación de estado" %}}

| Tipo | Operador | Tipo de valor |
|---|---|---|
| tiempo de respuesta | `is less than` | _Entero (ms)_ |
| estado de la verificación de estado | `is`, `is not` | _Entero (ms)_ |
| metadatos de gRPC | `is`, `is not`, `contains`, `does not contain`, `matches regex`, `does not match regex`, `does not exist` | _Entero (ms)_ |

Puede crear hasta 20 aserciones por prueba de API haciendo clic en {{< ui >}}New Assertion{{< /ui >}} o haciendo clic directamente en la vista previa de la respuesta:

{{< img src="synthetics/api_tests/assertions_grpc_health_check.png" alt="Defina las aserciones que determinan si su prueba gRPC tiene éxito o falla" style="width:90%;" >}}

{{% /tab %}}
{{< /tabs >}}

Si una prueba no contiene una aserción sobre el cuerpo de la respuesta, la carga útil del cuerpo se descarta y devuelve un tiempo de respuesta asociado para la solicitud dentro del límite de tiempo de espera establecido por el Synthetics Worker.

Si una prueba contiene una aserción en el cuerpo de la respuesta y se alcanza el límite de tiempo de espera, aparece un error `Assertions on the body/response cannot be run beyond this limit`.

### Seleccione ubicaciones {#select-locations}

Seleccione la {{< ui >}}Locations{{< /ui >}} desde la cual ejecutar su prueba gRPC. Las pruebas gRPC pueden ejecutarse desde ubicaciones administradas y [privadas][2] según su preferencia para ejecutar la prueba desde fuera o dentro de su red.

{{% managed-locations %}}

### Especifique la frecuencia de la prueba {#specify-test-frequency}

Las pruebas gRPC pueden ejecutarse:

* **Según un horario** para garantizar que sus servicios más importantes estén siempre accesibles para sus usuarios. Seleccione la frecuencia con la que desea que Datadog ejecute su prueba gRPC.
* [**Dentro de sus canalizaciones de CI/CD**][3] para comenzar a realizar entregas sin temor a que un código defectuoso pueda afectar la experiencia de sus clientes.
* **Bajo demanda** para ejecutar sus pruebas cuando tenga más sentido para su equipo.

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### Usar variables {#use-variables}

Puede usar las [variables globales definidas en la página {{< ui >}}Settings{{< /ui >}}][9] en la URL, las opciones avanzadas y las aserciones de sus pruebas gRPC.

Para mostrar su lista de variables, escriba `{{` en el campo deseado.

## Falla de prueba {#test-failure}

Una prueba se considera `FAILED` si no cumple con una o más aserciones o si la solicitud falló prematuramente. En algunos casos, la prueba puede fallar sin probar las aserciones contra el punto de conexión.

Para obtener una lista completa de los códigos de error de gRPC, consulte [Errores de pruebas de API][10].

## Permisos {#permissions}

De forma predeterminada, solo los usuarios con los [roles Datadog Admin y Datadog Standard][11] pueden crear, editar y eliminar pruebas Synthetic de gRPC. Para obtener acceso para crear, editar y eliminar pruebas Synthetic de gRPC, asigne a su usuario uno de esos dos [roles predeterminados][11].

Si está utilizando la [función de roles personalizados][12], agregue su usuario a cualquier rol personalizado que incluya los permisos `synthetics_read` y `synthetics_write`.

### Restringir acceso {#restrict-access}

{{% synthetics_grace_permissions %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://github.com/grpc/grpc/blob/master/doc/health-checking.md
[2]: /es/synthetics/private_locations
[3]: /es/synthetics/cicd_testing
[4]: /es/synthetics/search/#search
[5]: /es/monitors/notify/#configure-notifications-and-automations
[6]: https://www.markdownguide.org/basic-syntax/
[7]: /es/monitors/notify/?tab=is_recoveryis_alert_recovery#conditional-variables
[8]: /es/synthetics/guide/synthetic-test-monitors
[9]: /es/synthetics/settings/#global-variables
[10]: /es/synthetics/api_tests/errors/#grpc-errors
[11]: /es/account_management/rbac/
[12]: /es/account_management/rbac#custom-roles