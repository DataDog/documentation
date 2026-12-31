---
description: Analysez et comprenez des segments de votre base d'utilisateurs.
further_reading:
- link: /product_analytics/
  tag: Documentation
  text: Product Analytics
- link: https://learn.datadoghq.com/courses/getting-started-product-analytics
  tag: Centre d'apprentissage
  text: Bien démarrer avec Product Analytics
- link: https://www.datadoghq.com/blog/product-analytics-account-segments/
  tag: Blog
  text: Étudiez le risque de désabonnement au niveau du compte avec les segments de
    compte de Product Analytics.
title: Segments
---
## Présentation {#overview}

La segmentation vous aide à vous concentrer sur des groupes spécifiques d'utilisateurs ou de comptes en fonction de leurs caractéristiques ou de leurs comportements. Cela vous permet de découvrir des informations, d'identifier des tendances et de prendre des décisions basées sur les données concernant votre produit.

Par exemple, vous pouvez segmenter les utilisateurs par montant d'achat, par activité dans un pays spécifique ou par statut d'essai. Vous pouvez également segmenter les comptes par attributs tels que le revenu annuel récurrent (ARR) ou la date de début.

Après avoir créé un segment, vous pouvez le réutiliser dans des graphiques et des dashboards pour comparer le comportement de différents groupes.

## Créer un segment {#build-a-segment}

Pour créer un segment :

1. Accédez à [{{< ui >}}Digital Experience Monitoring{{</ ui >}} > {{< ui >}}Product Analytics{{</ ui >}} > {{< ui >}}Users{{</ ui >}} > {{< ui >}}Segments{{</ ui >}}][1] et cliquez sur {{< ui >}}Create Segment{{< /ui >}}.
1. Remplacez {{< ui >}}New Segment{{< /ui >}} par un nom pour le segment. Optionnellement, cliquez sur {{< ui >}}Add a description{{< /ui >}}.
1. À côté de {{< ui >}}Show{{< /ui >}}, utilisez le bouton bascule pour choisir le type de profils à inclure dans le segment :
   - {{< ui >}}Users{{< /ui >}} : Créez un segment d'utilisateurs individuels.
   - {{< ui >}}Accounts{{< /ui >}} : Créez un segment de comptes (organisations). Consultez la section [Segments de compte](#account-segments).

   <div class="alert alert-info">Un segment renvoie soit des profils d'utilisateurs, soit des profils de comptes, mais pas les deux.</div>

1. Ajoutez un ou plusieurs filtres :
   - {{< ui >}}Add Property{{< /ui >}} : Faites correspondre les utilisateurs ou les comptes par attribut, tels que l'e-mail, la dernière activité ou tout attribut personnalisé que vous avez importé. Consultez la section [Filtrer par propriétés et événements](#filter-by-properties-and-events).
   - {{< ui >}}Add Event{{< /ui >}} : Faites correspondre des utilisateurs ou des comptes en fonction de ce qu'ils ont fait au cours de la période que vous choisissez. Utilisez un événement unique ou un entonnoir à plusieurs étapes dans lequel les utilisateurs ont effectué une conversion ou qu'ils ont abandonné. Consultez la section [Filtrer par propriétés et événements](#filter-by-properties-and-events).
   - {{< ui >}}Import CSV{{< /ui >}} : Faites correspondre une liste que vous possédez déjà en important un fichier CSV d'identifiants à inclure ou à exclure. Consultez la section [Importer un fichier CSV](#import-a-csv-file).

   Les filtres se combinent avec l'opérateur AND. Pour exclure les correspondances, modifiez l'opérateur du filtre concerné, par exemple de **did** à **did not**.

   {{< img src="product_analytics/segmentation/segment_editor.png" alt="La page Create Segment avec un champ pour le nom du segment, le paramètre Show et des boutons pour ajouter une propriété, un événement ou importer un fichier CSV." style="width:100%;">}}

1. Cliquez sur {{< ui >}}Save Segment{{< /ui >}}.

### Filtrer par propriétés et événements {#filter-by-properties-and-events}

Combinez des filtres de propriété et d'événement pour vous concentrer sur les utilisateurs qui vous intéressent :

- **Les filtres de propriété** permettent de trouver les utilisateurs selon leurs attributs, comme le pays, le forfait ou la date d'inscription, ainsi que les attributs personnalisés que vous avez importés. Par exemple, `have the property plan is premium`. Pour importer des attributs personnalisés, consultez [Profils d'utilisateur et de compte][3].
- **Les filtres d'événement** permettent de trouver les utilisateurs selon les actions qu'ils ont effectuées pendant une période de votre choix. Utilisez un seul événement ou cliquez sur {{< ui >}}Add step{{< /ui >}} pour créer un entonnoir à plusieurs étapes que les utilisateurs ont parcouru jusqu'à la conversion ou abandonné en cours de route. Par exemple, `did convert after Sign up → Start trial`. Pour restreindre un événement par ses attributs, tels que le pays ou le type d'appareil, cliquez sur {{< ui >}}Add filter{{< /ui >}}.

À mesure que vous ajoutez des filtres, l'aperçu {{< ui >}}Dynamic segment{{< /ui >}} répertorie les utilisateurs correspondants.

Vous pouvez également commencer à partir de la page [{{< ui >}}User Profiles{{< /ui >}}][2]. Filtrez vos utilisateurs, puis cliquez sur {{< ui >}}Create Segment{{< /ui >}}. L'éditeur de segment s'ouvre avec vos filtres déjà appliqués.

#### Exemple : Trouver des utilisateurs dans un pays ayant cliqué sur un bouton {#example-find-users-in-a-country-who-clicked-a-button}

Pour segmenter les utilisateurs au Brésil ayant cliqué sur le bouton **In Stock** au cours des trois derniers mois :

1. Cliquez sur {{< ui >}}Add Event{{< /ui >}} et sélectionnez l'action `"In Stock" Clicked`.
1. Définissez la période sur {{< ui >}}Past 3 Months{{< /ui >}}.
1. Cliquez sur {{< ui >}}Add filter{{< /ui >}} et filtrez par `Country is Brazil`.

{{< img src="product_analytics/segmentation/pana_example_checkout_brazil.png" alt="Un segment d'utilisateurs au Brésil ayant cliqué sur In Stock au cours des trois derniers mois, avec un aperçu des utilisateurs correspondants." style="width:100%;">}}

#### Exemple : Trouver des utilisateurs partis avant d'acheter {#example-find-users-who-left-before-buying}

Pour trouver les utilisateurs mobiles qui ont consulté leur panier mais n'ont pas finalisé leur commande :

1. Cliquez sur {{< ui >}}Add Event{{< /ui >}} et sélectionnez la vue `Cart`.
1. Cliquez sur {{< ui >}}Add step{{< /ui >}}, choisissez {{< ui >}}then did not{{< /ui >}} et sélectionnez l'action `Checkout Button Clicked`.
1. Définissez la période, par exemple dans un délai de **1 Day**, à tout moment dans le {{< ui >}}Past 1 Day{{< /ui >}}.
1. Cliquez sur {{< ui >}}Add Property{{< /ui >}} et filtrez par `Last Device Type is Mobile`.

{{< img src="product_analytics/segmentation/user_profile_example_3.png" alt="Un segment d'utilisateurs mobiles ayant consulté la vue Cart sans cliquer sur le bouton de validation de commande dans un délai d'un jour, avec un aperçu des utilisateurs correspondants." style="width:100%">}}

### Importer un fichier CSV {#import-a-csv-file}

Si vous disposez d'une liste d'utilisateurs issue d'une enquête, d'une expérience ou d'un CRM, importez-la sous forme de fichier CSV pour la transformer en segment. Le fichier doit contenir une colonne avec les identifiants ou les adresses e-mail des utilisateurs qui correspondent à l'attribut `usr.id` ou `usr.email` dans Product Analytics.

Pour créer un segment à partir de votre propre fichier :

1. Cliquez sur {{< ui >}}Import CSV{{< /ui >}} et importez votre fichier CSV.
1. À côté de {{< ui >}}column{{< /ui >}}, sélectionnez la colonne de votre fichier contenant les identifiants utilisateur ou les adresses e-mail, comme `id`.
1. À côté de {{< ui >}}with{{< /ui >}}, sélectionnez l'attribut Product Analytics à faire correspondre, comme {{< ui >}}User Id (@usr.id){{< /ui >}}.
1. Pour exclure les utilisateurs du fichier à la place, cliquez sur {{< ui >}}matching{{< /ui >}} et sélectionnez {{< ui >}}not matching{{< /ui >}}.

{{< img src="product_analytics/segmentation/segment_link_csv_1.png" alt="Un filtre d'importation CSV qui indique : les utilisateurs dont la colonne id du fichier segment-test-users.csv correspond à l'identifiant utilisateur (@usr.id). Le filtre est mis en surbrillance." style="width:100%">}}

### Segments de compte {#account-segments}

Les segments de compte regroupent des comptes, tels que des organisations ou des entreprises, en fonction de leurs attributs ou des événements effectués par leurs utilisateurs. Utilisez-les pour analyser des groupes tels que les comptes dont l'ARR dépasse un montant donné ou les comptes ayant adopté une fonctionnalité spécifique.

Pour créer un segment de compte, suivez les étapes de la section [Créer un segment](#build-a-segment) et sélectionnez {{< ui >}}Accounts{{< /ui >}} à côté de {{< ui >}}Show{{< /ui >}}. Chaque filtre sélectionne les comptes selon les critères suivants :

| Filtre | Sélectionne les comptes selon |
|---|---|
| {{< ui >}}Add Property{{< /ui >}} | Propriétés de compte, telles que l'ARR, la date de début, les identifiants de compte ou tout attribut de compte importé. Pour importer des attributs personnalisés, consultez [Profils d'utilisateur et de compte][3]. |
| {{< ui >}}Add Event{{< /ui >}} | Événements effectués par au moins un utilisateur du compte. |
| {{< ui >}}Import CSV{{< /ui >}} | Un fichier CSV avec une colonne d'identifiants de compte. Les identifiants correspondent à l'attribut d'identifiant de compte dans Product Analytics. |

## Utiliser des segments dans Product Analytics {#use-segments-across-product-analytics}

Vous pouvez filtrer n'importe quelle vue Product Analytics par un segment, y compris Pathways, Analytics Explorer, Funnels et Retention.

Pour filtrer une vue par un segment :
1. Cliquez sur {{< ui >}}Add filter{{< /ui >}}.
2. Sélectionnez l'onglet {{< ui >}}Segments{{< /ui >}} et choisissez un segment. Si un segment n'est pas répertorié, cliquez sur {{< ui >}}Create new segment{{< /ui >}}.

{{< img src="product_analytics/segmentation/segments_from_pana.png" alt="Le menu Add filter ouvert sur une page Product Analytics, avec l'onglet Segments mis en surbrillance et une liste de segments enregistrés parmi lesquels choisir." style="width:80%;">}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/product-analytics/segments
[2]: https://app.datadoghq.com/product-analytics/profiles
[3]: /fr/product_analytics/profiles