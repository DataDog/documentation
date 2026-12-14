---
further_reading:
- link: /synthetics/api_tests/http_tests
  tag: Documentación
  text: Cree una prueba HTTP
title: Monitoree que sus solicitudes HTTP sean redirigidas a HTTPS
---
## Descripción general {#overview}

Monitorear que su tráfico HTTP sea redirigido a HTTPS es fundamental para garantizar que las conexiones de sus usuarios con los endpoints de su API y con su aplicación estén cifradas.

### Monitoree su redirección HTTPS {#monitor-your-https-redirection}

Dependiendo de su configuración, puede identificar la redirección a HTTPS en la pestaña {{< ui >}}Response Preview{{< /ui >}} generada bajo Headers como `location` o en el {{< ui >}}Body{{< /ui >}} como `"https:"===window.location.protocol`.

Para monitorear la redirección de su tráfico HTTP a HTTPS:

1. Cree una prueba HTTP y [defina la solicitud][1].
2. Haga clic en {{< ui >}}Test URL{{< /ui >}}. La vista previa de la respuesta genera un {{< ui >}}Request Preview{{< /ui >}} y {{< ui >}}Response Preview{{< /ui >}}.
3. Agregue una aserción sobre la redirección a HTTPS.
    - Defina una aserción en el encabezado `location` haciendo clic en el encabezado `location` en la vista previa de la respuesta. Por ejemplo, en {{< ui >}}Headers{{< /ui >}}, el encabezado `location` para `http://datadoghq.com` es `https://datadoghq.com`.
    
    {{< img src="synthetics/guide/monitor-https-redirections/location-header-https.png" alt="Encabezado Location en la vista previa de la respuesta" style="width:100%;" >}}
    - Alternatively, define an assertion on the response body by clicking {{< ui >}}\+ New Assertion{{< /ui >}}. Select {{< ui >}}body{{< /ui >}} {{< ui >}}contains{{< /ui >}} and paste `"https:"===window.location.protocol` in the text field. 
    {{< img src="synthetics/guide/monitor-https-redirections/https-assertion.png" alt="Defina su aserción" style="width:100%;" >}}

Complete el resto del flujo de trabajo de creación de pruebas y guarde su prueba HTTP. 

Después de definir la notificación, Datadog puede alertarle cuando su tráfico HTTP no se redirija correctamente a HTTPS.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/getting_started/synthetics/api_test/#define-request