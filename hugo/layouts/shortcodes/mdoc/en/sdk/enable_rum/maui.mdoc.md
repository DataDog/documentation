<!--
This partial contains instructions for enabling RUM with the .NET MAUI SDK.
-->

After you [initialize the .NET MAUI SDK](/real_user_monitoring/setup/install/), call `DdRum.Enable` (or use the `UseDatadogRum` builder extension) to enable the RUM module and start sending data:

```csharp
DdRum.Enable(new DdRumConfiguration { ApplicationId = "<APPLICATION_ID>" });
```

When RUM is enabled, the SDK automatically tracks views, user interactions, network requests, and errors.
