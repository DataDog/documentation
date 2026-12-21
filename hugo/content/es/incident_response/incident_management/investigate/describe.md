---
aliases:
- /es/service_management/incident_management/describe/
- /es/incident_response/incident_management/describe
further_reading:
- link: /incident_response/incident_management/setup_and_configuration
  tag: Documentación
  text: Personalice los incidentes en Incident Settings
- link: /incident_response/incident_management/notification
  tag: Documentación
  text: Configure Notifications de incidentes
title: Describir un incidente
---
## Descripción general {#overview}

Sin importar dónde [declare un incidente][1], es importante describirlo de la manera más exhaustiva posible para compartir la información con otras personas involucradas en el proceso de gestión de incidentes de su organización. Los detalles del incidente deben proporcionar información sobre:
- Qué sucedió
- Por qué sucedió
- Atributos asociados con el incidente

## Detalles del incidente {#incident-details}

El estado y los detalles de un incidente se pueden actualizar en la pestaña Overview del incidente. Dentro de un incidente, complete la pestaña Overview con los detalles relevantes (incluidos el resumen del incidente, el impacto en el cliente, los servicios afectados, los responsables de la respuesta al incidente, la causa raíz, el método de detección y la gravedad) para brindar a sus equipos toda la información que necesitan para investigar y resolver un incidente. 

Actualice la sección de impacto para registrar los impactos en los clientes, incluidas sus horas de inicio y finalización. Estos impactos influyen en el análisis de incidentes para ayudar a su organización a analizar el impacto de los incidentes en su negocio.

Puede definir sus propios campos de incidente personalizados en la página [Incident Settings Property Fields][2].

<!-- vale Datadog.words_case_insensitive = NO -->
### Ciclo de vida {#status-levels}
<!-- vale Datadog.words_case_insensitive = YES -->

El tipo de incidente determina qué estados pueden seleccionar los responsables de la respuesta. **Active** y **Stable** son estados **Live** integrados. **Resolved** y el estado opcional **Completed** marcan el final de la respuesta inmediata y el trabajo de seguimiento, respectivamente. Para adaptar los estados disponibles a su proceso de respuesta, [configure estados personalizados para el tipo de incidente][3].

* Active: incidente que afecta a otras personas.
* Stable: incidente que ya no afecta a otras personas, pero cuya investigación aún no ha concluido.
* Resolved: incidente que ya no afecta a otras personas y cuya investigación ha concluido.
* Completed: se completó todo el trabajo de remediación.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/incident_response/incident_management/declare
[2]: https://app.datadoghq.com/incidents/settings#Property-Fields
[3]: /es/incident_response/incident_management/setup_and_configuration/information/#status-levels