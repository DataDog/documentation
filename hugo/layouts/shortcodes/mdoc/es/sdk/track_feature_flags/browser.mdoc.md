Para habilitar la recopilación de datos de marcador para el Browser SDK:

1. Configure la [Supervisión de navegador de RUM][1]. Necesita la versión del SDK de RUM para navegador >= 4.25.0.

De forma predeterminada, los datos de marcador se recopilan en eventos de visualización y error. Para recopilar datos de marcador en tipos de eventos adicionales, establezca el parámetro de inicialización `trackFeatureFlagsForEvents` en una lista que incluya `vital`, `action`, `long_task` o `resource`.

[1]: /es/real_user_monitoring/setup/install/?platform=browser
