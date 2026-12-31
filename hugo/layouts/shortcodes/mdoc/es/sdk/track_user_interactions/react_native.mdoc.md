## Rastree automáticamente las interacciones del usuario {% #automatically-track-user-interactions %}

Para rastrear las interacciones del usuario automáticamente, establezca `trackInteractions` en `true` en su configuración de RUM y configure Datadog React Native Babel Plugin (`@datadog/mobile-react-native-babel-plugin`). El plugin enriquece automáticamente los componentes de React con metadatos contextuales, lo que mejora la precisión del rastreo de interacciones y habilita una variedad de opciones de configuración.

### Instale el plugin de Babel {% #install-the-babel-plugin %}

Para instalar con npm, ejecute:

```shell
npm install @datadog/mobile-react-native-babel-plugin
```

Para instalar con Yarn, ejecute:

```shell
yarn add @datadog/mobile-react-native-babel-plugin
```

### Configure Babel {% #configure-babel %}

Agregue el plugin a su archivo de configuración de Babel (`babel.config.js`, `.babelrc` o similar):

```javascript
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: ['@datadog/mobile-react-native-babel-plugin']
};
```

Para aplicaciones Expo, utilice el preset de Expo en su lugar:

```javascript
module.exports = {
  presets: ['babel-preset-expo'],
  plugins: ['@datadog/mobile-react-native-babel-plugin']
};
```

Una vez instalado y configurado el plugin, este rastrea automáticamente las interacciones en los componentes estándar de React Native. No se requieren cambios de código adicionales para el uso básico.

## Rastree acciones manualmente y envíe eventos personalizados {% #manually-track-actions-and-send-custom-events %}

Puede rastrear acciones de RUM manualmente:

```javascript
DdRum.addAction(RumActionType.TAP, 'action name', {}, Date.now());
```

Para rastrear una acción continua:

```javascript
DdRum.startAction(RumActionType.TAP, 'action name', {}, Date.now());
//...
DdRum.stopAction({}, Date.now());
```

Para conocer los atributos recopilados para las acciones, consulte [Datos recopilados][1].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=react_native
