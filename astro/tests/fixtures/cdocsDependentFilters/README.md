A Cdocs customization config where the database options depend on the host (`<HOST>_database_options`), so tests can cover dependent filters. Only Cosmos DB has OS options (`cosmos_db_os_options`), so a `<DATABASE>_os_options` filter has no default. Import it from `customizationConfig.ts`.

Used by the tests for `src/lib/cdocs/pageLists.ts`, `filterOptionLinks.ts`, and `preferenceLinks.ts`, and by the `CdocsFilterBar` unit tests.
