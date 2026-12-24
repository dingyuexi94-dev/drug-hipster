import assert from 'node:assert/strict'
import {createServer} from 'vite'
const server=await createServer({optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,hmr:false},appType:'custom'})
try{
 const {initial,save,read,key,sell,upgrade}=await server.ssrLoadModule('/src/rules.ts')
 const {place,spare,exchange,weave,pairs}=await server.ssrLoadModule('/src/season.ts')
 const mem=new Map()
 global.localStorage={setItem:(k,v)=>mem.set(k,v),getItem:k=>mem.get(k)}
 const legacy=initial()
 for(const k of ['version','sky','picked','nextCache','known','bond','slots','owned','quick','fine','relic','silk'])delete legacy[k]
 legacy.coins=7
 mem.set(key,JSON.stringify(legacy))
 let s=read()
 assert.equal(s.coins,7);assert.equal(s.version,2)
 mem.set(key,JSON.stringify({...legacy,sky:7,slots:[9],bond:[null],silk:-1,fine:[]}))
 const repaired=read()
 assert.deepEqual(repaired.slots,[-1,-1,-1]);assert.equal(repaired.silk,0)
 assert.deepEqual(repaired.bond,[0,0,0,0]);assert.equal(repaired.fine.length,4)
 assert(repaired.sky>=0&&repaired.sky<=2)
 s=initial();s.room=3
 for(let w=0;w<4;w++){
   for(let i=0;i<3;i++){
     const o=s.orders[i];s.stock[o.gift]=o.qty
     assert(sell(s,i));assert(!sell(s,i)&&s.coins>=0)
   }
   if(w===0){
     assert.equal(spare(s),10);assert(!place(s,1,1));assert(place(s,0,0));assert(place(s,0,2))
     s.sky=2;s.nextCache=6;save(s);s=read()
     assert.deepEqual(s.slots,[-1,-1,0]);assert.equal(s.sky,2);assert.equal(s.nextCache,6)
   }
   if(w<3){s.coins-=spare(s);assert(upgrade(s))}
 }
 assert(s.cleared)
 for(const [i,[a,b]] of pairs.entries()){
   s.bag[a]=s.bag[b]=3;s.silk=1
   assert.equal(weave(s,a,a,true),-1);assert.equal(s.silk,1)
   assert.equal(weave(s,a,b,true),i);assert.equal(weave(s,a,b,true),-1)
   const start=s.coins
   assert(exchange(s,i,false));assert(s.coins>=start+42);assert(!exchange(s,i,false))
   for(let j=0;j<2;j++){assert.equal(weave(s,b,a,false),i);assert(exchange(s,i,true))}
   assert(s.owned[i+3]);assert.equal(s.bag[a],0);assert(!exchange(s,i,true))
 }
 save(s);assert.deepEqual(read().bond,[2,2,2,2])
 console.log('PASS legacy defaults, reserve through finale, decor, cache, recipes, quality, sale, bonds')
}finally{await server.close()}
