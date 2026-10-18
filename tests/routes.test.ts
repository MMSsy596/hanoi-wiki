import {expect,it} from 'vitest';
import {appHref,pathForEntry,parseRoute,canonicalForEntry} from '../src/domain/routes';
it('keeps public paths and tool links base-aware',()=>{
 expect(pathForEntry({id:'cong-truc-bach',kind:'venue'},'/hanoi-wiki/')).toBe('/hanoi-wiki/dia-diem/cong-truc-bach/');
 expect(appHref('keo','/hanoi-wiki/')).toBe('/hanoi-wiki/#/keo');
 expect(canonicalForEntry({id:'a',kind:'song'},'https://example.org/hanoi-wiki','/hanoi-wiki/')).toBe('https://example.org/hanoi-wiki/bai-hat/a/');
});
it('canonical path wins over stale hybrid hashes; root legacy remains',()=>{
 expect(parseRoute('/dia-diem/a/','#/chi-tiet/b','/')).toBe('chi-tiet/a');
 expect(parseRoute('/hanoi-wiki/','#/chi-tiet/b','/hanoi-wiki/')).toBe('chi-tiet/b');
 expect(parseRoute('/hanoi-wiki/bai-hat/b/','','/hanoi-wiki/')).toBe('chi-tiet/b');
});
