---
description: Guía para monitorear aplicaciones híbridas de React Native.
further_reading:
- link: /monitors/create/types/real_user_monitoring/
  tag: Documentación
  text: Obtenga información sobre los monitores RUM
title: Monitoree aplicaciones híbridas de React Native
---
## Descripción general {#overview}

React Native es un framework de JavaScript para desarrollar aplicaciones móviles híbridas que pueden ejecutarse de forma nativa tanto en Android como en iOS.

Si tiene una aplicación híbrida creada en React Native, puede usar Datadog para monitorear la misma aplicación tanto desde el lado nativo de Android o iOS como desde el lado de React Native.

Los eventos RUM de ambas fuentes se reportan como provenientes de la misma aplicación y la misma fuente en Datadog RUM.

## Limitaciones {#limitations}

- Para el **seguimiento de errores, recursos e interacciones**, los SDK pueden funcionar de las siguientes maneras:
  - Mediante *instrumentación automática* - Algunas clases y métodos de React se modifican para automatizar esto. La instrumentación automática para errores, recursos e interacciones de JavaScript solo se puede iniciar desde el código JavaScript.
  - Mediante *instrumentación manual* - Por ejemplo, si desea reportar algo que considera un error, pero que no hará que la aplicación falle. 
- Puede compartir la misma instancia del SDK principal entre el lado nativo y el lado de React Native sin tener que inicializar el SDK en ambos lados por separado. Esto le permite inicializar el SDK nativo ya sea en el lado nativo o en el lado de React Native (llamando a `DdSdkReactNative.initialize`) y tenerlo inicializado para ambos lados, con eventos que aparecen en la misma sesión de RUM. React Native utiliza la instancia principal predeterminada. Esto significa que puede utilizar *instrumentación manual* en ambos lados, pero la *instrumentación automática* solo se activa para el lado en el que se inicializó el SDK.
- Puede reportar eventos o registros de Datadog RUM solo después de la inicialización. Si aún no ha inicializado el SDK, los eventos y registros no se envían.
- No puede cambiar el atributo de fuente de una sesión de RUM: todos sus eventos de RUM aparecen bajo la misma fuente.

## Monitoree aplicaciones de React Native con contenido nativo {#monitor-react-native-apps-with-native-content}

Antes de que pueda comenzar a monitorear aplicaciones de React Native con contenido nativo, necesita inicializar el SDK de React Native.

### Inicialice el SDK de React Native {#initialize-the-react-native-sdk}

Para inicializar el SDK tanto en React Native como en el lado nativo, puede seguir la [documentación de React Native Monitoring][1]. 

Con esta configuración, puede llamar tanto al SDK nativo como al SDK de React Native para registros, rastreos y RUM.

Recomendamos esta solución si no ha utilizado nuestro SDK en el lado nativo antes de inicializarlo en el lado de React Native.

{{< tabs >}}
{{% tab "Android" %}}
En Android, agregue los SDK de Datadog para Android a sus dependencias en su archivo `android/app/build.gradle`:

```java
// The version is set by @datadog/mobile-react-native
implementation "com.datadoghq:dd-sdk-android-rum"
implementation "com.datadoghq:dd-sdk-android-logs"
implementation "com.datadoghq:dd-sdk-android-trace"
implementation "com.datadoghq:dd-sdk-android-webview"
```

{{% /tab %}}
{{% tab "iOS" %}}

En iOS, agregue los SDK de Datadog para iOS a sus dependencias en su ios/Podfile para usarlos en archivos Objective C:

```ruby
# Make sure the version matches the one from node_modules/@datadog/mobile-react-native/DatadogSDKReactNative.podspec
pod 'DatadogSDKObjc', '~> 2.5.0'
```

{{% /tab %}}
{{< /tabs >}}

### Seguimiento de vistas RUM nativas {#tracking-native-rum-views}

Si utiliza una biblioteca de navegación para su aplicación de React Native como `react-navigation`, el uso de la opción de configuración `nativeViewTracking` crea muchas vistas duplicadas.

Si este es el caso, rastree sus vistas RUM nativas manualmente. Consulte la documentación para [iOS][2] y para [Android][3].

### Seguimiento de recursos RUM nativos {#tracking-native-rum-resources}

Si ha habilitado el rastreo con su backend, los hosts propios para sus recursos RUM nativos son los mismos que para sus recursos RUM de React Native.

{{< tabs >}}
{{% tab "Android" %}}

Si utiliza OkHttp, puede usar el interceptor de Datadog para [rastrear automáticamente las solicitudes de red][1]. Alternativamente, puede [rastrear recursos manualmente][2].

[1]: https://docs.datadoghq.com/es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=ios#automatically-track-network-requests
[2]: https://docs.datadoghq.com/es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=android#automatically-track-network-requests

{{% /tab %}}
{{% tab "iOS" %}}

Puede rastrear las solicitudes de red monitoreando su `URLSession`. Obtenga más información sobre cómo [rastrear automáticamente las solicitudes de red][3].

[3]: https://docs.datadoghq.com/es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=android#manually-track-network-requests
{{% /tab %}}
{{< /tabs >}}

### Limitaciones {#limitations-1}

Si escribe código nativo que dependa del SDK de Datadog, asegúrese de ejecutar ese código **después** de inicializar el SDK en el lado de React Native. Cuando inicializa el SDK en el lado de React Native, también se inicializa en el lado nativo.

## Monitoree aplicaciones nativas con pantallas de React Native {#monitor-native-apps-with-react-native-screens}

Antes de que pueda comenzar a monitorear aplicaciones de React Native con contenido nativo, necesita inicializar el SDK de React Native.

### Inicialice el SDK de React Native {#initialize-the-react-native-sdk-1}

Instale el SDK de Datadog para React Native con las siguientes opciones de comando:

```shell
yarn add @datadog/mobile-react-native
```

o

```shell
npm install @datadog/mobile-react-native
```

{{< tabs >}}
{{% tab "Android" %}}

Agregue el SDK de Datadog para Android a sus dependencias en su archivo `android/app/build.gradle`:

```gradle
// The version is set by @datadog/mobile-react-native
implementation "com.datadoghq:dd-sdk-android-rum"
implementation "com.datadoghq:dd-sdk-android-logs"
implementation "com.datadoghq:dd-sdk-android-trace"
implementation "com.datadoghq:dd-sdk-android-webview"
```

Inicialice el SDK en el lado nativo. Consulte la documentación oficial de [Android][1] para obtener instrucciones.

[1]: /es/real_user_monitoring/setup/install/?platform=android

{{% /tab %}}
{{% tab "iOS" %}}

Inicialice el SDK en el lado nativo. Consulte la documentación oficial de [iOS][1] para obtener instrucciones.

[1]: /es/real_user_monitoring/setup/install/?platform=ios

{{% /tab %}}
{{< /tabs >}}

### Instrumentación de vistas de RUM de React Native {#instrumenting-react-native-rum-views}

{{< tabs >}}
{{% tab "Android" %}}

Use un `ComponentPredicate` para filtrar las vistas nativas creadas por sus bibliotecas de navegación:

```kotlin
// Adapt the Fragment type to your View tracking strategy
class RNComponentPredicate : ComponentPredicate<Fragment> {
    override fun accept(component: Fragment): Boolean {
        // Identify and drop react native screen views
        if (component.javaClass.name.startsWith("com.swmansion.rnscreens")) {
            return false
        }
        if (component.javaClass.name.startsWith("com.facebook.react")) {
            return false
        }
        return true
    }

    override fun getViewName(component: Fragment): String? {
        return null
    }
}

// Use it in your RUM configuration
rumConfiguration.useViewTrackingStrategy(FragmentViewTrackingStrategy(true, RNComponentPredicate()))
```
Luego, use `@datadog/mobile-react-navigation` para realizar el seguimiento de sus vistas.

Si ha habilitado la ofuscación de ProGuard, agregue reglas para evitar la ofuscación de los paquetes de destino en las compilaciones de lanzamiento.

{{% /tab %}}
{{% tab "iOS" %}}

Use un `UIKitRUMViewsPredicate` para filtrar las vistas nativas creadas por sus bibliotecas de navegación:

```swift
class RNHybridPredicate: UIKitRUMViewsPredicate {
    var defaultPredicate = DefaultUIKitRUMViewsPredicate()

    func rumView(for viewController: UIViewController) -> RUMView? {
        let canonicalClassName = NSStringFromClass(type(of: viewController))
        // Dropping RN Views
        if (canonicalClassName.starts(with: "RN")) {
            return nil
        }

        return defaultPredicate.rumView(for: viewController)
    }
}

// Use it in your RUM configuration
let rumConfiguration = RUM.Configuration(
    applicationID: applicationId,
    uiKitViewsPredicate: RNHybridPredicate(),
)
```

{{% /tab %}}
{{< /tabs >}}

### Instrumentación de errores, interacciones y recursos de React Native {#instrumenting-react-native-errors-interactions-and-resources}

Envuelva su aplicación de React Native con el componente `DatadogProvider` para registrar automáticamente errores, interacciones y recursos de RUM de React Native:

```jsx
const configuration = {
    trackResources: true,
    trackErrors: true,
    trackInteractions: true
};

const RNApp = props => {
    useEffect(() => {
        /**
         * In here we can put fake values. The only goal of this call
         * is to empty the buffer of RUM events.
         */
        DatadogProvider.initialize({
            clientToken: 'fake_value',
            env: 'fake_value',
            applicationId: 'fake_value'
        });
    }, []);
    const navigationRef = useRef(null);

    return (
        <DatadogProvider configuration={configuration}>
            {/* Content of your app goes here */}
        </DatadogProvider>
    );
};

AppRegistry.registerComponent('RNApp', () => RNApp);
```

Para eliminar interacciones duplicadas en **Android**, filtre las interacciones de React Native en el lado nativo con un EventMapper:

```kotlin
class RNActionEventMapper : EventMapper<ActionEvent> {
    override fun map(event: ActionEvent): ActionEvent? {
        var targetClassName = (event.context?.additionalProperties?.get("action.target.classname") as? String)
        if(targetClassName?.startsWith("com.facebook.react") == true) {
            return null
        }
        return event
    }
}

// Use it in your RUM configuration
rumConfiguration.setActionEventMapper(RNActionEventMapper())
```

Si ha habilitado la ofuscación de ProGuard, agregue reglas para evitar la ofuscación de los paquetes de destino en las compilaciones de lanzamiento.

### Limitaciones {#limitations-2}

Si especificó un `resourceEventMapper` o `actionEventMapper` en su configuración de React Native, los recursos y las acciones no se descartarán si devuelve `null` en el mapper.

Para mantener esta funcionalidad, agregue los siguientes fragmentos en su configuración nativa para su plataforma:

{{< tabs >}}
{{% tab "Android" %}}

```kotlin
val config = RumConfiguration.Builder(applicationId = appId)
 .setResourceEventMapper(object : EventMapper<ResourceEvent> {
        override fun map(event: ResourceEvent): ResourceEvent? {
            if (event.context?.additionalProperties?.containsKey("_dd.resource.drop_resource") == true) {
                return null
            }
            // You can add your custom event mapper logic here
            return event
        }
    })
 .setActionEventMapper(object : EventMapper<ActionEvent> {
        override fun map(event: ActionEvent): ActionEvent? {
            if (event.context?.additionalProperties?.containsKey("_dd.action.drop_action") == true) {
                return null
            }
            // You can add your custom event mapper logic here
            return event
        }
    })
```

{{% /tab %}}
{{% tab "iOS" %}}

```swift
RUM.Configuration(
    applicationID: applicationId,
    resourceEventMapper: { resourceEvent in
        if resourceEvent.context?.contextInfo["_dd.resource.drop_resource"] != nil {
            return nil
        }
        // You can add your custom event mapper logic here
        return resourceEvent
    },
    actionEventMapper: { actionEvent in
        if actionEvent.context?.contextInfo["_dd.action.drop_action"] != nil {
            return nil
        }
        // You can add your custom event mapper logic here
        return actionEvent
    }
)
```

{{% /tab %}}
{{< /tabs >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/setup/install/?platform=react_native
[2]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#manually-track-views
[3]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#manually-track-views