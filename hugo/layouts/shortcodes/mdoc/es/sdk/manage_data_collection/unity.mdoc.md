Para configurar el consentimiento de seguimiento, consulte el paso **Configurar el consentimiento de seguimiento (cumplimiento del RGPD)** en [Instalar el SDK de Datadog][1].

### Borrar todos los datos {% #clear-all-data %}

Use `ClearAllData` para borrar todos los datos que no se han enviado a Datadog.

```csharp
DatadogSdk.Instance.ClearAllData();
```

[1]: /es/real_user_monitoring/setup/install/?platform=unity
