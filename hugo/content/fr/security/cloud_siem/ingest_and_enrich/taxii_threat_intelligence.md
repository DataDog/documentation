---
description: Connectez Cloud SIEM aux serveurs TAXII 2.1 afin que Datadog interroge
  vos collections de renseignements sur les menaces selon un planning et utilise leurs
  indicateurs pour enrichir vos logs.
disable_toc: false
further_reading:
- link: /security/cloud_siem/ingest_and_enrich/threat_intelligence/
  tag: Documentation
  text: Apportez vos propres renseignements sur les menaces à Cloud SIEM
- link: /security/cloud_siem/ingest_and_enrich/stix_threat_intelligence/
  tag: Documentation
  text: Ingérez des renseignements sur les menaces STIX
- link: /security/cloud_siem/triage_and_investigate/ioc_explorer/
  tag: Documentation
  text: Enquêtez sur les indicateurs avec l'IOC Explorer
title: Ingérer des renseignements sur les menaces TAXII
---
## Présentation {#overview}

Si votre fournisseur de renseignements sur les menaces ou votre plateforme de renseignement sur les menaces (TIP) publie des indicateurs via un serveur [TAXII 2.1][1], vous pouvez connecter Cloud SIEM directement à ce serveur. Datadog interroge les collections que vous choisissez selon un planning et utilise leurs indicateurs pour [enrichir vos logs][2].

Les certificats clients (mTLS), les jetons bearer et OAuth ne sont pas pris en charge ; un serveur TAXII doit utiliser l'authentification de base ou aucune authentification.

Pour envoyer des indicateurs à partir de vos propres scripts ou tâches, consultez [Ingérer des renseignements sur les menaces STIX][3].

## Fonctionnement {#how-it-works}

Un serveur TAXII héberge une ou plusieurs collections, dont chacune est un flux d'objets STIX 2.1. Après avoir ajouté un serveur et ses collections :

1. Datadog interroge chaque collection dont l'interrogation est activée, à l'intervalle que vous définissez pour cette collection, et récupère les nouveaux objets de manière incrémentielle.
2. Datadog utilise les indicateurs de la collection pour enrichir les logs tant que l'interrogation est activée.

Une collection comportant un grand nombre d'objets en attente peut nécessiter plusieurs cycles d'interrogation pour terminer sa première synchronisation. L'enrichissement s'applique aux logs que Cloud SIEM reçoit une fois que les indicateurs sont disponibles.

Chaque organisation peut avoir jusqu'à 20 collections avec interrogation activée simultanément. Vous pouvez toujours ajouter d'autres collections au-delà de cette limite, mais vous devez laisser l'interrogation planifiée désactivée pour celles-ci. L'activation de l'interrogation sur une collection après avoir atteint la limite renvoie une erreur, et l'interrogation de cette collection reste désactivée jusqu'à ce que vous désactiviez l'interrogation sur une autre.

### Gestion des indicateurs {#indicator-handling}

| Type d'indicateur | Objet de motif STIX |
|---|---|
| Adresse IP | `ipv4-addr`, `ipv6-addr` |
| Domaine | `domain-name` |
| Hachage de fichier SHA-256 | `file:hashes.'SHA-256'` |

Datadog ignore les autres types d'indicateurs. Datadog extrait les valeurs exactes des comparaisons `=` et `IN` dans le motif STIX, et accepte également les expressions `OR`, en important chaque valeur comme un indicateur distinct. `AND` entre des expressions entre crochets, la négation, les plages, la correspondance par caractères génériques, la correspondance par expression régulière, les relations de sous-réseau, les vérifications d'existence, les qualificateurs temporels et `FOLLOWEDBY` ne sont pas pris en charge. Datadog ignore tous les indicateurs dont les motifs contiennent des expressions non prises en charge.

Le champ optionnel `valid_until` définit une expiration pour l'indicateur, et Datadog supprime l'indicateur après ce délai. Un indicateur publié sans `valid_until` n'expire pas automatiquement.

Un indicateur publié avec `"revoked": true` est supprimé du tableau de référence.

## Prérequis {#prerequisites}

- Cloud SIEM est activé pour votre organisation
- L'une des [autorisations][5] suivantes, ou les deux :
  - Integrations Read pour afficher les serveurs et collections TAXII
  - Integrations Manage pour les ajouter, les modifier ou les supprimer
- Depuis votre TIP : l'URL racine de l'API du serveur, les identifiants si le serveur en requiert, et l'UUID de chaque collection que vous souhaitez ingérer

## Ajouter un serveur TAXII {#add-a-taxii-server}

<div class="alert alert-info">
<ul>
<li>Vérifiez le nom du serveur, l'URL racine de l'API et la méthode d'authentification avant de l'enregistrer. Vous ne pourrez plus les modifier après l'enregistrement.</li>
<li>Les identifiants stockés ne sont pas visibles, mais vous pouvez les remplacer ultérieurement. Consultez <a href="#replace-credentials">Remplacer les identifiants</a>.</li>
<li>Datadog valide l'URL racine de l'API et les identifiants lors de l'interrogation de la première collection activée, et non lors de l'enregistrement du serveur.</li>
</ul>
</div>

1. Dans Datadog, accédez à {{< ui >}}Integrations{{< /ui >}} et ouvrez la tuile {{< ui >}}TAXII{{< /ui >}}.
1. Cliquez sur {{< ui >}}Configure{{< /ui >}}, puis cliquez sur {{< ui >}}New{{< /ui >}}.
1. Saisissez un {{< ui >}}Name{{< /ui >}} pour le serveur ; par exemple, `Production threat intelligence`.
1. Saisissez le {{< ui >}}TAXII API root URL{{< /ui >}} ; par exemple, `https://taxii.example.com/api/taxii2/`. L'URL doit utiliser HTTPS.
1. Sous {{< ui >}}Authentication{{< /ui >}}, sélectionnez {{< ui >}}Basic authentication{{< /ui >}} ou {{< ui >}}None{{< /ui >}}. Pour l'authentification de base, saisissez le {{< ui >}}Username or API token{{< /ui >}} et le {{< ui >}}Password{{< /ui >}} fournis par votre fournisseur. Si votre fournisseur émet un jeton d'API unique, saisissez-le dans {{< ui >}}Password{{< /ui >}}.
1. Cliquez sur {{< ui >}}Save{{< /ui >}}.

## Ajouter une collection {#add-a-collection}

1. Accédez à {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}TAXII{{< /ui >}} > {{< ui >}}Configure{{< /ui >}}, sélectionnez le serveur dans la liste {{< ui >}}TAXII servers{{< /ui >}}, puis cliquez sur {{< ui >}}Add Collection{{< /ui >}}.
1. Saisissez le {{< ui >}}Collection UUID{{< /ui >}} et un {{< ui >}}Display name{{< /ui >}}. Datadog ne détecte pas automatiquement les collections d'un serveur, vous devez donc obtenir l'UUID auprès de votre fournisseur.
1. Définissez la {{< ui >}}Initial lookback (days){{< /ui >}}. La valeur par défaut est de 30 jours. La période de rétrospection est basée sur le moment où les objets ont été ajoutés à la collection, et vous ne pourrez pas la modifier ultérieurement.
1. Sélectionnez une {{< ui >}}Polling interval{{< /ui >}} : 30 minutes, 1 heure (par défaut), 6 heures ou 24 heures.
1. Laissez {{< ui >}}Enable scheduled polling{{< /ui >}} sélectionné pour commencer l'ingestion immédiatement.
1. Cliquez sur {{< ui >}}Add Collection{{< /ui >}}.

## État de la collection {#collection-status}

Datadog affiche l'état de chaque collection dans le tableau {{< ui >}}Collections{{< /ui >}} sur la page du serveur ({{< ui >}}Integrations{{< /ui >}} > {{< ui >}}TAXII{{< /ui >}} > {{< ui >}}Configure{{< /ui >}}, puis sélectionnez le serveur).

| Statut | Signification |
|---|---|
| {{< ui >}}Healthy{{< /ui >}} | La dernière interrogation a réussi. |
| {{< ui >}}Pending{{< /ui >}} | L'interrogation est activée, mais aucune interrogation n'est encore terminée. |
| {{< ui >}}Error{{< /ui >}} | La dernière interrogation a échoué, ou aucune interrogation n'a réussi dans un délai correspondant au double de l'intervalle d'interrogation. |
| {{< ui >}}Not polling{{< /ui >}} | L'interrogation est désactivée. |
| {{< ui >}}Enabling{{< /ui >}}, {{< ui >}}Disabling{{< /ui >}} | Une modification de l'interrogation est en cours d'application. |
| {{< ui >}}Deleting{{< /ui >}} | La collection et ses indicateurs sont en cours de suppression. |
| {{< ui >}}Delete failed{{< /ui >}} | La suppression ne s'est pas terminée. Supprimez à nouveau la collection pour réessayer. |

Un serveur est {{< ui >}}Healthy{{< /ui >}} lorsqu'au moins l'une de ses collections est saine, {{< ui >}}Error{{< /ui >}} lorsqu'aucune n'est saine et qu'au moins l'une d'entre elles présente une erreur, et {{< ui >}}Pending{{< /ui >}} dans le cas contraire.

## Désactiver ou activer l'interrogation {#disable-or-enable-polling}

Sur la page du serveur ({{< ui >}}Integrations{{< /ui >}} > {{< ui >}}TAXII{{< /ui >}} > {{< ui >}}Configure{{< /ui >}}), utilisez le bouton bascule dans la colonne {{< ui >}}Poll{{< /ui >}} du tableau {{< ui >}}Collections{{< /ui >}} pour désactiver ou activer l'interrogation.
- La désactivation arrête l'interrogation et retire les indicateurs de la collection de l'enrichissement Cloud SIEM, sans les supprimer.
- L'activation reprend l'interrogation et restaure l'enrichissement. Les collections activées sont comptabilisées dans la limite de 20.

## Remplacer les identifiants {#replace-credentials}

Pour les serveurs qui utilisent l'authentification de base :
1. Accédez à {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}TAXII{{< /ui >}} > {{< ui >}}Configure{{< /ui >}}, sélectionnez le serveur, puis cliquez sur {{< ui >}}Replace Credentials{{< /ui >}}.
1. Saisissez le nouveau nom d'utilisateur et le nouveau mot de passe en entier.
1. Cliquez sur {{< ui >}}Save{{< /ui >}}.

Les nouveaux identifiants s'appliquent dès la prochaine interrogation. S'ils sont invalides, les collections du serveur affichent {{< ui >}}Error{{< /ui >}}.

## Supprimer une collection ou un serveur {#delete-a-collection-or-server}

Sur la page du serveur ({{< ui >}}Integrations{{< /ui >}} > {{< ui >}}TAXII{{< /ui >}} > {{< ui >}}Configure{{< /ui >}}, puis sélectionnez le serveur), vous pouvez supprimer une collection ou le serveur entier :

- {{< ui >}}Delete Collection{{< /ui >}}, sous la ligne de la collection dans le tableau {{< ui >}}Collections{{< /ui >}}, arrête l'interrogation, supprime les indicateurs de la collection et arrête l'enrichissement. Les autres collections du serveur ne sont pas affectées.
- {{< ui >}}Delete TAXII Server{{< /ui >}}, en haut de la page, supprime toutes les collections du serveur et leurs indicateurs, puis le serveur et ses identifiants.

Pour arrêter l'enrichissement mais conserver les indicateurs, [désactivez l'interrogation](#disable-or-enable-polling) à la place.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.oasis-open.org/cti/taxii/v2.1/taxii-v2.1.html
[2]: /fr/security/cloud_siem/ingest_and_enrich/threat_intelligence/
[3]: /fr/security/cloud_siem/ingest_and_enrich/stix_threat_intelligence/
[5]: /fr/account_management/rbac/permissions/#integrations