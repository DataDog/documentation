## Realice un seguimiento automático de las interacciones del usuario {% #automatically-track-user-interactions %}

El SDK de Unity no realiza un seguimiento automático de las interacciones del usuario. Realice el seguimiento de las acciones manualmente como se describe en la siguiente sección.

## Realice el seguimiento manual de las acciones y envíe eventos personalizados {% #manually-track-actions-and-send-custom-events %}

Puede realizar el seguimiento de acciones específicas del usuario, como toques, clics y desplazamientos.

Para registrar acciones RUM instantáneas como `RumActionType.Tap`, utilice `AddAction`. Para acciones RUM continuas como `RumActionType.Scroll`, utilice `StartAction` y `StopAction`.

Por ejemplo:

```csharp
void DownloadResourceTapped(string resourceName) {
    DatadogSdk.Instance.Rum.AddAction(
        RumActionType.Tap,
        resourceName
    );
}
```

Al utilizar `StartAction` y `StopAction`, la acción `type` debe ser la misma para que el SDK de Datadog Unity pueda hacer coincidir el inicio de una acción con su finalización.

Para conocer los atributos recopilados, consulte [Datos recopilados][1].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=unity
