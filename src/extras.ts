import {bloom} from "./ritual"
import type {Panels} from './panels'
import {L} from './locale'
import {txt,pic,gold,jade,sound} from './art'
import {folks,herbs,gather} from './rules'
import {pairs,price,exchange,weave,place,spare} from './season'
export const names=L("山风结|雨书|云盏|橙竹灯","Wind Knot|Rain Book|Cloud Cup|Amber Lamp").split("|")
export function cache(p:Panels,done:()=>void){
 const s=p.s,id=[0,1,4][s.sky]
 const c=p.open("cache",s.sky===2?L("暮色行商","Twilight trader"):L("旅人留下的匣子","Traveller’s cache"),L("取走一份 · 再采三丛后重返野外，寻找下一只","Take one · Gather three patches and revisit the wild for another"))
 pic(c,640,325,s.sky===2?"people":"props",s.sky===2?15:6,222)
 if(s.sky===2){
   const flower=s.focus<0?2:[0,2,4,6,7,0][s.orders[s.focus].gift]
   p.btn(640,596,465,L("另选 · 购入 ","Instead · Buy ")+herbs[flower]+" ×2 / 6",()=>{
     if(s.nextCache)return
     if(spare(s)<6||s.bag.reduce((a,b)=>a+b,0)+2>24+s.level*6)return p.host.flash(L("需六枚余钱和两格空间","Need six spare coins and two slots"))
     s.coins-=6;gather(s,flower,2);s.nextCache=s.picked+3;done();p.close();p.host.flash(herbs[flower]+" +2   −6"+L(" 金"," gold"))
   })
 }
 function take(thread:boolean){
  if(s.nextCache)return
  const amount=(!thread||s.quick)?gather(s,id,thread?1:2):0
  if((!thread||s.quick)&&!amount)return p.host.flash(L("背包已满","Bag full"))
  if(thread)s.silk++
  s.nextCache=s.picked+3
  done();p.close();p.host.flash((thread?L("锦丝 +1  ","Silk +1  "):"")+(amount?herbs[id]+" +"+amount:""))
 }
 p.btn(413,508,350,herbs[id]+" ×2",()=>take(false))
 p.btn(846,508,390,L("锦丝 · 试作精品","Silk · fine craft")+(s.quick?" + "+herbs[id]:""),()=>take(true))
}
export function lab(p:Panels,a=-1,b=-1,silk=false,error=false){
 const s=p.s
 const c=p.open("lab",L("试作 · 私藏谱","Experiment · Folio"),error?L("未成形 · 检查配对和库存，未扣材料","Try another pair or check stock · Nothing spent"):L("任选两株 · 依次试试相隔一格的同排花材","Pick two · Try leaving one space between blooms in a row"))
 for(let j=0;j<8;j++){
   const x=260+j%4*146,y=244+Math.floor(j/4)*146
   pic(c,x,y,"items",j,94)
   p.btn(x,y+66,135,herbs[j]+" ×"+s.bag[j],()=>a<0||b>=0?lab(p,j,-1,silk):lab(p,a,j,silk),j===a||j===b?0xb25731:jade,46,17)
 }
 names.forEach((name,i)=>{
   txt(c,930,231+i*78,(s.known[i]?name:"? "+herbs[pairs[i][0]])+" · "+folks[i],21,gold)
   txt(c,930,262+i*78,L("素","Plain")+" ×"+s.relic[i]+L("   锦","   Fine")+" ×"+s.fine[i],18)
 })
 p.btn(435,572,350,(silk?L("锦丝","Silk"):L("素线","Cotton"))+L(" · 切换 / 锦丝 "," · Swap / silk ")+s.silk,()=>lab(p,a,b,!silk))
 p.btn(825,572,310,L("结成","Weave"),()=>{
   const fresh=!s.known[pairs.findIndex(pair=>pair.includes(a)&&pair.includes(b))]
   const i=weave(s,a,b,silk)
   if(i<0)return lab(p,-1,-1,false,true)
   p.host.commit();sound(880)
   const group=p.open("discovery",(fresh?L("新谱 +25 · ","New +25 · "):"+5 · ")+names[i],L("赠予","Give to ")+folks[i]+L(" 或在小铺布置页出售"," or sell via Shop Decor"))
   const art=pic(group,640,360,"items",12+i%3,210).setTint(silk?0xffd563:0xffffff)
   pic(group,712,415,"items",a,86)
   if(fresh||silk)bloom(group,640,360,true)
   txt(group,640,492,silk?L("锦制 · 精品","Silk · Fine"):L("素线 · 手作","Cotton · Handmade"),21,gold)
   p.host.tweens.add({targets:art,angle:{from:-25,to:0},alpha:{from:0,to:1},duration:560})
   p.btn(640,557,280,L("查看私藏谱","Open folio"),()=>lab(p))
 })
}
export function decorate(p:Panels,j=0){
 const s=p.s
 const c=p.open("decor",L("灯下陈列","Lantern gallery"),L("先选挂位，再选摆件 · 预留升级款后可用 ","Choose slot then piece · Available after upgrade reserve ")+spare(s))
 for(let k=0;k<3;k++)p.btn(333+300*k,226,240,L("挂位 ","Slot ")+(k+1),()=>decorate(p,k),j===k?0xb25731:jade)
 const labels=[...L("灯笼|花架|玉箱","Lamp|Flowers|Chest").split("|"),...folks]
 labels.forEach((label,i)=>{
   const x=240+i*133
   pic(c,x,320,i<3?"props":"items",[2,0,6,0,3,4,7][i],92)
   p.btn(x,399,124,label+(s.owned[i]?" ✓":i<3?" "+(s.quick&&s.sold&&!i?0:[8,24,32][i]):" 2/2"),()=>{
     const wallet=s.coins
     if(!place(s,i,j))return p.host.flash(L("需余款或两次赠礼","Need spare gold or two gifts"))
     p.host.registry.set("shopNote",label+L(" · 已挂上"," · On display")+(wallet>s.coins?"   −"+(wallet-s.coins)+L(" 金"," gold"):""))
     p.close();p.host.travel(3)
   },jade,52,16)
 })
 txt(c,640,470,L("出售试作 · 精品优先 · 金色为当季热卖","Sell experiments · Fine first · Gold marks seasonal demand"),20,gold)
 names.forEach((name,i)=>p.btn(300+i*225,531,205,name+" +"+price(s,i,!!s.fine[i])+" ×"+(s.fine[i]+s.relic[i]),()=>{
   const amount=price(s,i,!!s.fine[i])
   if(exchange(s,i,false)){p.host.commit();sound(740);decorate(p,j);p.host.flash("+"+amount+L(" 金"," gold"))}
   else p.host.flash(L("先到工坊试作","Experiment at workshop first"))
 },(s.wave+s.sky)%4===i?0xa65b24:jade,50,17))
 p.btn(640,607,216,L("取下","Remove"),()=>{place(s,-1,j);p.close();p.host.travel(3)})
}
