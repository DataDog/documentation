---
description: Configurez Bits Security Analyst, choisissez les règles sur lesquelles
  il enquête, connectez des sources et services tiers pour les actions d'atténuation
  et configurez la prise de contact avec les utilisateurs.
title: Configurer Bits Security Analyst
---
Utilisez les paramètres de cette page pour :

- Activer Bits Security Analyst et choisir les signaux sur lesquels il enquête.
- Connecter des sources tierces afin que Bits puisse interroger des données qui ne se trouvent pas dans Datadog.
- Connecter les services dont Bits a besoin pour exécuter des actions d'atténuation.
- Configurer la prise de contact avec les utilisateurs.

## Prérequis {#prerequisites}

- Votre organisation doit utiliser une version non héritée de Cloud SIEM. Si vous avez besoin d'aide, contactez l'[assistance Datadog][2].
- Pour configurer Bits Security Analyst, vous avez besoin de la [permission][10] **Bits Security Analyst Config Write**.

## Activer Bits Security Analyst {#enable-bits-security-analyst}

Lorsque vous activez Bits Security Analyst, Datadog vérifie lesquelles de vos règles, y compris les règles personnalisées, sont [éligibles](#rule-eligibility) à une enquête. Par défaut, Bits enquête de manière autonome sur les signaux de gravité moyenne et supérieure provenant de toutes les règles éligibles.

1. Dans Datadog, accédez à **Security** > **Settings** > **Bits Security Analyst** > [**Analyst Configuration**][1].
1. Activez le commutateur **Enable Bits Security Analyst**. Des paramètres supplémentaires s'affichent.
1. (Facultatif) Modifiez les règles et les niveaux de gravité sur lesquels Bits enquête. Par défaut, Bits enquête sur les signaux de gravité moyenne et supérieure. Il existe deux façons de modifier cela :
   - Cliquez sur **Rule Settings** pour configurer les enquêtes pour des règles individuelles. Vous pouvez modifier la gravité minimale des signaux à enquêter, et activer ou désactiver des règles individuelles pour l'enquête.
   - Cliquez sur **Query Filter** pour rédiger un filtre de requête de signal, afin que Bits n'enquête que sur les signaux correspondant à votre filtre.
1. Si l'une de vos sources de logs nécessite des identifiants, [connectez des sources tierces](#connect-third-party-sources).

## Éligibilité des règles {#rule-eligibility}

Toutes les règles de détection pour les [sources prises en charge](#supported-sources) sont éligibles à Bits Security Analyst par défaut. Cela inclut à la fois les règles prêtes à l'emploi et vos règles personnalisées, et s'applique aux nouvelles règles que vous créerez ultérieurement. Une règle éligible est une règle que vous pouvez activer pour les investigations Bits dans **Rule Settings**.

Une règle est éligible lorsque :

- Elle est activée dans Cloud SIEM et n'est pas obsolète.
- Sa source fait partie des [sources prises en charge](#supported-sources).

Les règles sur des sources qui ne figurent pas dans la liste des sources prises en charge ne sont pas éligibles. Dans de rares cas, une règle pour une source prise en charge est également inéligible, par exemple parce que l'investigation nécessite une télémétrie supplémentaire hors SIEM. Pour afficher les règles inéligibles, accédez à [**Analyst Configuration**][1], puis activez **Show currently ineligible rules**.

Si vous avez une question concernant une règle qui n'est pas éligible, contactez le [support Datadog][2].

{{% collapse-content title="Sources prises en charge" level="h3" expanded=false id="supported-sources" %}}

Bits Security Analyst dispose de capacités d'investigation dédiées pour les sources de logs de sécurité suivantes :

- 1Password
- Abnormal Security
- Airtable (Crest Data Systems)
- Amazon ELB
- Amazon FSx
- Amazon GuardDuty, dont les [types de résultats][3] pris en charge couvrent :
  - Identifiants IAM anormaux et compromis
  - Exfiltration et utilisation abusive d'identifiants EC2 et de ressources
  - Modifications de la journalisation Bedrock, invocation anormale de modèles, récolte de coûts et injection directe de requêtes
  - Séquences d'attaque de clusters EKS et ECS compromis
  - Accès aux identifiants Kubernetes, comportement anormal, exécution, élévation de privilèges, persistance, modifications de politiques et appelants malveillants
  - Comportement anormal de S3, exposition de données, appelants malveillants et activité de test d'intrusion
  - Évasion de défense CloudTrail ou S3
  - Séquences d'attaque corrélant la compromission des identifiants IAM et des données S3
- Apache
- Asana
- Atlassian Event Logs
- Auth0
- AWS CloudTrail
- Azure
- Check Point Harmony Email & Collaboration
- Cisco Duo
- Cisco Umbrella DNS
- Claude Compliance Logs
- Cloudflare
- Confluence Audit Records
- CrowdStrike
- Datadog Audit Trail
- Datadog Code Security
- Datadog Supply Chain Firewall
- Delinea Privilege Manager
- DNSFilter
- Hameçonnage par e-mail
- Fastly
- Forcepoint Secure Web Gateway
- Forcepoint Security Service Edge
- GCP
- GitHub
- GitLab
- Google Workspace
- GuardDog
- HashiCorp Vault
- iboss
- IIS
- Jira Audit Records
- JumpCloud
- Keeper
- Keycloak
- Kubernetes
- LastPass
- Linux Audit Logs
- Microsoft 365
- Microsoft Defender for Endpoint
- Microsoft Entra ID
- MySQL
- Netskope
- NGINX
- NGINX Ingress Controller
- Okta
- OneLogin
- Oracle Cloud Infrastructure
- Oracle Fusion
- OSSEC Security
- Palo Alto Networks Firewall
- PingFederate
- PingOne
- PostgreSQL
- Salesforce
- SentinelOne
- Slack
- Snowflake
- Suricata
- Symantec VIP
- Tailscale
- Trellix Endpoint Security
- Twilio
- Twistlock
- Windows
- Workday
- Zeek
- Zendesk
- Zoom
- Zscaler

{{% /collapse-content %}}

## Connecter des sources tierces {#connect-third-party-sources}

Certaines sources nécessitent des identifiants afin que Bits puisse effectuer des requêtes sur des données qui ne se trouvent pas dans Datadog lors des investigations, ou exécuter des actions d'atténuation. Vous gérez l'ensemble d'entre elles sur la page **Integrations** : accédez à **Security** > **Settings** > **Bits Security Analyst** > **[Integrations][5]**.

La page comporte deux parties :

- **Available integrations** : intégrations conçues pour Bits Security Analyst, telles que Microsoft Defender for Endpoint. Cliquez sur **Connect** sur une tuile pour la configurer.
- **Integration Connections** : sources qui utilisent des identifiants stockés dans Actions Catalog. Chaque source est étiquetée avec l'usage de ses identifiants :
  - **Required for Investigations** : Bits a besoin de ces identifiants pour enquêter sur les signaux provenant de cette source.
  - **Optional for Investigations** : Bits peut enquêter sans ces identifiants, mais les utilise pour enrichir les enquêtes.
  - **Mitigation Actions** : Bits utilise ces identifiants pour [exécuter des actions d'atténuation](#connect-services-for-mitigation-actions).

  Cliquez sur une étiquette en haut de la liste pour filtrer par celle-ci.

### Ajouter des identifiants pour une source {#add-credentials-for-a-source}

1. Sur la page **Integrations**, sous **Integration Connections**, recherchez votre source.
1. Cliquez sur **Add credentials**, ou **Edit credentials** si la source possède déjà une connexion.
1. Dans la fenêtre **Select or Add Connection**, sélectionnez une [connexion existante][4] dans Actions Catalog ou ajoutez-en une nouvelle. Datadog stocke et restreint de manière sécurisée toutes les informations d'identification à l'aide d'Actions Catalog.

Certaines sources nécessitent une configuration supplémentaire pour créer la connexion. Suivez les instructions pour votre source.

{{% collapse-content title="CrowdStrike" level="h4" expanded=false id="crowdstrike" %}}

1. Dans CrowdStrike, accédez à **Support and resources**, puis cliquez sur **API clients and keys**.
1. Cliquez sur **Create API client**.
1. Sélectionnez les périmètres pour le client API :
   - Définissez tous les périmètres sur **Read Only**, à l'exception de **NGSIEM**.
   - Définissez le périmètre **NGSIEM** sur **Read and Write**. L'interrogation de NGSIEM nécessite des requêtes POST, que CrowdStrike classe comme une action d'écriture.
1. Une fois le client API créé, enregistrez en toute sécurité le **Client ID**, le **Secret** et la **Base URL**. Le secret ne s'affiche qu'une seule fois et l'URL de base doit correspondre à votre région CrowdStrike.
1. Dans Datadog, dans la fenêtre **Select or Add Connection**, sélectionnez **New Connection** dans la liste déroulante, puis cliquez sur la vignette **HTTP**.
1. Ajoutez les informations suivantes :
   - Dans le champ **Base URL**, saisissez votre URL de gestion CrowdStrike.
   - Pour **Authentication Type**, sélectionnez **2 Step Auth**.
1. Sous **Query your access token** :
   - Pour **Secret Type**, sélectionnez **Token Auth**, puis ajoutez deux jetons :

     | Nom du jeton | Valeur du jeton                |
     | ---------- | -------------------------- |
     | `secret`   | Votre secret CrowdStrike    |
     | `clientid` | Votre identifiant client CrowdStrike |

   - Dans le champ **Request URL**, saisissez `{your_base_url}/oauth2/token` (par exemple, `https://api.crowdstrike.com/oauth2/token`).
   - Dans le champ **Body**, ajoutez votre `client_id` et `client_secret`. Le type de contenu doit être `application/x-www-form-urlencoded`.
1. Sous **Get Access Token from Response** :
   - Définissez **Variable Path to Access Token** sur `body.access_token`.
   - Définissez **Refresh Interval** sur `1700`.
   - Sous **Request Headers**, ajoutez les deux en-têtes suivants :

     | Nom            | Valeur                    |
     | --------------- | ------------------------ |
     | `Authorization` | `Bearer {{accessToken}}` |
     | `Accept`        | `application/json`       |

1. Cliquez sur **Next, Confirm Access** pour vérifier votre connexion.

{{% /collapse-content %}}

{{% collapse-content title="SentinelOne" level="h4" expanded=false id="sentinelone" %}}

1. Dans SentinelOne, assurez-vous d'avoir l'autorisation de créer un jeton d'API. Créez un utilisateur de service API SentinelOne, puis attribuez le rôle **Viewer** à cet utilisateur.
1. Dans Datadog, dans la fenêtre **Select or Add Connection**, sélectionnez **New Connection** dans la liste déroulante, puis cliquez sur la vignette **HTTP**.
1. Ajoutez les informations suivantes :
   - Dans le champ **Description**, Datadog recommande d'ajouter la date d'expiration de votre jeton, afin de pouvoir le retrouver ultérieurement.
   - Dans le champ **Base URL**, saisissez l'URL de votre console de gestion SentinelOne.
   - Sous **Token Auth**, saisissez un nom pour votre jeton dans le champ **Token Name**, et votre jeton d'API dans le champ **Token Value**.
1. Sous l'onglet **Headers**, dans **Request Headers**, cliquez sur **Add a Header**. Ajoutez les deux en-têtes suivants :

   | Nom            | Valeur                     |
   | --------------- | ------------------------- |
   | `Authorization` | `Bearer {{ <TOKEN_NAME> }}` |
   | `Content-Type`  | `application/json`        |

   Remplacez `<TOKEN_NAME>` par le nom de jeton que vous avez saisi dans le champ **Token Name**, et conservez l'espace après `Bearer`. Par exemple, si le nom de votre jeton est `s1_token`, la valeur est `Bearer {{ s1_token }}`.
1. Cliquez sur **Next, Confirm Access** pour vérifier votre connexion.

{{% /collapse-content %}}

{{% collapse-content title="Microsoft Defender for Endpoint" level="h4" expanded=false id="microsoft-defender-for-endpoint" %}}

1. Dans le [centre d'administration Microsoft Entra][12], accédez à **Entra ID** > **App registrations**, puis sélectionnez **New registration**.
1. Sous **API permissions**, ajoutez l'API **Microsoft Graph** et accordez les autorisations _application_ suivantes :
   - `ThreatHunting.Read.All`
   - `SecurityAlert.Read.All`
   - `SecurityIncident.Read.All`
   - `DeviceManagementManagedDevices.Read.All`
   - `Device.Read.All`
   - `User.Read.All`
1. Accordez le consentement de l'administrateur pour les autorisations.
1. Sous **Certificates & secrets**, créez un secret client et enregistrez sa valeur de manière sécurisée. La valeur ne s'affiche qu'une seule fois.
1. Sur la page **Overview** de l'enregistrement de l'application, copiez l'**Directory (tenant) ID** et l'**Application (client) ID**.
1. Dans Datadog, sur la page **Integrations** de Bits Security Analyst, cliquez sur **Connect** sur la vignette **Microsoft Defender for Endpoint**, puis accédez à l'onglet **Configure**.
1. Ajoutez les informations suivantes :
   - Dans le champ **Account name**, saisissez un nom pour identifier ce compte dans Datadog.
   - Dans le champ **Microsoft Entra tenant ID**, saisissez votre ID de répertoire (locataire).
   - Dans le champ **Application (client) ID**, saisissez votre ID d'application (client).
   - Dans le champ **Client secret**, saisissez votre secret client.
   - (Facultatif) Dans le champ **Description of the account scope**, décrivez ce que couvre le compte, par exemple un locataire ou une unité commerciale.
1. Cliquez sur **Create Account**.

{{% /collapse-content %}}

## Connecter des services pour les actions d'atténuation {#connect-services-for-mitigation-actions}

Pour [exécuter des actions d'atténuation][6] à partir d'une investigation, Bits a besoin d'une connexion au service où l'action s'exécute. Bits utilise [Action Connections][4] dans Actions Catalog, afin que la même connexion puisse être réutilisée par Workflow Automation.

1. Sur la page **Integrations**, sous **Integration Connections**, cliquez sur l'étiquette **Mitigation Actions** pour afficher les sources qui prennent en charge les actions d'atténuation, telles qu'AWS, Azure, Cloudflare et CrowdStrike.
1. Cliquez sur **Add credentials**, ou **Edit credentials** si la source possède déjà une connexion.
1. Dans la fenêtre **Select or Add Connection**, sélectionnez une connexion existante ou créez-en une. Les identifiants de la connexion doivent disposer de l'autorisation nécessaire pour effectuer les actions que vous souhaitez que Bits exécute. Par exemple, pour permettre à Bits de suspendre un utilisateur, la connexion doit avoir l'autorisation de modifier le statut de l'utilisateur.

## Configurer la prise de contact avec les utilisateurs {#configure-user-outreach}

[La prise de contact avec les utilisateurs][7] permet à Bits de demander, via Slack, à la personne concernée par une investigation portant sur une activité suspecte si elle est à l'origine de cette activité. Vous choisissez si chaque prise de contact nécessite l'approbation d'un analyste ou si Bits peut l'envoyer de lui-même pour les détections auxquelles vous faites confiance.

### Prérequis {#user-outreach-prerequisites}

Les prises de contact avec les utilisateurs ne sont prises en charge que sur Slack. Avant de configurer cette fonctionnalité, installez l'[application Slack Datadog][8] dans votre espace de travail Slack.

### Configurer les prises de contact avec les utilisateurs {#set-up-user-outreach}

1. Dans Datadog, accédez à **Security** > **Settings** > **Bits Security Analyst** > **User Outreach**.
1. Sous **Outreach Mode**, sélectionnez un mode :
   - **Off** : Bits n'envoie aucune prise de contact, y compris celles lancées par un analyste.
   - **Manual** : Les analystes examinent et approuvent chaque prise de contact avant son envoi. Rien n'est envoyé sans un clic.
   - **Automated** : Bits envoie automatiquement une prise de contact pour chaque règle qu'il examine, à l'exception de celles que vous désactivez.
1. Sous **Allowed Email Domains**, saisissez un domaine, tel que `example.com`, et cliquez sur **Add Domain**. Répétez l'opération pour chaque domaine. Bits envoie uniquement des prises de contact aux personnes dont l'adresse e-mail appartient à l'un de ces domaines. Au moins un domaine est requis pour le mode **Automated**.
1. (Mode Automated uniquement) Sous **Automated Rules**, choisissez les règles pour lesquelles Bits envoie automatiquement des prises de contact. Par défaut, chaque règle Cloud SIEM et Workload Protection examinée par Bits est activée. Pour modifier cela :
   - Développez une source pour activer ou désactiver des règles individuelles. Utilisez le filtre **Rule Severity** ou le champ de recherche pour trouver une règle ou une source.
   - Cliquez sur **Bulk Toggle Rules** pour activer ou désactiver plusieurs règles à la fois.

   Les analystes peuvent toujours lancer une prise de contact manuellement sur n'importe quelle règle, y compris les règles que vous désactivez ici.

## Désactiver Bits Security Analyst {#disable-bits-security-analyst}

<div class="alert alert-warning">La désactivation de Bits Security Analyst réinitialise définitivement tous les paramètres de configuration.</div>

1. Dans Datadog, accédez à **Security** > **Settings** > **Bits Security Analyst** > [**Analyst Configuration**][1].
1. Faites défiler jusqu'en bas de la page. Sous **Disable Bits Security Analyst**, désactivez le commutateur **Enabled**.

[1]: https://app.datadoghq.com/security/configuration/bits-ai-security-analyst/analyst-configuration
[2]: /fr/help
[3]: https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_finding-types-active.html
[4]: /fr/actions/connections
[5]: https://app.datadoghq.com/security/configuration/bits-ai-security-analyst/integrations
[6]: /fr/bits_ai/bits_security_analyst/respond#run-mitigation-actions
[7]: /fr/bits_ai/bits_security_analyst/investigate_signals#user-outreach
[8]: /fr/integrations/slack/?tab=datadogforslack
[10]: /fr/account_management/rbac/permissions#cloud-security-platform
[12]: https://entra.microsoft.com