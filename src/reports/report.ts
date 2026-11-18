export const categories = ['Signage', 'Paths', 'Facilities', 'Other'] as const;

export type ReportFields = {
  title: string;
  category: (typeof categories)[number];
  note: string;
};

export type ReportStatus = 'open' | 'resolved';
export type ReportFilter = 'all' | ReportStatus;

export type ReportLocation = {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  locatedAt: number;
};

export type Report = ReportFields & {
  id: number;
  status: ReportStatus;
  createdAt: number;
  updatedAt: number;
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  locatedAt: number | null;
  photoName: string | null;
};

export type ReportSummary = Pick<Report, 'id' | 'title' | 'category' | 'status' | 'updatedAt'>;
export type Coordinates = Pick<ReportLocation, 'latitude' | 'longitude'>;
export type LocatedReport = ReportSummary & Coordinates;

export function savedLocation({ latitude, longitude, accuracy, locatedAt }: Report): ReportLocation | undefined {
  if (latitude === null || longitude === null || locatedAt === null) return undefined;
  return { latitude, longitude, accuracy, locatedAt };
}
