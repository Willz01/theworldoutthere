# The World Out Here

Use Node 22, npm install, npm run dev. Run npm test and npm run build before deployment. Vercel preset Vite, output dist.

For cloud bookmarks enable anonymous Firebase Authentication, create Firestore, run firebase deploy --only firestore:rules --project YOUR_PROJECT and set VITE_FIREBASE_CONFIG to the single-line JSON web app configuration before building. Anonymous identity belongs to the browser. Coordinates stay in memory while live location is active. Only the opt-in flag persists.

The closeups use surface maps or photos where available, with illustrative lighting, orientation and scale. The backdrop is decorative. The sky map plots catalog objects above a geometric horizon. Solar System calculations use Astronomy Engine 2.1.19 via jsDelivr when available, otherwise approximate Keplerian elements for contemporary dates. Stars use fixed coordinates without proper motion or precession. Not suitable for navigation. Never observe the Sun through an unfiltered telescope.

References
- https://github.com/cosinekitty/astronomy
- https://ssd.jpl.nasa.gov/planets/approx_pos.html
- https://science.nasa.gov/solar-system/
- https://simbad.cds.unistra.fr/

## Asset credits

- Planet, Moon, Sun and Milky Way maps by Solar System Scope, https://www.solarsystemscope.com/textures/ (CC BY 4.0 https://creativecommons.org/licenses/by/4.0/). Projected onto disks with custom coloring, shadow and lighting. Some surface detail is reconstructed by the source.
- Galileo and Spitzer imagery from NASA/JPL, DLR and Caltech via https://images.nasa.gov/ . Io PIA02308, Europa PIA19048, Ganymede PIA01666, Callisto PIA03456, Orion PIA08653, Galactic Center PIA13932. Source images resized and deep sky fields vignetted.
- Vite caches textures during production builds. If unavailable, Vercel rewrites request the original files. The renderer also has a procedural preview for offline or failed requests.

## Exploring the sky

Arrow keys cycle targets. Press / to search, + or - to zoom and Escape to leave the telescope. Drag a textured disk to change its central longitude. Double-click the disk to reset. The display is an illustration, independent of the current phase and physical rotation. Object links contain a catalog slug only.

The sky dial and 24-hour forecast use live coordinates or a clearly labeled city preview. Star field data comes from XHIP (Anderson and Francis, 2012) via D3-Celestial by Olaf Frohn, with IAU-based linework. See https://github.com/ofrohn/d3-celestial and its BSD license. Constellation lines and background stars use static J2000 coordinates. Forecasts interpolate geometric horizon crossings from 15-minute samples. They can miss brief crossings. The dark window is the highest positive altitude sampled with the Sun below −12°. Conditions, terrain, glare and instrument limits are not modeled.

Comparisons use apparent geocentric vectors for both objects at the observation time. Earth denotes the center of the planet. Estimates ignore proper motion, acceleration, light-time differences between endpoints and the future motion of targets. Numbers are educational approximations.

Additional imagery is adapted from Solar System Scope (Earth) and NASA PIA09262, PIA15817 and PIA21474. Crab Nebula credits include NASA, ESA, G. Dubner and collaborators, A. Loll et al., T. Temim et al., F. Seward et al., VLA, Chandra, Spitzer, XMM-Newton and Hubble. The field guide cites JPL physical data, NASA Science and SIMBAD.
