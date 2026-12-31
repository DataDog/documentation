## Suivi automatique des interactions des utilisateurs {% #automatically-track-user-interactions %}

Le SDK Roku ne suit pas automatiquement les interactions des utilisateurs. Suivez manuellement les actions comme indiqué dans la section suivante.

## Suivi manuel des actions et envoi d'événements personnalisés {% #manually-track-actions-and-send-custom-events %}

Les actions RUM représentent les interactions que vos utilisateurs ont avec votre chaîne. Transmettez les actions à Datadog comme suit :

```vb.net
    targetName = "playButton" ' the name of the SG Node the user interacted with
    actionType = "click" ' the type of interaction, should be one of "click", "back", or "custom"
    m.global.datadogRumAgent.callfunc("addAction", { target: targetName, type: actionType})
```

Pour les attributs collectés, consultez [Données collectées][1].

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=roku#action-timing-attributes
