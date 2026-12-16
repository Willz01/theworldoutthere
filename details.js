import {AU} from './sky.js'
import {duration, earth, fixed, fmt, group, physics} from './guide.js'

export function fieldData(b, km, mag) {
    const {name, ly, type, period, size, temp} = b
    const p = physics[name], s = fixed[name]
    const giant = type.endsWith('giant') && !ly
    const star = group(b) === 'Stars'
    const range = ly ? (ly >= 1e6 ? fmt(ly / 1e6) + ' million ly' : fmt(ly) + ' ly')
        : km >= 1e9 ? fmt(km / 1e9) + ' billion km' : km >= 1e6 ? fmt(km / 1e6) + ' million km' : fmt(km) + ' km'
    const light = duration(km / 299792.458)
    const parent = b.exo?.host || (type === 'Moon of Jupiter' ? 'Jupiter' : name === 'Moon' ? 'Earth' : name === 'Sun' ? 'Milky Way center' : 'Sun')
    const overview = {
        Discovery: b.discovery,
        Designation: b.exo ? null : s?.[0],
        Constellation: s?.[1] === 'Host system' ? null : s?.[1],
        'Spectral class': star ? s?.[2] : undefined,
        'Apparent extent': b.extent,
        Orbits: (period || b.exo) && parent,
        'Orbital period': period,
        Composition: p?.[5]
    }
    const distance = {
        Distance: ly ? fmt(ly) + ' light-years' : Math.round(km).toLocaleString('en-US') + ' km',
        'Astronomical units': fmt(km / AU) + ' AU',
        'One-way light time': light,
        [b.exo ? 'Host magnitude' : 'Visual magnitude']: mag,
        'Distance in parsecs': ly ? fmt(ly / 3.26156) + ' pc' : null,
        'Apparent extent': b.extent,
        'Angular diameter': size && fmt(2 * Math.asin(size / 2 / km) * 206264.806) + '″'
    }
    const properties = {
        [b.exo?.estimated ? 'Estimated diameter' : 'Mean diameter']: size && '≈ ' + size.toLocaleString('en-US') + ' km',
        'Earth diameters': size && fmt(size / earth.size) + ' ×',
        [giant ? 'Atmospheric temperature' : star ? 'Photosphere' : 'Surface temperature']: temp && temp + ' °C',
        'Rotation period': p?.[3],
        'Mass in Earths': p && fmt(p[0]),
        [giant ? 'Cloud-level gravity' : 'Gravity']: p && p[1] + ' m/s²',
        'Mean density': p && p[2] + ' g/cm³',
        'Escape velocity': p && p[4] + ' km/s'
    }
    return {range, light, overview, distance, properties}
}

export function measurements(b) {
    const {stellar: s, exo: p, orbit: o, ngcData: d} = b
    const unit = (n, u) => n != null ? fmt(n) + ' ' + u : null
    const data = {}
    if (s) {
        data['Star catalog'] = {
            Hipparcos: s.hip ? 'HIP ' + s.hip : null, 'Henry Draper': s.hd ? 'HD ' + s.hd : null,
            'Bayer / Flamsteed': s.bayer, 'Absolute magnitude': s.absolute,
            'Color index (B−V)': s.ci, 'Radial velocity': unit(s.rv, 'km/s'),
            'Proper motion in RA': unit(s.pmra, 'mas/yr'), 'Proper motion in Dec': unit(s.pmdec, 'mas/yr'),
            'Visual luminosity': unit(10 ** ((4.85 - s.absolute) / 2.5), '× Sun')
        }
    }
    if (o) {
        const u = o.frame ? 'km' : 'AU'
        data['Orbit around ' + (p?.host || (b.name === 'Moon' ? 'Earth' : o.frame ? 'Jupiter' : 'the Sun'))] = {
            'Semimajor axis': unit(o.axis, u), Eccentricity: o.ecc,
            'Nearest approach': o.ecc != null ? unit(o.axis * (1 - o.ecc), u) : null,
            'Farthest point': o.ecc != null ? unit(o.axis * (1 + o.ecc), u) : null,
            Inclination: o.inc != null ? fmt(o.inc) + '° · ' + (o.frame || 'ecliptic') : null
        }
        if (o.mass) data['Planetary measurements'] = {
            'Equatorial radius': unit(o.radius, 'km'), 'Mass': unit(o.mass, '× 10²⁴ kg'), 'Geometric albedo': o.albedo,
            'Sunlight at semimajor axis': unit(1 / o.axis ** 2, '× Earth')
        }
    }
    if (p) {
        data['Planet measurements'] = {
            [p.estimated ? 'Estimated radius' : 'Radius']: unit(p.radius, '× Earth'),
            [p.provenance === 'Msini' ? 'Minimum mass (m sin i)' : p.provenance === 'M-R relationship' ? 'Estimated mass' : 'Mass']: unit(p.mass, '× Earth'),
            'Equilibrium temperature': unit(p.eq, 'K'), 'Stellar flux': unit(p.flux, '× Earth'),
            'Discovery facility': p.facility
        }
        data['Host system'] = {
            Host: p.host,
            'Catalog planet count': p.nPlanets,
            'Stars in system': p.nStars,
            'Spectral type': p.spectrum,
            'Effective temperature': unit(p.teff, 'K'),
            'Star radius': unit(p.starRadius, '× Sun'),
            'Star mass': unit(p.starMass, '× Sun'),
            'Estimated age': unit(p.age, 'billion years'),
            'Visual magnitude': p.vMag,
            Hipparcos: p.hip,
            'Henry Draper': p.hd
        }
    }
    if (d) data['OpenNGC measurements'] = {
        'Morphology': d.Hubble,
        'Apparent major axis': d.MajAx && d.MajAx + '′',
        'Minor axis': d.MinAx && d.MinAx + '′',
        'Projected major span': d.MajAx && '≈ ' + unit(2 * b.ly * Math.tan(Number(d.MajAx) * Math.PI / 21600), 'ly'),
        'Position angle': d.PosAng && d.PosAng + '°',
        'Blue magnitude': d['B-Mag'],
        'Surface brightness (B)': d.SurfBr && d.SurfBr + ' mag/arcsec²',
        'Radial velocity': d.RadVel && d.RadVel + ' km/s',
        Redshift: d.Redshift
    }
    if (b.name === 'Sun') data['Solar interior'] = {
        'Core temperature': '≈ 15 million °C',
        'Core density': '≈ 150 g/cm³',
        'Core thickness': '≈ 138,000 km',
        'Energy source': 'Hydrogen fusion'
    }
    if (b.name === 'Galactic Center') data['Central black hole'] = {
        'Radio source': 'Sagittarius A*',
        'Mass': '≈ 4 million Suns',
        'Surrounding ring': '≈ 10 ly across',
        'Ring material': 'Ionized gas and warm dust'
    }
    return Object.entries(data).filter(([, values]) => Object.values(values).some(v => v != null))
}

// Solve Kepler's equation for a fraction of a reference orbit measured from periapsis.
export function orbitPoint({axis, ecc}, fraction) {
    const mean = 2 * Math.PI * fraction
    let E = ecc > .8 ? Math.PI : mean
    for (let k = 0; k < 12; k++) E -= (E - ecc * Math.sin(E) - mean) / (1 - ecc * Math.cos(E))
    return {x: Math.cos(E), y: -Math.sqrt(1 - ecc ** 2) * Math.sin(E), radius: axis * (1 - ecc * Math.cos(E))}
}
