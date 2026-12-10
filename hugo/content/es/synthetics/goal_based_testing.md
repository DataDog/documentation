---
description: Verifique que los usuarios puedan completar un objetivo en su aplicación
  mediante pruebas Synthetic impulsadas por un Agent, de forma no determinista y con
  prompts.
further_reading:
- link: /synthetics/bits_testing/
  tag: Documentación
  text: Bits Testing
- link: /synthetics/browser_tests/
  tag: Documentación
  text: Prueba de navegador
- link: /synthetics/test_suites/
  tag: Documentación
  text: Conjuntos de pruebas
- link: https://www.datadoghq.com/pricing/?product=synthetic-monitoring#products
  tag: Precios
  text: Precios de Synthetic Monitoring
private: true
title: Pruebas basadas en objetivos
---
{{< callout url="https://www.datadoghq.com/product-preview/bits-testing/" >}}
Las pruebas basadas en objetivos están en versión preliminar. Solicite acceso para unirse a la lista de espera.
{{< /callout >}}

## Descripción general {#overview}

Las pruebas basadas en objetivos son un tipo de prueba Synthetic que utiliza pruebas impulsadas por un Agent, de forma no determinista y con prompts para verificar que un usuario pueda alcanzar un objetivo específico en su aplicación. Es muy adecuada para probar funciones de IA y para validar recorridos críticos del usuario que no deberían requerir un mantenimiento continuo de las pruebas.

A diferencia de una prueba de navegador, una prueba basada en objetivos no sigue un conjunto fijo y grabado de pasos. En su lugar, un Agent explora su aplicación, probando múltiples rutas hacia el objetivo que usted describe.

## Crear una prueba basada en objetivos {#create-a-goal-based-test}

Puede crear una prueba basada en objetivos de dos maneras:

- Genere uno automáticamente con [Bits Testing][1] como parte del conjunto de pruebas del recorrido.
- Cree una manualmente haciendo clic en {{< ui >}}New Test{{< /ui >}} y seleccionando prueba basada en objetivos.

{{< img src="synthetics/goal_based_testing/goal_based_test.png" alt="El cuadro de diálogo Nueva prueba Synthetic con Prueba basada en objetivos seleccionada" style="width:60%;" >}}

### Creación manual de pruebas {#manual-test-creation}

Para crear una prueba basada en objetivos manualmente:

- Ingrese una **URL de inicio** para la aplicación bajo prueba.
- Escriba un **objetivo** como un prompt en lenguaje sencillo (por ejemplo, "Pídale al chatbot de soporte una recomendación de producto").
- Seleccione una **ubicación** desde la cual ejecutar la prueba. Consulte las [ubicaciones admitidas](#supported-locations).
- Opcionalmente, seleccione un [perfil][2] para reutilizar variables como las credenciales de inicio de sesión.
- Haga clic en {{< ui >}}Run Now{{< /ui >}}.

{{< img src="synthetics/goal_based_testing/new_goal_based_test.png" alt="El panel de Nueva prueba basada en objetivos con los campos de URL inicial y objetivo" style="width:80%;" >}}

### Ubicaciones admitidas {#supported-locations}

Las pruebas basadas en objetivos se ejecutan desde las mismas ubicaciones que Bits Testing, incluidas las ubicaciones privadas que utilizan ejecución remota. Consulte [Activar un trabajo de Bits Testing][4].

## Evaluar una ejecución de prueba {#evaluate-a-test-run}

Después de iniciar una prueba basada en objetivos, el Agent explora su aplicación desde la URL inicial, ramificándose a través de las diferentes rutas que un usuario podría tomar hacia el objetivo.

Cuando la ejecución termina, la prueba informa un resultado de **Aprobado** si una de las ramas exploradas alcanzó el objetivo. Informa un resultado de **Fallido** si ninguna rama alcanzó el objetivo o si el Agent encontró un error. Junto con el resultado, las pruebas basadas en objetivos muestran:

- Un resumen que explica la lógica detrás del resultado Aprobado o Fallido.
- Navegación paso a paso a través de las acciones que realizó el Agent, para que pueda revisar exactamente lo que intentó.

{{< img src="synthetics/goal_based_testing/goal_based_test_run_result.png" alt="Una ejecución de prueba basada en objetivos fallida que muestra las rutas exploradas, una justificación del fallo y la captura de pantalla final" style="width:100%;" >}}

## Programar y editar una prueba {#schedule-and-edit-a-test}

Después de que se complete la primera ejecución, haga clic en el icono {{< ui >}}Edit test{{< /ui >}} para:

- Programar la prueba para que se ejecute de forma recurrente.
- Editar el nombre de la prueba.
- Agregar etiquetas.
- Cambie el perfil seleccionado.
- Haga clic en {{< ui >}}Save Test{{< /ui >}}.

{{< img src="synthetics/goal_based_testing/goal_based_test_schedule.png" alt="El paso de Programación del asistente de creación de pruebas basadas en objetivos, con opciones de intervalo de recurrencia" style="width:80%;" >}}

## Facturación {#billing}

Para conocer los precios, consulte [Precios de Synthetic Monitoring][3].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/synthetics/bits_testing/
[2]: /es/synthetics/bits_testing/#profiles
[3]: https://www.datadoghq.com/pricing/?product=synthetic-monitoring#products
[4]: /es/synthetics/bits_testing/#trigger-a-bits-testing-job