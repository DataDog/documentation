<!--
This partial contains instructions for enabling RUM with the .NET MAUI SDK.
-->

Une fois que vous avez [initialisé le SDK .NET MAUI](/real_user_monitoring/setup/install/), appelez `DdRum.Enable` (ou utilisez l'extension de générateur `UseDatadogRum`) pour activer le module RUM et commencer à envoyer des données :

```csharp
DdRum.Enable(new DdRumConfiguration { ApplicationId = "<APPLICATION_ID>" });
```

Lorsque RUM est activé, le SDK suit automatiquement les vues, les interactions utilisateur, les requêtes réseau et les erreurs.
