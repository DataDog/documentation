---
aliases:
- /es/tests/guides/setup_new_flaky_pr_gate/
description: Aprenda a configurar un New Flaky Test PR Gate.
further_reading:
- link: /tests
  tag: Documentación
  text: Aprenda sobre Test Optimization
- link: /tests/flaky_tests
  tag: Documentación
  text: Aprenda sobre las pruebas inestables
- link: /tests/flaky_management
  tag: Documentación
  text: Obtenga información sobre Flaky Test Management
title: Configure un [New Flaky Test PR Gate]
---
## Descripción general {#overview}

Un [New Flaky Test PR Gate][3] bloquea las solicitudes de extracción que introducen al menos una nueva prueba inestable. Esto ayuda a mantener las pruebas inestables fuera de su rama predeterminada.

Una nueva prueba inestable es una prueba que:

- se agregó en la rama de la solicitud de extracción y no se ha ejecutado en ninguna otra rama.
- ha exhibido [comportamiento inestable][2] por primera vez.

<div class="alert alert-info"><a href="/tests/flaky_tests/early_flake_detection">Early Flake Detection</a> y la verificación automática de correcciones con <a href="/tests/flaky_management/#confirm-fixes-for-flaky-tests">Attempt To Fix</a> solo son compatibles con bibliotecas nativas, no con <a href="/tests/setup/junit_xml/">cargas de JUnit XML</a>. Si utiliza cargas de JUnit XML, verifique las correcciones manualmente y marque la prueba como {{< ui >}}Fixed{{< /ui >}} en <a href="/tests/flaky_management">Flaky Tests Management</a>.</div>

Antes de comenzar:

- Configure [Test Optimization][1] para su lenguaje.
- Para mejorar la detección de nuevas pruebas inestables, habilite [Early Flake Detection][4]. Consulte las [funciones compatibles][5].

## Cómo funciona {#how-it-works}

Si Datadog detecta al menos una nueva prueba inestable en la rama de funcionalidad, falla el control de solicitudes de extracción.

## Configure el control de solicitudes de extracción {#set-up-the-pr-gate}

1. Vaya a [Create Rule][3] y seleccione {{< ui >}}New Flaky Tests{{< /ui >}}.

{{< img src="pr_gates/setup/flaky_tests.png" alt="Una regla de PR Gate que falla cuando una solicitud de extracción introduce al menos una nueva prueba inestable" style="width:100%" >}}

2. Seleccione los repositorios donde se debe evaluar la regla. De forma predeterminada, se aplica a todos los repositorios de su organización.

3. **Opcional**: habilite [Early Flake Detection][4] para mejorar la detección de nuevas pruebas inestables.

Después de crear el control de solicitudes de extracción, aparece una nueva verificación de estado en las solicitudes de extracción de los repositorios seleccionados.

{{< img src="pr_gates/setup/pr_gate_preview.png" alt="Vista previa del control de solicitudes de extracción para nuevas pruebas inestables" style="width:100%" >}}

## En una solicitud de extracción {#in-a-pull-request}

Las siguientes capturas de pantalla utilizan GitHub como ejemplo. La verificación de estado y el comentario opcional de la solicitud de extracción aparecen en la solicitud de extracción.

Si Datadog detecta una nueva prueba inestable, la verificación de estado falla:

{{< img src="pr_gates/setup/failed_pr_gate.png" alt="La verificación de solicitud de extracción de GitHub fallida porque se detectó una nueva prueba inestable." style="width:100%" >}}

Si los [comentarios de solicitudes de extracción][6] están habilitados, Datadog agrega un comentario que enumera las nuevas pruebas inestables y sus mensajes de error:

{{< img src="pr_gates/setup/new_flaky_test_pr_comment.png" alt="Comentario de solicitud de extracción de GitHub que muestra la nueva prueba inestable" style="width:100%" >}}

Cuando abre la verificación fallida, Datadog muestra los detalles del control de solicitudes de extracción en la interfaz de usuario de Datadog:

{{< img src="pr_gates/setup/pr_gate_detail.png" alt="Vista detallada de la puerta de PR de Datadog" style="width:100%" >}}

## Haga que pase el control de PR {#make-the-pr-gate-pass}

El control de PR permanece en rojo hasta que la prueba inestable se marca como {{< ui >}}Fixed{{< /ui >}} en [Flaky Tests Management][9].

Hay dos formas de marcar la nueva prueba inestable como Fixed: 

1. **(Recomendado)** [Attempt To Fix][8] activado automáticamente
2. Marcar manualmente la prueba como [Fixed][12]


### Attempt To Fix activado automáticamente {#automatically-triggered-attempt-to-fix}

Si se informa de la nueva prueba inestable mediante una de las [bibliotecas nativas compatibles][7], la siguiente ejecución de la prueba después de la detección activa automáticamente [Attempt To Fix][8]. La biblioteca nativa reintenta la prueba para verificar si la inestabilidad se ha resuelto. El flujo esperado es:

1. Un desarrollador envía una nueva prueba.
1. Se ejecuta la CI y se detecta que la prueba presenta inestabilidad por primera vez.
1. Falla el control de PR de nueva prueba inestable.
1. Un desarrollador envía una corrección.
1. La biblioteca nativa reintenta la prueba cuya inestabilidad se acaba de detectar para verificar la corrección.
    - Si la corrección funcionó, el control de PR pasa.
    - Si la corrección no funcionó, el control de PR falla.

### Marcar manualmente la prueba como Fixed {#manually-mark-the-test-as-fixed}

**Nota**: Esto no es necesario si la prueba se reporta con una [biblioteca nativa compatible][7].

Si la nueva prueba inestable se reporta con [carga de JUnit XML][10], debe verificar la corrección usted mismo y luego marcar la prueba como corregida manualmente. El flujo esperado es:

1. Un desarrollador envía una nueva prueba.
1. Se ejecuta la CI y se detecta que la prueba presenta inestabilidad por primera vez.
1. Falla el control de PR de nueva prueba inestable.
1. Un desarrollador envía una corrección.
1. Verifique la corrección manualmente, por ejemplo, volviendo a ejecutar la CI o usando reintentos programáticos.
    - Si la corrección funcionó, marque la prueba como Fixed manualmente. El control de PR pasa.
    - Si la corrección no funcionó, siga iterando. El control de PR falla.

#### Cómo marcar manualmente la nueva prueba inestable como Fixed {#how-to-manually-mark-the-new-flaky-test-as-fixed}

En la interfaz de usuario de Datadog, siga el enlace desde los detalles del control de solicitudes de extracción:

{{< img src="pr_gates/setup/pr_gate_detail_test.png" alt="Vista de detalles del control de solicitudes de extracción de Datadog con un enlace a Flaky Tests Management" style="width:100%" >}}

Este enlace abre [Flaky Tests Management][9] en la interfaz de usuario de Datadog con la prueba seleccionada:

{{< img src="pr_gates/setup/flaky_test_detail.png" alt="Vista de Flaky Tests Management de Datadog con la prueba seleccionada" style="width:70%" >}}

Cambie el estado de {{< ui >}}Active{{< /ui >}} a {{< ui >}}Fixed{{< /ui >}}:

{{< img src="pr_gates/setup/fix_flaky_test.png" alt="Menú de estado de Flaky Tests Management de Datadog que muestra Fixed" style="width:70%" >}}

## Exigir el control de solicitudes de extracción en GitHub {#require-the-pr-gate-in-github}

Si usa GitHub, puede marcar el control de solicitudes de extracción como una comprobación de estado obligatoria en la protección de ramas.

De forma predeterminada, el control de solicitudes de extracción es opcional, por lo que las solicitudes de extracción aún se pueden fusionar cuando se detecta una nueva prueba inestable:

{{< img src="pr_gates/setup/github_required_check.png" alt="Regla de protección de ramas de GitHub que exige la comprobación de estado del control de solicitudes de extracción" style="width:70%" >}}

Para obtener más información, consulte la documentación de GitHub sobre [comprobaciones de estado][11].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tests/
[2]: /es/tests/flaky_tests
[3]: https://app.datadoghq.com/ci/pr-gates/rule/create?dataSource=test_optimization
[4]: /es/tests/flaky_tests/early_flake_detection
[5]: /es/tests/#supported-features
[6]: /es/source_code/pr-comments/
[7]: /es/tests/#setup
[8]: /es/tests/flaky_management/#confirm-fixes-for-flaky-tests
[9]: /es/tests/flaky_management
[10]: /es/tests/setup/junit_xml/
[11]: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/collaborating-on-repositories-with-code-quality-features/about-status-checks
[12]: /es/tests/flaky_management/#change-a-flaky-tests-state