## Suivre automatiquement les vues {% #automatically-track-views %}

Pour suivre automatiquement les scènes en tant que vues, sélectionnez {% ui %}Enable Automatic Scene Tracking{% /ui %} dans la section Datadog de {% ui %}Project Settings{% /ui %}. Datadog se connecte à l'événement `SceneManager.activeSceneChanged` d'Unity pour détecter le chargement et le déchargement des scènes et lance les vues RUM en conséquence.

## Suivre manuellement les vues {% #manually-track-views %}

Si vous passez d'une scène à l'autre sans `SceneManager`, ou si vous souhaitez suivre les changements de vues qui se produisent au sein d'une scène, suivez les vues manuellement avec les méthodes `StartView` et `StopView` :

```csharp
public void Start()
{
    DatadogSdk.Instance.Rum.StartView("My View", new()
    {
        { "view_attribute", "active" }
    });
}

public void OnDestroy()
{
    DatadogSdk.Instance.Rum.StopView("My View");
}
```

Le démarrage d'une nouvelle vue met automatiquement fin à la vue précédente.

Pour les attributs collectés, consultez [Données collectées][1].

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=unity
