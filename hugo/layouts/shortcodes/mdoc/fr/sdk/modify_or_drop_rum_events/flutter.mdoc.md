**Remarque** : cette fonctionnalité n'est pas disponible pour les applications Flutter web.

## Modifier les événements RUM {% #modify-rum-events %}

Pour modifier les attributs d'un événement RUM avant qu'il ne soit envoyé à Datadog ou pour supprimer complètement un événement, utilisez l'API Event Mappers lors de la configuration du SDK RUM Flutter :

```dart
final config = DatadogConfiguration(
    // other configuration...
    rumConfiguration: DatadogRumConfiguration(
        applicationId: '<YOUR_APPLICATION_ID>',
        rumViewEventMapper: (event) => event,
        rumActionEventMapper: (event) => event,
        rumResourceEventMapper: (event) => event,
        rumErrorEventMapper: (event) => event,
        rumLongTaskEventMapper: (event) => event,
    ),
);
```

Chaque mapper est une fonction dont la signature est `(T) -> T?`, où `T` est un type d'événement RUM concret. Cela permet de modifier des parties de l'événement avant son envoi, ou de supprimer complètement l'événement.

Par exemple, pour masquer des informations sensibles dans le `url` d'une ressource RUM, implémentez une fonction `redacted` personnalisée et utilisez-la dans `rumResourceEventMapper` :

```dart
    rumResourceEventMapper: (event) {
        event.resource.url = redacted(event.resource.url);
        return event;
    },
```

## Supprimer les événements RUM {% #drop-rum-events %}

Le renvoi de `null` depuis le mapper d'erreur, de ressource ou d'action supprime complètement l'événement ; l'événement n'est pas envoyé à Datadog. Les événements de vue ne peuvent pas être supprimés : la valeur renvoyée par le mapper d'événement de vue ne doit pas être `null`.

## Attributs modifiables {% #modifiable-attributes %}

Selon le type d'événement, seules certaines propriétés spécifiques peuvent être modifiées :

| Type d'événement       | Clé d'attribut                     | Description                                 |
| ---------------- | ---------------------------------- | -------------------------------------------- |
| RumViewEvent     | `viewEvent.view.url`              | URL de la vue.                            |
|                  | `viewEvent.view.referrer`         | Référent de la vue.                       |
| RumActionEvent   | `actionEvent.action.target?.name` | Nom de l'action.                         |
|                  | `actionEvent.view.referrer`       | Référent de la vue liée à cette action. |
|                  | `actionEvent.view.url`            | URL de la vue liée à cette action.      |
| RumErrorEvent    | `errorEvent.error.message`        | Message d'erreur.                              |
|                  | `errorEvent.error.stack`          | Trace de pile de l'erreur.                    |
|                  | `errorEvent.error.resource?.url`  | URL de la ressource à laquelle l'erreur fait référence.    |
|                  | `errorEvent.view.referrer`        | Référent de la vue liée à cette action. |
|                  | `errorEvent.view.url`             | URL de la vue liée à cette erreur.       |
| RumResourceEvent | `resourceEvent.resource.url`      | URL de la ressource.                        |
|                  | `resourceEvent.view.referrer`     | Référent de la vue liée à cette action. |
|                  | `resourceEvent.view.url`          | URL de la vue liée à cette ressource.    |
