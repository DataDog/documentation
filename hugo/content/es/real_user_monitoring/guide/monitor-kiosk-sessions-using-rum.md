---
description: Guía para monitorear sesiones de quiosco con RUM.
further_reading:
- link: /real_user_monitoring/administer_and_extend_rum/dashboards/
  tag: Documentación
  text: Dashboards de RUM
title: Haga un seguimiento de sesiones de quiosco mediante RUM
---
## Descripción general {#overview}
Las aplicaciones de quiosco, como las máquinas para hacer pedidos de comida rápida y las terminales de registro de aerolíneas, a menudo atienden a múltiples usuarios en rápida sucesión. Por esa razón, activar el final de una sesión basándose en una acción del usuario en lugar de esperar a una expiración automática de la sesión (como 15 minutos de inactividad o 4 horas de duración total) es vital para recopilar datos y métricas de sesión precisos para cada usuario. Con los SDK de Datadog RUM, puede utilizar esta capacidad para una experiencia de seguimiento de sesiones mejorada.

## Utilice `stopSession()` cuando los usuarios finalicen su interacción {#use-stopsession-when-users-end-their-interaction}

Utilice el método `stopSession()` del SDK para detener la sesión cuando el usuario finalice su interacción con la aplicación, como al regresar a la pantalla de inicio o cerrar sesión. Se crea una nueva sesión en cuanto un usuario vuelve a interactuar con la aplicación o se inicia una nueva View (solo en dispositivos móviles).

Si se identifica a un usuario durante la sesión, puede borrar la información del usuario después de llamar a `stopSession()` para comenzar de nuevo. Consulte la documentación según el framework de su aplicación: [Navegador][1], [iOS][2], [Android][3], [Flutter][4], [React Native][5].

### Navegador {#browser}

Esta función requiere RUM Browser SDK versión >= v4.37.0. Consulte las instrucciones de instalación [aquí][6]. 

El método `stopSession()` varía según el método de instalación.

{{< tabs >}}
{{% tab "NPM" %}}

```javascript
datadogRum.stopSession()
```

{{% /tab %}}
{{% tab "CDN asíncrono" %}}

```javascript
DD_RUM.onReady(function() {
    DD_RUM.stopSession()
})
```

{{% /tab %}}
{{% tab "CDN síncrono" %}}

```javascript
window.DD_RUM &&
  window.DD_RUM.stopSession()
```

{{% /tab %}}
{{< /tabs >}}

Si la aplicación está abierta en **varias pestañas del navegador**, detener la sesión de RUM finaliza la sesión en todas las pestañas.

Si la aplicación utiliza el **SDK de Logs**, detener la sesión de RUM también finaliza la sesión de Logs.

### Móvil {#mobile}

El método `stopSession()` varía según el framework del SDK móvil.

{{< tabs >}}
{{% tab "iOS" %}}

Esta función requiere RUM iOS SDK versión >= 1.18.0. Consulte las instrucciones de instalación [aquí][1]. 

```swift
RUMMonitor.shared().stopSession()
```

[1]: /es/real_user_monitoring/setup/install/?platform=ios

{{% /tab %}}
{{% tab "Android" %}}

Esta función requiere RUM Android SDK versión >= 1.19.0. Consulte las instrucciones de instalación [aquí][1]. 

```kotlin
GlobalRumMonitor.get().stopSession()
```

[1]: /es/real_user_monitoring/setup/install/?platform=android

{{% /tab %}}
{{% tab "Flutter" %}}

Esta función requiere RUM Flutter SDK versión >= 1.4.0. Consulte las instrucciones de instalación [aquí][1].

```dart
DatadogSdk.instance.rum?.stopSession();
```

[1]: https://docs.datadoghq.com/es/real_user_monitoring/setup/install/?platform=flutter

{{% /tab %}}
{{% tab "React Native" %}}

Esta función requiere RUM React Native SDK versión >= 1.6.0. Consulte las instrucciones de instalación [aquí][1].

```javascript
DdRum.stopSession()
```

[1]: /es/real_user_monitoring/setup/install/?platform=react_native

{{% /tab %}}
{{< /tabs >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#clear-user-information
[2]: /es/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=ios
[3]: /es/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=android#set-user-information
[4]: /es/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=flutter#set-user-information
[5]: /es/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=react_native
[6]: /es/real_user_monitoring/application_monitoring/browser/