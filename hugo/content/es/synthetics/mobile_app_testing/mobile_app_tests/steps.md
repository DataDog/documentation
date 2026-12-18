---
aliases:
- /es/mobile_testing/mobile_app_tests/steps
- /es/mobile_app_testing/mobile_app_tests/steps
- /es/synthetics/mobile_app_testing/mobile_app_tests/webview/
description: Aprenda a grabar automáticamente y a configurar manualmente los pasos
  en una grabación de prueba móvil.
further_reading:
- link: /synthetics/mobile_app_testing/
  tag: Documentación
  text: Obtenga información sobre las pruebas móviles sintéticas
- link: /synthetics/mobile_app_testing/mobile_app_tests/advanced_options
  tag: Documentación
  text: Obtenga información sobre las opciones avanzadas en las pruebas móviles
title: Pasos de Mobile App Testing
---
## Descripción general {#overview}

Los pasos representan interacciones o aserciones grabadas individualmente que desea ejecutar en su prueba. Para definir un paso, haga clic en {{< ui >}}Start Recording{{< /ui >}} e interactúe con el dispositivo como lo haría normalmente, o cree un paso manualmente haciendo clic en {{< ui >}}Assertion{{< /ui >}} o {{< ui >}}Interaction{{< /ui >}}. 

## Iniciar un dispositivo {#launch-a-device}

Para comenzar a grabar y agregar pasos, seleccione un dispositivo para iniciar una prueba de aplicación móvil desde el menú desplegable y haga clic en {{< ui >}}Launch Device{{< /ui >}}. 

{{< img src="mobile_app_testing/launch_device.png" alt="Seleccione un dispositivo en el cual ejecutar una prueba móvil" style="width:60%" >}}

Seleccione {{< ui >}}Show only available devices. Available devices load faster{{< /ui >}} para ver los dispositivos con mayor disponibilidad y reducir los tiempos de espera para las pruebas. 

### Notifications {#notifications}

Haga clic en el botón verde {{< ui >}}Device Connection Notification{{< /ui >}} en el modal {{< ui >}}Launch a device to start recording{{< /ui >}} para habilitar las notificaciones que le avisarán cuando su dispositivo esté listo y cuando esté por agotarse el tiempo de espera del dispositivo debido a la inactividad.

## Pasos grabados automáticamente {#automatically-recorded-steps}

Después de hacer clic en {{< ui >}}Start Recording{{< /ui >}}, Datadog graba automáticamente todas las interacciones que tenga con su dispositivo y las muestra en la lista de pasos a la izquierda.

Para detener la grabación, haga clic en {{< ui >}}Stop Recording{{< /ui >}}.

### Grabar pasos dentro de webviews {#record-steps-inside-webviews}

Algunas aplicaciones móviles integran contenido web en webviews, como pagos dentro de la aplicación, páginas de inicio de sesión o centros de ayuda. Utilice el modo webview para grabar interacciones y aserciones en elementos dentro de estos webviews, además de los elementos de la interfaz de usuario nativa.

En dispositivos con iOS 16.4 y versiones posteriores, el grabador detecta webviews de manera consistente solo si la aplicación establece `isInspectable = true` en sus webviews. Para obtener más información, consulte la documentación de Apple sobre [cómo habilitar la inspección de contenido en sus aplicaciones][14].

Para grabar pasos en un webview:

1. Comience a grabar una prueba para una aplicación que contenga páginas webview.
2. Cuando el grabador detecta un webview, aparece un interruptor. Haga clic en {{< ui >}}Webview mode{{< /ui >}}.
3. Grabe los pasos de la misma manera que lo haría para una prueba de navegador.
4. Cuando termine de grabar los pasos del webview, haga clic en {{< ui >}}Native mode{{< /ui >}}.

Los pasos grabados en modo webview muestran una etiqueta {{< ui >}}WebView{{< /ui >}} en la lista de pasos.

{{< img src="mobile_app_testing/test_steps/webview.mp4" alt="Grabación de aplicación móvil donde el usuario abre un webview, cambia al modo webview y graba los pasos dentro de él." video=true >}}

## Pasos agregados manualmente {#manually-added-steps}

Además de crear pasos automáticamente interactuando directamente con su dispositivo, puede crear pasos manualmente (usando el [inspector de elementos](#element-inspector), [aserciones](#assertion) e [interacciones](#interaction)). También puede actualizar los pasos haciendo clic en un paso grabado previamente o [reordenar los pasos](#manage-step-order) arrastrándolos hacia arriba o hacia abajo en la lista de pasos.

### Inspector de elementos {#element-inspector}

El Inspector de elementos le permite visualizar la jerarquía de elementos, copiar atributos y seleccionar elementos para generar pasos de interacción usando XML.

Puede usar esta función yendo al grabador de pruebas, iniciando un dispositivo y haciendo clic en el botón {{< ui >}}Element Inspector{{< /ui >}}. Use el Inspector de elementos para:

- **Visualizar el árbol de elementos**: Vea la jerarquía completa de elementos en su aplicación para obtener una descripción general clara y estructurada.
- **Copiar atributos**: Copie atributos como el nombre del elemento o los valores XPATH directamente desde el inspector.
- **Seleccionar elementos**: Genere pasos como _tocar_ o _desplazar_ seleccionando el elemento dentro del árbol de elementos. 

{{< img src="mobile_app_testing/element_inspector_3.mp4" alt="Video que muestra el Inspector de elementos en pruebas de aplicaciones móviles" style="width:60%; height:300px;" video="true" >}}

### Aserción {#assertion}

Las aserciones le permiten validar el contenido que se muestra (o no se muestra) dentro de una sección particular del flujo de su prueba.


{{< img src="mobile_app_testing/assertions.png" alt="Opciones para aserciones en una prueba móvil" style="width:60%;" >}}


Para crear un paso, seleccione un tipo de aserción:

{{< tabs >}}
{{% tab "Probar un elemento en la pantalla activa" %}}

#### Probar el contenido de un elemento {#test-an-elements-content}

Cree este paso de aserción para que su prueba de aplicación móvil seleccione un elemento de página y verifique si contiene un valor específico. 

{{% /tab %}}
{{% tab "Probar el contenido de la pantalla activa" %}}

#### Probar que cierto texto esté presente en la pantalla activa {#test-that-some-text-is-present-on-the-active-screen}

Cree este paso de aserción para que su prueba de aplicación móvil confirme que el texto que especificó en el campo `Value` está presente en la página actual que se está grabando.

#### Probar que cierto texto no esté presente en la pantalla activa {#test-that-some-text-is-not-present-on-the-active-screen}

Cree este paso de aserción para que su prueba de aplicación móvil confirme que el texto que especificó en el campo `Value` **no** está presente en la página actual que se está grabando.

{{% /tab %}}
{{< /tabs >}}

### Interacción {#interaction}

Además de grabar pasos automáticamente según las aserciones de su dispositivo, también puede crear pasos manualmente haciendo clic en {{< ui >}}Interaction{{< /ui >}}. 

{{< img src="mobile_app_testing/test_steps/mobile_app_interaction_2.png" alt="Elija un tipo de acción para agregar un paso de interacción" style="width:60%;" >}}

#### Doble toque {#double-tap}

Interactuar con elementos con un doble toque en su aplicación móvil registra un paso.

{{< img src="mobile_app_testing/test_steps/double_tap_2.mp4" alt="Grabación de un paso de doble toque en una prueba móvil" style="width:60%" video=true >}}

#### Girar dispositivo {#rotate-device}

Agregue un nombre al paso y seleccione el modo {{< ui >}}Portrait{{< /ui >}} o {{< ui >}}Landscape{{< /ui >}}.

{{< img src="mobile_app_testing/rotate_device.png" alt="Grabación de un paso de Girar dispositivo en una prueba móvil" style="width:60%" >}}

#### Desplazarse {#scroll}

Las pruebas de aplicaciones móviles se desplazan automáticamente a los elementos con los que se necesita interactuar. En la mayoría de los casos, no necesita agregar un paso de desplazamiento manualmente. Use el paso de desplazamiento cuando necesite activar una interacción adicional, como un desplazamiento infinito.

Especifique la cantidad de píxeles que desea que la prueba de la aplicación móvil se desplace vertical y horizontalmente.

{{< img src="mobile_app_testing/scroll_step.png" alt="Paso de desplazamiento en una grabación de prueba móvil" style="width:60%;" >}}

De forma predeterminada, el paso {{< ui >}}Scroll{{< /ui >}} se desplaza por toda la página. Si necesita desplazarse sobre un elemento específico (por ejemplo, un `<div>` específico), haga clic en {{< ui >}}Starting Element{{< /ui >}} y seleccione un elemento sobre el cual desea que la prueba de la aplicación móvil se desplace.

#### Desplazarse al elemento {#scroll-to-element}

Esta acción le permite desplazarse a un elemento específico horizontal o verticalmente.

{{< img src="mobile_app_testing/test_steps/scroll_to_element_3.mp4" alt="Grabación de un desplazamiento a un elemento en una prueba móvil" style="width:60%" video=true >}}

#### Toque {#tap}

Interactuar con elementos mediante un toque en su aplicación móvil registra un paso.

{{< img src="mobile_app_testing/test_steps/tap_2.mp4" alt="Grabación de un paso de toque en una prueba móvil" video=true >}}

#### Escribir texto {#type-text}

Se registra un paso al interactuar con un campo de entrada de texto en su aplicación móvil, agregar un nombre y establecer un valor.

{{< img src="mobile_app_testing/test_steps/type_text_2.mp4" alt="Grabación de un paso de Escribir texto en una prueba móvil" video=true >}}

Para ver todas las variables disponibles en los pasos agregados manualmente, escriba `{{` en el campo de entrada.

{{< img src="mobile_app_testing/injecting_variable.png" alt="Paso de Escribir texto para usar variables en pruebas móviles" style="width:25%" >}}

Para usar una variable en pasos grabados automáticamente, agregue un nombre de paso y especifique el valor de la variable para ingresar el valor de la variable durante la grabación. 

#### Presionar atrás {#press-back}

Interactuar con el botón {{< ui >}}Back{{< /ui >}} debajo de la aplicación móvil registra un paso. Disponible solo en Android.

{{< img src="mobile_app_testing/test_steps/press_back_2.mp4" alt="Grabación de un paso de Presionar atrás en una prueba móvil" video=true >}}

#### Extraer variable del elemento {#extract-variable-from-element}

Esta acción le permite extraer el valor de un elemento y guardarlo como una variable.

{{< img src="/mobile_app_testing/test_steps/extract_variable_from_element_2.mp4" alt="Grabación de cómo extraer una variable de un elemento en una prueba móvil" style="width:60%" video=true >}}

#### Abrir enlace profundo {#open-deep-link}

Agregue un nombre al paso e ingrese un URI de enlace profundo.

{{< img src="mobile_app_testing/open_deep_link.png" alt="Grabación de un paso Abrir enlace profundo en una prueba móvil" style="width:60%" >}}

#### Reiniciar aplicación {#restart-application}

Esta acción le permite reiniciar su aplicación.
Esta acción no reinstala la aplicación, sino que la cierra y luego la inicia de nuevo. 

{{< img src="mobile_app_testing/test_steps/restart_application_2.mp4" alt="Grabación de cómo reiniciar su aplicación" style="width:60%" video=true >}}

#### Esperar {#wait}

Si sabe que una página o un elemento de página tarda más de 60 segundos en cargarse, puede agregar un paso de espera con un valor máximo de 300 segundos.

{{< img src="mobile_app_testing/wait_step.png" alt="Grabación de un paso Esperar en una prueba móvil" style="width:60%;" >}}

De forma predeterminada, las pruebas de aplicaciones móviles esperan a que una página se cargue por completo antes de realizar un paso o el siguiente paso con un tiempo de espera de 60 segundos. Este tiempo adicional se agrega sistemáticamente a **cada ejecución** de la grabación de su prueba de aplicación móvil.

#### Alternar Wi-Fi {#toggle-wi-fi}

Esta acción le permite habilitar o deshabilitar el Wi-Fi dentro de su prueba para monitorear cómo funciona su aplicación con o sin acceso a internet.

{{< img src="mobile_app_testing/test_steps/toggle_wifi.png" alt="Paso de interacción para alternar Wi-Fi" style="width:60%" >}}

#### Solicitudes HTTP {#http-requests}

Puede ejecutar solicitudes HTTP, agregar [aserciones](#add-assertions) y [extraer variables](#extract-a-variable-from-the-response) como parte de sus pruebas de aplicaciones móviles. Si está utilizando [redes restrictivas][8], asegúrese de agregar los rangos de direcciones IP requeridos a su lista de direcciones permitidas para que los pasos HTTP puedan ejecutarse en sus pruebas móviles de Synthetic Monitoring.

**Nota**: Puede copiar un paso HTTP de una prueba móvil de Synthetic Monitoring y reutilizarlo en una prueba de navegador de Synthetic Monitoring. Sin embargo, no se admite la copia de pasos de una prueba de navegador a una prueba móvil.

{{< img src="mobile_app_testing/test_steps/http_interaction.png" alt="Interacciones de prueba de aplicaciones móviles Ejecutar prueba HTTP" style="width:70%;" >}}

Para definir su solicitud HTTP:

1. Ingrese la URL que desea probar.
2. Opcionalmente, especifique {{< ui >}}Advanced Options{{< /ui >}}:
   
   {{< tabs >}}

   {{% tab "Opciones de solicitud" %}}

   * {{< ui >}}Follow redirects{{< /ui >}}: Seleccione esta opción para que su prueba HTTP siga hasta diez redirecciones al realizar la solicitud.
   * {{< ui >}}Ignore server certificate error{{< /ui >}}: Seleccione esta opción para que su prueba HTTP continúe con la conexión incluso si hay errores al validar el certificado SSL.
   * {{< ui >}}Request headers{{< /ui >}}: Defina los encabezados que se agregarán a su solicitud HTTP. También puede anular los encabezados predeterminados (por ejemplo, el encabezado `user-agent`).
   * {{< ui >}}Cookies{{< /ui >}}: Defina las cookies que se agregarán a su solicitud HTTP. Establezca varias cookies utilizando el formato `<COOKIE_NAME1>=<COOKIE_VALUE1>; <COOKIE_NAME2>=<COOKIE_VALUE2>`.

   {{% /tab %}}

   {{% tab "Autenticación" %}}

   * {{< ui >}}Client certificate{{< /ui >}}: Autentíquese mediante mTLS cargando su certificado de cliente y la clave privada asociada.
   * {{< ui >}}HTTP Basic Auth{{< /ui >}}: Agregue credenciales de autenticación básica HTTP.
   * {{< ui >}}Digest Auth{{< /ui >}}: Agregue credenciales de autenticación Digest. 
   * {{< ui >}}AWS Signature{{< /ui >}}: Agregue AWS Access Key ID y Secret Access Key.
   * {{< ui >}}NTLM{{< /ui >}}: Agregue credenciales de autenticación NTLM. Admite tanto NTLMv2 como NTLMv1.
   * {{< ui >}}OAuth 2.0{{< /ui >}}: Seleccione un Grant Type ({{< ui >}}Client credentials{{< /ui >}} o {{< ui >}}Resource owner password{{< /ui >}}).

   {{% /tab %}}

   {{% tab "Parámetros de consulta" %}}

   * {{< ui >}}Encode parameters{{< /ui >}}: Agregue el nombre y el valor de los parámetros de consulta que requieren codificación. 

   {{% /tab %}}

   {{% tab "Cuerpo de la solicitud" %}}

   * {{< ui >}}Body type{{< /ui >}}: Seleccione el tipo de cuerpo de la solicitud (`text/plain`, `application/json`, `text/xml`, `text/html`, `application/x-www-form-urlencoded`, `GraphQL` o `None`) que desea agregar a su solicitud HTTP.
   * {{< ui >}}Request body{{< /ui >}}: Agregue el contenido del cuerpo de su solicitud HTTP. El cuerpo de la solicitud está limitado a un tamaño máximo de 50 KB.

   {{% /tab %}}

   {{% tab "Proxy" %}}

   * {{< ui >}}Proxy URL{{< /ui >}}: Especifique la URL del proxy a través del cual debe pasar la solicitud HTTP (`http://<YOUR_USER>:<YOUR_PWD>@<YOUR_IP>:<YOUR_PORT>`).
   * {{< ui >}}Proxy Header{{< /ui >}}: Agregue encabezados para incluir en la solicitud HTTP al proxy.

   {{% /tab %}}
  
   {{% tab "Privacidad" %}}

   * {{< ui >}}Do not save response body{{< /ui >}}: Seleccione esta opción para evitar que el cuerpo de la respuesta se guarde durante la ejecución. Esto ayuda a garantizar que no se muestren datos confidenciales en los resultados de sus pruebas, pero puede dificultar la resolución de problemas de fallas. Para obtener recomendaciones de Security completas, consulte [Synthetic Monitoring Data Security][1].

[1]: /es/data_security/synthetics
   {{% /tab %}}

   {{< /tabs >}}
   </br>
3. Haga clic en {{< ui >}}Send{{< /ui >}} para probar la configuración de la solicitud. Aparece una vista previa de la respuesta.

{{< img src="mobile_app_testing/test_steps/http_mobile_request.png" alt="Realizar solicitud HTTP" style="width:80%;" >}}

##### Agregar aserciones {#add-assertions}

Las aserciones definen cuál es el resultado esperado de una prueba. Después de hacer clic en {{< ui >}}Send{{< /ui >}}, se agregan aserciones básicas sobre `status code`, `response time` y `header` `content-type` según la respuesta de la prueba. Las aserciones son opcionales para los pasos HTTP en las pruebas de aplicaciones móviles.

| Tipo            | Operador                                                                                                               | Tipo de valor                                               |
|-----------------|------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------|
| `body`          | `contains`, `does not contain`, `is`, `is not`, <br> `matches`, `does not match`, <br> [`jsonpath`][11], [`xpath`][12] | _Cadena_ <br> _[Regex][13]_ <br> _Cadena_, _[Regex][13]_ |
| `header`        | `contains`, `does not contain`, `is`, `is not`, <br> `matches`, `does not match`                                       | _Cadena_ <br> _[Regex][13]_                              |
| `response time` | `is less than`                                                                                                         | _Entero (ms)_                                           |
| `status code`   | `is`, `is not`                                                                                                         | _Entero_                                                |

Las solicitudes HTTP pueden descomprimir cuerpos con los siguientes encabezados `content-encoding`: `br`, `deflate`, `gzip` y `identity`.

- Si una prueba no contiene una aserción sobre el cuerpo de la respuesta, se descarta la carga útil del cuerpo y se devuelve el tiempo de respuesta correspondiente a la solicitud dentro del límite de tiempo de espera establecido por el Synthetics Worker.

- Si una prueba contiene una aserción en el cuerpo de la respuesta y se alcanza el límite de tiempo de espera, aparece un error `Assertions on the body/response cannot be run beyond this limit`.

{{< img src="synthetics/browser_tests/assertions.png" alt="Defina aserciones para que su prueba de navegador tenga éxito o falle" style="width:80%;" >}}

Puede crear hasta 20 aserciones por paso haciendo clic en {{< ui >}}New Assertion{{< /ui >}} o haciendo clic directamente en la vista previa de la respuesta.

##### Extraer una variable de la respuesta {#extract-a-variable-from-the-response}

Opcionalmente, extraiga una variable de la respuesta de su solicitud HTTP mediante el parseo de sus encabezados o del cuerpo de la respuesta. El valor de la variable se actualiza cada vez que se ejecuta el paso de solicitud HTTP. Una vez creada, esta variable puede utilizarse en los [pasos siguientes](#use-variables) de su prueba de navegador.

Para comenzar el parseo de una variable, haga clic en {{< ui >}}Extract a variable from response content{{< /ui >}}:

1. Ingrese un **Variable Name**. El nombre de su variable solo puede usar letras mayúsculas, números y guiones bajos, y debe tener al menos tres caracteres.
2. Decida si desea extraer su variable de los encabezados de respuesta o del cuerpo de respuesta.

   * Extraiga el valor del **encabezado de respuesta**: utilice el encabezado de respuesta completo de su solicitud HTTP como valor de la variable o analícelo con [`regex`][13].
   * Extraiga el valor del **cuerpo de respuesta**: utilice el cuerpo de respuesta completo de su solicitud HTTP como valor de la variable o analícelo con [`regex`][13], [`JSONPath`][11] o [`XPath`][12].

{{< img src="synthetics/browser_tests/extracted_variable.png" alt="Variable extraída de la respuesta" style="width:80%;" >}}

</br>

Para obtener más información sobre la configuración adicional en los pasos de prueba, consulte [Opciones avanzadas para pasos de prueba de aplicaciones móviles][4].

### Subpruebas {#subtests}

Puede ejecutar pruebas de aplicaciones móviles dentro de otras pruebas de aplicaciones móviles para reutilizar flujos de trabajo existentes hasta dos niveles de anidamiento.

Para usar una prueba de aplicación móvil existente como subprueba, haga clic en {{< ui >}}Subtest{{< /ui >}}, seleccione una prueba de aplicación móvil del menú desplegable y haga clic en {{< ui >}}Add Subtest{{< /ui >}}.

{{< img src="mobile_app_testing/example_subtest.png" alt="Seleccione una prueba móvil para agregar como subprueba" style="width:60%" >}}

Para anular variables de subpruebas en pruebas principales, asegúrese de que las variables creadas al nivel de la prueba principal tengan los mismos nombres que las variables presentes en la subprueba. Una variable siempre utiliza el valor que se le asignó primero. 

Para obtener más información sobre las opciones avanzadas para subpruebas, consulte [Opciones avanzadas para pasos de prueba de aplicaciones móviles][5].

Si no tiene sentido ejecutar su subprueba de forma independiente, puede pausarla. La prueba se sigue invocando como parte de su prueba principal y no se ejecuta individualmente. Para obtener más información, consulte [Reutilización de recorridos de pruebas de navegador en su conjunto de pruebas][6].

#### Vista previa del paso {#step-preview}

Al agregar subpruebas a sus pruebas móviles, haga clic en el menú desplegable {{< ui >}}steps{{< /ui >}} para mostrar una vista previa de cada paso dentro de la subprueba:

{{< img src="mobile_app_testing/test_steps/subtest_mobile_preview_steps.png" alt="Agregue una subprueba y seleccione una subprueba existente o extráigala de los pasos" style="width:60%" >}}

Después de agregar la subprueba a su prueba móvil, haga clic en la subprueba para ver otra vista previa de cada paso dentro de la subprueba:

{{< img src="mobile_app_testing/test_steps/subtest_preview_steps_click.png" alt="Seleccionar una subprueba muestra una vista previa de los pasos" style="width:60%" >}}

## Variables {#variables}

{{% synthetics-variables %}}

**Nota**: Cuando importa una subprueba a otra prueba, la prueba principal hereda todas las variables definidas en la subprueba.
Para anular estas variables, cree una variable en su prueba principal con el mismo nombre que las variables dentro de su subprueba. 

### Usar variables globales {#use-global-variables}

Puede usar las [variables globales definidas en {{< ui >}}Settings{{< /ui >}}][4] en el {{< ui >}}Advanced Options{{< /ui >}} de los detalles de su prueba de aplicación móvil, así como en la grabación de su prueba para definir variables locales. Para mostrar una lista de las variables disponibles, escriba `{{` en el campo deseado.

Asegúrese de definir las variables que desea usar en el recorrido del usuario antes de comenzar a grabar.

Puede insertar variables disponibles directamente en los pasos de la prueba mientras graba.

## Administrar el orden de los pasos {#manage-step-order}

En lugar de reordenar manualmente los pasos nuevos arrastrando y soltando pasos individuales, puede colocar un cursor en un paso de prueba en una etapa particular de su grabación e insertar pasos adicionales. 

1. Pase el cursor entre dos pasos de prueba grabados y haga clic en {{< ui >}}Add Steps here{{< /ui >}}. Aparece una línea azul sobre el paso de su prueba. 
2. Grabe [pasos de prueba](#automatically-recorded-steps) adicionales o agregue [pasos manualmente](#manually-added-steps).
3. Cuando termine de agregar pasos adicionales sobre el paso de su prueba, haga clic en {{< ui >}}Clear{{< /ui >}} para salir.

{{< img src="mobile_app_testing/test_steps/manage_step_order_2.mp4" alt="Coloque el cursor en un paso de prueba para agregar pasos adicionales antes de este paso" video=true >}}

## Editar una grabación {#edit-a-recording}

Para editar una grabación móvil después de guardarla:

- Vaya a [Synthetic Monitoring > Tests.][7]
- Haga clic en una prueba móvil guardada anteriormente.
- Haga clic en el icono de video en el panel izquierdo y, luego, haga clic en "edit recording".
- Seleccione varios pasos o uno solo para eliminarlos o volver a reproducirlos y, luego, haga clic en {{< ui >}}Save & Quit{{< /ui >}}.

{{< img src="mobile_app_testing/test_steps/edit_recording_2.png" alt="Edición de una grabación móvil y uso de la función de selección múltiple" width="70%" >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/mobile_app_testing/mobile_app_tests/#variables
[2]: /es/synthetics/settings/#global-variables
[3]: /es/synthetics/guide/browser-tests-totp/
[4]: /es/mobile_app_testing/mobile_app_tests/advanced_options
[5]: /es/mobile_app_testing/mobile_app_tests/advanced_options#subtests
[6]: /es/synthetics/guide/reusing-browser-test-journeys/
[7]: https://app.datadoghq.com/synthetics/tests
[8]: /es/synthetics/mobile_app_testing/mobile_app_tests/restricted_networks/
[11]: https://restfulapi.net/json-jsonpath/
[12]: https://www.w3schools.com/xml/xpath_syntax.asp
[13]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions
[14]: https://developer.apple.com/documentation/safari-developer-tools/enabling-inspecting-content-in-your-apps