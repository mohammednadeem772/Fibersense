import { Block, Coordinate } from "../interfaces";

export const dummyBlocks: Block[] = [
  {
    id: 1,
    blockCode: "BLK-001",
    name: "Sector 12A Development Block",
    dueDate: "2024-12-15",
    gps: {
      completed: 45,
      total: 68
    },
    distance: {
      covered: 4.2,
      total: 8.5
    },
    status: "In Progress",
    assignedDate: "2024-10-15",
    ringRoutes: [
      {
        id: 101,
        name: "Main Ring Road",
        ringId: "RING-101",
        ringGroupId: "GROUP-A",
        ringSequence: 1,
        totalRingsInGroup: 3,
        isMainRing: true,
        ringLevel: 1,
        blockId: 1,
        blockCode: "BLK-001",
        blockName: "Sector 12A Development Block",
        status: "In Progress",
        totalGPs: 25,
        totalDistance: 5.2,
        distanceCovered: 2.8,
        images: 45,
        videos: 3,
        boq: 12,
        color: "#3B82F6",
        startDate: "2024-10-20",
        lastUpdated: "2024-11-25",
        gps: { completed: 15, total: 25 },
        distance: { covered: 2.8, total: 5.2 },
        coords: [
          {
            latitude: 12.6844928,
            longitude: 78.6235392,
            accuracy: 2.5,
            title: "Starting Point",
            description: "Main entrance to block",
            isStation: true
          },
          {
            latitude: 12.6855928,
            longitude: 78.6246392,
            accuracy: 3.1,
            title: "Checkpoint A",
            isStation: true
          },
          {
            latitude: 12.6866928,
            longitude: 78.6257392,
            accuracy: 1.8
          },
          {
            latitude: 12.6877928,
            longitude: 78.6268392,
            accuracy: 2.9,
            title: "Junction Point",
            isStation: true
          },
          {
            latitude: 12.6888928,
            longitude: 78.6279392,
            accuracy: 4.2
          }
        ],
        subRings: [
          {
            id: 1001,
            name: "Service Lane",
            ringId: "SUB-RING-101A",
            ringLevel: 2,
            status: "Completed"
          },
          {
            id: 1002,
            name: "Drainage Ring",
            ringId: "SUB-RING-101B",
            ringLevel: 2,
            status: "In Progress"
          }
        ]
      },
      {
        id: 102,
        name: "Perimeter Ring",
        ringId: "RING-102",
        ringGroupId: "GROUP-A",
        ringSequence: 2,
        totalRingsInGroup: 3,
        isMainRing: false,
        ringLevel: 1,
        blockId: 1,
        blockCode: "BLK-001",
        blockName: "Sector 12A Development Block",
        status: "Assigned",
        totalGPs: 18,
        totalDistance: 3.3,
        distanceCovered: 0,
        images: 0,
        videos: 0,
        boq: 8,
        color: "#10B981",
        coords: [
          {
            latitude: 12.6833928,
            longitude: 78.6224392,
            accuracy: 2.1,
            title: "West Corner",
            isStation: true
          },
          {
            latitude: 12.6822928,
            longitude: 78.6235392,
            accuracy: 3.4
          },
          {
            latitude: 12.6833928,
            longitude: 78.6246392,
            accuracy: 2.8
          },
          {
            latitude: 12.6844928,
            longitude: 78.6257392,
            accuracy: 1.9,
            title: "North Corner",
            isStation: true
          }
        ],
        subRings: []
      }
    ]
  },
  {
    id: 2,
    blockCode: "BLK-002",
    name: "Industrial Zone Ring",
    dueDate: "2024-11-30",
    gps: {
      completed: 28,
      total: 42
    },
    distance: {
      covered: 3.1,
      total: 6.8
    },
    status: "Assigned",
    assignedDate: "2024-10-10",
    ringRoutes: [
      {
        id: 201,
        name: "Factory Access Ring",
        ringId: "RING-201",
        ringGroupId: "GROUP-B",
        ringSequence: 1,
        totalRingsInGroup: 2,
        isMainRing: true,
        ringLevel: 1,
        blockId: 2,
        blockCode: "BLK-002",
        blockName: "Industrial Zone Ring",
        status: "Not Started",
        totalGPs: 22,
        totalDistance: 4.7,
        distanceCovered: 0,
        images: 0,
        videos: 0,
        boq: 15,
        color: "#8B5CF6",
        coords: [
          {
            latitude: 12.6899928,
            longitude: 78.6213392,
            accuracy: 3.2,
            title: "Gate 1",
            isStation: true
          },
          {
            latitude: 12.6909928,
            longitude: 78.6224392,
            accuracy: 2.7
          },
          {
            latitude: 12.6919928,
            longitude: 78.6235392,
            accuracy: 4.1
          },
          {
            latitude: 12.6929928,
            longitude: 78.6246392,
            accuracy: 3.5,
            title: "Loading Bay",
            isStation: true
          }
        ],
        subRings: [
          {
            id: 2001,
            name: "Internal Service Ring",
            ringId: "SUB-RING-201A",
            ringLevel: 2,
            status: "Not Started"
          }
        ]
      }
    ]
  },
  {
    id: 3,
    blockCode: "BLK-003",
    name: "Residential Block Alpha",
    dueDate: "2025-01-20",
    gps: {
      completed: 12,
      total: 35
    },
    distance: {
      covered: 1.5,
      total: 5.2
    },
    status: "Completed",
    assignedDate: "2024-09-01",
    ringRoutes: [
      {
        id: 301,
        name: "Residential Ring",
        ringId: "RING-301",
        ringGroupId: "GROUP-C",
        ringSequence: 1,
        totalRingsInGroup: 1,
        isMainRing: true,
        ringLevel: 1,
        blockId: 3,
        blockCode: "BLK-003",
        blockName: "Residential Block Alpha",
        status: "Completed",
        totalGPs: 20,
        totalDistance: 3.8,
        distanceCovered: 3.8,
        images: 67,
        videos: 8,
        boq: 10,
        color: "#F59E0B",
        startDate: "2024-09-05",
        lastUpdated: "2024-11-15",
        gps: { completed: 20, total: 20 },
        distance: { covered: 3.8, total: 3.8 },
        coords: [
          {
            latitude: 12.6792928,
            longitude: 78.6192392,
            accuracy: 1.8,
            title: "Entrance Arch",
            description: "Main residential entrance",
            isStation: true
          },
          {
            latitude: 12.6803928,
            longitude: 78.6203392,
            accuracy: 2.3
          },
          {
            latitude: 12.6814928,
            longitude: 78.6214392,
            accuracy: 1.5,
            title: "Community Center",
            isStation: true
          },
          {
            latitude: 12.6825928,
            longitude: 78.6203392,
            accuracy: 2.8
          },
          {
            latitude: 12.6814928,
            longitude: 78.6192392,
            accuracy: 3.1
          }
        ],
        subRings: [
          {
            id: 3001,
            name: "Park Ring",
            ringId: "SUB-RING-301A",
            ringLevel: 2,
            status: "Completed"
          },
          {
            id: 3002,
            name: "Utility Ring",
            ringId: "SUB-RING-301B",
            ringLevel: 2,
            status: "Completed"
          },
          {
            id: 3003,
            name: "Boundary Ring",
            ringId: "SUB-RING-301C",
            ringLevel: 2,
            status: "Review"
          }
        ]
      }
    ]
  },
  {
    id: 4,
    blockCode: "BLK-004",
    name: "Commercial Plaza Ring",
    status: "Not Started",
    assignedDate: "2024-11-01",
    ringRoutes: []
  }
];

// Helper function to calculate distance between two coordinates
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Get coordinates near the reference location
export function getNearbyCoordinates(referenceLat: number, referenceLon: number, count: number = 5): Coordinate[] {
  const coordinates: Coordinate[] = [];
  
  for (let i = 0; i < count; i++) {
    // Generate points within ~1km radius
    const offsetLat = (Math.random() - 0.5) * 0.02;
    const offsetLon = (Math.random() - 0.5) * 0.02;
    
    coordinates.push({
      latitude: referenceLat + offsetLat,
      longitude: referenceLon + offsetLon,
      accuracy: Math.random() * 5 + 1,
      title: i === 0 ? "Starting Point" : i === count - 1 ? "End Point" : `Point ${i}`,
      isStation: i % 2 === 0
    });
  }
  
  return coordinates;
}