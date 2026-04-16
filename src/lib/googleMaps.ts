import { supabase } from './supabase'

/**
 * Get API key from settings
 */
async function getGoogleMapsApiKey(userId: string): Promise<string | null> {
  const { data } = await supabase
    .from('settings')
    .select('google_maps_api_key')
    .eq('user_id', userId)
    .single()

  return data?.google_maps_api_key || null
}

/**
 * Geocode an address to get lat/lng using Google Geocoding API
 */
export async function geocodeAddress(
  address: string,
  userId: string
): Promise<{ lat: number; lng: number } | null> {
  const apiKey = await getGoogleMapsApiKey(userId)
  if (!apiKey) throw new Error('Google Maps API key not configured')

  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`
    )

    if (!response.ok) throw new Error('Geocoding failed')

    const data = await response.json()

    if (data.results && data.results.length > 0) {
      const { lat, lng } = data.results[0].geometry.location
      return { lat, lng }
    }

    return null
  } catch (error) {
    console.error('Geocoding error:', error)
    throw error
  }
}

/**
 * Get Street View Static image URL for an address
 */
export async function getStreetViewUrl(
  address: string,
  userId: string,
  width: number = 400,
  height: number = 300
): Promise<string | null> {
  const apiKey = await getGoogleMapsApiKey(userId)
  if (!apiKey) throw new Error('Google Maps API key not configured')

  try {
    // First geocode the address to get lat/lng
    const coords = await geocodeAddress(address, userId)
    if (!coords) return null

    // Return Street View Static API URL
    return `https://maps.googleapis.com/maps/api/streetview?size=${width}x${height}&location=${coords.lat},${coords.lng}&fov=90&heading=0&pitch=0&key=${apiKey}`
  } catch (error) {
    console.error('Street View error:', error)
    return null
  }
}

/**
 * Initialize Google Map on a page (requires Maps JavaScript API)
 * Call this in useEffect on pages that need interactive maps
 */
export async function initializeMap(
  containerId: string,
  address: string,
  userId: string,
  zoom: number = 15
): Promise<any> {
  const apiKey = await getGoogleMapsApiKey(userId)
  if (!apiKey) throw new Error('Google Maps API key not configured')

  // Load Maps JavaScript API if not already loaded
  if (!(window as any).google) {
    await loadGoogleMapsScript(apiKey)
  }

  // Geocode address
  const coords = await geocodeAddress(address, userId)
  if (!coords) throw new Error('Could not geocode address')

  // Create map
  const mapElement = document.getElementById(containerId)
  if (!mapElement) throw new Error(`Container ${containerId} not found`)

  const map = new (window as any).google.maps.Map(mapElement, {
    zoom,
    center: { lat: coords.lat, lng: coords.lng },
  })

  // Add marker
  new (window as any).google.maps.Marker({
    position: { lat: coords.lat, lng: coords.lng },
    map,
    title: address,
  })

  return map
}

/**
 * Load Google Maps JavaScript API script
 */
function loadGoogleMapsScript(apiKey: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if ((window as any).google) {
      resolve()
      return
    }

    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`
    script.async = true
    script.defer = true

    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Google Maps API'))

    document.head.appendChild(script)
  })
}

/**
 * Get reverse geocoding (lat/lng to address)
 */
export async function reverseGeocode(
  lat: number,
  lng: number,
  userId: string
): Promise<string | null> {
  const apiKey = await getGoogleMapsApiKey(userId)
  if (!apiKey) throw new Error('Google Maps API key not configured')

  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`
    )

    if (!response.ok) throw new Error('Reverse geocoding failed')

    const data = await response.json()

    if (data.results && data.results.length > 0) {
      return data.results[0].formatted_address
    }

    return null
  } catch (error) {
    console.error('Reverse geocoding error:', error)
    throw error
  }
}
