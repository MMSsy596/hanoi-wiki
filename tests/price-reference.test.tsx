import {expect,it} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {PriceReference} from '../src/components/PriceReference';
import type {PriceQuote} from '../src/domain/pricing';
const q:PriceQuote={quoteId:'test',venueId:'van-mieu',serviceId:'entry',displayName:'Vé có điều kiện',unit:'per_ticket',minVnd:70000,maxVnd:70000,sourceUrl:'https://example.org/price',checkedAt:'2026-10-18',reviewAfterDays:30,provenance:'operator_published',publishState:'approved_reference',applicableBranchId:'van-mieu',reviewedBy:'fixture',ticketClass:'standard',notes:['Không gồm tour đêm'],eligibility:'adult',validUntil:'2026-10-31'};
it('shows approved price source, scope, conditions, expiry and unit',()=>{
 const html=renderToStaticMarkup(<PriceReference quote={q}/>);
 for(const text of ['https://example.org/price','2026-10-18','2026-10-31','van-mieu','Không gồm tour đêm','adult','vé'])expect(html).toContain(text);
});
it('never exposes candidate prices as approved references',()=>{
 expect(renderToStaticMarkup(<PriceReference quote={{...q,publishState:'candidate'}}/>)).toBe('');
});
it('warns when branch scope or expiry is unknown',()=>{
 const html=renderToStaticMarkup(<PriceReference quote={{...q,applicableBranchId:undefined,validUntil:undefined}}/>);
 expect(html).toContain('Chưa xác nhận chi nhánh');expect(html).toContain('Chưa công bố ngày kết thúc');
});
it('labels an old approved source as requiring a fresh check',()=>{
 expect(renderToStaticMarkup(<PriceReference quote={{...q,checkedAt:'2023-01-01'}}/>)).toContain('Đã tới hạn đối chiếu');
});
