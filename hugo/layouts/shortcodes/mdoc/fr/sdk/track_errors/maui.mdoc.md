## Rapports d'erreurs automatisés {% #automated-error-reporting %}

Le suivi des erreurs C# démarre automatiquement lorsque RUM est activé, sans configuration supplémentaire requise. Le SDK capture les exceptions non gérées (`AppDomain.UnhandledException`) et les exceptions de tâche non observées (`TaskScheduler.UnobservedTaskException`) et les signale en tant qu'erreurs RUM.

Pour signaler également les plantages provenant de code iOS ou Android natif, définissez `NativeCrashReportEnabled` dans la configuration du SDK :

```csharp
.UseDatadog(new DdSdkConfiguration
{
    ClientToken = "<CLIENT_TOKEN>",
    Environment = "<ENV_NAME>",
    TrackingConsent = TrackingConsent.Granted,
    NativeCrashReportEnabled = true,
})
```

## Rapports d'erreurs manuels {% #manual-error-reporting %}

Pour signaler une erreur précise, appelez `DdRum.AddError` avec le message, la source et une chaîne de trace de pile :

```csharp
DdRum.AddError("Something went wrong", RumErrorSource.Source, "stacktrace here");
```

Pour les attributs collectés, consultez [Données collectées][1].

## Téléverser les symboles de débogage pour obtenir des traces de pile désobfusquées {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Pour résoudre les noms de méthodes et les adresses de plantage dans les rapports de plantage iOS natifs, téléversez le bundle `.dSYM` de votre application vers Datadog. Le package NuGet `Datadog.Maui` fournit une cible MSBuild qui téléverse automatiquement les symboles dans le cadre de `dotnet publish` :

1. Installez l'outil de ligne de commande `datadog-ci` :

   ```bash
   npm install -g @datadog/datadog-ci
   ```

2. Exportez votre clé d'API Datadog dans le shell qui exécute `dotnet publish`. Dans les environnements CI, stockez-la en tant que variable d'environnement secrète. Ne validez pas la clé dans le contrôle de code source.

   ```bash
   export DATADOG_API_KEY=<YOUR_DATADOG_API_KEY>
   ```

3. Définissez `DatadogUploadSymbols=true` dans votre `.csproj` ou sur la ligne de commande, puis publiez une version destinée à un appareil physique :

   ```bash
   dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
     -p:DatadogUploadSymbols=true
   ```

Les dSYM ne sont générés que pour les versions destinées à un appareil physique (`-r ios-arm64`). Définissez les propriétés MSBuild `DatadogServiceName` et `DatadogSite` si elles diffèrent des valeurs par défaut, afin qu'elles correspondent à votre configuration SDK. Avec `DatadogUploadSymbols=true`, les fichiers PDB portables sont téléversés sur iOS et Android, et les fichiers de mappage Android R8/ProGuard sont téléversés lorsque R8 est activé. Pour la liste complète des propriétés et des limitations, consultez [.NET MAUI Crash Reporting and Error Tracking][2].

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=maui
[2]: /fr/error_tracking/frontend/mobile/maui/
