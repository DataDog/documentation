## Suivi automatique des interactions utilisateur {% #automatically-track-user-interactions %}

Utilisez [`RumUserActionDetector`][1] pour suivre les appuis utilisateur qui se produisent dans une arborescence de widgets donnée :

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

`RumUserActionDetector` détecte automatiquement les actions d'appui utilisateur qui se produisent dans son arborescence et les envoie à RUM. Il détecte les interactions avec plusieurs widgets Flutter courants.

Pour la plupart des types de boutons, le détecteur recherche un widget enfant `Text`, qu'il utilise pour décrire l'action. Dans d'autres cas, il recherche un enfant de type objet `Semantics`, ou un `Icon` avec sa propriété `Icon.semanticsLabel` définie.

Vous pouvez également entourer toute arborescence de widgets d'un [`RumUserActionAnnotation`][2], qui utilise la description fournie pour signaler les actions utilisateur détectées dans l'arborescence enfant, sans modifier les Semantics de l'arborescence.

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

## Suivi manuel des actions et envoi d'événements personnalisés {% #manually-track-actions-and-send-custom-events %}

Vous pouvez également suivre des actions utilisateur spécifiques telles que les appuis, les clics et les défilements en utilisant `DatadogSdk.instance.rum?.addAction`.

Pour enregistrer manuellement des actions RUM instantanées telles que `RumActionType.tap`, utilisez `DatadogSdk.instance.rum?.addAction()`. Pour des actions RUM continues telles que `RumActionType.scroll`, utilisez `DatadogSdk.instance.rum?.startAction()` ou `DatadogSdk.instance.rum?.stopAction()`.

Par exemple :

```dart
void _downloadResourceTapped(String resourceName) {
    DatadogSdk.instance.rum?.addAction(
        RumActionType.tap,
        resourceName,
    );
}
```

Lorsque vous utilisez `DatadogSdk.instance.rum?.startAction` et `DatadogSdk.instance.rum?.stopAction`, l'action `type` doit être la même pour que le SDK Datadog Flutter puisse faire correspondre le début et la fin d'une action.

Pour les attributs collectés pour les actions, consultez [Données collectées][3].

[1]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/RumUserActionDetector-class.html
[2]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/RumUserActionAnnotation-class.html
[3]: /fr/real_user_monitoring/setup/data_collected/?platform=flutter
