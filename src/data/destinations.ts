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

export const destinations: Destination[] = [
  {
    id: 'cubbon-park',
    name: 'Cubbon Park',
    area: 'Sampangi Rama Nagara',
    category: 'Outdoors',
    description: 'A leafy pause in the middle of the city, best found on foot.',
    image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1100&auto=format&fit=crop&q=85',
    latitude: 12.97417,
    longitude: 77.59342,
    note: 'Morning favourite · 2–3 hrs',
  },
  {
    id: 'tipu-palace',
    name: "Tipu Sultan's Summer Palace",
    area: 'Chamrajpet',
    category: 'Culture',
    description: 'Carved teak pillars and quiet courtyards from old Bengaluru.',
    image: 'https://images.unsplash.com/photo-1606293926075-69a00dbfde81?w=1100&auto=format&fit=crop&q=85',
    latitude: 12.95948,
    longitude: 77.5738,
    note: 'Heritage · 1–2 hrs',
  },
  {
    id: 'lalbagh',
    name: 'Lalbagh Botanical Garden',
    area: 'Mavalli',
    category: 'Outdoors',
    description: 'Glasshouse mornings, old trees and paths that invite a detour.',
    image: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1100&auto=format&fit=crop&q=85',
    latitude: 12.94889,
    longitude: 77.58667,
    note: 'Garden walk · 2 hrs',
  },
  {
    id: 'blr-museum',
    name: 'National Gallery of Modern Art',
    area: 'Vasanth Nagar',
    category: 'Art & culture',
    description: 'A calm gallery and shaded verandahs inside a restored mansion.',
    image: 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=1000&auto=format&fit=crop&q=85',
    latitude: 12.98919,
    longitude: 77.58799,
    note: 'Slow afternoon · 1–2 hrs',
  },
  {
    id: 'sankey-tank',
    name: 'Sankey Tank',
    area: 'Sadashivanagar',
    category: 'Outdoors',
    description: 'A lakeside loop for an easy sunset stroll away from the rush.',
    image: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1000&auto=format&fit=crop&q=85',
    latitude: 13.0093327,
    longitude: 77.5757293,
    note: 'Sunset walk · 1 hr',
  },
  {
    id: 'indiranagar-lanes',
    name: 'Indiranagar back lanes',
    area: 'Indiranagar',
    category: 'Neighbourhoods',
    description: 'Independent cafés, tiny shops and unhurried side streets.',
    image: 'https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=1000&auto=format&fit=crop&q=85',
    latitude: 12.97329,
    longitude: 77.64047,
    note: 'Neighbourhood wander · 2 hrs',
  },
  {
    id: 'third-wave-coffee',
    name: 'Third Wave Coffee Roasters',
    area: 'Indiranagar',
    category: 'Food & drink',
    description: 'A neighbourhood coffee stop for a good cup and a slower start.',
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1000&auto=format&fit=crop&q=85',
    note: 'Coffee break · 45 mins',
  },
];

export const categories = ['All', 'Outdoors', 'Culture', 'Food & drink', 'Neighbourhoods'];
