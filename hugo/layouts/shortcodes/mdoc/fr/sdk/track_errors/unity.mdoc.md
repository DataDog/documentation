## Rapports d'erreurs automatisés {% #automated-error-reporting %}

Le rapport de crash natif est toujours activé après l'activation de RUM, sans aucune configuration requise.

Pour également transférer les exceptions non interceptées des logs Unity, sélectionnez {% ui %}Forward Unity Logs{% /ui %} lors de la configuration du SDK. Datadog rapporte ensuite les exceptions enregistrées avec `Debug.LogException` comme erreurs RUM.

## Rapports d'erreurs manuels {% #manual-error-reporting %}

Pour rapporter manuellement une exception interceptée, utilisez `AddError` :

```csharp
try
{
  // Error prone code
}
catch(Exception e)
{
  DatadogSdk.Instance.Rum.AddError(e, RumErrorSource.Source);
}
```

Pour les attributs collectés, consultez [Données collectées][1].

## Téléverser les symboles de débogage pour obtenir des traces de pile désobfusquées {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Les rapports de crash natifs contiennent principalement des adresses mémoire. Pour faire correspondre ces adresses à des informations de symboles lisibles, téléversez les fichiers `.dSYM` iOS, les fichiers `.so` NDK, les fichiers de mappage Proguard Android et le fichier de mappage IL2CPP générés par votre build.

1. Dans la section Datadog de vos {% ui %}Project Settings{% /ui %}, sélectionnez {% ui %}Output Symbol Files{% /ui %}. Lorsque vous utilisez le backend IL2CPP (par défaut pour iOS), sélectionnez également {% ui %}Perform Native Stack Mapping{% /ui %} pour obtenir des informations sur les fichiers et les lignes pour les traces de pile C#.
2. Installez l'outil de ligne de commande [`@datadog/datadog-ci`][2] et définissez les variables d'environnement `DATADOG_API_KEY` et `DATADOG_SITE` (ou créez un fichier `datadog-ci.json` qui n'est pas suivi par le contrôle de version).
3. Téléversez les fichiers de symboles après chaque build :

   ```sh
   # iOS: from your build output directory
   datadog-ci unity-symbols upload --ios

   # Android: from your exported Android project directory
   datadog-ci unity-symbols upload --android
   ```

   Pour Android, exportez un projet Android au lieu de générer directement l'APK, puis effectuez la compilation à partir du projet exporté.

Le fait de téléverser à nouveau les fichiers ne remplace pas les fichiers existants si l'ID du build n'a pas changé. Les fichiers de mappage sont limités à 800 Mo chacun. Les fichiers dSYM sont limités à 2 Go chacun, avant compression, et doivent être téléversés dans des archives zip de 800 Mo maximum. Pour voir les symboles téléversés, consultez la page [{% ui %}RUM Debug Symbols{% /ui %}][3]. Pour toutes les options, consultez [Unity Crash Reporting and Error Tracking][4].

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=unity
[2]: https://www.npmjs.com/package/@datadog/datadog-ci
[3]: https://app.datadoghq.com/source-code/setup/rum
[4]: /fr/error_tracking/frontend/mobile/unity/
