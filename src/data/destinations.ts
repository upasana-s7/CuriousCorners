export type Destination = {
  id: string;
  name: string;
  area: string;
  category: string;
  description: string;
  image: string;
  note: string;
  latitude?: number;
  longitude?: number;
  relatedQuestIds?: string[];
};

const natureImage = 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1100&auto=format&fit=crop&q=85';
const cityImage = 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1100&auto=format&fit=crop&q=85';
const artImage = 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=1100&auto=format&fit=crop&q=85';
const cafeImage = 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1100&auto=format&fit=crop&q=85';

export const destinations: Destination[] = [
  { id: 'cubbon-park', name: 'Cubbon Park', area: 'Sampangi Rama Nagara', category: 'Outdoors & Nature', description: 'A leafy pause in the middle of the city, best found on foot.', image: natureImage, latitude: 12.97417, longitude: 77.59342, note: 'Morning favourite · 2–3 hrs' },
  { id: 'tipu-palace', name: "Tipu Sultan's Summer Palace", area: 'Chamrajpet', category: 'Culture & Heritage', description: 'Carved teak pillars and quiet courtyards from old Bengaluru.', image: artImage, latitude: 12.95948, longitude: 77.5738, note: 'Heritage · 1–2 hrs' },
  { id: 'lalbagh', name: 'Lalbagh Botanical Garden', area: 'Mavalli', category: 'Outdoors & Nature', description: 'Glasshouse mornings, old trees and paths that invite a detour.', image: natureImage, latitude: 12.94889, longitude: 77.58667, note: 'Garden walk · 2 hrs' },
  { id: 'blr-museum', name: 'National Gallery of Modern Art', area: 'Vasanth Nagar', category: 'Art & Creativity', description: 'A calm gallery and shaded verandahs inside a restored mansion.', image: artImage, latitude: 12.98919, longitude: 77.58799, note: 'Slow afternoon · 1–2 hrs' },
  { id: 'sankey-tank', name: 'Sankey Tank', area: 'Sadashivanagar', category: 'Lakes & Waterfronts', description: 'A lakeside loop for an easy stroll away from the rush.', image: natureImage, latitude: 13.0093327, longitude: 77.5757293, note: 'Sunset walk · 1 hr' },
  { id: 'indiranagar-lanes', name: 'Indiranagar back lanes', area: 'Indiranagar', category: 'Streets & Neighbourhoods', description: 'Independent cafés, tiny shops and unhurried side streets.', image: cityImage, latitude: 12.97329, longitude: 77.64047, note: 'Neighbourhood wander · 2 hrs' },
  { id: 'third-wave-coffee', name: 'Third Wave Coffee Roasters', area: 'Indiranagar', category: 'Cafes & Hangout Spots', description: 'A neighbourhood coffee stop for a good cup and a slower start.', image: cafeImage, latitude: 12.9718, longitude: 77.6408, note: 'Coffee break · 45 mins' },
  { id: 'bangalore-palace', name: 'Bengaluru Palace', area: 'Vasanth Nagar', category: 'Culture & Heritage', description: 'A landmark palace with Tudor-inspired architecture and historic interiors.', image: artImage, latitude: 12.9987, longitude: 77.592, note: 'Architecture · 1–2 hrs' },
  { id: 'vidhana-soudha', name: 'Vidhana Soudha', area: 'Ambedkar Veedhi', category: 'Culture & Heritage', description: 'An iconic granite landmark best admired from the public streets around it.', image: cityImage, latitude: 12.9796, longitude: 77.5907, note: 'Architecture walk · 30 mins' },
  { id: 'visvesvaraya-museum', name: 'Visvesvaraya Industrial & Technological Museum', area: 'Cubbon Park', category: 'Art & Creativity', description: 'Hands-on science and engineering exhibits in the heart of the city.', image: artImage, latitude: 12.9753, longitude: 77.5963, note: 'Curious afternoon · 1–2 hrs' },
  { id: 'chitrakala-parishath', name: 'Karnataka Chitrakala Parishath', area: 'Kumara Park', category: 'Art & Creativity', description: 'A cluster of galleries and art spaces worth exploring at an unhurried pace.', image: artImage, latitude: 12.9987, longitude: 77.5803, note: 'Gallery visit · 1 hr' },
  { id: 'ulsoor-lake', name: 'Ulsoor Lake', area: 'Halasuru', category: 'Lakes & Waterfronts', description: 'A city lake with island views and a relaxed walking edge.', image: natureImage, latitude: 12.9817, longitude: 77.6197, note: 'Waterfront pause · 45 mins' },
  { id: 'agara-lake', name: 'Agara Lake', area: 'HSR Layout', category: 'Lakes & Waterfronts', description: 'A popular urban wetland for birdwatching and an evening walk.', image: natureImage, latitude: 12.9205, longitude: 77.637, note: 'Nature break · 1 hr' },
  { id: 'kaikondrahalli-lake', name: 'Kaikondrahalli Lake', area: 'Sarjapur Road', category: 'Lakes & Waterfronts', description: 'A restored lake ecosystem with a walking trail and birdlife.', image: natureImage, latitude: 12.912, longitude: 77.674, note: 'Birdwatching · 1 hr' },
  { id: 'bugle-rock', name: 'Bugle Rock Park', area: 'Basavanagudi', category: 'Outdoors & Nature', description: 'A green neighbourhood park set around striking ancient rock formations.', image: natureImage, latitude: 12.943, longitude: 77.568, note: 'Rock garden walk · 45 mins' },
  { id: 'jp-park', name: 'Jayaprakash Narayan Biodiversity Park', area: 'Mathikere', category: 'Outdoors & Nature', description: 'A large green park with walking paths, gardens and quiet corners.', image: natureImage, latitude: 13.039, longitude: 77.558, note: 'Green escape · 1–2 hrs' },
  { id: 'church-street', name: 'Church Street', area: 'Central Bengaluru', category: 'Streets & Neighbourhoods', description: 'Bookshops, cafés, music and busy city energy along a walkable street.', image: cityImage, latitude: 12.9752, longitude: 77.605, note: 'Street wander · 1 hr' },
  { id: 'commercial-street', name: 'Commercial Street', area: 'Tasker Town', category: 'Streets & Neighbourhoods', description: 'A lively shopping street full of small stores and local discoveries.', image: cityImage, latitude: 12.983, longitude: 77.608, note: 'Shopping walk · 1–2 hrs' },
  { id: 'vv-puram-food-street', name: 'V. V. Puram Food Street', area: 'Basavanagudi', category: 'Food & Drinks', description: 'A much-loved food lane for sampling Bengaluru street-food favourites.', image: cafeImage, latitude: 12.955, longitude: 77.568, note: 'Food trail · 1 hr' },
  { id: 'malleswaram-8th-cross', name: 'Malleswaram 8th Cross', area: 'Malleswaram', category: 'Food & Drinks', description: 'A traditional market stretch with snacks, flowers and neighbourhood shops.', image: cityImage, latitude: 13.003, longitude: 77.57, note: 'Market wander · 1 hr' },
  { id: 'rangashankara', name: 'Ranga Shankara', area: 'JP Nagar', category: 'Art & Creativity', description: 'A beloved theatre venue with a lively performing-arts calendar.', image: artImage, latitude: 12.908, longitude: 77.601, note: 'Theatre evening · 2 hrs' },
  { id: 'rangoli-metro', name: 'Rangoli Metro Art Center', area: 'MG Road', category: 'Art & Creativity', description: 'A public-facing arts space near the metro with exhibitions and cultural events.', image: artImage, latitude: 12.975, longitude: 77.606, note: 'Art stop · 30–60 mins' },
  { id: 'mg-road', name: 'M. G. Road promenade', area: 'Central Bengaluru', category: 'Streets & Neighbourhoods', description: 'A classic central Bengaluru walk linking shops, cafés and metro landmarks.', image: cityImage, latitude: 12.975, longitude: 77.606, note: 'City stroll · 45 mins' },
  { id: 'coffee-board-layout', name: 'Coffee Board Layout cafés', area: 'Hebbal', category: 'Cafes & Hangout Spots', description: 'A quieter north Bengaluru neighbourhood for a relaxed café break.', image: cafeImage, latitude: 13.047, longitude: 77.598, note: 'Coffee break · 1 hr' },
  { id: 'jayanagar-4th-block', name: 'Jayanagar 4th Block', area: 'Jayanagar', category: 'Cafes & Hangout Spots', description: 'A lively neighbourhood hub for snacks, shopping and casual meet-ups.', image: cafeImage, latitude: 12.925, longitude: 77.583, note: 'Local hangout · 1 hr' },
  { id: 'sankey-road', name: 'Sankey Road', area: 'Vasanth Nagar', category: 'Streets & Neighbourhoods', description: 'A leafy north-central city stretch for a slow architecture-and-street walk.', image: cityImage, latitude: 12.993, longitude: 77.585, note: 'Street walk · 45 mins' },
  { id: 'basavanagudi-market', name: 'Gandhi Bazaar', area: 'Basavanagudi', category: 'Food & Drinks', description: 'A traditional market street known for flowers, snacks and local shopping.', image: cafeImage, latitude: 12.943, longitude: 77.568, note: 'Market and food · 1 hr' },
  { id: 'bangalore-fort', name: 'Bengaluru Fort', area: 'Chamrajpet', category: 'Culture & Heritage', description: 'A surviving piece of the old fort complex, offering a glimpse into the city’s layered history.', image: cityImage, latitude: 12.9592, longitude: 77.5731, note: 'Heritage stop · 30–45 mins' },
  { id: 'bull-temple', name: 'Dodda Basavana Gudi (Bull Temple)', area: 'Basavanagudi', category: 'Culture & Heritage', description: 'A landmark Dravidian-style temple in the heart of Basavanagudi; observe respectfully and follow visitor guidance.', image: artImage, latitude: 12.9437, longitude: 77.5681, note: 'Heritage visit · 30–45 mins' },
  { id: 'freedom-park', name: 'Freedom Park', area: 'Gandhi Nagar', category: 'Outdoors & Nature', description: 'A central public park on the grounds of the former jail, with open lawns and a distinctive civic history.', image: natureImage, latitude: 12.9788, longitude: 77.5712, note: 'City park · 45–60 mins' },
  { id: 'bannerghatta-nature-edge', name: 'Bannerghatta Biological Park', area: 'Bannerghatta', category: 'Outdoors & Nature', description: 'A major nature and wildlife destination on the southern edge of Bengaluru; check official visitor information before travelling.', image: natureImage, latitude: 12.8002, longitude: 77.5770, note: 'Nature outing · Half day' },
  { id: 'ctr-malleswaram', name: 'Central Tiffin Room (CTR)', area: 'Malleswaram', category: 'Food & Drinks', description: 'A long-running Bengaluru tiffin institution known for its dosa; check current hours before visiting.', image: cafeImage, latitude: 13.0033, longitude: 77.5697, note: 'Local breakfast · 45–60 mins' },
  { id: 'brahmins-coffee-bar', name: "Brahmin's Coffee Bar", area: 'Shankarapuram', category: 'Food & Drinks', description: 'A compact, well-known South Indian breakfast stop in the Basavanagudi area.', image: cafeImage, latitude: 12.9504, longitude: 77.5685, note: 'Quick tiffin stop · 30 mins' },
  { id: 'jakkur-lake', name: 'Jakkur Lake', area: 'Jakkur', category: 'Lakes & Waterfronts', description: 'A northern Bengaluru lake and wetland landscape; stay on permitted public paths and respect habitat signage.', image: natureImage, latitude: 13.0787, longitude: 77.6062, note: 'Wetland pause · 45–60 mins' },
  { id: 'hebbal-lake', name: 'Hebbal Lake', area: 'Hebbal', category: 'Lakes & Waterfronts', description: 'A large urban lake known for birdlife and views from designated public areas.', image: natureImage, latitude: 13.0358, longitude: 77.5913, note: 'Birdwatching · 45–60 mins' },
  { id: 'lalbagh-west-gate', name: 'Lalbagh West Gate neighbourhood', area: 'Mavalli', category: 'Cafes & Hangout Spots', description: 'A useful starting point for pairing a garden visit with a nearby café stop.', image: cafeImage, latitude: 12.9505, longitude: 77.5845, note: 'Garden-side break · 1 hr' },
];

export const categories = ['All', 'Outdoors & Nature', 'Culture & Heritage', 'Food & Drinks', 'Art & Creativity', 'Lakes & Waterfronts', 'Streets & Neighbourhoods', 'Cafes & Hangout Spots'];
