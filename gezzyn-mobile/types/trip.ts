export type TripStatus = 'Planning' | 'Active' | 'Completed' | 'Cancelled';
export type TripMemberRole = 'Admin' | 'Editor' | 'Member';
export type VisitStatus = 'Planned' | 'Visited' | 'Skipped';

export interface TripMemberDto {
  userId: string;
  fullName: string;
  userName: string;
  avatarUrl: string | null;
  role: TripMemberRole;
  joinedAt: string;
}

export interface PlaceVisitDto {
  id: string;
  placeId: string;
  placeName: string;
  placeAddress: string | null;
  latitude: number | null;
  longitude: number | null;
  order: number;
  status: VisitStatus;
  note: string | null;
  plannedArrivalTime: string | null;
  estimatedDurationMinutes: number | null;
  hasEntranceFee: boolean;
  entranceFeeAmount: number | null;
  entranceFeeNote: string | null;
  addedByUserId: string;
  addedByUserName: string;
}

export interface TripDto {
  id: string;
  title: string;
  city: string;
  description: string | null;
  status: TripStatus;
  inviteCode: string;
  startDate: string | null;
  endDate: string | null;
  memberCount: number;
  placeCount: number;
  members: TripMemberDto[];
  placeVisits: PlaceVisitDto[];
  createdAt: string;
}

export interface CreateTripRequest {
  title: string;
  city: string;
  description?: string;
  startDate?: string;
  endDate?: string;
}

export interface OptimizeRouteResultDto {
  orderedPlaces: PlaceVisitDto[];
  totalDistanceMeters: number;
  totalDurationSeconds: number;
  encodedPolyline: string | null;
}
