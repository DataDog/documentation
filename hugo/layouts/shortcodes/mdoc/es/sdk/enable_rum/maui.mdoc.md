<!--
This partial contains instructions for enabling RUM with the .NET MAUI SDK.
-->

Después de [inicializar el SDK de .NET MAUI](/real_user_monitoring/setup/install/), llame a `DdRum.Enable` (o utilice la extensión del generador `UseDatadogRum`) para habilitar el módulo RUM y comenzar a enviar datos:

```csharp
DdRum.Enable(new DdRumConfiguration { ApplicationId = "<APPLICATION_ID>" });
```

Cuando RUM está habilitado, el SDK rastrea automáticamente las vistas, las interacciones del usuario, las solicitudes de red y los errores.
