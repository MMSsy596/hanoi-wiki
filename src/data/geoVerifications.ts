import type { Entry, GeoVerification } from '../domain/types';
// Chỉ thêm hồ sơ thật đã review trong PR. Ứng viên OSM được giữ riêng, không tự nâng hạng.
export const geoVerifications: GeoVerification[] = [];
export function applyGeoVerification(e: Entry): Entry {
 const g=geoVerifications.find(g=>g.venueId===e.id);
 if(!g) return e;
 const reviewed={...e,geoVerification:g};
 if(g.status!=='verified') return reviewed;
 if(g.pointType==='building') return {...reviewed,buildingPoint:g.point};
 return ['entrance','specific_poi','address_point'].includes(g.pointType)
  ? {...reviewed,point:g.point,geoQuality:'verified',pointQuality:'address',precisionMeters:g.precisionMeters ?? undefined}
  : reviewed;
}
