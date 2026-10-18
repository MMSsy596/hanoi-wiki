import {expect,it} from 'vitest';
import {geoCoverage} from '../src/domain/geoCoverage';
import {geoLabel,geoClaimErrors,trustedGeo} from '../src/domain/evidence';
import {catalog} from '../src/data/catalog';
import type {Entry,GeoVerification} from '../src/domain/types';
const e=catalog.find(e=>e.kind==='venue')!;
const g:GeoVerification={venueId:e.id,status:'verified',point:[21.03,105.8],pointType:'entrance',method:'on_site',precisionMeters:15,evidence:[{url:'https://example.org/fixture-point',checkedAt:'2026-10-18',supports:'exact_point',note:'Fixture only'}],reviewedAt:'2026-10-18',reviewer:'fixture',reviewNotes:'Fixture, không có khảo sát thật',reviewAfterDays:30};
const entry=(claim=g):Entry=>({...e,point:claim.point,geoQuality:'verified',pointQuality:'address',precisionMeters:15,geoVerification:claim});
it('labels rejected, required and expired explicitly and removes strict trust',()=>{
 for(const [patch,label] of [[{status:'rejected'},'bị từ chối'],[{status:'review_required'},'cần duyệt'],[{},'hết hạn']] as const) {
  const claim={...g,...patch} as GeoVerification;const date=Object.keys(patch).length?'2026-10-18':'2026-12-01';
  expect(trustedGeo(entry(claim),date)).toBe(false);
  expect(geoLabel(entry(claim),date)).toContain(label);
 }
 expect(geoClaimErrors({...g,evidence:[]},e.id,'2026-10-18')).not.toEqual([]);
});
it('reports real coverage separately from candidates and buildings',()=>{
 const building={...g,pointType:'building' as const};
 const rows=[{...entry(building),buildingPoint:g.point},{...e,id:'candidate-fixture',categoryIds:['ca-phe']}];
 const report=geoCoverage(rows,[building],['candidate-fixture'],'2026-10-18');
 expect(report.summary.verified).toBe(0);expect(report.summary.building).toBe(1);expect(report.summary.candidate).toBe(1);
 expect(report.byCategory['ca-phe'].verified).toBe(0);
 expect(geoCoverage([entry()],[g],[],'2026-12-01').summary.expired).toBe(1);
});
it('rejects malformed review records without crashing reviewer tooling',()=>{
 for(const claim of [{...g,reviewer:23},{...g,evidence:[null]},{...g,evidence:[{url:4}]},{...g,reviewNotes:[]}] as unknown as GeoVerification[]) {
  expect(()=>geoClaimErrors(claim,e.id,'2026-10-18')).not.toThrow();
  expect(geoClaimErrors(claim,e.id,'2026-10-18')).not.toEqual([]);
 }
});
