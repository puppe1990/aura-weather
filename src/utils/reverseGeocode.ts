export interface ReverseGeocodeResult {
  name: string
  admin1?: string
  countryCode?: string
}

export interface BigDataCloudResponse {
  city?: string
  locality?: string
  principalSubdivision?: string
  countryCode?: string
  localityInfo?: {
    administrative?: Array<{
      order?: number
      name?: string
      description?: string
    }>
  }
}

const NEIGHBORHOOD_PATTERN = /distrito|bairro|subúrbio|suburb|neighbo/i
const CITY_PATTERN = /cidade|city/i

export function parseReverseGeocode(
  data: BigDataCloudResponse | null,
): ReverseGeocodeResult | null {
  if (!data) {
    return null
  }
  const admins = [...(data.localityInfo?.administrative ?? [])].reverse()
  const isNeighborhood = (entry: { description?: string }) =>
    NEIGHBORHOOD_PATTERN.test(entry.description ?? '')
  const neighborhood = admins.find(isNeighborhood)
  const city = admins.find(
    (entry) => !isNeighborhood(entry) && CITY_PATTERN.test(entry.description ?? ''),
  )
  const name = neighborhood?.name || city?.name || data.locality || data.city
  if (!name) {
    return null
  }
  return {
    name,
    admin1: city?.name || data.principalSubdivision,
    countryCode: data.countryCode,
  }
}
