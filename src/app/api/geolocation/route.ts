import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const geoRes = await fetch('http://ip-api.com/json')
    const geoData = await geoRes.json()
    return NextResponse.json({
      country: geoData.country,
      city: geoData.countryCode,
      region: geoData.regionName,
      latitude: geoData.lat,
      longitude: geoData.lon,
      timezone: geoData.timezone,
      isp: geoData.isp
    })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch geolocation' }, { status: 500 })
  }
}
