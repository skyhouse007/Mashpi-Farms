export type CottagePropertyAmenityItem = {
  id: string;
  label: string;
  detail?: string;
  unavailable?: boolean;
};

export type CottagePropertyAmenitySection = {
  title: string;
  items: CottagePropertyAmenityItem[];
};

export const COTTAGE_PROPERTY_AMENITY_SECTIONS: CottagePropertyAmenitySection[] = [
  {
    title: 'Scenic views',
    items: [
      { id: 'lake-view', label: 'Lake view' },
      { id: 'garden-view', label: 'Garden view' },
    ],
  },
  {
    title: 'Bathroom',
    items: [
      { id: 'bath', label: 'Bath' },
      { id: 'cleaning-products', label: 'Cleaning products' },
      { id: 'body-soap', label: 'Body soap' },
      { id: 'bidet', label: 'Bidet' },
      { id: 'hot-water', label: 'Hot water' },
      { id: 'shower-gel', label: 'Shower gel' },
    ],
  },
  {
    title: 'Bedroom and laundry',
    items: [
      {
        id: 'essentials',
        label: 'Essentials',
        detail: 'Towels, bed sheets, soap and toilet paper',
      },
      { id: 'hangers', label: 'Hangers' },
      { id: 'bed-linen', label: 'Bed linen' },
      { id: 'cotton-linen', label: 'Cotton linen' },
      { id: 'extra-pillows', label: 'Extra pillows and blankets' },
      { id: 'room-darkening', label: 'Room-darkening blinds' },
      { id: 'iron', label: 'Iron' },
      { id: 'clothes-drying-rack', label: 'Clothes drying rack' },
      {
        id: 'clothes-storage',
        label: 'Clothes storage: wardrobe, wardrobe and chest of drawers',
      },
    ],
  },
  {
    title: 'Entertainment',
    items: [
      { id: 'ethernet', label: 'Ethernet connection' },
      { id: 'books', label: 'Books and reading material' },
    ],
  },
  {
    title: 'Family',
    items: [
      { id: 'high-chair', label: 'High chair' },
      { id: 'window-guards', label: 'Window guards' },
      { id: 'board-games', label: 'Board games' },
      {
        id: 'outdoor-playground',
        label: 'Outdoor playground',
        detail: 'An outdoor area equipped with play structures for children',
      },
    ],
  },
  {
    title: 'Heating and cooling',
    items: [
      { id: 'air-conditioning', label: 'Air conditioning' },
      { id: 'ceiling-fan', label: 'Ceiling fan' },
    ],
  },
  {
    title: 'Home safety',
    items: [
      {
        id: 'security-cameras',
        label: 'Exterior security cameras on property',
        detail:
          'We have 4 security cameras. Two in front of the house facing the gate and two at the back of the house',
      },
      { id: 'first-aid', label: 'First aid kit' },
    ],
  },
  {
    title: 'Internet and office',
    items: [
      { id: 'wifi', label: 'Wifi' },
      {
        id: 'workspace',
        label: 'Dedicated workspace',
        detail: 'In a room with a door',
      },
    ],
  },
  {
    title: 'Kitchen and dining',
    items: [
      {
        id: 'kitchen',
        label: 'Kitchen',
        detail: 'Space where guests can cook their own meals',
      },
      { id: 'fridge', label: 'Fridge' },
      { id: 'microwave', label: 'Microwave' },
      {
        id: 'cooking-basics',
        label: 'Cooking basics',
        detail: 'Pots and pans, oil, salt and pepper',
      },
      {
        id: 'crockery',
        label: 'Crockery and cutlery',
        detail: 'Plates, bowls, cups, cutlery and other utensils',
      },
      { id: 'freezer', label: 'Freezer' },
      { id: 'gas-cooker', label: 'Stainless steel gas cooker' },
      { id: 'kettle', label: 'Kettle' },
      { id: 'coffee-maker', label: 'Coffee maker' },
      { id: 'wine-glasses', label: 'Wine glasses' },
      { id: 'rice-cooker', label: 'Rice cooker' },
      { id: 'dining-table', label: 'Dining table' },
      { id: 'coffee', label: 'Coffee' },
    ],
  },
  {
    title: 'Location features',
    items: [
      {
        id: 'waterfront',
        label: 'Waterfront',
        detail: 'Right next to a body of water',
      },
      {
        id: 'lake-access',
        label: 'Lake access',
        detail: 'Guests can get to a lake using a path or dock',
      },
      {
        id: 'private-entrance',
        label: 'Private entrance',
        detail: 'Separate street or building entrance',
      },
    ],
  },
  {
    title: 'Outdoor',
    items: [
      { id: 'patio-balcony', label: 'Private patio or balcony' },
      {
        id: 'back-garden',
        label: 'Back garden',
        detail: 'An open space on the property usually covered in grass',
      },
      { id: 'outdoor-furniture', label: 'Outdoor furniture' },
      { id: 'outdoor-dining', label: 'Outdoor dining area' },
    ],
  },
  {
    title: 'Parking and facilities',
    items: [
      { id: 'parking-premises', label: 'Free parking on premises' },
      { id: 'parking-street', label: 'Free on-street parking' },
      {
        id: 'ev-charger',
        label: 'EV charger',
        detail: 'Guests can charge their electric vehicles on the property',
      },
      {
        id: 'single-level',
        label: 'Single-level home',
        detail: 'No stairs in home',
      },
    ],
  },
  {
    title: 'Services',
    items: [
      { id: 'caretaker', label: 'Caretaker' },
      {
        id: 'pets',
        label: 'Pets allowed',
        detail: 'Assistance animals are always allowed',
      },
      { id: 'smoking', label: 'Smoking allowed' },
      {
        id: 'long-term',
        label: 'Long-term stays allowed',
        detail: 'Allow stays of 28 days or more',
      },
      { id: 'self-check-in', label: 'Self check-in' },
      {
        id: 'building-staff',
        label: 'Building staff',
        detail: 'Someone is available 24 hours a day to let guests in',
      },
      { id: 'housekeeping', label: 'Housekeeping', detail: 'Not included' },
    ],
  },
  {
    title: 'Not available',
    items: [
      { id: 'unavailable-tv', label: 'TV', unavailable: true },
      { id: 'unavailable-washer', label: 'Washing machine', unavailable: true },
      { id: 'unavailable-dryer', label: 'Tumble dryer', unavailable: true },
      {
        id: 'unavailable-smoke',
        label: 'Smoke alarm',
        unavailable: true,
        detail: 'There is no smoke alarm on the property.',
      },
      {
        id: 'unavailable-co',
        label: 'Carbon monoxide alarm',
        unavailable: true,
        detail: 'There is no carbon monoxide detector on the property.',
      },
      { id: 'unavailable-heating', label: 'Heating', unavailable: true },
    ],
  },
];

export function cottagePropertyAmenityTotalCount(): number {
  return COTTAGE_PROPERTY_AMENITY_SECTIONS.reduce((n, s) => n + s.items.length, 0);
}

/** Labels for the collapsed two-column grid (available items first). */
export function cottagePropertyAmenityPreviewLabels(): string[] {
  const labels: string[] = [];
  for (const section of COTTAGE_PROPERTY_AMENITY_SECTIONS) {
    for (const item of section.items) {
      if (item.unavailable) continue;
      labels.push(item.label);
    }
  }
  return labels;
}

export function cottagePropertyAmenityIdByLabel(label: string): string | undefined {
  for (const section of COTTAGE_PROPERTY_AMENITY_SECTIONS) {
    for (const item of section.items) {
      if (item.label === label) return item.id;
    }
  }
  return undefined;
}