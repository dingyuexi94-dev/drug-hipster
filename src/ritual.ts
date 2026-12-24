import {txt,pic,gold,type Group,button,jade,block,volume,adjust} from './art'
import {L,english} from './locale'
import {folks,type State} from './rules'
import type {Panels} from './panels'

export function brand(c:Group){
 const scene=c.scene
 const lamp=pic(c,1103,125,'props',2,208).setOrigin(.5,.1).setY(0)
 scene.tweens.add({targets:lamp,angle:{from:-6,to:6},duration:2350,yoyo:true,repeat:-1,ease:'Sine.easeInOut'})
 for(let j=0;j<18;j++){
   const mote=scene.add.star(705+Math.random()*520,236+Math.random()*440,4,1,4,0xffec97)
   c.add(mote)
   scene.tweens.add({targets:mote,y:mote.y-68,x:mote.x+28,alpha:0,duration:1400+Math.random()*2600,repeat:-1,yoyo:true})
 }
 const wash=scene.add.graphics()
 c.add(wash)
 for(let i=0;i<26;i++){
   wash.fillStyle(0x231324,.039)
   wash.fillEllipse(353,324,640+i*12,390+i*13)
 }
 const rule=scene.add.graphics()
 c.add(rule)
 for(const x of [131,456]){
   rule.lineStyle(2,0xffd787,.85).lineBetween(x,144,x+152,144)
   rule.fillStyle(0xffd787).fillCircle(x+76,144,4)
 }
 pic(c,370,141,'items',3,115)
 const logo=txt(c,370,233,"Drug Hipster",89,"#ffedb5").setFontFamily("Georgia,serif").setFontStyle("bold italic")
 logo.setStroke("#542332",6).setShadow(3,5,"#301923",5,true,true)
 logo.setScale(Math.min(1,590/logo.width))
 txt(c,370,english?365:323,english?"Tales of the Herbal Atelier":"药界潮人 · 百草奇遇",english?30:40,gold).setFontFamily("KaiTi,Georgia,serif")
 txt(c,370,english?320:382,english?"A Willow Creek Story":"Tales of the Herbal Atelier",26).setFontFamily("Georgia").setFontStyle("italic")
}
export function fxButton(c:Group,x:number,y:number){
 const draw=()=>{
   const b=button(c,x,y,243,L("音效音量 ","Effects ")+volume*25+"%",()=>{b.destroy();adjust();draw()},jade,52,20)
 }
 draw()
}
export function settingsCard(c:Group){
 const g=c.scene.add.container().setDepth(6000)
 g.add(c.scene.add.rectangle(640,360,1280,720,0x130e22,.72).setInteractive())
 block(g,640,360,640,376)
 txt(g,640,235,L("旅途设置","Settings"),32,gold)
 txt(g,640,295,L("方向键移动 · 空格互动 · L 切换语言","Arrows to walk · Space to use · L for language"),21)
 fxButton(g,640,367)
 button(g,640,459,240,L("返回","Back"),()=>g.destroy(),jade)
 return g
}
export function bloom(c:Group,x:number,y:number,big=false){
 for(let i=0;i<(big?22:10);i++){
   const t=i*2.4,r=(big?114:64)+i*3
   const spark=c.scene.add.star(x,y,4,2,big?10:6,i%3?0xffdf75:0xff9da4)
   c.add(spark)
   c.scene.tweens.add({targets:spark,x:x+Math.sin(t)*r,y:y+Math.cos(t)*r,angle:125,alpha:0,duration:750+i*20,ease:"Cubic.easeOut",onComplete:()=>spark.destroy()})
 }
}
export function story(i:number,n:number){
 const zh=[
 ["从前我替山客系路标。","把山风结挂在岔路吧。","孩子们照你的结，编出了灯路。"],
 ["我娘的旧书淋过雨。","想用雨书留住她的批注。","远来的朋友把雨书译成了诗。"],
 ["师父总笑我的杯沿不圆。","再做只云盏，试试盛光？","看，歪杯沿正好映出弯月。"],
 ["小时候我最怕走夜路。","想用橙竹灯照亮最后一摊。","今晚我带孩子们点第一盏灯。"]]
 const en=[
 ["I tied trail signs for hikers.","A Wind Knot for the fork?","Children wove your knots into a trail."],
 ["Rain soaked Mother's books.","A Rain Book for her notes?","A visitor turned her notes into verse."],
 ["My cups were never round.","A Cloud Cup to hold light?","The crooked rim casts a crescent."],
 ["I feared the dark as a child.","An Amber Lamp for the last stall?","Tonight we light the first lamp."]]
 return L(zh[i][n],en[i][n])
}
export function memory(s:State){
 return L("交付 ","Orders ")+s.sold+L("    花谱 ","    Flora ")+s.seen.filter(Boolean).length+"/12"+L("    私藏 ","    Folio ")+s.known.filter(Boolean).length+"/4"+L("    知己 ","    Friends ")+s.bond.filter(n=>n===2).length+"/4"
}
export function festival(p:Panels){
 const s=p.s,c=p.open("final",L("百草长街 · 万灯同明","Lanterns of Willow Creek"),memory(s))
 pic(c,640,329,"places",3,954,272).setTint(0xc196ab)
 for(let i=0;i<4;i++){
   const x=313+218*i,n=s.bond[i]
   const face=pic(c,x,339,"people",i*4+3,171)
   p.host.tweens.add({targets:face,y:330,delay:i*170,duration:1170,yoyo:true,repeat:-1})
   if(s.known[i])pic(c,x+61,379,"items",12+i%3,63)
   block(c,x,443,207,47)
   txt(c,x,443,folks[i]+" · "+(n===2?L("结灯路|译雨诗|映月盏|引灯人","Trail|Poem|Moon cup|Beacon"):L("领路|题字|掌窑|开市","Guide|Scribe|Potter|Host")).split("|")[i],17,gold)
   if(n===2)bloom(c,x,317)
 }
 for(let i=0;i<7;i++){
   const lamp=pic(c,220+140*i,220,'props',2,77)
   p.host.tweens.add({targets:lamp,y:199,delay:i*145,duration:1400,repeat:-1,yoyo:true})
 }
 s.slots.forEach((id,j)=>{if(id>=0)pic(c,260+82*j,547,id<3?"props":"items",[2,0,6,0,3,4,7][id],74)})
 txt(c,640,505,L("旧手艺又多了你的花样。","An old craft carries your new design."),23,gold)
 p.btn(640,586,268,L("继续经营","Keep trading"),()=>p.orders())
}
export function recap(p:Panels){
 const s=p.s,c=p.open("recap",L("柳溪小记","My Willow Creek visit"),memory(s))
 pic(c,640,311,"props",s.owned[0]?2:6,190)
 txt(c,640,431,s.owned[0]?L("第一盏灯已亮 · 私藏谱还等你落笔","First lamp lit · More patterns await"):L("自由探索 · 随时回到旅程","Explore freely or return to your story"),24,gold)
 p.btn(360,543,234,L("再试一次","Retry"),()=>{location.search="?quick="+Date.now()})
 p.btn(640,543,252,L("继续探索","Explore"),()=>p.close())
 p.btn(920,543,242,L("返回标题","Title"),()=>location.reload())
}
