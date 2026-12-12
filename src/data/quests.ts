export type QuestCategory = 'Places' | 'Food' | 'Culture' | 'Hidden Gems' | 'Activities';

export type Quest = {
  id: string;
  title: string;
  location: string;
  description: string;
  category: QuestCategory;
  difficulty: 'Easy' | 'Wanderer' | 'Curious';
  points: number;
  duration: string;
  featured?: boolean;
  destinationId?: string;
  instructions: string[];
};

export const sampleQuests: Quest[] = [
  {
    id: 'cubbon-noticer', title: 'A slower lap of Cubbon', location: 'Cubbon Park · Central Bengaluru',
    description: 'Trade the straight path for a little wandering. Find a quiet corner and notice three small things you might usually pass by.',
    category: 'Places', difficulty: 'Easy', points: 30, duration: 'About 30 min', featured: true, destinationId: 'cubbon-park',
    instructions: ['Enter the park and choose a path you have not taken before.', 'Pause somewhere shady and notice three details around you.', 'Finish your wander with a note about the detail you liked best.'],
  },
  {
    id: 'coffee-pause', title: 'The neighbourhood coffee pause', location: 'Indiranagar · East Bengaluru',
    description: 'Settle in at a local coffee stop. Take your time with a cup and let the neighbourhood set the pace.',
    category: 'Food', difficulty: 'Easy', points: 20, duration: 'About 45 min', destinationId: 'third-wave-coffee',
    instructions: ['Choose a café in Indiranagar that is new to you.', 'Order something you have not tried before.', 'Take a quiet moment to write down what made the stop memorable.'],
  },
  {
    id: 'ngma-detail', title: 'Look closer at the gallery', location: 'National Gallery of Modern Art · Vasanth Nagar',
    description: 'Spend a little longer with one work of art, then notice how the old home around it shapes the visit.',
    category: 'Culture', difficulty: 'Wanderer', points: 40, duration: 'About 1 hr', destinationId: 'blr-museum',
    instructions: ['Visit the gallery during its public opening hours.', 'Choose one artwork and spend a few minutes with it.', 'Notice one architectural detail in the galleries or verandah.'],
  },
  {
    id: 'bugle-rock', title: 'Find the old rock', location: 'Bugle Rock Park · Basavanagudi',
    description: 'Take a gentle walk through one of Basavanagudi’s quieter green spaces and look for the park’s ancient rock formations.',
    category: 'Hidden Gems', difficulty: 'Curious', points: 35, duration: 'About 40 min',
    instructions: ['Make your way to Bugle Rock Park in Basavanagudi.', 'Walk the public paths and look for the old rock formations.', 'Pick a peaceful spot to pause before heading back.'],
  },
  {
    id: 'sankey-loop', title: 'A little loop by the lake', location: 'Sankey Tank · Sadashivanagar',
    description: 'Take an unhurried walk beside the water. Let the changing light and sounds be the whole itinerary.',
    category: 'Activities', difficulty: 'Easy', points: 25, duration: 'About 30 min', destinationId: 'sankey-tank',
    instructions: ['Arrive at Sankey Tank during public visiting hours.', 'Follow the public walking path at an easy pace.', 'Pause by the water and notice how the lake changes with the light.'],
  },
];
