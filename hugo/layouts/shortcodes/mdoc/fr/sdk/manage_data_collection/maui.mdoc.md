Pour configurer le consentement au suivi, consultez l'étape **Configurer le consentement au suivi (conformité RGPD)** dans [Installer le SDK Datadog][1].

### Arrêter la session actuelle {% #stop-the-current-session %}

Appelez `DdRum.StopSession` pour terminer la session RUM actuelle. Une nouvelle session est créée la prochaine fois qu'un événement est enregistré (par exemple, une nouvelle vue ou un appui).

```csharp
DdRum.StopSession();
```

[1]: /fr/real_user_monitoring/setup/install/?platform=maui
