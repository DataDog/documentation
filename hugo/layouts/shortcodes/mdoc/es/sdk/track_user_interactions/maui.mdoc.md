## Rastree automáticamente las interacciones del usuario {% #automatically-track-user-interactions %}

De forma predeterminada, el SDK rastrea las interacciones del usuario con botones, interruptores, casillas de verificación, selectores y reconocedores de gestos. Los toques de `Button` y `ImageButton` se activan en `Pressed` (no en `Clicked`), por lo que la acción se registra en la vista fuente antes de que cualquier navegación activada por un controlador `Clicked` pueda cambiar la vista activa. Como consecuencia, una pulsación abandonada (dedo arrastrado fuera del botón antes de soltarlo) se registra como un toque.

Para deshabilitar el rastreo automático de acciones, o para filtrar o modificar acciones rastreadas automáticamente, configure `DdRumConfiguration`:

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

### Prioridad de nomenclatura del objetivo de la acción {% #action-target-naming-priority %}

Los nombres de los objetivos de acción se resuelven en este orden:

1. `AutomationId`
2. `StyleId` (el atributo `x:Name`)
3. El nombre del tipo del control

Use `ActionEventMapper` para anular aún más el nombre resuelto.

### Limitación conocida: navegación basada en gestos {% #known-limitation-gesture-driven-navigation %}

`TapGestureRecognizer.Tapped` y `SwipeGestureRecognizer.Swiped` solo se activan al finalizar. Si un controlador de toque o deslizamiento activa una navegación, la acción resultante se agrupa en la vista de destino en lugar de la vista fuente. Esto se aplica solo a los `View` con reconocedores de gestos explícitos; los toques `Button` y `ImageButton` no se ven afectados.

## Rastree acciones manualmente y envíe eventos personalizados {% #manually-track-actions-and-send-custom-events %}

Puede rastrear acciones de usuario personalizadas específicas (como toques, clics y desplazamientos) con `DdRum.AddAction`. Para el rastreo de acciones continuas (por ejemplo, un usuario desplazándose por una lista), use `StartAction` y `StopAction`.

```csharp
// Single-shot action
DdRum.AddAction(RumActionType.Tap, "Login Button");

// Continuous action
DdRum.StartAction(RumActionType.Scroll, "Feed Scroll");
// ... user scrolling ...
DdRum.StopAction(RumActionType.Scroll, "Feed Scroll");
```

Para los atributos recopilados, consulte [Datos recopilados][1].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=maui
