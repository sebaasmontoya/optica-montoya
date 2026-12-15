
# Google catalog

Google Sheets supplies the products. The Drive folder supplies the photos. The sync reads both using a service account with Viewer access.

- Keep a stable, unique ID for each product and use it as the image filename stem. For example, a product with ID OFT-001 can use OFT-001.webp under Imagenes/Oftalmicas.
- Fill in Nombre and Precio, then check Publicado when the product and photo are ready. Disponible controls availability, Destacado adds the product to the homepage, and a lower Precio_Oferta qualifies it for Promociones.
- Set GOOGLE_APPLICATION_CREDENTIALS to the path of the local service account JSON. Keep the JSON outside the Git working directory. Run npm run catalog:sync and restart the local preview if needed.
- The production build refreshes from Google when GOOGLE_APPLICATION_CREDENTIALS is configured. For a hosted build, provision the service account credential as a private build secret and provide its file path. A new build publishes the latest edits. The website serves photos copied at build time and visitors do not authenticate with Google.
- Unconfigured builds use the bundled sample data if there is no synced snapshot. A successful sync with zero published products produces an empty catalog. A failed sync leaves the previous product snapshot in place and fails the configured build.
