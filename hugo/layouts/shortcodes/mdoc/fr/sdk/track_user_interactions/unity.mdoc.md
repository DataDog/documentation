## Suivre automatiquement les interactions des utilisateurs {% #automatically-track-user-interactions %}

Le SDK Unity ne suit pas automatiquement les interactions des utilisateurs. Suivez les actions manuellement comme décrit dans la section suivante.

## Suivre manuellement les actions et envoyer des événements personnalisés {% #manually-track-actions-and-send-custom-events %}

Vous pouvez suivre des actions utilisateur spécifiques telles que les appuis, les clics et les défilements.

Pour enregistrer des actions RUM instantanées telles que `RumActionType.Tap`, utilisez `AddAction`. Pour des actions RUM continues telles que `RumActionType.Scroll`, utilisez `StartAction` et `StopAction`.

Par exemple :

```csharp
void DownloadResourceTapped(string resourceName) {
    DatadogSdk.Instance.Rum.AddAction(
        RumActionType.Tap,
        resourceName
    );
}
```

Lors de l'utilisation de `StartAction` et `StopAction`, l'action `type` doit être identique pour que le SDK Datadog Unity puisse faire correspondre le début d'une action avec sa fin.

Pour les attributs collectés, consultez [Données collectées][1].

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=unity
