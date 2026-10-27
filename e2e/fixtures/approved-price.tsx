import {createRoot} from 'react-dom/client';
import App from '../../src/App';
import {priceQuotes} from '../../src/data/priceQuotes';
import {localToday} from '../../src/domain/evidence';
import type {PriceQuote} from '../../src/domain/pricing';
// Registry test chỉ tồn tại trong bundle do Playwright phục vụ, không được import từ src.
const today=localToday();
const common={minVnd:70000,maxVnd:70000,sourceUrl:'https://example.org/fixture-source',checkedAt:location.search.includes('stale')?'2023-01-01':today,reviewAfterDays:30,provenance:'operator_published',publishState:'approved_reference',reviewedBy:'E2E fixture',reviewedAt:today,notes:['Dữ liệu kiểm thử; không phải giá cơ sở'],validUntil:'2026-12-31',eligibility:'Nhóm tự xác nhận điều kiện'} as const;
priceQuotes.push({...common,quoteId:'fixture-ticket',venueId:'van-mieu',applicableBranchId:'van-mieu',serviceId:'entry',displayName:'Vé fixture',unit:'per_ticket',ticketClass:'standard'},
 {...common,quoteId:'fixture-room',venueId:'playik-tran-duy-hung',applicableBranchId:'playik-tran-duy-hung',serviceId:'room',displayName:'Phòng fixture',unit:'per_room_hour',minVnd:100000,maxVnd:100000,billingBlockMinutes:60,maxPeople:6} as PriceQuote);
createRoot(document.getElementById('root')!).render(<App/>);
