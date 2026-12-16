
# Google catalog

Google Sheets supplies the products. The Drive folder supplies the photos. The sync reads both using a service account with Viewer access.

## Product photos

Keep each image in its category folder under the Drive image root: `Oftalmicas`, `Sol`, `Contacto`, or `Kids`. Filenames can change. The sync reads the Drive file ID from the pasted URL.

Add one row per photo to the `Imagenes` tab:

| Producto_ID | Archivo_Drive | Orden | Texto_alternativo |
| --- | --- | --- | --- |
| 123 | Full Drive file URL | 1 | Montura negra vista de frente |
| 123 | Full Drive file URL | 2 | Detalle de la varilla izquierda |

Paste the full URL as text. Use a positive, unique order for each product and describe each image. The lowest order becomes the cover, and the product gallery follows the same order. Use JPEG, PNG, WebP, or AVIF files accessible to the service account.

Before deploying this sync, add mappings for every previously published product, using its existing Drive photo links. Keep its product ID and publication setting as-is. Run a configured sync and resolve any reported tab rows before deploying. The sync reports invalid references, duplicate files or orders, and missing covers before replacing the snapshot. Filename-based matching has been removed.

## Catalog sync

- Fill in Nombre and Precio, then check Publicado when the product and photo are ready. Disponible controls availability, Destacado adds the product to the homepage, and a lower Precio_Oferta qualifies it for Promociones.
- Set GOOGLE_APPLICATION_CREDENTIALS to the path of the local service account JSON. Keep the JSON outside the Git working directory. Run npm run catalog:sync and restart the local preview if needed.
- The production build refreshes from Google when GOOGLE_APPLICATION_CREDENTIALS is configured. For a hosted build, provision the service account credential as a private build secret and provide its file path. A new build publishes the latest edits. The website serves photos copied at build time and visitors do not authenticate with Google.
- Unconfigured builds use the bundled sample data if there is no synced snapshot. A successful sync with zero published products produces an empty catalog. A failed sync leaves the previous product snapshot in place and fails the configured build.
