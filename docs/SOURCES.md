# How the telescope works

[Back to the field guide](../README.md) · [Open the telescope](https://theworldoutthere.vercel.app/)

## Sky positions and distances

The close-ups use surface maps or photos where available, with illustrative lighting, orientation and scale. The social preview cards use the same credited images and surface maps with simulated lighting, a star field and typography. The backdrop is decorative. The sky map plots catalog objects above a geometric horizon. Solar System calculations use the bundled Astronomy Engine 2.1.19. Catalog positions omit proper motion. Target markers account for precession. These estimates are unsuitable for navigation. Never observe the Sun through an unfiltered telescope.

The sky dial and 24-hour forecast use live coordinates or a clearly labeled city preview. Star field data comes from XHIP (Anderson and Francis, 2012) via D3-Celestial by Olaf Frohn, with IAU-based linework. See https://github.com/ofrohn/d3-celestial and its BSD license. Constellation lines and background stars use static J2000 coordinates. Forecasts interpolate geometric horizon crossings from 15-minute samples. They can miss brief crossings. The dark window is the highest positive altitude sampled with the Sun below −12°. Conditions, terrain, glare and instrument limits are not modeled.

Comparisons use apparent geocentric vectors for both objects at the observation time. Earth denotes the center of the planet. Estimates ignore proper motion, acceleration, light-time differences between endpoints and the future motion of targets. Numbers are educational approximations.

The Galilean moon display plots east left, north up, in a Jupiter-centered tangent plane. Apparent separations are geometric. Moon dots are enlarged. Occultations and eclipses are not predicted. Lunar phase times use Astronomy Engine's SearchMoonPhase. Both tools require Astronomy Engine.

### Observing tools

- The nightly plan ranks targets by their highest sampled altitude above 5° during the next observing window within 24 hours. It uses twilight below −6° when the Sun never reaches −12°. Meteor shower peaks use annual solar longitudes from [IMO’s 2026 working list, table 5](https://www.imo.net/files/meteor-shower/cal2026.pdf#page=25). They are seasonal estimates. Astronomy Engine predicts Moon quarters, global lunar eclipse peaks and solar eclipses for the selected observer.
- The birthday chart projects bright catalog stars, planets and the Moon above the geometric horizon at 21:00 in the city’s historical time zone. The birth Moon uses noon UTC on the selected date. A light-time match minimizes the difference between elapsed Julian years and catalog distance in light-years. Distances are uncertain and may differ significantly from a young visitor’s age.
- The 3D view projects heliocentric vectors in J2000 ecliptic coordinates. Apparent disk sizes and lighting are illustrative. Orbit traces sample one revolution around a reference date. Compact mode applies logarithmic radial scaling. True distances uses a linear scale before projecting the view onto the screen.

### References

- https://github.com/cosinekitty/astronomy
- https://ssd.jpl.nasa.gov/planets/approx_pos.html
- https://science.nasa.gov/solar-system/
- https://simbad.cds.unistra.fr/

## Catalog data

The December 15, 2026 snapshot contains 11,591 selectable objects. Objects with a finite catalog distance can be searched, saved, compared and tracked. The map labels the featured objects and the selected target to avoid thousands of overlapping labels. The constellation backdrop uses a separate magnitude-limited catalog.

- The NASA Exoplanet Archive PSCompPars snapshot includes 6,449 planets with host-system distances. Another 28 rows lacked a distance and were excluded. The archive combines publications and inferred values. The importer skips upper and lower bounds for the displayed planet and stellar fields. Host coordinates approximate the direction of the planet. No separate planet ephemeris is inferred. An illustrated surface does not represent measured surface features. [Data definitions](https://exoplanetarchive.ipac.caltech.edu/docs/API_TD_columns.html).
- This research has made use of the NASA Exoplanet Archive, which is operated by the California Institute of Technology, under contract with the National Aeronautics and Space Administration under the Exoplanet Exploration Program.
- The [HYG v4.1](https://github.com/astronexus/HYG-Database/tree/main/hyg) extract by David Nash includes 5,114 stars, ten of which supplement existing portraits. Selection includes proper names and Hipparcos entries at visual magnitude 6 or brighter or within 25 light-years. Distance placeholders are excluded. Values are rounded and coordinates converted to degrees. Older parallax estimates may differ from modern measurements. Constellation names are expanded via D3-Celestial.
- [OpenNGC](https://github.com/mattiaverga/OpenNGC), Mattia Verga, supplies selected angular sizes, morphology, velocities, photometry and redshifts. The projected major span is calculated from angular size and adopted distance. The adapted stellar and OpenNGC datasets in [stars.json](../data/stars.json) and [deep.json](../data/deep.json) are distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- JPL [planetary measurements](https://ssd.jpl.nasa.gov/planets/phys_par.html), [planetary elements](https://ssd.jpl.nasa.gov/planets/approx_pos.html) and [mean satellite elements](https://ssd.jpl.nasa.gov/sats/elem/) supply reference orbits. The simulator solves Kepler’s equation with time measured from periapsis. The orientation and marker sizes are illustrative. It is independent of the live sky map. [Solar interior](https://science.nasa.gov/sun/facts/) and [Galactic Center](https://science.nasa.gov/svs/the-milky-way-galaxys-circumnuclear-ring/) data come from NASA Science.

## Images and illustrations

The [Saturn cover](guide/saturn.jpg) and [moon lineup](guide/galilean-moons.jpg) use the telescope’s [renderer](../renderer.js) and [star field](../skyBackdrop.js). The cover uses Solar System Scope’s Saturn and Milky Way textures. The four moons use NASA VTAD maps. The disks in the lineup share the same scale, while the spacing is illustrative.

- Planet, Moon, Sun and Milky Way maps by Solar System Scope, https://www.solarsystemscope.com/textures/ (CC BY 4.0 https://creativecommons.org/licenses/by/4.0/). Projected onto disks with custom coloring, shadow and lighting. Some surface detail is reconstructed by the source.
- The Galilean moons use base-color textures from NASA Visualization Technology Applications and Development (VTAD) 3D models for [Io](https://science.nasa.gov/resource/io-3d-model/), [Europa](https://science.nasa.gov/resource/europa-3d-model/), [Ganymede](https://science.nasa.gov/resource/ganymede-3d-model/) and [Callisto](https://science.nasa.gov/resource/callisto-3d-model/). The embedded PNGs are packaged as WebP at native resolution (quality 93) and 512 × 256 for thumbnails (quality 87). The renderer simulates illumination and viewing direction.
- Orion PIA08653 and Galactic Center PIA13932 from NASA/JPL and Caltech via [NASA’s image library](https://images.nasa.gov/). Source images resized and deep sky fields vignetted.

Additional imagery is adapted from Solar System Scope (Earth) and NASA PIA09262, PIA15817 and PIA21474. Crab Nebula credits include NASA, ESA, G. Dubner and collaborators, A. Loll et al., T. Temim et al., F. Seward et al., VLA, Chandra, Spitzer, XMM-Newton and Hubble. The field guide cites JPL physical data, NASA Science and SIMBAD.

Ten galaxies use NASA Hubble Messier catalog distances, magnitudes and identification, with J2000 positions and apparent extents from the Messier list (https://en.wikipedia.org/wiki/List_of_Messier_objects). Distance estimates differ among catalogs. Travel times are illustrative, using a straight line in static space. ESA/Hubble photographs are cropped, resized and vignetted. Image IDs, source links and team credits are in [galaxies.js](../galaxies.js) and in each guide under Image credits. See https://esahubble.org/copyright/ and https://creativecommons.org/licenses/by/4.0/.

## Reading the diagrams

- [Light travel](guide/light-time.svg) shows approximate one-way light times at representative distances. The symbols and spacing are illustrative. Solar System distances vary throughout the year. A light-year is the distance light travels in a year.
- [TRAPPIST-1](guide/trappist-1.svg) plots orbital periods from the [planet catalog](../data/planets.json) in Earth days. Bar lengths use the catalog values. Labels round them to two decimal places.
