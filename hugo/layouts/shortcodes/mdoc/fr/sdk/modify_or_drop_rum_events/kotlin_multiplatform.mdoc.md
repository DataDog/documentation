## Modifier les événements RUM {% #modify-rum-events %}

Pour modifier des attributs dans vos événements RUM avant qu'ils ne soient regroupés en lots, fournissez une implémentation de `EventMapper<T>` pour chaque type d'événement lors de l'initialisation du SDK RUM Kotlin Multiplatform :

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // ...
  .setErrorEventMapper(rumErrorEventMapper)
  .setActionEventMapper(rumActionEventMapper)
  .setResourceEventMapper(rumResourceEventMapper)
  .setViewEventMapper(rumViewEventMapper)
  .setLongTaskEventMapper(rumLongTaskEventMapper)
  .build()
```

Chaque mapper reçoit l'événement et le renvoie avec vos modifications appliquées. Pour connaître les attributs que vous pouvez modifier, consultez [Attributs modifiables](#modifiable-attributes).

## Supprimer des événements RUM {% #drop-rum-events %}

Pour supprimer un événement d'action, d'erreur, de ressource ou de tâche longue, renvoyez `null` dans l'implémentation `EventMapper<T>` correspondante. L'événement n'est pas envoyé à Datadog.

**Remarque** : les événements de vue ne peuvent pas être supprimés. Le mapper d'événement de vue doit renvoyer un événement non nul.

## Attributs modifiables {% #modifiable-attributes %}

Lors de l'implémentation de l'interface `EventMapper<T>`, seuls les attributs suivants sont modifiables pour chaque type d'événement :

| Type d'événement    | Clé d'attribut        | Description                                      |
| ------------- | --------------------- | ------------------------------------------------ |
| ViewEvent     | `view.referrer`      | URL ayant mené à la vue initiale de la page. |
|               | `view.url`           | URL de la vue.                                 |
|               | `view.name`          | Nom de la vue.                                |
| ActionEvent   | `action.target.name` | Nom de la cible.                                     |
|               | `view.referrer`      | URL ayant mené à la vue initiale de la page. |
|               | `view.url`           | URL de la vue.                                 |
|               | `view.name`          | Nom de la vue.                                |
| ErrorEvent    | `error.message`      | Message d'erreur.                                   |
|               | `error.stack`        | Trace de la pile d'appels de l'erreur.                         |
|               | `error.resource.url` | URL de la ressource.                             |
|               | `view.referrer`      | URL ayant mené à la vue initiale de la page. |
|               | `view.url`           | URL de la vue.                                 |
|               | `view.name`          | Nom de la vue.                                |
| ResourceEvent | `resource.url`       | URL de la ressource.                             |
|               | `view.referrer`      | URL ayant mené à la vue initiale de la page. |
|               | `view.url`           | URL de la vue.                                 |
|               | `view.name`          | Nom de la vue.                                |
| LongTaskEvent | `view.referrer`      | URL ayant mené à la vue initiale de la page. |
|               | `view.url`           | URL de la vue.                                 |
|               | `view.name`          | Nom de la vue.                                |
