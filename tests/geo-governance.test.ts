import { expect, it } from 'vitest';
import { catalog } from '../src/data/catalog';
import { trustedGeo } from '../src/domain/evidence';
import type { Entry, GeoVerification } from '../src/domain/types';
import {applyGeoVerification,geoVerifications} from '../src/data/geoVerifications';
import {geoLabel} from '../src/domain/evidence';
const venue = catalog.find(e=>e.kind==='venue')!;
const claim: GeoVerification = {
 venueId:venue.id, point:[21.03,105.8], status:'verified', pointType:'entrance', method:'operator_location', precisionMeters:20,
 evidence:[{url:'https://example.org/branch/map?lat=21.03&lon=105.8',checkedAt:'2026-10-18',supports:'exact_point',note:'Fixture: sơ đồ cửa vào đúng cơ sở và tọa độ.'}],
 reviewedAt:'2026-10-18',reviewer:'fixture-reviewer',reviewNotes:'Fixture: đối chiếu cửa vào và sai số trên sơ đồ.',reviewAfterDays:90,
};
const reviewed = ():Entry=>({...venue,point:claim.point,geoQuality:'verified',pointQuality:'address',precisionMeters:20,geoVerification:claim});
it('rejects self-declared operator geo metadata',()=>{
 const e=reviewed(); delete e.geoVerification;
 e.sources=[{...e.sources[0],evidence:{sourceType:'operator',checkedAt:'2026-10-18',supportsFacts:['geo'],verification:'sourced',reviewAfterDays:90}}];
 expect(trustedGeo(e,'2026-10-18')).toBe(false);
});
it('trusts reviewed exact claim only while current and consistent',()=>{
 expect(trustedGeo(reviewed(),'2026-10-18')).toBe(true);
 for(const patch of [{status:'rejected'},{pointType:'building'},{method:'osm_candidate'},{reviewedAt:'2026-02-30'},{venueId:'other'},{point:[0,0]},{precisionMeters:null},{reviewedAt:'2026-10-19'}]) {
  expect(trustedGeo({...reviewed(),geoVerification:{...claim,...patch} as GeoVerification},'2026-10-18')).toBe(false);
 }
 expect(trustedGeo(reviewed(),'2027-02-01')).toBe(false);
 expect(trustedGeo({...reviewed(),point:[21.04,105.8]},'2026-10-18')).toBe(false);
});
it('retains reviewed building claims without promoting venue entrance coordinates',()=>{
 const building={...claim,pointType:'building' as const};
 geoVerifications.push(building);
 try {
  const e=applyGeoVerification(venue);
  expect(e.geoVerification).toEqual(building);
  expect(e.buildingPoint).toEqual(building.point);
  expect(e.point).toEqual(venue.point);
  expect(trustedGeo(e,'2026-10-18')).toBe(false);
  expect(geoLabel(e,'2026-10-18')).toContain('Điểm tòa nhà');
  expect(geoLabel(e,'2027-02-01')).toContain('Pin xấp xỉ');
 } finally {geoVerifications.pop();}
});
