import {expect,it,vi} from 'vitest';
import {reviewContent,probeSource} from '../src/domain/contentReview';
import {catalog} from '../src/data/catalog';
const entry=catalog.find(e=>e.kind==='venue')!;
it('classifies fresh, due and stale without changing checked dates',()=>{
 const source={...entry.sources[0],checked:'2026-10-01',evidence:{...entry.sources[0].evidence!,checkedAt:'2026-10-01',reviewAfterDays:10}};
 const entries=[{...entry,sources:[source]}];const before=JSON.stringify(entries);
 expect(reviewContent(entries,'2026-10-10').sources[0].freshness).toBe('fresh');
 expect(reviewContent(entries,'2026-10-11').sources[0].freshness).toBe('due');
 expect(reviewContent(entries,'2026-10-12').sources[0].freshness).toBe('stale');
 expect(reviewContent(entries,'2026-10-12')).toEqual(reviewContent(entries,'2026-10-12'));
 expect(JSON.stringify(entries)).toBe(before);
});
it('keeps blocked, rate limited, missing and retry exhausted separate',async()=>{
 for(const [status,state,calls] of [[403,'blocked',1],[404,'not_found',1],[429,'rate_limited',2],[500,'server_error',2]] as const) {
  const fetcher=vi.fn(async()=>new Response('',{status}));
  expect((await probeSource('https://example.org/',fetcher,0)).state).toBe(state);expect(fetcher).toHaveBeenCalledTimes(calls);
 }
 const timeout=vi.fn(async()=>{throw new DOMException('timeout','TimeoutError')});
 expect((await probeSource('https://example.org/',timeout,0)).state).toBe('timeout');expect(timeout).toHaveBeenCalledTimes(2);
});
