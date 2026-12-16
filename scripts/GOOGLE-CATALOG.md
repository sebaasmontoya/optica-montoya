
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
