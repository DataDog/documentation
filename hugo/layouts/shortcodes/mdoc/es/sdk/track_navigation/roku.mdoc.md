## Realizar seguimiento automático de vistas {% #automatically-track-views %}

El SDK de Roku no realiza el seguimiento de vistas automáticamente. Realice el seguimiento de vistas manualmente como se describe en la siguiente sección.

## Realizar seguimiento manual de vistas {% #manually-track-views %}

Para dividir las [sesiones de usuario][1] en pasos lógicos, inicie una vista utilizando el siguiente código. Cada navegación a una nueva pantalla dentro de su canal debe corresponder a una nueva vista.

```vb.net
    viewName = "VideoDetails"
    viewUrl = "components/screens/VideoDetails.xml"
    m.global.datadogRumAgent.callfunc("startView", viewName, viewUrl)
```

Para conocer los atributos recopilados, consulte [Datos recopilados][2].

[1]: /es/real_user_monitoring/rum_terms_and_concepts/
[2]: /es/real_user_monitoring/setup/data_collected/?platform=roku#view-attributes
