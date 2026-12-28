El SDK de RUM móvil detecta automáticamente las señales de frustración sin necesidad de configuración adicional.

## Toques de error {% #error-taps %}

Un usuario toca un elemento y ocurre al menos un error durante la duración de la acción o dentro de los 100 ms posteriores a que finalice la acción.

## Busque señales de frustración en RUM Explorer {% #search-for-frustration-signals-in-the-rum-explorer %}

Las señales de frustración aparecen en [RUM Explorer][1] como atributos de acción. Busque en sus datos de RUM para identificar tendencias sobre señales de frustración y analizar patrones de fricción del usuario.

Ingrese una faceta en la consulta de búsqueda para comenzar. Los campos de búsqueda disponibles incluyen:

Tipo de frustración
: Encuentre acciones con una señal de frustración específica. Por ejemplo, para ver todas las acciones con un toque de error, agregue `action.frustration.type:error_tap` a la consulta de búsqueda.

Conteo de frustración
: Encuentre sesiones y visualizaciones donde ocurrió alguna señal de frustración. Por ejemplo, para encontrar sesiones o vistas con al menos una señal de frustración, agregue `@session.frustration.count:>=1` o `@view.frustration.count:>=1` a la consulta de búsqueda.

[1]: /es/real_user_monitoring/investigate_problems/explore_retained_data/
