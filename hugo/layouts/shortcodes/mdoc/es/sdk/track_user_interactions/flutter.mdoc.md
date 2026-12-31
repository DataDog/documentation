## Rastree automáticamente las interacciones del usuario {% #automatically-track-user-interactions %}

Utilice [`RumUserActionDetector`][1] para rastrear los toques del usuario que ocurren en un árbol de widgets determinado:

```dart
RumUserActionDetector(
  rum: DatadogSdk.instance.rum,
  child: Scaffold(
    appBar: AppBar(
      title: const Text('RUM'),
    ),
    body: // Rest of your application
  ),
);
```

`RumUserActionDetector` detecta automáticamente las acciones de toque del usuario que ocurren en su árbol y las envía a RUM. Detecta interacciones con varios widgets comunes de Flutter.

Para la mayoría de los tipos de Button, el detector busca un widget hijo `Text`, que utiliza como descripción de la acción. En otros casos, busca un objeto hijo `Semantics`, o un `Icon` con su propiedad `Icon.semanticsLabel` establecida.

Como alternativa, puede envolver cualquier árbol de widgets con un [`RumUserActionAnnotation`][2], que utiliza la descripción proporcionada al informar sobre las acciones del usuario detectadas en el árbol hijo, sin cambiar los Semantics del árbol.

```dart
Container(
  margin: const EdgeInsets.all(8),
  child: RumUserActionAnnotation(
    description: 'My Image Button',
    child: InkWell(
      onTap: onTap,
      child: Column(
        children: [
          FadeInImage.memoryNetwork(
            placeholder: kTransparentImage,
            image: image,
          ),
          Center(
            child: Text(
              text,
              style: theme.textTheme.headlineSmall,
            ),
          )
        ],
      ),
    ),
  ),
);
```

## Rastree acciones manualmente y envíe eventos personalizados {% #manually-track-actions-and-send-custom-events %}

También puede rastrear acciones específicas del usuario, como toques, clics y desplazamientos, utilizando `DatadogSdk.instance.rum?.addAction`.

Para registrar manualmente acciones de RUM instantáneas como `RumActionType.tap`, utilice `DatadogSdk.instance.rum?.addAction()`. Para acciones de RUM continuas como `RumActionType.scroll`, utilice `DatadogSdk.instance.rum?.startAction()` o `DatadogSdk.instance.rum?.stopAction()`.

Por ejemplo:

```dart
void _downloadResourceTapped(String resourceName) {
    DatadogSdk.instance.rum?.addAction(
        RumActionType.tap,
        resourceName,
    );
}
```

Al usar `DatadogSdk.instance.rum?.startAction` y `DatadogSdk.instance.rum?.stopAction`, la acción `type` debe ser la misma para que el SDK de Datadog Flutter pueda hacer coincidir el inicio de una acción con su finalización.

Para conocer los atributos recopilados para las acciones, consulte [Datos recopilados][3].

[1]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/RumUserActionDetector-class.html
[2]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/RumUserActionAnnotation-class.html
[3]: /es/real_user_monitoring/setup/data_collected/?platform=flutter
