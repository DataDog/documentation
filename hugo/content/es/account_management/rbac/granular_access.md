---
description: Controle el acceso a recursos individuales de Datadog, como paneles,
  monitores y Notebooks, por equipos, roles o usuarios para gestionar los permisos
  de forma detallada.
title: Granular Access Control
---
## Gestionar el acceso a recursos individuales {#manage-access-to-individual-resources}

Algunos recursos le permiten restringir el acceso a recursos individuales por roles, [Teams][1], usuarios o agentes.

Utilice las distintas entidades para controlar los patrones de acceso en su organización y fomentar el intercambio de conocimientos y la colaboración:
- Utilice Teams para asignar el acceso a grupos funcionales en sus organizaciones. Por ejemplo, restrinja la edición de un panel al equipo de la aplicación que lo posee.
- Utilice roles para asignar el acceso a personas. Por ejemplo, restrinja la edición de métodos de pago a los administradores de facturación.
- Asigne acceso a usuarios individuales solo cuando sea necesario.
- Otorgue acceso a un agente cuando necesite leer o editar un recurso restringido. Por ejemplo, otorgue a un agente de IA de Bits AI acceso de edición a un monitor restringido.


| Recursos admitidos con control de acceso detallado | Acceso basado en equipos | Acceso basado en roles | Acceso basado en usuarios / cuentas de servicio |
|--------------------------------------------------|-------------------|-------------------|-------------------------------------|
| [Políticas de acceso a AI Gateway][33]                 | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Anulaciones de captura de datos de AI Gateway][33]          | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Proveedores de AI Gateway][33]                       | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Reglas de enrutamiento de AI Gateway][33]                   | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Apps][13]                                       | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Cuentas de AWS][11]                               | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Registros de aplicaciones de Azure][11]                    | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Proyectos de Work Management][10]                   | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Conexiones][14]                                | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Grupos de conexión][15]                          | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Conexiones entre organizaciones][20]                      | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Dashboards][2]                                  | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Datastores][16]                                 | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Dynamic Severity][26]                           | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Experiments][27]                                | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Feature Flags][25]                              | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Entornos de Feature Flag][31]                  | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Fleet Automation][30]                           | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Cuentas de servicio de Google][11]                    | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Cuentas de integración][11]                       | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Servicios de integración][11]                       | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Webhooks de integración][11]                       | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Logs Pipelines][24]                             | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Monitors][3]                                    | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Notebooks][4]                                   | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Configuraciones de integración de OCI][29]             | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Observability Pipelines][23]                    | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [On-Call][22]                                    | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Private Action Runner][18]                      | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Powerpacks][5]                                  | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Tablas de referencia][12]                           | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Aplicaciones RUM][19]                                   | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Reglas de Security][6]                              | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Supresiones de Security][7]                       | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Service Level Objectives][8]                    | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Sheets][21]                                     | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Status Pages][28]                               | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Synthetic downtimes][32]                        | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Pruebas Synthetic][9]                             | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Workflows][17]                                  | {{< X >}}         | {{< X >}}         | {{< X >}}                           |


**Nota:** A los agentes de IA de Bits AI compatibles se les puede otorgar acceso a estos recursos de la misma manera que a los usuarios y a las cuentas de servicio. En el modal de acceso, los agentes aparecen listados bajo {{< ui >}}Agents and Automated Processes{{< /ui >}}.

### Elevar los permisos de acceso a recursos individuales {#elevate-access-to-individual-resources}

Un usuario con el permiso `user_access_manage` puede elevar su acceso a cualquier recurso individual que admita restricciones basadas en equipo, rol y usuario o cuenta de servicio. Los recursos con restricciones de acceso basadas únicamente en roles no son compatibles. Para obtener acceso, haga clic en el botón {{< ui >}}Elevate Access{{< /ui >}} en el modal de control de acceso granular.

[1]: /es/account_management/teams/
[2]: /es/dashboards/configure/#permissions
[3]: /es/monitors/configuration/#permissions
[4]: /es/notebooks/#limit-edit-access
[5]: /es/dashboards/widgets/powerpack/#powerpack-permissions
[6]: /es/security/detection_rules/#restrict-edit-permissions
[7]: /es/security/suppressions/#restrict-edit-permissions
[8]: /es/service_level_objectives/#permissions
[9]: /es/synthetics/browser_tests/#permissions
[10]: /es/incident_response/work_management/settings#granular-access-control
[11]: /es/getting_started/integrations/#granular-access-control
[12]: /es/reference_tables/#permissions
[13]: /es/actions/app_builder/access_and_auth/#restrict-access-to-a-specific-app
[14]: /es/actions/connections/?tab=workflowautomation#connection-credentials
[15]: /es/actions/connections/?tab=workflowautomation#connection-groups
[16]: /es/actions/datastore/
[17]: /es/actions/workflows/access_and_auth/#restrict-access-on-a-specific-workflow
[18]: /es/actions/private_actions
[19]: /es/real_user_monitoring
[20]: /es/account_management/org_settings/cross_org_visibility/#permissions
[21]: /es/sheets/#permissions
[22]: /es/incident_response/on-call/#granular-access-control
[23]: /es/observability_pipelines/configuration/access_control/
[24]: /es/logs/log_configuration/pipelines/#pipeline-permissions
[25]: /es/getting_started/feature_flags/
[26]: /es/security/cloud_siem/detect_and_monitor/dynamic_severity/#restrict-edit-permissions
[27]: /es/experiments/
[28]: /es/incident_response/status_pages/#granular-access-control
[29]: /es/integrations/oracle_cloud_infrastructure/#limit-edit-access
[30]: /es/agent/fleet_automation/access_control/#scoped-permissions-for-fleet-automation
[31]: /es/feature_flags/concepts/permissions/#environment-permissions
[32]: /es/synthetics/platform/downtime/#restrict-access
[33]: /es/ai_gateway/access_control/#restrict-who-can-view-and-edit-gateway-resources