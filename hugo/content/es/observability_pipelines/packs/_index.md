---
description: Explora los paquetes de Observability Pipelines por fuente y destino.
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/rehydrate-archived-logs-with-observability-pipelines
  tag: Blog
  text: Rehidrata los registros archivados en cualquier SIEM o proveedor de registros
    con Observability Pipelines.
multifiltersearch:
  data:
  - description: Este paquete marca campañas maliciosas de buzón de abuso e intentos
      fallidos de remediación en los mensajes reportados.
    destination: Any destination
    pack: '[Abnormal.ai - Abuse Campaigns](/observability_pipelines/packs/abnormal_ai_abuse_campaigns/)'
    source: Abnormal.ai
  - description: Este paquete rastrea la acumulación de mensajes de buzón de abuso
      reportados por el usuario que Abnormal.ai no analizó.
    destination: Any destination
    pack: '[Abnormal.ai - Abuse Mailbox Messages Not Analyzed](/observability_pipelines/packs/abnormal_ai_abuse_mailbox_messages/)'
    source: Abnormal.ai
  - description: Este paquete marca acciones administrativas fallidas y eventos de
      remediación masiva del registro de auditoría del portal de Abnormal.ai.
    destination: Any destination
    pack: '[Abnormal.ai - Audit Logs](/observability_pipelines/packs/abnormal_ai_audit_logs/)'
    source: Abnormal.ai
  - description: Este paquete marca amenazas de correo electrónico de alto riesgo
      no remediadas, como el compromiso de correo electrónico empresarial (BEC), extorsión
      y phishing de credenciales dirigido a VIP.
    destination: Any destination
    pack: '[Abnormal.ai - Threats](/observability_pipelines/packs/abnormal_ai_threats/)'
    source: Abnormal.ai
  - description: Este paquete procesa eventos de Active Directory Domain Services,
      incluyendo autenticación Kerberos, cambios en el servicio de directorio y abuso
      de replicación DCSync.
    destination: Any destination
    pack: '[Active Directory](/observability_pipelines/packs/active_directory/)'
    source: Active Directory
  - description: Los registros de Akamai muestran las solicitudes y respuestas del
      cliente en el borde.
    destination: Any destination
    pack: '[Akamai CDN](/observability_pipelines/packs/akamai_cdn/)'
    source: Akamai
  - description: Los hallazgos de AlphaSOC marcan amenazas de DNS e IP detectadas
      en toda su red.
    destination: Any destination
    pack: '[AlphaSOC Findings](/observability_pipelines/packs/alphasoc_findings/)'
    source: AlphaSOC
  - description: Los registros de AWS CloudFront muestran solicitudes, uso de caché
      y actividad en el borde.
    destination: Any destination
    pack: '[Amazon CloudFront](/observability_pipelines/packs/amazon_cloudfront/)'
    source: AWS
  - description: Este paquete extrae señales de contacto y de agent de los registros
      de Amazon Connect, marcando llamadas abandonadas y riesgo de fraude.
    destination: Any destination
    pack: '[Amazon Connect](/observability_pipelines/packs/amazon_connect/)'
    source: AWS
  - description: Los registros de flujo de Amazon VPC capturan el tráfico de red entre
      los recursos de VPC.
    destination: Any destination
    pack: '[Amazon VPC Flow Logs](/observability_pipelines/packs/amazon_vpc_flow_logs/)'
    source: AWS
  - description: Este paquete procesa eventos de sincronización, estado y RBAC de
      Argo CD desde el controlador de aplicaciones y el servidor API.
    destination: Any destination
    pack: '[Argo CD](/observability_pipelines/packs/argo_cd/)'
    source: Argo CD
  - description: Los registros de Auth0 cubren la actividad de inicio de sesión, registro,
      MFA y API.
    destination: Any destination
    pack: '[Auth0](/observability_pipelines/packs/auth0/)'
    source: Auth0
  - description: Los registros de auditoría del controlador Aviatrix capturan comandos
      de API, atribución de usuario y resultados.
    destination: Any destination
    pack: '[Aviatrix Controller API Audit](/observability_pipelines/packs/aviatrix_controller_api_audit/)'
    source: Aviatrix
  - description: Los registros del firewall FQDN de Aviatrix capturan solicitudes
      de dominio de salida y la aplicación de políticas.
    destination: Any destination
    pack: '[Aviatrix FQDN Firewall](/observability_pipelines/packs/aviatrix_fqdn_firewall/)'
    source: Aviatrix
  - description: Los registros de estadísticas de red de la puerta de enlace de Aviatrix
      exponen bytes de rx/tx por interfaz, conteo de paquetes y eventos de caída de
      red.
    destination: Any destination
    pack: '[Aviatrix Gateway Network Stats](/observability_pipelines/packs/aviatrix_gateway_network_stats/)'
    source: Aviatrix
  - description: Las estadísticas del sistema de la puerta de enlace de Aviatrix exponen
      la utilización de CPU, memoria y disco en cada puerta de enlace de la nube.
    destination: Any destination
    pack: '[Aviatrix Gateway System Stats](/observability_pipelines/packs/aviatrix_gateway_system_stats/)'
    source: Aviatrix
  - description: Los registros de microsegmentación DCF de Aviatrix capturan la aplicación
      de políticas este-oeste en las puertas de enlace en la nube.
    destination: Any destination
    pack: '[Aviatrix L4 Microsegmentation](/observability_pipelines/packs/aviatrix_l4_microsegmentation/)'
    source: Aviatrix
  - description: Los registros de inspección L7/TLS de Aviatrix capturan el contexto
      de la sesión TLS y la aplicación de políticas.
    destination: Any destination
    pack: '[Aviatrix L7/TLS Inspection](/observability_pipelines/packs/aviatrix_l7_tls_inspection/)'
    source: Aviatrix
  - description: Las alerts de IDS/IPS de Aviatrix Suricata capturan coincidencias
      de firmas en el tráfico de red de la puerta de enlace.
    destination: Any destination
    pack: '[Aviatrix Suricata IDS/IPS](/observability_pipelines/packs/aviatrix_suricata_ids_ips/)'
    source: Aviatrix
  - description: Los registros de estado del túnel de Aviatrix capturan cambios de
      estado, eventos y causas de fallas de Site2Cloud y enlaces de tránsito.
    destination: Any destination
    pack: '[Aviatrix Tunnel Status](/observability_pipelines/packs/aviatrix_tunnel_status/)'
    source: Aviatrix
  - description: Los registros de la puerta de enlace VPN de Aviatrix capturan ciclos
      de vida de sesiones por usuario, eventos de autenticación y volúmenes de tráfico
      de la puerta de enlace.
    destination: Any destination
    pack: '[Aviatrix VPN Session](/observability_pipelines/packs/aviatrix_vpn_session/)'
    source: Aviatrix
  - description: Los ALB de AWS capturan la actividad de solicitudes HTTP enrutadas
      a través de ellos.
    destination: Any destination
    pack: '[AWS Application Load Balancer Logs](/observability_pipelines/packs/aws_alb/)'
    source: AWS
  - description: AWS CloudTrail registra llamadas a la API y la actividad de la cuenta
      en los servicios de AWS.
    destination: Any destination
    pack: '[AWS CloudTrail](/observability_pipelines/packs/aws_cloudtrail/)'
    source: AWS
  - description: AWS CloudWatch Logs captura flujos de registros de Lambda, ECS y
      más.
    destination: Any destination
    pack: '[AWS CloudWatch Logs](/observability_pipelines/packs/aws_cloudwatch_logs/)'
    source: AWS
  - description: AWS Config monitorea y registra cambios en la configuración de los
      recursos.
    destination: Any destination
    pack: '[AWS Config](/observability_pipelines/packs/aws_config/)'
    source: AWS
  - description: AWS ELBs capturan solicitudes HTTP y HTTPS de Classic Load Balancers.
    destination: Any destination
    pack: '[AWS Elastic Load Balancer Logs](/observability_pipelines/packs/aws_elb/)'
    source: AWS
  - description: AWS GuardDuty detecta amenazas en su cuenta de AWS.
    destination: Any destination
    pack: '[AWS GuardDuty](/observability_pipelines/packs/aws_guardduty/)'
    source: AWS
  - description: Los registros de AWS Lambda capturan invocaciones, errores y arranques
      en frío.
    destination: Any destination
    pack: '[AWS Lambda](/observability_pipelines/packs/aws_lambda/)'
    source: AWS
  - description: AWS NLBs capturan la actividad de conexión y los datos de rendimiento.
    destination: Any destination
    pack: '[AWS Network Load Balancer Logs](/observability_pipelines/packs/aws_nlb/)'
    source: AWS
  - description: AWS Route 53 captura consultas de DNS en toda su infraestructura
      de AWS.
    destination: Any destination
    pack: '[AWS Route 53](/observability_pipelines/packs/aws_route_53/)'
    source: AWS
  - description: AWS Security Hub agrega hallazgos de seguridad en todo AWS.
    destination: Any destination
    pack: '[AWS Security Hub](/observability_pipelines/packs/aws_security_hub/)'
    source: AWS
  - description: AWS WAF captura registros de AWS WAF desde CloudWatch, S3 o Firehose.
    destination: Any destination
    pack: '[AWS WAF](/observability_pipelines/packs/aws_waf/)'
    source: AWS
  - description: Los registros de flujo v2 de Azure Network Security Group registran
      las decisiones por conexión y el conteo de bytes.
    destination: Any destination
    pack: '[Azure NSG](/observability_pipelines/packs/azure_nsg/)'
    source: Azure
  - description: El syslog de BlueCat BDDS captura consultas de DNS y concesiones
      de DHCP.
    destination: Any destination
    pack: '[BlueCat DNS](/observability_pipelines/packs/bluecat_dns/)'
    source: BlueCat
  - description: Este paquete procesa registros de Check Point en formato CEF, con
      o sin prefijo de syslog.
    destination: Any destination
    pack: '[Check Point](/observability_pipelines/packs/checkpoint/)'
    source: Check Point
  - description: Los eventos de syslog de Cisco ACI capturan el estado de la estructura,
      los movimientos de los puntos de conexión y la actividad administrativa.
    destination: Any destination
    pack: '[Cisco ACI](/observability_pipelines/packs/cisco_aci/)'
    source: Cisco
  - description: Los registros del firewall de Cisco ASA capturan eventos de syslog
      para tráfico, VPNs y alerts de seguridad.
    destination: Any destination
    pack: '[Cisco ASA](/observability_pipelines/packs/cisco_asa/)'
    source: Cisco
  - description: Este paquete asigna eventos de syslog de Cisco ASA al esquema UDM
      en Google Security Operations.
    destination: Google SecOps
    pack: '[Cisco ASA - Google SecOps](/observability_pipelines/packs/cisco_asa_google_secops/)'
    source: Cisco
  - description: Este paquete asigna eventos de syslog de Cisco ASA analizados al
      esquema CommonSecurityLog en Microsoft Sentinel.
    destination: Microsoft Sentinel
    pack: '[Cisco ASA - Microsoft Sentinel](/observability_pipelines/packs/cisco_asa_microsoft_sentinel/)'
    source: Cisco
  - description: Los eventos de syslog de Cisco FTD cubren control de acceso, prevención
      de intrusiones, detección de archivos y VPN.
    destination: Any destination
    pack: '[Cisco FTD](/observability_pipelines/packs/cisco_ftd/)'
    source: Cisco
  - description: El syslog de Cisco IOS captura eventos de seguridad, autenticación
      y enrutamiento.
    destination: Any destination
    pack: '[Cisco IOS](/observability_pipelines/packs/cisco_ios/)'
    source: Cisco
  - description: Los eventos de rastreo de Cisco IOS señalan fallas de software, fallas
      de memoria y problemas de CPU.
    destination: Any destination
    pack: '[Cisco IOS Traceback](/observability_pipelines/packs/cisco_ios_traceback/)'
    source: Cisco
  - description: Cisco Meraki captura eventos de dispositivos, flujos, firewall de
      VPN, flujos NAT y actividad de URL.
    destination: Any destination
    pack: '[Cisco Meraki](/observability_pipelines/packs/cisco_meraki/)'
    source: Cisco
  - description: Este paquete asigna eventos de syslog de Cisco Meraki analizados
      al esquema de tabla Syslog en Microsoft Sentinel.
    destination: Microsoft Sentinel
    pack: '[Cisco Meraki - Microsoft Sentinel](/observability_pipelines/packs/cisco_meraki_microsoft_sentinel/)'
    source: Cisco
  - description: Los registros de Cloudflare muestran el tráfico de borde, el rendimiento
      y la seguridad.
    destination: Any destination
    pack: '[Cloudflare](/observability_pipelines/packs/cloudflare/)'
    source: Cloudflare
  - description: Falcon Data Replicator (FDR) proporciona detección y respuesta para
      puntos de conexión.
    destination: Any destination
    pack: '[CrowdStrike FDR](/observability_pipelines/packs/crowdstrike/)'
    source: CrowdStrike
  - description: Este flujo de consulta/respuesta de DNS neutral respecto al proveedor
      incluye indicadores de tunelización y señalización DGA.
    destination: Any destination
    pack: '[DNS Stream](/observability_pipelines/packs/dns_stream/)'
    source: DNS Stream
  - description: Este paquete procesa registros de firewall de Cisco ASA enviados
      a Exabeam y filtra por código ASA para descartar el ruido de syslog que no requiere
      acción.
    destination: Exabeam
    pack: '[Exabeam - Cisco ASA](/observability_pipelines/packs/exabeam_cisco_asa/)'
    source: Cisco
  - description: Este paquete procesa eventos de Falcon Data Replicator de CrowdStrike
      enviados a Exabeam y descarta el ruido de sensores y telemetría.
    destination: Exabeam
    pack: '[Exabeam - CrowdStrike FDR](/observability_pipelines/packs/exabeam_crowdstrike_fdr/)'
    source: CrowdStrike
  - description: Este paquete procesa registros de firewall de FortiGate enviados
      a Exabeam y filtra el tráfico rutinario y el ruido de las comprobaciones de
      estado.
    destination: Exabeam
    pack: '[Exabeam - Fortinet FortiGate](/observability_pipelines/packs/exabeam_fortinet_fortigate/)'
    source: Fortinet
  - description: Este paquete procesa syslog de PAN-OS enviado a Exabeam y filtra
      los registros de tráfico vacíos y de inicio duplicado, dejando intacto el CSV
      sin procesar.
    destination: Exabeam
    pack: '[Exabeam - Palo Alto](/observability_pipelines/packs/exabeam_palo_alto/)'
    source: Palo Alto
  - description: Este paquete procesa eventos de EDR de SentinelOne enviados a Exabeam
      y muestrea tipos de eventos de alto volumen para reducir los costos de ingesta.
    destination: Exabeam
    pack: '[Exabeam - SentinelOne Cloud Funnel](/observability_pipelines/packs/exabeam_sentinelone_cloud_funnel/)'
    source: SentinelOne
  - description: Este paquete procesa registros de eventos de Windows enviados a Exabeam
      y filtra los códigos que utilizan los analizadores de Exabeam, manteniendo intacto
      el XML sin procesar para el parseo.
    destination: Exabeam
    pack: '[Exabeam - Windows](/observability_pipelines/packs/exabeam_windows/)'
    source: Windows
  - description: Este paquete procesa registros de ZIA web, ZIA DNS y ZPA de Zscaler
      enviados a Exabeam, y filtra y muestrea el tráfico rutinario.
    destination: Exabeam
    pack: '[Exabeam - Zscaler](/observability_pipelines/packs/exabeam_zscaler/)'
    source: Zscaler
  - description: Las detecciones de ExtraHop Reveal(x) revelan amenazas de red y anomalías
      de comportamiento.
    destination: Any destination
    pack: '[ExtraHop](/observability_pipelines/packs/extrahop/)'
    source: ExtraHop
  - description: Este paquete etiqueta las detecciones de red de ExtraHop Reveal(x)
      con gravedad e IP para la ingesta en Microsoft Sentinel.
    destination: Microsoft Sentinel
    pack: '[ExtraHop - Microsoft Sentinel](/observability_pipelines/packs/extrahop_microsoft_sentinel/)'
    source: ExtraHop
  - description: Los registros de F5 capturan eventos de tráfico, políticas de seguridad
      e intrusiones.
    destination: Any destination
    pack: '[F5](/observability_pipelines/packs/f5/)'
    source: F5
  - description: Los registros de CDN de Fastly registran las solicitudes de los clientes,
      los estados de caché y el rendimiento de entrega.
    destination: Any destination
    pack: '[Fastly](/observability_pipelines/packs/fastly/)'
    source: Fastly
  - description: Este paquete asigna los registros de FortiGate al esquema CommonSecurityLog
      en Microsoft Sentinel.
    destination: Microsoft Sentinel
    pack: '[Fortinet - Microsoft Sentinel](/observability_pipelines/packs/fortinet_microsoft_sentinel/)'
    source: Fortinet
  - description: Los registros del firewall de Fortinet graban el tráfico de red permitido,
      denegado y otro tipo de tráfico.
    destination: Any destination
    pack: '[Fortinet Firewall](/observability_pipelines/packs/fortinet_firewall/)'
    source: Fortinet
  - description: Los registros del firewall de GCP VPC graban el tráfico permitido
      y denegado.
    destination: Any destination
    pack: '[GCP Firewall](/observability_pipelines/packs/gcp_firewall/)'
    source: Google Cloud
  - description: La AMI de Gigamon captura metadatos de tráfico de aplicaciones de
      GigaVUE en CEF.
    destination: Any destination
    pack: '[Gigamon GigaVUE AMI CEF](/observability_pipelines/packs/gigamon_gigavue_ami_cef/)'
    source: Gigamon
  - description: La AMI de Gigamon captura metadatos de tráfico de aplicaciones de
      GigaVUE en JSON.
    destination: Any destination
    pack: '[Gigamon GigaVUE AMI JSON](/observability_pipelines/packs/gigamon_gigavue_ami_json/)'
    source: Gigamon
  - description: Los registros de auditoría de Google Cloud capturan la actividad
      administrativa y las violaciones de políticas.
    destination: Any destination
    pack: '[Google Cloud Audit](/observability_pipelines/packs/google_cloud_audit/)'
    source: Google Cloud
  - description: Este paquete asigna los registros de flujo de AWS VPC al esquema
      UDM en Google Security Operations.
    destination: Google SecOps
    pack: '[Google SecOps - AWS VPC](/observability_pipelines/packs/google_secops_aws_vpc/)'
    source: AWS
  - description: Este paquete asigna los registros del firewall de Fortinet al esquema
      UDM en Google Security Operations.
    destination: Google SecOps
    pack: '[Google SecOps - Fortinet Firewall](/observability_pipelines/packs/google_secops_fortinet_firewall/)'
    source: Fortinet
  - description: Este paquete reasigna los registros de PAN-OS al esquema UDM en Google
      Security Operations.
    destination: Google SecOps
    pack: '[Google SecOps - Palo Alto Firewall](/observability_pipelines/packs/google_secops_palo_alto_firewall/)'
    source: Palo Alto
  - description: Este paquete asigna los eventos de seguridad de Windows al esquema
      UDM en Google Security Operations.
    destination: Google SecOps
    pack: '[Google SecOps - Windows Event Log](/observability_pipelines/packs/google_secops_windows_event_log/)'
    source: Windows
  - description: Los registros de HAProxy Ingress graban cómo se enruta y se sirve
      el tráfico de entrada de Kubernetes.
    destination: Any destination
    pack: '[HAProxy Ingress](/observability_pipelines/packs/haproxy_ingress/)'
    source: HAProxy
  - description: El syslog de Infoblox NIOS captura la actividad de DNS, DHCP, auditoría
      y CEF de los dispositivos.
    destination: Any destination
    pack: '[Infoblox](/observability_pipelines/packs/infoblox/)'
    source: Infoblox
  - description: Los registros de Istio Proxy capturan el tráfico entrante y saliente
      gestionado por Envoy.
    destination: Any destination
    pack: '[Istio Proxy](/observability_pipelines/packs/istio_proxy/)'
    source: Istio
  - description: El firewall Juniper SRX registra datos de sesiones de red.
    destination: Any destination
    pack: '[Juniper SRX Firewall Traffic Logs](/observability_pipelines/packs/juniper_srx_traffic/)'
    source: Juniper
  - description: Este paquete conserva solo los errores y advertencias de kube-proxy,
      descartando el ruido rutinario de sincronización de iptables que se genera en
      cada ciclo.
    destination: Any destination
    pack: '[Kube Proxy](/observability_pipelines/packs/kube_proxy/)'
    source: Kubernetes
  - description: Este paquete realiza el parseo del registro de texto de depuración
      clásico del servidor DNS de Windows (dns.log) y decodifica los nombres de consulta
      y los códigos de respuesta.
    destination: Any destination
    pack: '[Microsoft DNS](/observability_pipelines/packs/microsoft_dns/)'
    source: Microsoft
  - description: Este paquete etiqueta los registros de AWS WAF con tácticas y técnicas
      de MITRE ATT&CK.
    destination: Any destination
    pack: '[MITRE ATT&CK AWS WAF Enrichment](/observability_pipelines/packs/mitre_attack_aws_waf_enrichment/)'
    source: AWS
  - description: Este paquete etiqueta los registros de CloudTrail con tácticas y
      técnicas de MITRE ATT&CK.
    destination: Any destination
    pack: '[MITRE ATT&CK CloudTrail Enrichment](/observability_pipelines/packs/mitre_attack_cloudtrail_enrichment/)'
    source: AWS
  - description: Este paquete etiqueta los registros de FortiGate con tácticas y técnicas
      de MITRE ATT&CK.
    destination: Any destination
    pack: '[MITRE ATT&CK FortiGate Enrichment](/observability_pipelines/packs/mitre_attack_fortigate_enrichment/)'
    source: Fortinet
  - description: Este paquete etiqueta los registros de Okta con tácticas y técnicas
      de MITRE ATT&CK.
    destination: Any destination
    pack: '[MITRE ATT&CK Okta Enrichment](/observability_pipelines/packs/mitre_attack_okta_enrichment/)'
    source: Okta
  - description: Este paquete etiqueta los registros de Palo Alto con tácticas y técnicas
      de MITRE ATT&CK.
    destination: Any destination
    pack: '[MITRE ATT&CK Palo Alto Enrichment](/observability_pipelines/packs/mitre_attack_palo_alto_enrichment/)'
    source: Palo Alto
  - description: Este paquete etiqueta los registros de eventos de Windows con tácticas
      y técnicas de MITRE ATT&CK.
    destination: Any destination
    pack: '[MITRE ATT&CK Windows Enrichment](/observability_pipelines/packs/mitre_attack_windows_enrichment/)'
    source: Windows
  - description: Los registros de Netskope capturan el uso de aplicaciones en la nube,
      las políticas y los eventos de seguridad.
    destination: Any destination
    pack: '[Netskope](/observability_pipelines/packs/netskope/)'
    source: Netskope
  - description: Los registros de NGINX graban las solicitudes de los clientes, las
      respuestas y los errores del servidor web.
    destination: Any destination
    pack: '[NGINX](/observability_pipelines/packs/nginx/)'
    source: NGINX
  - description: Los registros de Okta muestran la autenticación, la actividad del
      usuario y los eventos de política.
    destination: Any destination
    pack: '[Okta](/observability_pipelines/packs/okta/)'
    source: Okta
  - description: Este paquete marca inicios de sesión fallidos, nuevas claves de API
      y cambios de privilegios de los registros de auditoría de la organización de
      OpenAI.
    destination: Any destination
    pack: '[OpenAI - Audit Logs](/observability_pipelines/packs/openai_audit_logs/)'
    source: OpenAI
  - description: Los registros OTLP/JSON anidan eventos bajo las matrices resourceLogs,
      scopeLogs y logRecords, con tres niveles de profundidad por carga útil.
    destination: Any destination
    pack: '[OpenTelemetry Logs](/observability_pipelines/packs/opentelemetry_logs/)'
    source: OpenTelemetry
  - description: Este paquete normaliza los hallazgos en la nube de Orca Security
      para el enrutamiento a SIEM y lagos de datos.
    destination: Any destination
    pack: '[Orca Security](/observability_pipelines/packs/orca_security/)'
    source: Orca Security
  - description: Las alertas de Cortex XDR incluyen gravedad, mapeo de MITRE ATT&CK
      y contexto de fuente/destino.
    destination: Any destination
    pack: '[Palo Alto Cortex](/observability_pipelines/packs/palo_alto_cortex/)'
    source: Palo Alto
  - description: Los registros del firewall de Palo Alto capturan tráfico, amenazas
      y eventos del sistema.
    destination: Any destination
    pack: '[Palo Alto Firewall](/observability_pipelines/packs/palo_alto_firewall/)'
    source: Palo Alto
  - description: Este paquete mapea los registros de PAN-OS al esquema CommonSecurityLog
      en Microsoft Sentinel.
    destination: Microsoft Sentinel
    pack: '[Palo Alto Networks - Microsoft Sentinel](/observability_pipelines/packs/palo_alto_microsoft_sentinel/)'
    source: Palo Alto
  - description: Este paquete reasigna los registros de PAN-OS al esquema JSON plano
      de Cortex XSIAM.
    destination: Cortex XSIAM
    pack: '[Palo Alto Networks - XSIAM](/observability_pipelines/packs/palo_alto_xsiam/)'
    source: Palo Alto
  - description: Los registros de Proofpoint Email Security capturan amenazas de correo
      electrónico, phishing y detecciones de malware.
    destination: Any destination
    pack: '[Proofpoint Email Security](/observability_pipelines/packs/proofpoint_email_security/)'
    source: Proofpoint
  - description: Este paquete muestra detecciones de vulnerabilidades de Qualys nuevas,
      confirmadas y reabiertas, descartando el ruido de baja gravedad.
    destination: Any destination
    pack: '[Qualys Detections](/observability_pipelines/packs/qualys_detections/)'
    source: Qualys
  - description: SentinelOne Cloud Funnel transmite eventos de EDR y Deep Visibility
      como JSON al almacenamiento en la nube.
    destination: Any destination
    pack: '[SentinelOne Cloud Funnel EDR](/observability_pipelines/packs/sentinel_one/)'
    source: SentinelOne
  - description: Este paquete analiza syslog genérico RFC 3164/5424 con mapeo de gravedad
      y una métrica de volumen de registros.
    destination: Any destination
    pack: '[Syslog](/observability_pipelines/packs/syslog/)'
    source: Syslog
  - description: El registro analítico del servidor DNS de Windows cubre consultas,
      transferencias de zona y actualizaciones dinámicas.
    destination: Any destination
    pack: '[Windows DNS Log](/observability_pipelines/packs/windows_dns_log/)'
    source: Windows
  - description: 'Este paquete marca eventos de alto riesgo del Registro de Auditoría
      Unificado de Microsoft 365 (M365): reglas de reenvío de correo, delegación y
      cambios de roles.'
    destination: Any destination
    pack: '[Windows Office 365](/observability_pipelines/packs/windows_office_365/)'
    source: Microsoft
  - description: Los registros de eventos de Windows capturan la actividad del sistema,
      de las aplicaciones y de seguridad de los hosts de Windows.
    destination: Any destination
    pack: '[Windows XML](/observability_pipelines/packs/windows_xml/)'
    source: Windows
  - description: El registro de eventos de Windows captura eventos de autenticación,
      creación de procesos y gestión de cuentas.
    destination: Any destination
    pack: '[WinEventLog](/observability_pipelines/packs/wineventlog/)'
    source: Windows
  - description: Los registros DNS de ZScaler Internet Access (ZIA) capturan la actividad
      DNS y las acciones de política de toda la organización.
    destination: Any destination
    pack: '[ZScaler ZIA DNS](/observability_pipelines/packs/zscaler_zia_dns/)'
    source: Zscaler
  - description: Los registros del firewall de Zscaler Internet Access (ZIA) muestran
      el tráfico de red y los eventos de seguridad.
    destination: Any destination
    pack: '[Zscaler ZIA Firewall](/observability_pipelines/packs/zscaler_zia_firewall/)'
    source: Zscaler
  - description: Los registros del túnel de Zscaler Internet Access (ZIA) muestran
      el estado del túnel, el tráfico y los eventos clave.
    destination: Any destination
    pack: '[Zscaler ZIA Tunnel](/observability_pipelines/packs/zscaler_zia_tunnel/)'
    source: Zscaler
  - description: Los registros web de Zscaler Internet Access (ZIA) capturan la actividad
      web del usuario y las acciones de seguridad.
    destination: Any destination
    pack: '[Zscaler ZIA Web Logs](/observability_pipelines/packs/zscaler_zia_web_logs/)'
    source: Zscaler
  - description: Zscaler Private Access captura el acceso a aplicaciones privadas,
      sesiones y conexiones.
    destination: Any destination
    pack: '[Zscaler ZPA](/observability_pipelines/packs/zscaler_zpa/)'
    source: Zscaler
  headers:
  - id: pack
    name: Pack
  - filter_by: true
    id: source
    name: Fuente
  - filter_by: true
    id: destination
    name: Destino
  - id: description
    name: Descripción
title: Packs
---
## Descripción general {#overview}

{{< img src="observability_pipelines/packs/packs.png" alt="La sección de packs de Observability Pipelines" style="width:100%;" >}}

Al configurar una canalización para enviar registros desde una fuente específica a Observability Pipelines, a menudo necesita decidir cómo procesar y administrar esos registros.

Pueden surgir preguntas como las siguientes:

- ¿Qué registros de esta fuente son importantes?
- ¿Qué registros se pueden descartar de forma segura?
- ¿Se deben muestrear los registros repetitivos?
- ¿Qué campos se deben someter a parseo o formatear para el destino?

Tomar estas decisiones generalmente requiere coordinación entre varios equipos y un conocimiento detallado de cada fuente de registros.

Los Packs de Observability Pipelines proporcionan configuraciones predefinidas para ayudarle a tomar estas decisiones de forma rápida y coherente. Los Packs aplican las mejores prácticas recomendadas por Datadog para fuentes de registros específicas como Akamai, AWS CloudTrail, Cloudflare, Fastly, Palo Alto Firewall y Zscaler.

**Nota**: Los Packs no están disponibles para [processors por fuente y compartidos][4].

### ¿Qué Packs hacen {#what-packs-do}

Cada Pack incluye configuraciones específicas de la fuente que definen:

- **Campos que se pueden eliminar de forma segura** para reducir el tamaño de la carga útil
- **Registros que se pueden descartar**, como eventos duplicados o comprobaciones de estado
- **Registros que se deben conservar o someter a parseo**, como errores o detecciones de seguridad
- **Reglas de formato y normalización** para alinear registros entre diferentes destinos y entornos

Al usar Packs, puede aplicar lógica de parseo, filtrado y enrutamiento consistente para cada fuente de registros sin crear configuraciones manualmente.

### Por qué usar Packs {#why-use-packs}

Los Packs ayudan a los equipos a:

- **Reducir el volumen de ingesta y los costos** mediante el filtrado o muestreo de eventos repetitivos de bajo valor
- **Mantener la consistencia** en el parseo y el mapeo de campos entre entornos y destinos
- **Acelerar la configuración** aplicando configuraciones listas para usar para fuentes comunes

## Configuración {#setup}

Para configurar packs:

1. Navegue a la página [Pipelines][1].
1. Haga clic en {{< ui >}}Packs{{< /ui >}}.
1. Haga clic en el pack que desea configurar.
1. Puede crear una nueva pipeline a partir del pack o agregar el pack a una pipeline existente.
    - Si hizo clic en {{< ui >}}Add to New Pipeline{{< /ui >}}, en la nueva pipeline que se creó:
        - Haga clic en el grupo de procesadores que se agregó para ver los procesadores individuales que añadió el pack y editarlos según sea necesario. Consulte [Processors][2] para obtener más información.
        - Consulte [Set Up Pipelines][3] para obtener información sobre cómo configurar el resto de la pipeline.
    - Si hizo clic en {{< ui >}}Add to Existing Pipeline{{< /ui >}}:
        1. Seleccione la pipeline a la que desea agregar el pack.
        1. Haga clic en {{< ui >}}Add to Existing Pipeline{{< /ui >}}.
            1. El pack se agrega al último grupo de procesadores de su pipeline.
            1. Haga clic en el grupo para revisar los procesadores individuales y editarlos según sea necesario. Consulte [Processors][2] para obtener más información.

## Packs disponibles {#available-packs}

Busque o filtre la tabla por fuente o destino. Seleccione un nombre de pack para ver los detalles.

{{< multifilter-search >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /es/observability_pipelines/processors/
[3]: /es/observability_pipelines/configuration/set_up_pipelines/
[4]: /es/observability_pipelines/processors/#per-source-and-shared-processors