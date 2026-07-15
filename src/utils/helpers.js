// HYKR - Math & Formatting Utility Helpers

// 1. Haversine Geodesic Distance Formula
export function calculateGeodesicDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// 2. Format Duration (seconds to hh:mm:ss or mm:ss)
export function formatDuration(totalSeconds) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  
  if (hrs > 0) {
    return [
      hrs.toString().padStart(2, '0'),
      mins.toString().padStart(2, '0'),
      secs.toString().padStart(2, '0')
    ].join(':');
  }
  
  return [
    mins.toString().padStart(2, '0'),
    secs.toString().padStart(2, '0')
  ].join(':');
}

// 3. Naismith's Rule estimated hiking hours: 4.5 km/h base speed + 1 hour per 600m ascent
export function calculateNaismithDuration(distanceKm, elevationGainM) {
  const baseHours = distanceKm / 4.5;
  const climbingHours = elevationGainM / 600;
  const totalHours = baseHours + climbingHours;
  
  const totalMins = Math.round(totalHours * 60);
  if (totalMins >= 60) {
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    return `${hrs}h ${mins}m`;
  }
  return `${totalMins}m`;
}

// 4. Map Difficulty to badge class CSS tokens
export function getDifficultyClass(difficulty) {
  switch (difficulty) {
    case "Easy": return "badge-easy";
    case "Moderate": return "badge-moderate";
    case "Challenging": return "badge-challenging";
    case "Expert": return "badge-expert";
    default: return "badge-easy";
  }
}
