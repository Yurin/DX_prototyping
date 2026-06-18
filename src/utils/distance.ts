export function haversineDistanceKm(
  from: { latitude: number; longitude: number },
  to: { latitude: number; longitude: number }
) {
  const earthRadiusKm = 6371;
  const dLat = toRadians(to.latitude - from.latitude);
  const dLon = toRadians(to.longitude - from.longitude);
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function estimateTravelMinutes(distanceKm: number, transportType?: string) {
  const speedKmH =
    transportType === "bicycle" ? 10 : transportType === "car" ? 18 : transportType === "public_transport" ? 12 : 4;
  return Math.max(1, Math.round((distanceKm / speedKmH) * 60));
}

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}
