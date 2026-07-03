// Landmarks and popular destinations in Hubli, Karnataka for our location dropdowns
export const HUBLI_LOCATIONS = [
  {
    address: "Rani Chennamma Circle, Hubli Center",
    lat: 15.3582,
    lng: 75.1328
  },
  {
    address: "Hubli Junction Railway Station, Station Rd",
    lat: 15.3524,
    lng: 75.1480
  },
  {
    address: "KLE Technological University (BVBCET), Vidyanagar",
    lat: 15.3712,
    lng: 75.1206
  },
  {
    address: "Unkal Lake & Park, Saitoon Road",
    lat: 15.3857,
    lng: 75.1228
  },
  {
    address: "Nrupatunga Betta, Vidyanagar Hilltop",
    lat: 15.3875,
    lng: 75.1018
  },
  {
    address: "Indira Gandhi Glass House Palace, Shanti Nagar",
    lat: 15.3615,
    lng: 75.1432
  },
  {
    address: "Hubli Airport, Gokul Road",
    lat: 15.3617,
    lng: 75.0849
  },
  {
    address: "Urban Oasis Mall, Gokul Road",
    lat: 15.3688,
    lng: 75.1091
  },
  {
    address: "Siddharoodha Math, Karwar Road",
    lat: 15.3378,
    lng: 75.1578
  }
];

// Center coordinates for map view
export const MAP_CENTER = [15.3647, 75.1240]; // Hubli Centroid

// Calculate distance in kilometers using Haversine formula
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const d = R * c; // Distance in km
  return d;
};

// Calculate fare based on distance and vehicle type
export const calculateFare = (distance, vehicleType = 'UberGo') => {
  const rates = {
    'UberGo': { base: 40, perKm: 12 },
    'UberXL': { base: 60, perKm: 18 },
    'Auto': { base: 30, perKm: 9 }
  };
  const rate = rates[vehicleType] || rates['UberGo'];
  const fare = rate.base + (distance * rate.perKm);
  return Math.round(fare);
};
