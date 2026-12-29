El SDK de navegador RUM detecta automáticamente las interacciones del usuario realizadas durante una sesión de usuario y proporciona información sobre el comportamiento de sus usuarios sin requerir que instrumente manualmente cada clic en su aplicación. Utilice los datos de interacción del usuario para:

* Comprender el rendimiento de las interacciones clave (por ejemplo, un clic en el botón {% ui %}Add to cart{% /ui %})
* Cuantificar la adopción de funciones
* Identificar los pasos que llevaron a un error específico del navegador

## Rastrear automáticamente las interacciones del usuario {% #automatically-track-user-interactions %}

Para habilitar el seguimiento automático de clics, configure `trackUserInteractions: true` en la inicialización de su SDK:

```javascript
window.DD_RUM.init({
    ...
    trackUserInteractions: true,
});
```

El SDK de navegador RUM rastrea automáticamente los clics para generar acciones de clic. Una acción de un solo clic generalmente representa un clic del usuario, excepto cuando se hace clic en el mismo elemento varias veces seguidas, lo cual se considera una sola acción (consulte [clics de furia][1]).

El SDK calcula el tiempo de carga de la acción monitoreando la actividad de la página después de cada clic. Una acción se considera completa cuando la página ya no tiene actividad. Consulte [Cómo se calcula la actividad de la página][2] para obtener más detalles.

### Declarar un nombre para las acciones de clic {% #declare-a-name-for-click-actions %}

El SDK de navegador de Datadog para RUM utiliza varias estrategias para obtener un nombre para las acciones de clic. Para obtener más control, defina un atributo `data-dd-action-name` en los elementos en los que se puede hacer clic (o en cualquiera de sus elementos superiores) que se utilice para nombrar la acción.

Por ejemplo:

```html
<a class="btn btn-default" href="#" role="button" data-dd-action-name="Login button">Try it out!</a>

<div class="alert alert-warning" role="alert" data-dd-action-name="Dismiss alert">
    <span class="glyphicon glyphicon-exclamation-sign" aria-hidden="true"></span>
    <span class="visually-hidden">Error:</span>
    Enter a valid email address
</div>
```

A partir de la [versión 2.16.0][3], con el parámetro de inicialización `actionNameAttribute`, puede especificar un atributo personalizado que se utilice para nombrar la acción.

Por ejemplo:

```html
<script>
  window.DD_RUM.init({
    ...
    trackUserInteractions: true,
    actionNameAttribute: 'data-custom-name',
  ...
  })
</script>

<a class="btn btn-default" href="#" role="button" data-custom-name="Login button">Try it out!</a>
```

`data-dd-action-name` tiene preferencia cuando ambos atributos están presentes en un elemento.

#### Cómo se calculan los nombres de las acciones {% #how-action-names-are-computed %}

El SDK de navegador de Datadog utiliza las siguientes estrategias para calcular los nombres de las acciones de clic:

1. Si el usuario establece explícitamente el atributo `data-dd-action-name` o un atributo personalizado (como se explicó anteriormente) en el elemento en el que se hizo clic (o en uno de sus elementos superiores), su valor se utiliza como el nombre de la acción.
2. Si no se establece un atributo de nombre de acción explícito y `enablePrivacyForActionName` está habilitado, el nombre de la acción se establece en `Masked Element`.
3. De lo contrario, dependiendo del tipo de elemento, el SDK utiliza otros atributos como `label`, `placeholder` o `aria-label` del elemento o de sus elementos superiores para construir el nombre de la acción. Si no se encuentra ninguno de estos atributos, el SDK utiliza el texto interno como nombre de la acción.

### Evitar fugas de datos confidenciales (PII / PHI / CHD) {% #prevent-sensitive-data-leaks-pii-phi-chd %}

Cuando el seguimiento de la interacción del usuario está habilitado, los datos confidenciales y privados contenidos en sus páginas podrían incluirse para identificar los elementos con los que interactuó un usuario.

Para controlar qué información se envía a Datadog, [enmascare los nombres de acción con opciones de privacidad][4], [establezca manualmente un nombre de acción](#declare-a-name-for-click-actions) o [implemente una regla de depuración global][5] en el SDK de Datadog RUM para navegadores.

#### Enmascarar todos los nombres de acción {% #mask-all-action-names %}

Para enmascarar todos los nombres de acción de forma predeterminada, establezca `defaultPrivacyLevel` en `mask`:

```javascript
window.DD_RUM.init({
    ...
    trackUserInteractions: true,
    defaultPrivacyLevel: 'mask',
});
```

Con esta configuración, todos los nombres de acción se reemplazan por `Masked Element`. Los nombres de acción establecidos explícitamente con el atributo `data-dd-action-name` se siguen mostrando, lo que le permite exponer selectivamente nombres de acción específicos mientras mantiene otros enmascarados.

En el SDK de RUM para navegadores v5 y v6, la privacidad no estaba habilitada para los nombres de acción de forma predeterminada. Establezca `enablePrivacyForActionName` en `true` para habilitar la privacidad de nombres de acción en SDK más antiguos. Consulte la [guía de actualización del SDK de navegador][6].

{% alert level="info" %}
Si su aplicación utiliza un empaquetador de JavaScript, el [complemento de privacidad][7] genera una lista de cadenas seguras permitidas durante la compilación para que el SDK de RUM para navegadores pueda conservar nombres de acción útiles mientras enmascara datos confidenciales.
{% /alert %}

## Rastrear manualmente las acciones y enviar eventos personalizados {% #manually-track-actions-and-send-custom-events %}

Para ampliar la recopilación de interacciones del usuario, envíe sus acciones personalizadas utilizando la API `addAction`. Estas acciones personalizadas envían información relativa a un evento que ocurre durante una sesión de usuario.

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.addAction('checkout', {
    cart: {
        amount: 42,
        currency: 'USD',
    },
});
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.addAction('checkout', {
        cart: {
            amount: 42,
            currency: 'USD',
        },
    });
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.addAction('checkout', {
    cart: {
        amount: 42,
        currency: 'USD',
    },
});
```

{% /tab %}
{% /tabs %}

Para obtener más información, consulte [Enviar acciones personalizadas][8].

## Límites de acciones y muestreo {% #action-limits-and-sampling %}

No existe un límite estricto en la cantidad de acciones de usuario, como clics o acciones personalizadas, que el SDK de Datadog RUM para navegadores puede rastrear por sesión o página. Sin embargo, existen limitaciones técnicas en los tamaños de eventos individuales y en la carga útil enviada. Para obtener más detalles, consulte [Solución de problemas][9]. Considere también lo siguiente:

* **Muestreo** - El SDK no muestrea acciones individuales. Para controlar el volumen de datos enviados a Datadog, configure `sessionSampleRate` para recopilar un porcentaje de sesiones, o configure `trackUserInteractions` en `false` para desactivar el seguimiento automático de clics. Para obtener más información, consulte [Administrar sesiones][10].
* **Rendimiento** - El SDK agrupa y envía eventos periódicamente. En casos de acciones de alta frecuencia, como clics repetidos, el SDK puede deduplicar o agrupar acciones, por ejemplo, mediante la detección de clics de furia para evitar la saturación.

Como práctica recomendada, si espera un gran volumen de acciones de usuario, considere ajustar su tasa de muestreo de sesiones y monitorear su uso de eventos de Datadog.

Para conocer los atributos y la telemetría de tiempo recopilados para las acciones, consulte [Datos recopilados][11].

[1]: /es/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=browser
[2]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#how-page-activity-is-calculated
[3]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v2160
[4]: /es/data_security/real_user_monitoring/#mask-action-names
[5]: /es/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser
[6]: /es/real_user_monitoring/guide/browser-sdk-upgrade/#new-default-for-defaultprivacylevel
[7]: /es/real_user_monitoring/setup/additional_plugins/?platform=browser#privacy-plugin
[8]: /es/real_user_monitoring/guide/send-rum-custom-actions
[9]: /es/real_user_monitoring/reference/troubleshooting/?platform=browser
[10]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=browser#configure-the-session-sample-rate
[11]: /es/real_user_monitoring/setup/data_collected/?platform=browser#action-attributes
