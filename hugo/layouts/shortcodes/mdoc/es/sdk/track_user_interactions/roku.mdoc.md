## Realice un seguimiento automático de las interacciones del usuario {% #automatically-track-user-interactions %}

El SDK de Roku no realiza un seguimiento automático de las interacciones del usuario. Realice el seguimiento de las acciones manualmente como se describe en la siguiente sección.

## Realice un seguimiento manual de las acciones y envíe eventos personalizados {% #manually-track-actions-and-send-custom-events %}

Las acciones de RUM representan las interacciones que sus usuarios tienen con su canal. Envíe las acciones a Datadog de la siguiente manera:

```vb.net
    targetName = "playButton" ' the name of the SG Node the user interacted with
    actionType = "click" ' the type of interaction, should be one of "click", "back", or "custom"
    m.global.datadogRumAgent.callfunc("addAction", { target: targetName, type: actionType})
```

Para conocer los atributos recopilados, consulte [Datos recopilados][1].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=roku#action-timing-attributes
