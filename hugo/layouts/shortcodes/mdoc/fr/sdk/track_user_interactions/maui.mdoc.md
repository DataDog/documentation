## Suivre automatiquement les interactions utilisateur {% #automatically-track-user-interactions %}

Par défaut, le SDK suit les interactions utilisateur avec les boutons, les interrupteurs, les cases à cocher, les sélecteurs et les reconnaisseurs de gestes. Les tapotements sur `Button` et `ImageButton` se déclenchent sur `Pressed` (et non sur `Clicked`), de sorte que l'action est enregistrée pour la vue source avant que la navigation déclenchée par un gestionnaire `Clicked` puisse changer la vue active. Par conséquent, une pression abandonnée (le doigt glisse hors du bouton avant d'être relevé) est enregistrée comme un tapotement.

Pour désactiver le suivi automatique des actions, ou pour filtrer ou modifier les actions suivies automatiquement, configurez `DdRumConfiguration` :

```csharp
DdRum.Enable(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",

    // Disable automatic action tracking
    AutomaticActionTracking = false,

    // Or filter or modify auto-tracked actions
    ActionEventMapper = (action) =>
    {
        if (action.Name.Contains("Debug")) return null;  // drop
        return action;
    },
});
```

### Priorité de nommage de la cible d'action {% #action-target-naming-priority %}

Les noms de cible d'action sont résolus dans cet ordre :

1. `AutomationId`
2. `StyleId` (l'attribut `x:Name`)
3. Le nom du type du contrôle

Utilisez `ActionEventMapper` pour remplacer le nom ainsi déterminé.

### Limitation connue : navigation par geste {% #known-limitation-gesture-driven-navigation %}

`TapGestureRecognizer.Tapped` et `SwipeGestureRecognizer.Swiped` ne se déclenchent qu'à la fin. Si un gestionnaire de tapotement ou de balayage déclenche une navigation, l'action résultante est classée sous la vue de destination plutôt que sous la vue source. Cela s'applique uniquement aux `View`s dotés de reconnaisseurs de gestes explicites ; les tapotements sur `Button` et `ImageButton` ne sont pas affectés.

## Suivre manuellement les actions et envoyer des événements personnalisés {% #manually-track-actions-and-send-custom-events %}

Vous pouvez suivre des actions utilisateur personnalisées spécifiques (telles que des tapotements, des clics et des défilements) avec `DdRum.AddAction`. Pour un suivi d'action continu (par exemple, un utilisateur faisant défiler une liste), utilisez `StartAction` et `StopAction`.

```csharp
// Single-shot action
DdRum.AddAction(RumActionType.Tap, "Login Button");

// Continuous action
DdRum.StartAction(RumActionType.Scroll, "Feed Scroll");
// ... user scrolling ...
DdRum.StopAction(RumActionType.Scroll, "Feed Scroll");
```

Pour les attributs collectés, consultez [Données collectées][1].

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=maui
