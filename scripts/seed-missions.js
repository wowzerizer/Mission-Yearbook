const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Sample missions (representative selection from around the world)
const missions = [
  // United States
  { name: 'Arizona Phoenix Mission', country: 'United States', language: 'English' },
  { name: 'Arizona Tempe Mission', country: 'United States', language: 'English' },
  { name: 'California Los Angeles Mission', country: 'United States', language: 'English' },
  { name: 'California San Diego Mission', country: 'United States', language: 'English' },
  { name: 'California Oakland Mission', country: 'United States', language: 'English' },
  { name: 'California Sacramento Mission', country: 'United States', language: 'English' },
  { name: 'California Fresno Mission', country: 'United States', language: 'English' },
  { name: 'Colorado Denver North Mission', country: 'United States', language: 'English' },
  { name: 'Colorado Denver South Mission', country: 'United States', language: 'English' },
  { name: 'Florida Orlando Mission', country: 'United States', language: 'English' },
  { name: 'Florida Tampa Mission', country: 'United States', language: 'English' },
  { name: 'Georgia Atlanta North Mission', country: 'United States', language: 'English' },
  { name: 'Idaho Boise Mission', country: 'United States', language: 'English' },
  { name: 'Nevada Las Vegas Mission', country: 'United States', language: 'English' },
  { name: 'New York New York North Mission', country: 'United States', language: 'English' },
  { name: 'Texas Dallas Mission', country: 'United States', language: 'English' },
  { name: 'Texas Houston Mission', country: 'United States', language: 'English' },
  { name: 'Texas San Antonio Mission', country: 'United States', language: 'English' },
  { name: 'Utah Provo Mission', country: 'United States', language: 'English' },
  { name: 'Utah Salt Lake City Mission', country: 'United States', language: 'English' },
  { name: 'Utah Salt Lake City South Mission', country: 'United States', language: 'English' },
  { name: 'Utah Ogden Mission', country: 'United States', language: 'English' },
  { name: 'Washington Seattle Mission', country: 'United States', language: 'English' },

  // Latin America - Spanish
  { name: 'Argentina Buenos Aires North Mission', country: 'Argentina', language: 'Spanish' },
  { name: 'Argentina Buenos Aires South Mission', country: 'Argentina', language: 'Spanish' },
  { name: 'Argentina Mendoza Mission', country: 'Argentina', language: 'Spanish' },
  { name: 'Chile Santiago North Mission', country: 'Chile', language: 'Spanish' },
  { name: 'Chile Santiago South Mission', country: 'Chile', language: 'Spanish' },
  { name: 'Chile Concepcion Mission', country: 'Chile', language: 'Spanish' },
  { name: 'Colombia Bogota North Mission', country: 'Colombia', language: 'Spanish' },
  { name: 'Colombia Bogota South Mission', country: 'Colombia', language: 'Spanish' },
  { name: 'Ecuador Guayaquil North Mission', country: 'Ecuador', language: 'Spanish' },
  { name: 'Mexico Mexico City North Mission', country: 'Mexico', language: 'Spanish' },
  { name: 'Mexico Mexico City South Mission', country: 'Mexico', language: 'Spanish' },
  { name: 'Mexico Guadalajara Mission', country: 'Mexico', language: 'Spanish' },
  { name: 'Mexico Monterrey Mission', country: 'Mexico', language: 'Spanish' },
  { name: 'Peru Lima North Mission', country: 'Peru', language: 'Spanish' },
  { name: 'Peru Lima South Mission', country: 'Peru', language: 'Spanish' },

  // Latin America - Portuguese
  { name: 'Brazil São Paulo North Mission', country: 'Brazil', language: 'Portuguese' },
  { name: 'Brazil São Paulo South Mission', country: 'Brazil', language: 'Portuguese' },
  { name: 'Brazil Rio de Janeiro Mission', country: 'Brazil', language: 'Portuguese' },
  { name: 'Brazil Curitiba Mission', country: 'Brazil', language: 'Portuguese' },
  { name: 'Brazil Porto Alegre Mission', country: 'Brazil', language: 'Portuguese' },

  // Europe
  { name: 'England London Mission', country: 'England', language: 'English' },
  { name: 'England Manchester Mission', country: 'England', language: 'English' },
  { name: 'France Paris Mission', country: 'France', language: 'French' },
  { name: 'Germany Berlin Mission', country: 'Germany', language: 'German' },
  { name: 'Germany Frankfurt Mission', country: 'Germany', language: 'German' },
  { name: 'Italy Rome Mission', country: 'Italy', language: 'Italian' },
  { name: 'Italy Milan Mission', country: 'Italy', language: 'Italian' },
  { name: 'Portugal Lisbon Mission', country: 'Portugal', language: 'Portuguese' },
  { name: 'Spain Barcelona Mission', country: 'Spain', language: 'Spanish' },
  { name: 'Spain Madrid Mission', country: 'Spain', language: 'Spanish' },

  // Asia & Pacific
  { name: 'Australia Melbourne Mission', country: 'Australia', language: 'English' },
  { name: 'Australia Sydney Mission', country: 'Australia', language: 'English' },
  { name: 'Japan Tokyo North Mission', country: 'Japan', language: 'Japanese' },
  { name: 'Japan Tokyo South Mission', country: 'Japan', language: 'Japanese' },
  { name: 'Korea Seoul Mission', country: 'South Korea', language: 'Korean' },
  { name: 'Philippines Cebu Mission', country: 'Philippines', language: 'Tagalog' },
  { name: 'Philippines Manila Mission', country: 'Philippines', language: 'Tagalog' },
  { name: 'Philippines Quezon City Mission', country: 'Philippines', language: 'Tagalog' },
  { name: 'Taiwan Taichung Mission', country: 'Taiwan', language: 'Mandarin' },
  { name: 'Taiwan Taipei Mission', country: 'Taiwan', language: 'Mandarin' },

  // Africa
  { name: 'Ghana Accra Mission', country: 'Ghana', language: 'English' },
  { name: 'Nigeria Lagos Mission', country: 'Nigeria', language: 'English' },
  { name: 'South Africa Johannesburg Mission', country: 'South Africa', language: 'English' },

  // Pacific Islands
  { name: 'Fiji Suva Mission', country: 'Fiji', language: 'Fijian' },
  { name: 'New Zealand Auckland Mission', country: 'New Zealand', language: 'English' },
  { name: 'Samoa Apia Mission', country: 'Samoa', language: 'Samoan' },
  { name: 'Tonga Nukualofa Mission', country: 'Tonga', language: 'Tongan' },
];

// Create mission objects with IDs
const missionData = missions.map(m => ({
  id: generateId(),
  ...m,
  createdAt: new Date().toISOString(),
}));

// Write to file
const filePath = path.join(DATA_DIR, 'missions.json');
fs.writeFileSync(filePath, JSON.stringify(missionData, null, 2));

console.log(`✓ Seeded ${missionData.length} missions to ${filePath}`);

// Initialize empty arrays for other collections if they don't exist
const collections = ['users', 'profiles', 'missionAreas', 'serviceAreas', 'conversations', 'messages'];

collections.forEach(collection => {
  const collectionPath = path.join(DATA_DIR, `${collection}.json`);
  if (!fs.existsSync(collectionPath)) {
    fs.writeFileSync(collectionPath, '[]');
    console.log(`✓ Initialized empty ${collection}.json`);
  }
});

console.log('\n✓ Seed complete!');
