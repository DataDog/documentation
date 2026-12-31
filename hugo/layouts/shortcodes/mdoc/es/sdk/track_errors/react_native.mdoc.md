## Informes de errores automatizados {% #automated-error-reporting %}

Para informar fallas y errores de JavaScript, establezca `trackErrors` en `true` en su configuración de RUM. Para informar también fallas que se originen en código nativo de iOS o Android, establezca `nativeCrashReportEnabled` en `true`:

```javascript
const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    TrackingConsent.GRANTED,
    {
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>',
            trackInteractions: true,
            trackResources: true,
            trackErrors: true, // Enable JavaScript Crash Reporting
            nativeCrashReportEnabled: true, // Optional: Enable Native Crash Reporting
        },
        logsConfiguration: {},
        traceConfiguration: {}
    }
);
```

## Seguimiento de errores personalizados {% #track-custom-errors %}

Puede realizar un seguimiento manual de los errores de RUM:

```javascript
DdRum.addError('<message>', ErrorSource.SOURCE, '<stacktrace>', {}, Date.now());
```

Para conocer los atributos recopilados para los errores, consulte [Datos recopilados][1].

## Cargue símbolos de depuración para obtener seguimientos de pila desofuscados {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Las compilaciones de lanzamiento están minimizadas. Para vincular errores a su código real, cargue los siguientes archivos de simbolización:

-   Mapas del código fuente de JavaScript para su paquete de JavaScript de iOS
-   Mapas del código fuente de JavaScript para su paquete de JavaScript de Android
-   dSYMs para su código nativo de iOS
-   Archivos de mapeo de Proguard si ha habilitado la ofuscación de código para su código nativo de Android

Datadog hace coincidir los seguimientos de pila con los mapas del código fuente utilizando el `debug_id`. Si no está disponible, Datadog utiliza una combinación de los campos `service`, `version`, `bundle_name` y `platform`, y selecciona el mapa del código fuente con el `build_number` más alto.

### React Native {% #react-native %}

1. Para configurar su proyecto para enviar los archivos de simbolización automáticamente, ejecute el asistente. Para ver las opciones, consulte la [documentación][2] del asistente.

   ```shell
   npx datadog-react-native-wizard
   ```

2. Agregue Datadog Metro Plugin a su `metro.config.js`. A partir de `@datadog/mobile-react-native@2.10.0` y `@datadog/datadog-ci@v3.13.0`, el plugin adjunta un ID de depuración único al paquete de su aplicación y al mapa del código fuente para una simbolización precisa:

   ```js
   const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');
   const {withDatadogMetroConfig} = require('@datadog/mobile-react-native/metro');

   // Your configuration
   const config = mergeConfig(getDefaultConfig(__dirname), {});

   module.exports = withDatadogMetroConfig(config);
   ```

   Como alternativa al plugin de Metro, utilice el comando [`datadog-ci react-native inject-debug-id`][3].

### Expo {% #expo %}

1. Agregue `expo-datadog` a sus plugins en el archivo `app.json`. El plugin carga los dSYMs, los mapas del código fuente y los archivos de mapeo de Proguard en cada compilación de EAS:

   ```json
   {
       "expo": {
           "plugins": ["expo-datadog"]
       }
   }
   ```

2. Agregue `@datadog/datadog-ci` como una dependencia de desarrollo. Este paquete contiene los scripts de carga:

   ```shell
   npm install @datadog/datadog-ci --save-dev
   ```

3. Ejecute `eas secret:create` para establecer `DATADOG_API_KEY` en su clave de API de Datadog y `DATADOG_SITE` en el servidor de su sitio de Datadog (por ejemplo, `datadoghq.com`).

4. Agregue el plugin de Datadog Metro a su `metro.config.js`:

   ```js
   const { getDatadogExpoConfig } = require("@datadog/mobile-react-native/metro");
   const config = getDatadogExpoConfig(__dirname);
   module.exports = config;
   ```

Cuando publique una [actualización de EAS][4], cargue los mapas del código fuente generados en la carpeta `dist` para cada plataforma con `datadog-ci react-native upload`:

```shell
npx datadog-ci react-native upload \
  --platform [ios OR android] \
  --service com.example.service \
  --bundle [BUNDLE_FILE] \
  --sourcemap [SOURCEMAP_FILE] \
  --release-version [YOUR_RELEASE_VERSION] \
  --build-version [YOUR_BUILD_VERSION]
```

Los mapas del código fuente y los archivos de mapeo están limitados a 800 MB cada uno. Los archivos dSYM están limitados a 2 GB cada uno, sin comprimir, en cargas de archivos zip de hasta 800 MB. Para conocer las opciones de carga, las versiones de lanzamiento personalizadas y las alternativas manuales al asistente, consulte [Informes de fallos y Error Tracking de React Native][5] e [Informes de fallos y Error Tracking de Expo][6]. Para ver los símbolos cargados, consulte la página [RUM Debug Symbols][7].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=react_native
[2]: https://github.com/DataDog/datadog-react-native-wizard
[3]: https://github.com/DataDog/datadog-ci/blob/master/packages/datadog-ci/src/commands/react-native/README.md#inject-debug-id
[4]: https://docs.expo.dev/eas-update/introduction/
[5]: /es/error_tracking/frontend/mobile/reactnative/
[6]: /es/error_tracking/frontend/mobile/expo/
[7]: https://app.datadoghq.com/source-code/setup/rum
