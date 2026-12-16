
# Google catalog

Google Sheets supplies the products. The Drive folder supplies the photos. The sync reads both using a service account with Viewer access.

## Product photos

Upload photos directly to the corresponding category folder under `Imagenes` in Drive: `Oftalmicas`, `Sol`, `Contacto`, or `Kids`.

For product ID `1`, upload `1-1.webp` as the cover. Add `1-2.webp`, `1-3.webp`, and so on for optional gallery images. One photo is enough. The sync uses the numeric order and matches the exact product ID in its category folder.

Existing files such as `1.webp` still work as single-photo covers. If both naming styles are present for the same ID, the numbered set takes precedence. Use a supported JPEG, PNG, WebP, or AVIF image for each position.

## Catalog sync

- Fill in Nombre and Precio, then check Publicado when the product and photo are ready. Disponible controls availability, Destacado adds the product to the homepage, and a lower Precio_Oferta qualifies it for Promociones.
- Set GOOGLE_APPLICATION_CREDENTIALS to the path of the local service account JSON. Keep the JSON outside the Git working directory. Run npm run catalog:sync and restart the local preview if needed.
- The production build refreshes from Google when GOOGLE_APPLICATION_CREDENTIALS is configured. For a hosted build, provision the service account credential as a private build secret and provide its file path. A new build publishes the latest edits. The website serves photos copied at build time and visitors do not authenticate with Google.
- Unconfigured builds use the bundled sample data if there is no synced snapshot. A successful sync with zero published products produces an empty catalog. A failed sync identifies the affected row or product ID for invalid data and photos, leaves the last successful snapshot and its photos usable, and fails the configured build.

## Publicar el catálogo

El flujo **Publish catalog** se ejecuta a las 8:15 a.m. y a las 4:15 p.m.,
hora de Colombia. GitHub puede iniciar una ejecución programada algunos
minutos después de la hora indicada.

1. Edita los productos en Google Sheets y sube las fotos en sus carpetas de Drive.
2. Para publicar ahora, abre **Actions > Publish catalog > Run workflow** en
   GitHub y selecciona **main**. Para esperar la siguiente actualización,
   consulta la ejecución programada del mismo flujo.
3. Confirma el resultado en **Actions**. El paso de sincronización indica
   cuántos productos se importaron y el resumen enlaza el despliegue.
4. Si el flujo falla, revisa el paso marcado en rojo. Corrige la fila o foto
   indicada y ejecuta el flujo de nuevo. La sincronización y la compilación
   deben terminar antes de promover el nuevo despliegue. Hasta entonces se
   mantiene el catálogo anterior en el dominio de producción.

### Configuración inicial del responsable técnico

- Provision a Vercel project with Astro, the repository root as Root Directory,
  Node.js 22, and `npm run build` as Build Command. Use CI as the only production
  deployment path. Keep automatic Git deployments disabled for this project.
- Create a GitHub Actions environment called `production` and restrict it to
  `main`. Set these environment secrets directly in GitHub:
  `GOOGLE_CATALOG_SERVICE_ACCOUNT_JSON` (the full read-only service account JSON)
  and `VERCEL_TOKEN` (authorized for the intended Vercel team/project).
- Set the environment variables `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, and
  `VERCEL_CLI_VERSION` (a reviewed exact npm version). Set the confirmed
  `PUBLIC_WHATSAPP_NUMBER` in Vercel Production if WhatsApp ordering is enabled.
  The Google credential belongs in GitHub because the importer runs there.
- Leave the repository variable `CATALOG_PUBLISH_ENABLED` unset during review.
  Unpublish the QA examples and review the production catalog before setting it
  to `true`. The workflow also rejects imported products with a QA prefix.
- For rollout verification, record the current production deployment. Make a
  reversible price or photo edit to an approved product, dispatch **Publish
  catalog** on `main`, and verify the changed product on the live domain.
  Verify one successful run from each schedule in Actions. In an isolated
  project with disposable test data, simulate an invalid import and confirm the
  previous deployment stays live. Keep the run links with the rollout record.
