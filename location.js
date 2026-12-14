// Only the opt-in survives a reload. Position fixes stay in memory.
export function follow(geo, update, fail) {
  let active = true, id
  const stop = () => {
    active = false
    if (id !== undefined) geo.clearWatch(id)
  }
  const error = ({code}) => {
    if (!active) return
    stop()
    fail(code === 1 ? 'Location is blocked. Allow location access in your browser’s site settings, then try again.'
      : code === 3 ? 'Your device took too long to find you. Try again with a clearer signal.'
      : 'Your location is unavailable. Check that location services are enabled on this device.')
  }
  if (!geo) {
    fail('Location is unavailable in this browser. Open the secure site in Safari or Chrome.')
    return stop
  }
  try {
    id = geo.watchPosition(({coords}) => {
      if (active) update([coords.latitude, coords.longitude])
    }, error, {enableHighAccuracy:false, timeout:15000, maximumAge:30000})
  } catch {error({code:1})}
  return stop
}
