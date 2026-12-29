El SDK de iOS detecta señales de frustración a partir de las acciones rastreadas. Para recopilarlas, habilite el rastreo de acciones con `uiKitActionsPredicate`, `swiftUIActionsPredicate` o acciones manuales, y mantenga `trackFrustrations` habilitado (está `true` de forma predeterminada). En macOS, habilite el rastreo de acciones con `macOSActionsPredicate` o acciones manuales.

## Toques de error {% #error-taps %}

Un usuario toca un elemento y ocurre al menos un error durante la acción o en los 100 ms posteriores a su finalización.

**Nota**: En macOS, el SDK detecta clics de error en su lugar: una acción `click` seguida de un error, bajo las mismas condiciones. Búsquelos con `action.frustration.type:error_click`. Las acciones manuales del tipo `tap` no producen señales de frustración en macOS.

## Busque señales de frustración en el RUM Explorer {% #search-for-frustration-signals-in-the-rum-explorer %}

Las señales de frustración aparecen en el [RUM Explorer][1] como atributos de acción. Busque en sus datos de RUM para identificar tendencias en las señales de frustración y analizar patrones de fricción del usuario.

Ingrese una faceta en la consulta de búsqueda para comenzar. Los campos de búsqueda disponibles incluyen:

Tipo de frustración
: Encuentre acciones con una señal de frustración específica. Por ejemplo, para ver todas las acciones con un toque de error, agregue `action.frustration.type:error_tap` a la consulta de búsqueda.

Conteo de frustración
: Encuentre sesiones y visualizaciones donde ocurrió alguna señal de frustración. Por ejemplo, para encontrar sesiones o visualizaciones con al menos una señal de frustración, agregue `@session.frustration.count:>=1` o `@view.frustration.count:>=1` a la consulta de búsqueda.

[1]: /es/real_user_monitoring/investigate_problems/explore_retained_data/
