Les requêtes d'une {{ .Get "source" }} source s'exécutent en parallèle, chacune selon son propre planning, et partagent un pool de connexions à la base de données :

- Par défaut, le pool dispose d'une connexion par requête, jusqu'à 50 connexions.
- Pour limiter la charge sur votre base de données, définissez le champ <span class="ui">Max connections</span> sur une valeur comprise entre 1 et 50. Consultez la section [Setup](#setup) pour plus d'informations.
- Si plus de requêtes s'exécutent simultanément qu'il n'y a de connexions disponibles, une requête attend jusqu'à 5 minutes (le délai d'expiration de la requête) qu'une connexion se libère.
- Une {{ .Get "source" }} source peut exécuter jusqu'à 1 000 requêtes.
