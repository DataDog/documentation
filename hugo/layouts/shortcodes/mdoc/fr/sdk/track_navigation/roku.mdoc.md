## Suivre automatiquement les vues {% #automatically-track-views %}

Le SDK Roku ne suit pas les vues automatiquement. Suivez les vues manuellement comme décrit dans la section suivante.

## Suivre manuellement les vues {% #manually-track-views %}

Pour diviser les [sessions utilisateur][1] en étapes logiques, démarrez une vue en utilisant le code suivant. Chaque navigation vers un nouvel écran au sein de votre chaîne doit correspondre à une nouvelle vue.

```vb.net
    viewName = "VideoDetails"
    viewUrl = "components/screens/VideoDetails.xml"
    m.global.datadogRumAgent.callfunc("startView", viewName, viewUrl)
```

Pour les attributs collectés, consultez [Données collectées][2].

[1]: /fr/real_user_monitoring/rum_terms_and_concepts/
[2]: /fr/real_user_monitoring/setup/data_collected/?platform=roku#view-attributes
