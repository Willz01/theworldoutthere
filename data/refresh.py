"""Rebuild the astronomy snapshots with Python 3 and beautifulsoup4. No requests at app runtime."""
import csv, io, json, os, re, tempfile
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urlencode
from bs4 import BeautifulSoup

root = Path(__file__).parent
tmp = tempfile.TemporaryDirectory()
cache = Path(os.environ.get("SKY_CACHE", tmp.name))
cache.mkdir(exist_ok=True, parents=True)
def fetch(key,url):
    f = cache/key
    if not f.exists():
        with urlopen(url, timeout=120) as res:
            f.write_bytes(res.read())
    return f.read_text(encoding="utf-8-sig")

def save(name, value):
    (root/(name+".json")).write_text(json.dumps(value,ensure_ascii=False,separators=(',',':'),allow_nan=False)+'\n')

def table(name,path):
    html=fetch(name+".html","https://ssd.jpl.nasa.gov/"+path)
    return [[c.get_text(strip=True).split()[0] if c.get_text(strip=True) else '' for c in r.select('td')]
            for r in BeautifulSoup(html,"html.parser").select_one('table').select('tr') if r.select('td')]

solar={}
elements=fetch('orbits.html','https://ssd.jpl.nasa.gov/planets/approx_pos.html')
for row in table('phys','planets/phys_par.html'):
    name=row[0]
    if not name or name=='Earth': continue
    a,e,i=map(float,re.search('^'+name+r'\s+([\d.]+)\s+([\d.]+)\s+([-\d.]+)',elements,re.M).groups())
    solar[name]=dict(axis=a,ecc=e,inc=i,radius=float(row[1]),mass=float(row[3]),albedo=float(row[8]),
                     density=float(row[4]),gravity=float(row[9]),escape=float(row[10]))
for row in table('sats','sats/elem/'):
    if row[2] in ('Moon','Io','Ganymede','Callisto','Europa'):
        solar[row[2]]=dict(axis=float(row[7]),ecc=float(row[8]),inc=float(row[11]),frame=row[5])
assert len(solar)==12
save('orbits',solar)
deep={}
for name,filename in [('ngc','NGC'),('add','addendum')]:
    rows=fetch(name+'.csv','https://raw.githubusercontent.com/mattiaverga/OpenNGC/master/database_files/'+filename+'.csv')
    for r in csv.DictReader(io.StringIO(rows), delimiter=';'):
        if r['Type']=='Dup' or not r['MajAx']: continue
        if r['Name']=='NGC7293' or r['M'] in '031 033 051 081 082 087 101 104 064 074 001 042 045'.split():
            key='M'+str(int(r['M'])) if r['M'] else r['Name']
            deep[key]={k:r[k] for k in ['MajAx','MinAx','PosAng','B-Mag','SurfBr','Hubble','RadVel','Redshift','Common names'] if r[k]}
assert len(deep)==14
save('deep',deep)

constellations={c['id']:c['properties']['name'] for c in json.loads(fetch('cons.json','https://raw.githubusercontent.com/ofrohn/d3-celestial/master/data/constellations.json'))['features']}
hyg=fetch('hyg.csv','https://raw.githubusercontent.com/astronexus/HYG-Database/main/hyg/CURRENT/hygdata_v41.csv')
stars=[]
for r in csv.DictReader(io.StringIO(hyg)):
    dist=float(r['dist'])
    name=r['proper']
    if not 0<dist<100000 or not (name or r['hip'] and (float(r['mag'])<=6 or dist*3.26156<=25)): continue
    if name=='p Eridani' and not r['hip']: continue
    stars.append([name or 'HIP '+r['hip'],int(r['hip'] or 0),int(r['hd'] or 0),r['bf'].strip(),constellations[r['con']],
                  round(float(r['ra'])*15,6),float(r['dec']),dist,float(r['mag']),float(r['absmag']),r['spect'],
                  float(r['ci']) if r['ci'] else None,float(r['pmra']),float(r['pmdec']),float(r['rv']) or None,r['id']])
stars.sort(key=lambda s:(s[0].startswith('HIP '),s[8]))
save('stars',stars)

def tap(key,fields):
    query=urlencode({'query':'select '+fields+' from pscomppars','format':'json'})
    rows=json.loads(fetch(key+'.json','https://exoplanetarchive.ipac.caltech.edu/TAP/sync?'+query))
    return {r['pl_name']:r for r in rows}

data=tap('planets','pl_name,hostname,hip_name,hd_name,discoverymethod,disc_year,disc_facility,pl_orbper,pl_orbsmax,pl_rade,pl_bmasse,pl_bmassprov,pl_eqt,sy_dist,ra,dec,st_teff,st_rad,st_mass,sy_vmag,st_spectype')
extras=tap('more','pl_name,pl_rade_reflink,pl_orbeccen,pl_insol,pl_orbincl,sy_snum,st_age,st_met,sy_pnum')
limits=tap('limits','pl_name,pl_radelim,pl_bmasselim,pl_orbeccenlim,pl_orbsmaxlim,pl_orbperlim,pl_insollim,pl_eqtlim,st_agelim,st_radlim,st_masslim,st_tefflim')
assert data.keys()==extras.keys()==limits.keys()
planets=[]
for name,r in data.items():
    if not r['sy_dist'] or r['sy_dist']<=0: continue
    r.update(extras[name])
    for key,limit in limits[name].items():
        if key.endswith('lim') and limit: r[key[:-3]]=None
    planets.append([r[k] for k in 'pl_name hostname hip_name hd_name discoverymethod disc_year disc_facility pl_orbper pl_orbsmax pl_rade pl_bmasse pl_bmassprov pl_eqt sy_dist ra dec st_teff st_rad st_mass sy_vmag st_spectype pl_orbeccen pl_insol sy_snum st_age sy_pnum'.split()]+[int('CALCULATED_VALUE' in (r['pl_rade_reflink'] or ''))])
planets.sort(key=lambda p:(p[13],p[0]))
assert len(planets)>6000
save('planets',planets)
print(len(stars),len(planets))
