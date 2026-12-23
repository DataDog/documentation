---
description: Identifiez les bases de données, tableaux, colonnes et compartiments
  qui contiennent des données sensibles, puis examinez les règles qui ont détecté
  ces données.
disable_toc: false
further_reading:
- link: /security/data_security/
  tag: Documentation
  text: Présentation de Data Security
- link: /security/sensitive_data_scanner/scanning_rules/library_rules/
  tag: Documentation
  text: Règles de la bibliothèque Sensitive Data Scanner
title: Examiner les résultats de Data Security
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="Rejoignez la Preview !">}}
Data Security est en préversion. Pour demander l'accès, remplissez ce formulaire.
{{< /callout >}}

## Présentation {#overview}

Utilisez le [Data Security explorer][1] pour voir où se trouvent les données sensibles dans vos magasins de données Snowflake, PostgreSQL et Amazon S3. Commencez au niveau du compte, puis parcourez les bases de données, schémas, tableaux et colonnes (ou compartiments et fichiers) pour voir quelles règles ont détecté des données sensibles.

## Trouver des comptes avec des données sensibles {#find-accounts-with-sensitive-data}

Par défaut, l'explorateur trie les comptes par date de dernière analyse et affiche uniquement les comptes pour lesquels Data Security a trouvé des données sensibles. Désactivez {{< ui >}}Sensitive Data Only{{< /ui >}} pour afficher tous les comptes analysés, y compris ceux ne contenant aucune donnée sensible.

### Filtrer les découvertes {#filter-findings}

Utilisez la barre de recherche ou les facettes pour filtrer les résultats. La barre de recherche propose la saisie semi-automatique des noms et des valeurs de facettes. Les facettes disponibles incluent :

- Catégorie de données sensibles et règle correspondante
- Type de ressource : Snowflake, PostgreSQL ou Amazon S3
- Nom du compte

Pour filtrer directement à partir de la liste, cliquez sur un tag ou une catégorie sur une ligne et choisissez d'inclure ou d'exclure cette valeur.

## Explorer un compte {#explore-an-account}

Cliquez sur un compte pour inspecter ses ressources. L'arborescence sur la gauche affiche les bases de données, schémas et tableaux (ou compartiments et dossiers) du compte et met en évidence les ressources contenant des données sensibles. Cliquez sur un dossier pour filtrer la liste, ou cliquez sur un tableau ou un fichier pour ouvrir son panneau latéral.

## Examiner une ressource {#review-a-resource}

Le panneau latéral d'un tableau ou d'un fichier affiche :

- Règles correspondantes et leurs descriptions
- Colonnes concernées (pour les tableaux)
- Gravité déterminée par la règle correspondante
- Référentiels de conformité concernés
- Nombre de correspondances
- Nombre de lignes analysées sur le total (par exemple, {{< ui >}}Scanned rows: 100 out of 50,000{{< /ui >}})
- Date de première détection du résultat

Regroupez les résultats par colonne ou par règle, et activez {{< ui >}}All scanned columns{{< /ui >}} pour inclure les colonnes sans correspondance. Pour les tableaux Snowflake, cliquez sur {{< ui >}}View in Data Observability{{< /ui >}} pour ouvrir le tableau dans le catalogue Data Observability.

<div class="alert alert-info">Data Security enregistre l'endroit où une correspondance se produit, et non les valeurs correspondantes.</div>

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/sensitive-data-scanner/data-security