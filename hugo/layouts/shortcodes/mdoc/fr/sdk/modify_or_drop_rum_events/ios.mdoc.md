## Modifier les événements RUM {% #modify-rum-events %}

Pour modifier les attributs d'un événement RUM avant qu'il ne soit envoyé à Datadog ou pour supprimer entièrement un événement, utilisez l'API Event Mappers lors de la configuration du SDK RUM iOS :

{% tabs %}
{% tab label="Swift" %}

```swift
let configuration = RUM.Configuration(
    applicationID: "<rum application id>",
    viewEventMapper: { RUMViewEvent in
        return RUMViewEvent
    },
    resourceEventMapper: { RUMResourceEvent in
        return RUMResourceEvent
    },
    actionEventMapper: { RUMActionEvent in
        return RUMActionEvent
    },
    errorEventMapper: { RUMErrorEvent in
        return RUMErrorEvent
    },
    longTaskEventMapper: { RUMLongTaskEvent in
        return RUMLongTaskEvent
    }
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<rum application id>"];

[configuration setViewEventMapper:^DDRUMViewEvent * _Nonnull(DDRUMViewEvent * _Nonnull RUMViewEvent) {
    return RUMViewEvent;
}];

[configuration setErrorEventMapper:^DDRUMErrorEvent * _Nullable(DDRUMErrorEvent * _Nonnull RUMErrorEvent) {
    return RUMErrorEvent;
}];

[configuration setResourceEventMapper:^DDRUMResourceEvent * _Nullable(DDRUMResourceEvent * _Nonnull RUMResourceEvent) {
    return RUMResourceEvent;
}];

[configuration setActionEventMapper:^DDRUMActionEvent * _Nullable(DDRUMActionEvent * _Nonnull RUMActionEvent) {
    return RUMActionEvent;
}];

[configuration setLongTaskEventMapper:^DDRUMLongTaskEvent * _Nullable(DDRUMLongTaskEvent * _Nonnull RUMLongTaskEvent) {
    return RUMLongTaskEvent;
}];
```

{% /tab %}
{% /tabs %}

Chaque mapper est une closure Swift avec une signature de `(T) -> T?`, où `T` est un type d'événement RUM concret. Cela permet de modifier des parties de l'événement avant son envoi.

Par exemple, pour masquer des informations sensibles dans le `url` d'une ressource RUM, implémentez une fonction `redacted(_:) -> String` personnalisée et utilisez-la dans `resourceEventMapper` :

{% tabs %}
{% tab label="Swift" %}

```swift
let configuration = RUM.Configuration(
    applicationID: "<rum application id>",
    resourceEventMapper: { RUMResourceEvent in
        var RUMResourceEvent = RUMResourceEvent
        RUMResourceEvent.resource.url = redacted(RUMResourceEvent.resource.url)
        return RUMResourceEvent
    }
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<rum application id>"];

[configuration setResourceEventMapper:^DDRUMResourceEvent * _Nullable(DDRUMResourceEvent * _Nonnull RUMResourceEvent) {
    return RUMResourceEvent;
}];
```

{% /tab %}
{% /tabs %}

## Supprimer les événements RUM {% #drop-rum-events %}

Le renvoi de `nil` depuis le mapper d'erreur, de ressource, d'action ou de tâche longue supprime entièrement l'événement ; celui-ci n'est pas envoyé à Datadog.

Les événements de vue ne peuvent pas être supprimés : la valeur renvoyée par le mapper d'événement de vue ne doit pas être `nil`. Pour supprimer des vues, personnalisez votre implémentation de `UIKitRUMViewsPredicate`. Pour plus d'informations, consultez [le suivi automatique des vues](/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#automatically-track-views).

## Attributs modifiables {% #modifiable-attributes %}

Selon le type d'événement, seules certaines propriétés spécifiques peuvent être modifiées :

| Type d'événement       | Clé d'attribut                        | Description                                      |
| ---------------- | ------------------------------------- | -------------------------------------------------- |
| RUMActionEvent   | `RUMActionEvent.action.target?.name` | Nom de l'action.                              |
|                  | `RUMActionEvent.view.url`            | URL de la vue liée à cette action.           |
| RUMErrorEvent    | `RUMErrorEvent.error.message`        | Message d'erreur.                                   |
|                  | `RUMErrorEvent.error.stack`          | Trace de la pile d'appels de l'erreur.                         |
|                  | `RUMErrorEvent.error.resource?.url`  | URL de la ressource à laquelle l'erreur fait référence.         |
|                  | `RUMErrorEvent.view.url`             | URL de la vue liée à cette erreur.            |
| RUMResourceEvent | `RUMResourceEvent.resource.url`      | URL de la ressource.                             |
|                  | `RUMResourceEvent.view.url`          | URL de la vue liée à cette ressource.         |
| RUMViewEvent     | `RUMViewEvent.view.name`             | Nom de la vue.                                |
|                  | `RUMViewEvent.view.url`              | URL de la vue.                                 |
|                  | `RUMViewEvent.view.referrer`         | URL ayant mené à la vue initiale de la page. |
