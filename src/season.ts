import {type State,upgrades,prices} from './rules'
export const pairs=[[0,2],[1,3],[4,6],[5,7]]
export function spare(s:State){
 const due=s.orders.reduce((n,o)=>n+(o.paid?0:prices[o.gift]*o.qty),0)
 // The bridge chapter earns 205 against a 230 upgrade.
 const carry=s.level===0?Math.max(0,upgrades[1]-prices[3]-prices[4]-prices[0]):0
 return s.coins-Math.max(0,(upgrades[s.level]??0)+carry-due)
}
export function weave(s:State,a:number,b:number,silk:boolean){
 const i=pairs.findIndex(p=>p.includes(a)&&p.includes(b)&&a!==b)
 if(i<0||!s.bag[a]||!s.bag[b]||(silk&&!s.silk))return -1
 s.bag[a]--;s.bag[b]--
 if(silk)s.silk--
 s.xp+=s.known[i]?5:25
 s.known[i]=true
 ;(silk?s.fine:s.relic)[i]++
 return i
}
export const price=(s:State,i:number,fine:boolean)=>18+(fine?24:0)+((s.wave+s.sky)%4===i?12:0)
export function exchange(s:State,i:number,give:boolean){
 const fine=give?!s.relic[i]:!!s.fine[i],stock=fine?s.fine:s.relic
 if(!stock[i]||(give?s.bond[i]>=2:s.room!==3))return false
 stock[i]--
 if(give){
   if(++s.bond[i]===2)s.owned[i+3]=true
 }else s.coins+=price(s,i,fine)
 return true
}
export function place(s:State,i:number,j:number){
 if(s.room!==3||j<0||j>2||i< -1||i>6)return false
 if(i>=0&&!s.owned[i]){
   const cost=s.quick&&s.sold&&i===0?0:[8,24,32][i]
   if(cost===undefined||spare(s)<cost)return false
   s.coins-=cost;s.owned[i]=true
 }
 const old=s.slots.indexOf(i)
 if(old>=0&&i>=0)s.slots[old]=-1
 s.slots[j]=i
 return true
}
