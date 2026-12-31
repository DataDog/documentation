---
further_reading:
- link: /synthetics/browser_tests/advanced_options
  tag: Documentación
  text: Configure opciones avanzadas para los pasos de la prueba de navegador
- link: /synthetics/browser_tests/test_steps#subtests
  tag: Documentación
  text: Pasos de la prueba de navegador
- link: /synthetics/multistep
  tag: Documentación
  text: Pruebas de API de varios pasos
products:
- icon: browser
  name: Pruebas de navegador
  url: /synthetics/browser_tests/
- icon: synthetics
  name: Pruebas de API de varios pasos
  url: /synthetics/multistep/
- icon: mobile
  name: Mobile App Testing
  url: /synthetics/mobile_app_testing/
title: Implemente lógica condicional en pruebas Synthetic
---
{{< product-availability >}}

## Descripción general {#overview}

La ramificación condicional permite que sus pruebas Synthetic se adapten a diferentes estados de la aplicación y ejecuten diferentes rutas según las condiciones de tiempo de ejecución. En lugar de seguir una única secuencia lineal, una prueba puede decidir qué pasos ejecutar, cuáles omitir y si continuar después de un fallo.

Esta guía cubre tres casos de uso para la ramificación condicional. Cada caso de uso aplica una o más de estas opciones de ejecución de pasos:
- {{< ui >}}If this step fails, continue to next step{{< /ui >}}
- {{< ui >}}If this step fails, mark test as failed{{< /ui >}}
- {{< ui >}}If this step succeeds, stop this test and mark it as passed{{< /ui >}}
- {{< ui >}}Always run this step{{< /ui >}}

## Ejecute diferentes rutas de prueba según el estado de la aplicación {#run-different-test-paths-based-on-application-state}

Utilice este patrón cuando su aplicación pueda mostrar diferentes estados de interfaz de usuario, como en pruebas A/B, y desee una única prueba que ejecute diferentes pasos dependiendo del estado que encuentre.

**Ejemplo de lógica:**
- Si se encuentra el encabezado del recorrido A, ejecute los pasos del recorrido A.
- De lo contrario, si se encuentra el encabezado del recorrido B, ejecute los pasos del recorrido B.

Para configurar este patrón:

1. Cree una subprueba que represente el recorrido A:
   1. Agregue un paso que verifique el elemento del recorrido A (por ejemplo, un paso que valide o haga clic en un encabezado del recorrido A). 
   1. Agregue los pasos restantes del recorrido A dentro de esa subprueba.
2. En las opciones avanzadas de la subprueba, configure lo siguiente:
   - {{< ui >}}If this step fails, continue to next step{{< /ui >}}: Evita que un error detenga toda la prueba.
   - {{< ui >}}If this step fails, mark test as failed{{< /ui >}}: Seleccionado de forma predeterminada. Desmarque esta opción para que la prueba no falle cuando no se encuentre el recorrido A.
   - {{< ui >}}If this step succeeds, stop this test and mark it as passed{{< /ui >}}: Finaliza la prueba y no ejecuta el otro recorrido cuando se encuentra el recorrido A.
3. Agregue una segunda subprueba para el recorrido B: un paso que busque el elemento del recorrido B, seguido de los pasos del recorrido B.
4. Seleccione {{< ui >}}If this step fails, continue to next step{{< /ui >}} en la subprueba del recorrido B. Mantenga {{< ui >}}If this step fails, mark test as failed{{< /ui >}} seleccionado para que la prueba falle cuando no se encuentre ninguno de los recorridos.
5. Ordene las subpruebas para que la prueba ejecute primero el recorrido A y luego el recorrido B. Si el recorrido A coincide, la prueba se detiene y termina con un resultado satisfactorio. De lo contrario, el recorrido A falla sin que falle la prueba y se ejecuta el recorrido B.

{{< img src="synthetics/guide/conditional_logic/subtests.png" alt="Configuración de la subprueba que muestra las opciones de ejecución de pasos if/else" style="width:60%;" >}}

Para obtener más información sobre las opciones de configuración de la subprueba, consulte [Subpruebas][1].

## Interactuar con el primer elemento disponible {#interact-with-the-first-available-element}

Utilice este patrón cuando necesite interactuar con la primera opción disponible, como seleccionar una talla de producto en existencia o el primer elemento disponible en una lista.

**Ejemplo de lógica:**
- Si el producto A está disponible, proceda con la compra.
- De lo contrario, si el producto B está disponible, proceda con el producto B.
- De lo contrario, salte al siguiente producto disponible.

Para configurar este patrón:

1. Agregue un paso que interactúe con el elemento de destino (por ejemplo, hacer clic en un botón {{< ui >}}Add to Cart{{< /ui >}} o seleccionar una talla de un menú desplegable {{< ui >}}Select a Size{{< /ui >}}).
2. En las opciones avanzadas del paso, establezca un {{< ui >}}User Specified Locator{{< /ui >}} usando XPath o CSS que apunte solo a elementos disponibles (por ejemplo, `.size.available` o una clase que indique el estado de existencia).
3. Seleccione {{< ui >}}If this step fails, continue to next step{{< /ui >}} para que la prueba continúe si no se encuentra ningún elemento coincidente. Luego, desmarque {{< ui >}}If this step fails, mark test as failed{{< /ui >}} (seleccionado de forma predeterminada) para que la prueba no falle.
4. Agregue un paso de seguimiento o una subprueba que intente la siguiente opción (por ejemplo, una talla o un producto diferente).
5. Si la interfaz de usuario tiene filtros o búsqueda, agregue pasos que limiten la página a los elementos disponibles primero para que el localizador apunte solo a los elementos correctos.

{{< img src="synthetics/guide/conditional_logic/if_this_step_fails.png" alt="Opciones avanzadas del paso con «continue to next step» seleccionado y «mark test as failed» desmarcado." style="width:60%;" >}}

## Ejecutar siempre pasos específicos {#always-run-specific-steps}

Utilice este patrón cuando ciertos pasos deban ejecutarse siempre independientemente de los resultados anteriores, como cerrar sesión, liberar recursos o capturar el estado de error.
**Nota**: Se aplica solo a pruebas de navegador y aplicaciones móviles.

Para configurar este patrón:

1. Agregue una subprueba al final de su prueba que contenga solo los pasos de limpieza o cierre.
2. En las opciones avanzadas de la subprueba, habilite {{< ui >}}Always run this step{{< /ui >}}.
3. Guarde la prueba. La subprueba de limpieza se ejecuta incluso cuando los pasos anteriores han fallado.

{{< img src="synthetics/guide/conditional_logic/always_run_step.png" alt="Opciones avanzadas de la subprueba con «Always run this step» habilitada" style="width:60%;" >}}

Para obtener más información, consulte [Establecer el comportamiento de ejecución][2].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/synthetics/browser_tests/advanced_options#subtests
[2]: /es/synthetics/browser_tests/advanced_options#set-execution-behavior