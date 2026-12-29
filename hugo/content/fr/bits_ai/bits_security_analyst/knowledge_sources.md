---
description: Donnez à Bits Security Analyst du contexte sur votre organisation, des
  situations spécifiques et la manière dont votre équipe gère les enquêtes.
further_reading:
- link: /bits_ai/bits_security_analyst/investigate_signals
  tag: Documentation
  text: Enquêter avec Bits Security Analyst
title: Sources de connaissances de Bits Security Analyst
---
## Présentation {#overview}

Les sources de connaissances fournissent à Bits Security Analyst un contexte qu'il ne peut pas déduire de vos logs, tel que vos règles d'autorisation, vos politiques, votre environnement et les procédures suivies par votre équipe. Bits applique ce contexte lors des enquêtes, afin que ses verdicts reflètent le fonctionnement de votre organisation.

## Ajouter des sources de connaissances {#add-knowledge-sources}

Pour gérer les sources de connaissances, accédez à **Security** > **Settings** > **Bits Security Analyst** > [**Knowledge Sources**][1]. Le contexte général de l'organisation et le contexte situationnel se trouvent dans l'onglet **Context**, et les compétences se trouvent dans l'onglet **Skills**.

### Types de connaissances {#types-of-knowledge}

| Type | S'applique à | Utiliser pour | Exemple |
| ---- | ---------- | ---------- | ------- |
| [Contexte général de l'organisation (bits.md)](#general-org-context-bitsmd) | Chaque enquête | Faits et règles permanents concernant votre organisation | « Datadog est une entreprise SaaS spécialisée dans l'observabilité et la Security, avec des bureaux à New York et à Paris. Les ingénieurs accèdent à la production via le VPN de l'entreprise. » |
| [Contexte situationnel](#situational-context) | Enquêtes où le fait est pertinent | Faits spécifiques, souvent temporaires | « L'équipe rouge effectue un test d'intrusion sur le compte AWS de staging jusqu'au 31 mars. » |
| [Compétences](#skills) | Enquêtes où la procédure est pertinente, éventuellement limitées par des tags de signal | Comment votre équipe enquête sur un type de signal | La procédure de votre équipe pour le tri d'un e-mail de phishing signalé. |

### Contexte général de l'organisation (bits.md) {#general-org-context-bitsmd}

Le contexte général de l'organisation correspond aux instructions au niveau de l'organisation que Bits applique à toutes les enquêtes. Le contexte général de l'organisation peut contenir jusqu'à 10 000 caractères. Si vous ajoutez des étapes d'enquête à partir de vos procédures opérationnelles normalisées (SOP) ou de vos playbooks et que vous approchez de la limite, ajoutez-les plutôt en tant que [compétences](#skills).

1. Sur la page [**Knowledge Sources**][1], accédez à l'onglet **Context** et recherchez **General Org Context (Bits.md)**.
1. Cliquez sur **Edit** pour rendre le champ modifiable, puis effectuez vos modifications.
1. Cliquez sur **Save**.

### Contexte situationnel {#situational-context}

Le contexte situationnel correspond à des faits spécifiques à l'enquête que Bits applique dans des situations précises. Chaque entrée peut contenir jusqu'à 1 000 caractères.

1. Sur la page [**Knowledge Sources**][1], accédez à l'onglet **Context** et cliquez sur **Create Context Entry**. Dans la fenêtre qui s'ouvre, saisissez :
   - **Title** : Un titre court pour votre entrée.
   - **Context description** : Les informations que vous souhaitez que Bits prenne en compte.
   - **Status** : Choisissez d'activer cet élément de contexte ou de l'enregistrer sans l'activer.
   - **Expiration date** (facultatif) : Une date à laquelle Bits cessera de prendre en compte cet élément de contexte.
1. Cliquez sur **Créer une entrée**.

### Skills {#skills}

Une compétence indique à Bits comment votre équipe enquête sur un type de signal, comme les procédures opérationnelles normalisées (SOP) et les playbooks que vos analystes suivent déjà. Bits prend en compte les compétences pertinentes lors d'une enquête pour décider ce qu'il faut vérifier. Chaque compétence peut contenir jusqu'à 30 000 caractères.

#### Ajouter une compétence {#add-a-skill}

1. Sur la page [**Knowledge Sources**][1], accédez à l'onglet **Skills** et cliquez sur **New Skill**.
1. Saisissez :
   - **Name** : Un nom court pour la compétence.
   - **Procedure** : Comment enquêter sur ce type de signal. Vous pouvez le coller dans la zone de texte ou l'importer à partir d'un fichier.
1. (Facultatif) Sous **Signal tags**, ajoutez des tags de clé et de valeur pour limiter les cas dans lesquels Bits peut prendre en compte cette compétence. Sélectionnez une **Key**, sélectionnez une **Value**, puis cliquez sur **Add Tag**. Par exemple, `source:cloudtrail` limite la compétence aux signaux CloudTrail.
   - Utilisez `*` comme valeur pour correspondre à toutes les valeurs d'une clé.
   - Vous pouvez ajouter jusqu'à 20 tags.
   - Sans tags, Bits peut prendre en compte la compétence pour n'importe quel signal.
1. Cliquez sur **Add Skill**.

**Import File** prend en charge les fichiers Markdown, PDF ou DOCX.

Pour désactiver une compétence sans la supprimer, utilisez son bouton bascule dans la colonne **Enabled**. Vous pouvez effectuer une recherche dans le tableau par nom de compétence ou par tag.

## Voir quand Bits utilise des connaissances dans une enquête {#view-when-bits-uses-knowledge-in-an-investigation}

Lorsque Bits applique un contexte situationnel ou des compétences à une enquête, ces éléments apparaissent dans une section **Organization context** en haut des **Investigative steps** de l'enquête.

Cliquez sur **See Details** pour une entrée afin d'afficher son contenu, l'identité de la personne qui l'a modifiée en dernier et la date de cette modification, ainsi que des liens vers :

- **Edit Context Entry** : Mettez à jour l'entrée directement depuis l'enquête.
- **View in Knowledge Sources** : Ouvre la page Knowledge Sources dans un nouvel onglet.

{{< img src="bits_ai/bits_security_analyst_knowledge_applied.png" alt="La section Organization context d'une enquête, qui répertorie une entrée de contexte situationnel et trois compétences appliquées pendant l'enquête" style="width:100%;" >}}

Les connaissances sur lesquelles Bits s'appuie pour parvenir à son verdict apparaissent également comme éléments de preuve clés dans la **Conclusion** de l'enquête.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/configuration/bits-ai-security-analyst/knowledge-sources