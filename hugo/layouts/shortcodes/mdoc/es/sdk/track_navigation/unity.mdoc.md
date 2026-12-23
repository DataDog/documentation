## Realizar seguimiento automático de vistas {% #automatically-track-views %}

Para realizar el seguimiento de escenas como vistas automáticamente, seleccione {% ui %}Enable Automatic Scene Tracking{% /ui %} en la sección Datadog de {% ui %}Project Settings{% /ui %}. Datadog se conecta al evento `SceneManager.activeSceneChanged` de Unity para detectar la carga y descarga de escenas e inicia las vistas de RUM en consecuencia.

## Realizar seguimiento manual de vistas {% #manually-track-views %}

Si cambia de escena sin `SceneManager` o desea realizar el seguimiento de cambios en las vistas que ocurren dentro de una escena, realice el seguimiento de las vistas manualmente con los métodos `StartView` y `StopView`:

```csharp
public void Start()
{
    DatadogSdk.Instance.Rum.StartView("My View", new()
    {
        { "view_attribute", "active" }
    });
}

public void OnDestroy()
{
    DatadogSdk.Instance.Rum.StopView("My View");
}
```

Iniciar una nueva vista finaliza automáticamente la vista anterior.

Para conocer los atributos recopilados, consulte [Datos recopilados][1].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=unity
