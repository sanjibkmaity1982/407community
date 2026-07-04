export interface CarpoolHub {
  id: number;
  name: string;
  intersection: string;
  city: string;
  latitude: number;
  longitude: number;
  postalPrefix: string;
}

export const CARPOOL_HUBS: CarpoolHub[] = [
  {
    id: 1,
    name: "Oakville Trafalgar Hub",
    intersection: "Trafalgar Rd & Hwy 407",
    city: "Oakville",
    latitude: 43.4862,
    longitude: -79.7212,
    postalPrefix: "L6H"
  },
  {
    id: 2,
    name: "Burlington Dundas Hub",
    intersection: "Dundas St & Hwy 407",
    city: "Burlington",
    latitude: 43.3934,
    longitude: -79.8055,
    postalPrefix: "L7L"
  },
  {
    id: 3,
    name: "Mississauga Churchill Hub",
    intersection: "Winston Churchill Blvd & Hwy 407",
    city: "Mississauga",
    latitude: 43.5930,
    longitude: -79.7995,
    postalPrefix: "L5N"
  },
  {
    id: 4,
    name: "Markham Kennedy Hub",
    intersection: "Kennedy Rd & Hwy 407",
    city: "Markham",
    latitude: 43.8560,
    longitude: -79.3032,
    postalPrefix: "L3R"
  },
  {
    id: 5,
    name: "Richmond Hill Yonge Hub",
    intersection: "Yonge St & Hwy 407 / Hwy 7",
    city: "Richmond Hill",
    latitude: 43.8415,
    longitude: -79.4262,
    postalPrefix: "L4C"
  },
  {
    id: 6,
    name: "Whitby Baldwin Hub",
    intersection: "Baldwin St (Hwy 12) & Hwy 407",
    city: "Whitby",
    latitude: 43.9482,
    longitude: -78.9665,
    postalPrefix: "L1N"
  },
  {
    id: 7,
    name: "Brampton Hurontario Hub",
    intersection: "Hurontario St & Hwy 407",
    city: "Brampton",
    latitude: 43.6496,
    longitude: -79.7042,
    postalPrefix: "L6T"
  },
  {
    id: 8,
    name: "Vaughan Weston Hub",
    intersection: "Weston Rd & Hwy 407",
    city: "Vaughan",
    latitude: 43.7845,
    longitude: -79.5492,
    postalPrefix: "L4L"
  },
  {
    id: 9,
    name: "Oshawa Simcoe Hub",
    intersection: "Simcoe St N & Hwy 407",
    city: "Oshawa",
    latitude: 43.9555,
    longitude: -78.8950,
    postalPrefix: "L1G"
  }
];

export const getHubById = (id: number): CarpoolHub | undefined => {
  return CARPOOL_HUBS.find(h => h.id === id);
};
