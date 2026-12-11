import { User } from 'firebase/auth';

export interface RDCoordinate {
    x: number;
    y: number;
}

export interface LatLngCoordinate {
    lat: number;
    lng: number;
}

export interface AddressResult {
    id: string;
    weergavenaam: string;
    centroide_rd?: string; // e.g., "POINT(121500 487000)"
    centroide_ll?: string; // e.g., "POINT(4.9 52.3)"
}

export enum PermitPeriod {
    CURRENT_YEAR = 'CURRENT_YEAR',
    EARLIER = 'EARLIER'
}

export interface PermitRecord {
    id: string;
    title: string;
    date: string; // YYYY-MM-DD
    address: string;
    coordinates?: RDCoordinate; 
    wgs84?: LatLngCoordinate;  
    url?: string;
}

export interface GroupedLocation {
    address: string;
    wgs84: LatLngCoordinate;
    period: PermitPeriod;
    permits: PermitRecord[];
}

export interface MapFilters {
    showCurrentYear: boolean;
    showEarlierYears: boolean;
    showYears: number[];
}

export interface SavedAlert {
    id: string; 
    address: string;
    emailEnabled: boolean;
    createdAt: number;
}


