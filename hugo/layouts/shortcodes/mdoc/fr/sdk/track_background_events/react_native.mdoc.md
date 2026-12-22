{% alert level="info" %}
Le suivi des événements en arrière-plan peut entraîner des sessions supplémentaires, ce qui peut avoir un impact sur la facturation. Pour toute question, [contactez l'assistance Datadog][1].
{% /alert %}

Vous pouvez suivre des événements tels que les plantages et les requêtes réseau lorsque votre application est en arrière-plan (par exemple, lorsqu'aucune vue active n'est disponible).

Lors de l'initialisation, ajoutez l'extrait suivant à votre configuration Datadog :

```javascript
rumConfiguration.trackBackgroundEvents = true;
```

[1]: /fr/help/
