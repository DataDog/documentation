## Suivre automatiquement les vues {% #automatically-track-views %}

Par défaut, le SDK suit les navigations entre les pages MAUI en tant que vues via `Application.PageAppearing` (un événement au niveau de l'application couvrant les changements de route Shell, `Navigation.PushAsync` et les modales). Pour les applications Shell, la route de destination est résolue au moment de `Shell.Navigating` et utilisée comme nom de vue (par exemple, `MainPage/DetailPage`).

Pour personnaliser ou désactiver le suivi automatique des vues, configurez `DdRumConfiguration` :

```csharp
DdRum.Enable(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",

    // Disable automatic view tracking
    AutomaticViewTracking = false,

    // Or customize the view name
    ViewNamePredicate = (page) => page switch
    {
        MainPage => "Home",
        _ => null  // use the default name
    },

    // Skip specific pages from view tracking
    ViewTrackingPredicate = (page) => page is not SplashPage,
});
```

### Priorité de nommage des vues {% #view-naming-priority %}

Les noms de vue sont résolus dans cet ordre :

1. `ViewNamePredicate` personnalisé (s'il est défini et renvoie une valeur non nulle).
2. Route Shell résolue (les navigations vers l'avant et vers l'arrière produisent toutes deux des chemins absolus comme `MainPage/DetailPage`).
3. Nom de la classe de la page.

Les pages ajoutées à la pile avec `Navigation.PushAsync` (auxquelles Shell attribue en interne des routes `D_FAULT_…` synthétiques) utilisent le nom de la classe de la page.

## Suivre manuellement les vues {% #manually-track-views %}

En plus du suivi automatique des vues, vous pouvez suivre manuellement des vues spécifiques. Arrêtez le suivi lorsque la vue n'est plus visible.

```csharp
// Start a view
DdRum.StartView("home_screen", "Home");

// Stop the view
DdRum.StopView("home_screen");
```

Pour les attributs collectés, consultez [Données collectées][1].

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=maui
