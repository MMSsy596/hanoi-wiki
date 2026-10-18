import type { Entry, GeoVerification } from '../domain/types';
// Chỉ thêm hồ sơ thật đã review trong PR. Ứng viên OSM được giữ riêng, không tự nâng hạng.
export const geoVerifications: GeoVerification[] = [];
export function applyGeoVerification(e: Entry): Entry {
 const g=geoVerifications.find(g=>g.venueId===e.id && g.status==='verified' && ['entrance','specific_poi','address_point'].includes(g.pointType));
 return g ? {...e,point:g.point,geoQuality:'verified',pointQuality:'address',precisionMeters:g.precisionMeters ?? undefined,geoVerification:g} : e;
}
