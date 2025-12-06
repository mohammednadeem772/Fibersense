import AsyncStorage from '@react-native-async-storage/async-storage';
import { Block } from '../types';
import { LOCATION_KEY } from '../storage/storageKeys';

// Mock Data (modified to match the screen's visual data)
let BASE_LATITUDE = 12.6825;
let BASE_LONGITUDE = 78.6167;

// Function to generate a small, unique offset for mock data visualization (within ~300 meters)
let offsetCounter = 0;
function getOffsetCoords() {
  offsetCounter++;
  const latOffset = (offsetCounter % 50) * 0.00005; // Max 0.0025 degree change (about 270 meters)
  const lonOffset = Math.floor(offsetCounter / 50) * 0.00005;

  // Apply a sine/cosine to make them spread out more randomly visually
  const uniqueLat = BASE_LATITUDE + latOffset * Math.cos(offsetCounter);
  const uniqueLon = BASE_LONGITUDE + lonOffset * Math.sin(offsetCounter);

  return {
    latitude: parseFloat(uniqueLat.toFixed(6)),
    longitude: parseFloat(uniqueLon.toFixed(6)),
  };
}

// Load user location from AsyncStorage
export const loadBaseLocation = async () => {
  try {
    const locationData = await AsyncStorage.getItem(LOCATION_KEY);
    if (locationData) {
      const { latitude, longitude } = JSON.parse(locationData);
      BASE_LATITUDE = latitude;
      BASE_LONGITUDE = longitude;
    }
  } catch (error) {
    console.warn('Error loading user coordinates:', error);
  }
};
export const LOCATION_COORDS = [
  // --- High Precision & Requested Areas ---
  {
    location: 'Vaniyambadi (Municipal Coordinates)',
    latitude: 12.6825,
    longitude: 78.6167,
    source: 'Wikipedia (Vaniyambadi Town)',
  },
  {
    location: 'Vaniyambadi Railway Station (Approx)',
    latitude: 12.67849,
    longitude: 78.62165,
    source: 'Wikipedia (Railway Station)',
  },
  {
    location: 'Vaniyambadi Toll Plaza (NH-48)',
    latitude: 12.681,
    longitude: 78.6212,
    source: 'Bajaj Finserv',
  },
  {
    location: 'Vainu Bappu Observatory (Kavalur)',
    latitude: 12.574722, // 12°34′29″N
    longitude: 78.820556, // 78°49′14″E
    source: 'Wikipedia (Observatory)',
  },
  {
    location: 'Khaderpet (Street/Plot Approximate)',
    latitude: 12.67891,
    longitude: 78.608045,
    source: 'Real Estate Listing',
  },
  {
    location: 'Teachers Colony (General Area Approx)',
    latitude: 12.6837279,
    longitude: 78.6198663,
    source: 'Search Snippet/General',
  },
  {
    location: 'Basherabad (General Area Approx)',
    latitude: 12.674003,
    longitude: 78.6098591,
    source: 'General Vaniyambadi Coordinates',
  },

  // --- Micro-Localities / Streets (Using Vaniyambadi General Coordinates as Approximation) ---
  // PIN code 635751 (Vaniyambadi) covers a large number of localities.
  {
    location: 'Ambalan Street (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Anjaneyar Koil Street (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Balu Chetty Street (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Jinnah Road (Khaderia E.S.) (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Kaniambadi Street (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Kodukoli Aadam Street (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Konamedu (I to VI Street) (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Malang Road (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Muslimpur T K Street (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Nethaji Nagar (Alangayam Rd) (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Periyapet HMO Street (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Periyapet (Ambalal Nagar) (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Perumalpet Iyyam Gounder St (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Shakirabad K Street (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Trank Road (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Vaniyambadi Fire Office (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Fort VNB Islamiah Boys HSS (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Gollar Street (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'C L Road Sub Court (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Kamarajapuram (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Mathkara Street (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Omai Mariyamman Street (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Ovaur Street (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'P Nagars (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
  {
    location: 'Senjan Chetty St (Approx)',
    ...getOffsetCoords(),
    source: 'Vaniyambadi General Area',
  },
];

const COLORS = [
  '#8B5CF6',
  '#3B82F6',
  '#10B981',
  '#EC4899',
  '#F59E0B',
  '#EF4444',
];

function getRandomColor(): string {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}

function getRandomCoords(count = 5): { latitude: number; longitude: number }[] {
  const shuffled = [...LOCATION_COORDS].sort(() => Math.random() - 0.5);
  return shuffled
    .slice(0, count)
    .map(({ latitude, longitude, location, source }) => ({
      latitude,
      longitude,
      location,
      source,
    }));
}

export const blocks: Block[] = [
  {
    id: '1',
    name: 'Forbesganj',
    dueDate: '2025-10-07',
    gps: { completed: 8, total: 24 },
    distance: { covered: 34, total: 120 },
    status: 'In Progress',
    ringRoutes: [
      {
        id: 'R1-1',
        name: 'Ring 1A',
        status: 'In Progress',
        totalGPs: 12,
        totalDistance: 58,
        distanceCovered: 17.2,
        images: 45,
        videos: 25,
        boq: 125,
        startDateTime: '2025-10-01T09:00:00Z',
        endDateTime: '2025-10-07T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
      {
        id: 'R1-2',
        name: 'Ring 1B',
        status: 'Not Started',
        totalGPs: 12,
        totalDistance: 62,
        distanceCovered: 16.8,
        images: 40,
        videos: 20,
        boq: 115,
        startDateTime: '2025-10-10T09:00:00Z',
        endDateTime: '2025-10-18T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
      {
        id: 'R2-1',
        name: 'Ring 2A',
        status: 'Not Started',
        totalGPs: 9,
        totalDistance: 32,
        distanceCovered: 0,
        images: 10,
        videos: 5,
        boq: 100,
        startDateTime: '2025-10-16T09:00:00Z',
        endDateTime: '2025-10-25T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
      {
        id: 'R2-2',
        name: 'Ring 2B',
        status: 'In Progress',
        totalGPs: 9,
        totalDistance: 33,
        distanceCovered: 12,
        images: 20,
        videos: 8,
        boq: 110,
        startDateTime: '2025-10-10T09:00:00Z',
        endDateTime: '2025-10-20T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
    ],
  },
  {
    id: '2',
    name: 'Araria',
    dueDate: '2025-10-15',
    gps: { completed: 5, total: 18 },
    distance: { covered: 20, total: 65 },
    status: 'Assigned',
    ringRoutes: [
      {
        id: 'R2-1',
        name: 'Ring 2A',
        status: 'Not Started',
        totalGPs: 9,
        totalDistance: 32,
        distanceCovered: 0,
        images: 10,
        videos: 5,
        boq: 100,
        startDateTime: '2025-10-16T09:00:00Z',
        endDateTime: '2025-10-25T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
      {
        id: 'R2-2',
        name: 'Ring 2B',
        status: 'In Progress',
        totalGPs: 9,
        totalDistance: 33,
        distanceCovered: 12,
        images: 20,
        videos: 8,
        boq: 110,
        startDateTime: '2025-10-10T09:00:00Z',
        endDateTime: '2025-10-20T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
    ],
  },
  {
    id: '3',
    name: 'Raniganj',
    dueDate: '2025-09-12',
    gps: { completed: 18, total: 18 },
    distance: { covered: 44, total: 44 },
    status: 'Completed',
    ringRoutes: [
      {
        id: 'R3-1',
        name: 'Ring 3A',
        status: 'Completed',
        totalGPs: 12,
        totalDistance: 22,
        distanceCovered: 22,
        images: 60,
        videos: 40,
        boq: 140,
        startDateTime: '2025-08-10T09:00:00Z',
        endDateTime: '2025-08-20T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
      {
        id: 'R3-2',
        name: 'Ring 3B',
        status: 'Completed',
        totalGPs: 6,
        totalDistance: 22,
        distanceCovered: 22,
        images: 30,
        videos: 15,
        boq: 70,
        startDateTime: '2025-08-15T09:00:00Z',
        endDateTime: '2025-08-25T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
    ],
  },
  {
    id: '4',
    name: 'Jokihat',
    dueDate: '2025-10-18',
    gps: { completed: 5, total: 14 },
    distance: { covered: 12, total: 40 },
    status: 'In Progress',
    ringRoutes: [
      {
        id: 'R4-1',
        name: 'Ring 4A',
        status: 'In Progress',
        totalGPs: 9,
        totalDistance: 17,
        distanceCovered: 6.5,
        images: 25,
        videos: 10,
        boq: 90,
        startDateTime: '2025-10-05T09:00:00Z',
        endDateTime: '2025-10-12T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
      {
        id: 'R4-2',
        name: 'Ring 4B',
        status: 'Not Started',
        totalGPs: 5,
        totalDistance: 23,
        distanceCovered: 5.5,
        images: 15,
        videos: 8,
        boq: 70,
        startDateTime: '2025-10-13T09:00:00Z',
        endDateTime: '2025-10-20T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
    ],
  },
  {
    id: '5',
    name: 'Kursakanta',
    dueDate: '2025-10-25',
    gps: { completed: 4, total: 20 },
    distance: { covered: 18, total: 60 },
    status: 'Assigned',
    ringRoutes: [
      {
        id: 'R5-1',
        name: 'Ring 5A',
        status: 'Not Started',
        totalGPs: 11,
        totalDistance: 24,
        distanceCovered: 0,
        images: 15,
        videos: 8,
        boq: 105,
        startDateTime: '2025-10-18T09:00:00Z',
        endDateTime: '2025-10-28T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
      {
        id: 'R5-2',
        name: 'Ring 5B',
        status: 'In Progress',
        totalGPs: 9,
        totalDistance: 36,
        distanceCovered: 18,
        images: 25,
        videos: 12,
        boq: 120,
        startDateTime: '2025-10-08T09:00:00Z',
        endDateTime: '2025-10-15T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
    ],
  },
  {
    id: '6',
    name: 'Bhargama',
    dueDate: '2025-10-10',
    gps: { completed: 9, total: 15 },
    distance: { covered: 22, total: 28 },
    status: 'In Progress',
    ringRoutes: [
      {
        id: 'R6-1',
        name: 'Ring 6A',
        status: 'In Progress',
        totalGPs: 8,
        totalDistance: 14,
        distanceCovered: 6,
        images: 35,
        videos: 18,
        boq: 130,
        startDateTime: '2025-10-01T09:00:00Z',
        endDateTime: '2025-10-10T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
      {
        id: 'R6-2',
        name: 'Ring 6B',
        status: 'Completed',
        totalGPs: 7,
        totalDistance: 14,
        distanceCovered: 14,
        images: 20,
        videos: 10,
        boq: 100,
        startDateTime: '2025-09-25T09:00:00Z',
        endDateTime: '2025-09-30T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
    ],
  },
  {
    id: '7',
    name: 'Palasi',
    dueDate: '2025-09-08',
    gps: { completed: 15, total: 15 },
    distance: { covered: 35, total: 35 },
    status: 'Completed',
    ringRoutes: [
      {
        id: 'R7-1',
        name: 'Ring 7A',
        status: 'Completed',
        totalGPs: 15,
        totalDistance: 20,
        distanceCovered: 20,
        images: 75,
        videos: 50,
        boq: 160,
        startDateTime: '2025-08-20T09:00:00Z',
        endDateTime: '2025-08-30T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
      {
        id: 'R7-2',
        name: 'Ring 7B',
        status: 'Completed',
        totalGPs: 10,
        totalDistance: 15,
        distanceCovered: 15,
        images: 40,
        videos: 25,
        boq: 80,
        startDateTime: '2025-08-22T09:00:00Z',
        endDateTime: '2025-08-28T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
    ],
  },
  {
    id: '8',
    name: 'Narpatganj',
    dueDate: '2025-10-21',
    gps: { completed: 6, total: 10 },
    distance: { covered: 9, total: 20 },
    status: 'Review',
    ringRoutes: [
      {
        id: 'R8-1',
        name: 'Ring 8A',
        status: 'In Progress',
        totalGPs: 10,
        totalDistance: 20,
        distanceCovered: 9,
        images: 20,
        videos: 12,
        boq: 110,
        startDateTime: '2025-10-12T09:00:00Z',
        endDateTime: '2025-10-21T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
      {
        id: 'R8-2',
        name: 'Ring 8B',
        status: 'Not Started',
        totalGPs: 8,
        totalDistance: 18,
        distanceCovered: 0,
        images: 10,
        videos: 5,
        boq: 80,
        startDateTime: '2025-10-25T09:00:00Z',
        endDateTime: '2025-11-01T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
    ],
  },
  {
    id: '9',
    name: 'Sikti',
    dueDate: '2025-10-30',
    gps: { completed: 3, total: 8 },
    distance: { covered: 5, total: 18 },
    status: 'In Progress',
    ringRoutes: [
      {
        id: 'R9-1',
        name: 'Ring 9A',
        status: 'In Progress',
        totalGPs: 8,
        totalDistance: 18,
        distanceCovered: 5,
        images: 12,
        videos: 6,
        boq: 95,
        startDateTime: '2025-10-15T09:00:00Z',
        endDateTime: '2025-10-25T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
      {
        id: 'R9-2',
        name: 'Ring 9B',
        status: 'Not Started',
        totalGPs: 6,
        totalDistance: 20,
        distanceCovered: 0,
        images: 15,
        videos: 9,
        boq: 100,
        startDateTime: '2025-10-28T09:00:00Z',
        endDateTime: '2025-11-05T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
    ],
  },
  {
    id: '10',
    name: 'Terhagachh',
    dueDate: '2025-09-22',
    gps: { completed: 10, total: 10 },
    distance: { covered: 27, total: 27 },
    status: 'Completed',
    ringRoutes: [
      {
        id: 'R10-1',
        name: 'Ring 10A',
        status: 'Completed',
        totalGPs: 10,
        totalDistance: 27,
        distanceCovered: 27,
        images: 55,
        videos: 33,
        boq: 145,
        startDateTime: '2025-09-01T09:00:00Z',
        endDateTime: '2025-09-10T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
      {
        id: 'R10-2',
        name: 'Ring 10B',
        status: 'Completed',
        totalGPs: 8,
        totalDistance: 20,
        distanceCovered: 20,
        images: 25,
        videos: 15,
        boq: 90,
        startDateTime: '2025-09-05T09:00:00Z',
        endDateTime: '2025-09-15T17:00:00Z',
        color: getRandomColor(),
        coords: getRandomCoords(5),
      },
    ],
  },
];

// Dummy Stats for the top cards
export const dashboardStats = [
  { value: 4, label: 'Total Assigned', className: 'w-[48%] mb-2' },
  {
    value: 1,
    label: 'Approved',
    className: 'w-[48%] mb-2',
    iconName: 'check',
  },
  { value: 1, label: 'In Progress', className: 'w-[30%] mt-2' },
  { value: 1, label: 'Completed', className: 'w-[30%] mt-2' },
  { value: 1, label: 'Review', className: 'w-[30%] mt-2' },
];

// Mock Data
export const randomCoord =
  LOCATION_COORDS[Math.floor(Math.random() * LOCATION_COORDS.length)];

export const INITIAL_REGION = {
  latitude: 12.674003,
  longitude: 78.6098591,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};
