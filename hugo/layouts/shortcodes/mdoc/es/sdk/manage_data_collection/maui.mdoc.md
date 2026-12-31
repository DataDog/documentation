Para configurar el consentimiento de seguimiento, consulte el paso **Configurar el consentimiento de seguimiento (cumplimiento del RGPD)** en [Instalar el SDK de Datadog][1].

### Detener la sesión actual {% #stop-the-current-session %}

Llame a `DdRum.StopSession` para finalizar la sesión de RUM actual. Se crea una nueva sesión la próxima vez que se registre un evento (por ejemplo, una nueva vista o un toque).

```csharp
DdRum.StopSession();
```

[1]: /es/real_user_monitoring/setup/install/?platform=maui
