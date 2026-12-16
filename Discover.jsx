import React, {useEffect, useMemo, useRef, useState} from 'react'
import {
    ArrowUp,
    ArrowUpRight,
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Clock3,
    Check,
    X,
    Moon,
    RotateCcw,
    Sparkles,
    Compass,
    BookOpen
} from 'lucide-react'
import {Body} from './art'
import {texture} from './surface'
import {find} from './guide'
import {weekFrom, shadow, waypoints, lightTime, round} from './discover.js'
import {experiences} from './experienceLinks'
import logo from './orbit.svg'
import './discover.css'

const dateLabel = (date, opts) => date.toLocaleDateString('en-GB', opts)
const dayMonth = d => dateLabel(d, {day: 'numeric', month: 'short'})
const stops = [['tours', 'Guided tours', Compass], ['lunar', 'Moon calendar', Moon], ['light', 'Light travel', Clock3], ['quiz', 'Space quiz', Sparkles]]

export function jump(key) {
    const el = document.getElementById(key)
    if (!el) return
    el.focus({preventScroll: true})
    el.scrollIntoView({
        block: 'start',
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    })
}

export function LunarDisk({p, tiny = false}) {
    const ref = useRef()
    const f = p.fraction, wax = p.waxing
    useEffect(() => {
        let active = true

        function render(src) {
            if (!active) return
            const c = ref.current, ctx = c.getContext('2d'), n = tiny ? 88 : 580
            c.width = c.height = n
            const image = ctx.createImageData(n, n), pixels = src?.data
            for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
                const x = (i + .5) * 2 / n - 1, y = (j + .5) * 2 / n - 1
                const z = Math.sqrt(1 - x * x - y * y)
                if (!Number.isFinite(z)) continue
                const light = shadow(f, wax, x, z)
                let grey = 188
                if (pixels) {
                    const u = Math.floor((.5 + Math.atan2(x, z) / (2 * Math.PI)) * src.width)
                    const v = Math.floor((.5 + Math.asin(y) / Math.PI) * src.height)
                    grey = pixels[4 * (v * src.width + u)] * 1.35
                }
                const intensity = grey * (.105 + 1.15 * Math.pow(light, .35))
                const k = 4 * (j * n + i)
                image.data[k] = intensity + 3
                image.data[k + 1] = intensity * .985 + 5
                image.data[k + 2] = intensity * .94 + 12
                image.data[k + 3] = 255
            }
            ctx.putImageData(image, 0, 0)
        }

        render(null)
        if (!tiny) texture('Moon').then(render)
        return () => {
            active = false
        }
    }, [tiny, f, wax])
    return <canvas aria-hidden="true" ref={ref}/>
}

function LunarCalendar({date, A, select}) {
    const [id, set] = useState(0)
    const week = Math.floor(id / 7)
    const days = useMemo(() => weekFrom(date, week * 7, A), [date, week, A])
    const current = days[id % 7]
    return <div id="lunar" tabIndex={-1} role="region" aria-label="Moon calendar" className="disBlock lunar">
        <div className="moonArt" aria-hidden="true">
            <div className="orbitLine"/>
            <LunarDisk p={current}/></div>
        <div className="lunarCopy">
            <small><Moon/>Moon calendar</small>
            <h2 aria-live="polite">{current.name}</h2>
            <div className="lunarData"><strong>{(current.fraction * 100).toFixed(1)}% lit</strong>
                <span>·</span> {Math.round(current.km).toLocaleString('en-US')} km from Earth
            </div>
            <p>{current.tip}</p>
            <div className="dateNav">
                <button aria-label="Previous week" className="round" disabled={week <= -12} onClick={() => set(id - 7)}>
                    <ChevronLeft/></button>
                <div>{dayMonth(days[0].date)} – {dayMonth(days[6].date)} {days[6].date.getFullYear()}</div>
                <button className="today" onClick={() => set(0)}>Today</button>
                <button aria-label="Next week" className="round" disabled={week >= 12} onClick={() => set(id + 7)}>
                    <ChevronRight/></button>
            </div>
            <div className="moonDays">{days.map((p, i) => <button key={i} aria-label={dayMonth(p.date) + ', ' + p.name}
                                                                  aria-pressed={p === current}
                                                                  onClick={() => set(week * 7 + i)}>
                {dateLabel(p.date, {weekday: 'short'})}<LunarDisk tiny p={p}/><b>{p.date.getDate()}</b>
            </button>)}</div>
            <div className="fine">{dateLabel(current.date, {weekday: 'long', day: 'numeric', month: 'long'})} · 21:00
                device time · Northern view{A ? '' : ' · Approximate orbit'}</div>
            <button className="jumpLink" onClick={() => select('Moon')}>Explore the Moon <ArrowUpRight/></button>
        </div>
    </div>
}

function TimeMachine({date, A, loc, select}) {
    const [i, move] = useState(6)
    const name = waypoints[i], b = find(name)
    const {label} = lightTime(name, date, loc, A)
    return <div id="light" role="region" tabIndex={-1} aria-label="Light travel" className="disBlock lightJourney">
        <div className="journeyBackdrop" key={name}><Body b={b} small detail/></div>
        <div className="journeyIntro"><small><Clock3/>Light travel</small>
            <h2>Look back in time</h2>
            <p>Every telescope looks into the past. Move along the timeline to see how long the light reaching Earth
                today has been traveling.</p>
        </div>
        <div className="timeReading" aria-live="polite">
            <button className="jumpLink" onClick={() => select(name)}>{name}<ArrowUpRight/></button>
            <strong>{label} ago</strong></div>
        <div className="timeControls">
            <button className="round" aria-label="Nearer object" disabled={i === 0} onClick={() => move(i - 1)}>
                <ChevronLeft/></button>
            <div><input aria-label="Light travel timeline" type="range" min="0" max={waypoints.length - 1} step="1"
                        value={i} aria-valuetext={name + ', ' + label} onChange={e => move(+e.target.value)}/>
                <div className="timeTicks">{waypoints.map((n, j) => <i key={n} className={j <= i ? 'lit' : ''}/>)}</div>
                <div className="row"><span>Moon</span><span>{i + 1} / {waypoints.length}</span><span>Virgo A</span>
                </div>
            </div>
            <button className="round" aria-label="Farther object" disabled={i === waypoints.length - 1}
                    onClick={() => move(i + 1)}><ChevronRight/></button>
        </div>
        <div className="fine">Each step is one object. Distances and travel times are estimates.</div>
    </div>
}

function Quiz({select}) {
    const [deck, deal] = useState(round), [index, go] = useState(0), [choice, pick] = useState(''), [score, add] = useState(0)
    const q = deck[index]
    const answered = !!choice

    function reset() {
        deal(round());
        go(0);
        pick('');
        add(0)
    }

    return <div id="quiz" role="region" tabIndex={-1} className="disBlock skyQuiz" aria-label="Space quiz">
        <div className="quizIntro"><small><Sparkles/>Space quiz</small><h2>Know your sky?</h2>
            <p>Five questions about the worlds, stars and galaxies in the telescope.</p>
            <div className="quizScore"><span>Score</span> <b>{score} / {deck.length}</b></div>
            <div className="quizProgress" aria-hidden="true">{deck.map((_, j) => <i key={j}
                                                                                    className={j < index || answered && j === index ? 'lit' : ''}/>)}</div>
        </div>
        <div className="quizBox" aria-live="polite">
            {q ? <><small>Question {index + 1} of {deck.length}</small><h3>{q.question}</h3>
                <div className="answers">{q.choices.map((n, j) => {
                    const correct = answered && n === q.answer, wrong = n === choice && !correct
                    return <button disabled={answered} key={n} onClick={() => {
                        pick(n);
                        if (n === q.answer) add(score + 1)
                    }} className={correct ? 'correct' : wrong ? 'wrong' : ''}>
                        <span>{correct ? <Check/> : wrong ? <X/> : 'ABCD'[j]}</span>{n}</button>
                })}</div>
                {answered && <><p>
                    <strong>{q.answer === choice ? 'Correct. ' : 'The answer is ' + q.answer + '. '}</strong>{q.why}</p>
                    <div className="quizControls">
                        <button className="jumpLink" onClick={() => select(q.answer)}>Explore {q.answer}<ArrowUpRight/>
                        </button>
                        <button className="gold" onClick={() => {
                            pick('');
                            go(index + 1)
                        }}>{index === deck.length - 1 ? 'See results' : 'Next question'} <ArrowRight/></button>
                    </div>
                </>}
            </> : <><small>Round complete</small><h3>{score} out of {deck.length} correct</h3>
                <p>{score === 5 ? 'A perfect score. Try another round with a new mix of questions.' : 'Try another round, or visit the guided tours to explore the answers.'}</p>
                <div className="quizControls">
                    <button className="gold" onClick={reset}><RotateCcw/>Play again</button>
                    <button className="jumpLink" onClick={() => jump('tours')}>Guided tours <ArrowUpRight/></button>
                </div>
            </>}
        </div>
    </div>
}

function External({href, children}) {
    return <a target="_blank" rel="noreferrer" href={href}>{children} <ArrowUpRight/></a>
}

export function DiscoverPanel({panel, show, status}) {
    if (panel === 'Discover') return <div className="disPanel">
        {experiences.map(([title, Icon]) => <button key={title} className="line" onClick={() => show(title)}>
            <Icon/>{title}<span><ArrowRight/></span></button>)}
        {[...stops, ['about', 'About & links', BookOpen]].map(([key, title, Icon]) => <button key={key} className="line"
                                                                                              onClick={() => {
                                                                                                  show('');
                                                                                                  requestAnimationFrame(() => jump(key))
                                                                                              }}>
            <Icon/>{title}<span><ArrowRight/></span></button>)}</div>
    if (panel === 'Sources & credits') return <div className="disPanel">
        <h3>Sky positions and distances</h3>
        <p>Solar System distances use Astronomy Engine for planetary positions, phases and eclipses. Meteor peaks use
            approximate annual solar longitudes from the IMO calendar. Stellar distances are rounded catalog estimates.
            The sky map uses a geometric horizon and does not model clouds or light pollution.</p>
        <External href="https://github.com/cosinekitty/astronomy">Astronomy Engine</External>
        <External href="https://ssd.jpl.nasa.gov/">NASA JPL Solar System Dynamics</External>
        <External href="https://simbad.cds.unistra.fr/">SIMBAD astronomical database</External>
        <External href="https://github.com/ofrohn/d3-celestial">D3-Celestial · XHIP stars and constellations</External>
        <h3>Images and illustrations</h3>
        <h3>Catalog data</h3>
        <p>December 2026 snapshot. Only systems with reported distances enter the calculator. Extrasolar worlds and
            stellar surfaces are illustrations. Planet data include modeled properties.</p>
        <External href="https://exoplanetarchive.ipac.caltech.edu/">NASA Exoplanet Archive · Caltech/IPAC</External>
        <p>Adapted stellar and deep-sky data are licensed under CC BY-SA 4.0. HYG includes named stars, bright Hipparcos
            stars and nearby stars with distance estimates.</p>
        <External href="https://github.com/astronexus/HYG-Database">HYG 4.1 · David Nash</External>
        <External href="https://github.com/mattiaverga/OpenNGC">OpenNGC · Mattia Verga</External>
        <External href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</External>
        <h3>Images</h3>
        <p>Planetary maps by Solar System Scope are projected onto globes with illustrative lighting. The four Galilean
            moons use surface maps from NASA VTAD’s 3D models. Stellar portraits and the telescope backdrop are
            illustrations. The Moon calendar models illumination with a fixed northern orientation.</p>
        <External href="https://www.solarsystemscope.com/textures/">Solar System Scope</External>
        <External href="https://creativecommons.org/licenses/by/4.0/">Creative Commons Attribution 4.0</External>
        <p>Space imagery comes from NASA, ESA/Hubble, JPL, Caltech, DLR and their collaborators. Photographs are cropped
            and vignetted. Open View details for object-specific credits.</p>
        <External href="https://images.nasa.gov/">NASA Image and Video Library</External>
        <External href="https://esahubble.org/images/">ESA/Hubble image archive</External>
    </div>
    if (panel === 'Privacy') return <div className="disPanel">
        <h3>Cosmic birthday</h3><p>Your date and city are used only in this tab. The image you choose to save or share
        includes both.</p>
        <h3>Your location</h3><p>Your browser asks before sharing your position with the telescope. Coordinates stay in
        memory on this device. The site remembers whether you opted in, so it can request a fresh position when you
        return. Select Live location and then Stop using location to turn it off.</p>
        <h3>Bookmarks</h3><p>{status}.</p><p>Saved object names are kept in browser storage. When cloud sync is enabled,
        those names are also stored in Firestore under an anonymous browser ID. A shared object link contains only its
        catalog name.</p>
        <h3>Web analytics</h3><p>We use Vercel Web Analytics to count visits and page views. The telescope removes query
        parameters and fragments from page URLs before reporting them. It keeps your GPS coordinates and bookmarks out
        of analytics.</p>
        <h3>External services</h3><p>Vercel serves this site. Astronomy code, sky data and images may load from external
        providers such as jsDelivr, GitHub, NASA, ESA/Hubble and Solar System Scope. These requests include standard
        network information such as your IP address.</p>
    </div>
    if (panel === 'Telescope controls') return <div className="disPanel">
        <p>Drag a mapped planet to rotate it. Zoom with the wheel, a pinch or a double tap. Drag at higher magnification
            to move across the surface.</p>
        <dl className="pairs">{[['←  →', 'Previous or next object'], ['+  −', 'Zoom in or out'], ['/', 'Search the catalog'], ['Esc', 'Close a panel or reset the telescope']].map(([key, desc]) =>
            <div key={key}>
                <dt><kbd>{key}</kbd></dt>
                <dd>{desc}</dd>
            </div>)}</dl>
        <p>Use the expand icon for an unobstructed view. The bookmark saves a target. Use the camera to make a postcard
            or the copy icon to share a link.</p>
    </div>
    return null
}

function SiteFooter({show}) {
    return <footer className="siteFoot" id="about" tabIndex={-1}>
        <div className="earthLimb" aria-hidden="true"><i/></div>
        <div className="footInside">
            <div className="footIntro">
                <div className="brand"><img src={logo} alt=""/>The World Out There</div>
                <p>A browser telescope for exploring the night sky, from our Moon to distant galaxies.</p>
                <button className="pill" onClick={() => jump('top')}><ArrowUp/>Back to top</button>
            </div>
            <div><small>Explore</small>
                {['Catalog', 'Sky map', 'Compare', 'Saved', ...experiences.map(([label]) => label)].map(n => <button
                    key={n} onClick={() => show(n)}>{n}</button>)}</div>
            <div><small>Discover</small>
                {stops.map(([key, title]) => <button key={key} onClick={() => jump(key)}>{title}</button>)}</div>
            <div><small>About</small>
                {['Telescope controls', 'Sources & credits', 'Privacy'].map(n => <button key={n}
                                                                                         onClick={() => show(n)}>{n}</button>)}
            </div>
        </div>
        <div className="footBase"><span>© {new Date().getFullYear()} The World Out There</span><span>Built by <External
            href="https://willsekanem.vercel.app">Wills</External></span></div>
    </footer>
}

export default function Discover({date, A, loc, select, show}) {
    return <div className="discovery">
        <LunarCalendar {...{date, A, select}}/>
        <TimeMachine {...{date, A, loc, select}}/>
        <Quiz select={select}/>
        <SiteFooter show={show}/>
    </div>
}
