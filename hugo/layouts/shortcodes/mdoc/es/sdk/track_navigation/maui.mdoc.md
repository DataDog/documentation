## Realizar seguimiento automático de vistas {% #automatically-track-views %}

De forma predeterminada, el SDK realiza el seguimiento de las navegaciones de página de MAUI como vistas a través de `Application.PageAppearing` (un evento a nivel de aplicación que cubre los cambios de ruta de Shell, `Navigation.PushAsync` y modales). Para las aplicaciones Shell, la ruta de destino se resuelve en el momento de `Shell.Navigating` y se utiliza como nombre de la vista (por ejemplo, `MainPage/DetailPage`).

Para personalizar o deshabilitar el seguimiento automático de vistas, configure `DdRumConfiguration`:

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

### Prioridad para nombrar las vistas {% #view-naming-priority %}

Los nombres de las vistas se resuelven en este orden:

1. `ViewNamePredicate` personalizado (si se establece y devuelve un valor no nulo).
2. Ruta de Shell resuelta (tanto las navegaciones hacia adelante como hacia atrás producen rutas absolutas como `MainPage/DetailPage`).
3. Nombre de la clase de la página.

Las páginas agregadas con `Navigation.PushAsync` (a las que Shell asigna internamente rutas `D_FAULT_…` sintéticas) utilizan, en su lugar, el nombre de la clase de la página.

## Realizar seguimiento manual de vistas {% #manually-track-views %}

Además del seguimiento automático de vistas, puede realizar el seguimiento de vistas específicas de forma manual. Detenga el seguimiento cuando la vista ya no sea visible.

```csharp
// Start a view
DdRum.StartView("home_screen", "Home");

// Stop the view
DdRum.StopView("home_screen");
```

Para conocer los atributos recopilados, consulte [Datos recopilados][1].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=maui
