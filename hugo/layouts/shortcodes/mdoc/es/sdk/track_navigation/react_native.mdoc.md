Debido a que React Native ofrece una amplia gama de bibliotecas para crear la navegación entre pantallas, el seguimiento de vistas no es automático de forma predeterminada. Para que las sesiones de RUM o Error Tracking aparezcan en Datadog, configure el seguimiento de vistas con uno de los siguientes métodos.

## Seguimiento automático de vistas {% #automatically-track-views %}

Utilice una de las integraciones de Datadog para hacer un seguimiento automático de las vistas en las siguientes bibliotecas:

-   Si utiliza la biblioteca [`react-native-navigation`][1], añada el paquete `@datadog/mobile-react-native-navigation` y siga las [instrucciones de configuración][2].
-   Si utiliza la biblioteca [`react-navigation`][3], añada el paquete `@datadog/mobile-react-navigation` y siga las [instrucciones de configuración][2].

Si tiene algún problema al configurar el seguimiento de vistas con `@datadog/mobile-react-navigation`, consulte esta [aplicación de ejemplo][4] de Datadog como referencia.

## Seguimiento manual de vistas {% #manually-track-views %}

Puede iniciar y detener manualmente una vista utilizando los siguientes métodos `startView()` y `stopView()`. Proporcione una clave de vista única, un nombre de vista y atributos opcionales:

```js
import {
    DdRum
} from '@datadog/mobile-react-native';

// Start a view with a unique view identifier, a custom view name, and an object to attach additional attributes to the view
DdRum.startView(
    '<view-key>', // <view-key> has to be unique, for example it can be ViewName-unique-id
    'View Name',
    { 'custom.foo': 'something' },
    Date.now()
);
// Stops a previously started view with the same unique view identifier, and an object to attach additional attributes to the view
DdRum.stopView('<view-key>', { 'custom.bar': 42 }, Date.now());
```

## Monitoreo de aplicaciones híbridas {% #hybrid-app-monitoring %}

Consulte [Monitoree aplicaciones híbridas de React Native][5].

Para conocer los atributos recopilados para las vistas, consulte [Datos recopilados][6].

[1]: https://github.com/wix/react-native-navigation
[2]: /es/real_user_monitoring/setup/additional_plugins/?platform=react_native
[3]: https://github.com/react-navigation/react-navigation
[4]: https://github.com/DataDog/dd-sdk-reactnative-examples/tree/main/rum-react-navigation
[5]: /es/real_user_monitoring/guide/monitor-hybrid-react-native-applications
[6]: /es/real_user_monitoring/setup/data_collected/?platform=react_native
