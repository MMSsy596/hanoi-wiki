import {it,expect} from 'vitest';
import {createElement} from 'react';
import {renderToString} from 'react-dom/server';
import {catalog} from '../src/data/catalog';
import {validateEntry} from '../src/domain/engine';
import {Places} from '../src/pages/Places';
it('T17 a venue without a point remains valid and renders in list without crashing map',()=>{
 const e={...catalog.find(e=>e.kind==='venue')!,id:'fixture-no-pin',title:'Fixture không có pin',point:undefined,buildingPoint:undefined};
 expect(validateEntry(e)).toEqual([]);
 catalog.push(e);try{expect(renderToString(createElement(Places,{onAdd:()=>{}}))).toContain('Fixture không có pin');}finally{catalog.pop();}
});
