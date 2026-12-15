import fs from 'node:fs'
import {createHash} from 'node:crypto'
import cfg from './config.json' with {type:'json'}
const offline=process.argv.includes('--offline')
const path='profile/data/github.json'
const sample=!fs.existsSync(path)
if(sample && process.env.GITHUB_ACTIONS)throw Error('Missing live data')
const data=sample?{stats:[],lang:{},weeks:[],dates:{}}:JSON.parse(fs.readFileSync(path))
const icons=offline?{}:await import('simple-icons')
const subset=offline?null:(await import('subset-font')).default
const font=offline?null:fs.readFileSync('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2')
const validate=offline?null:(await import('fast-xml-parser')).XMLValidator
const avatar=offline||!fs.existsSync('profile/avatar.jpg')?null:await (await import('sharp')).default('profile/avatar.jpg').resize(40,40).flatten({background:'#fff'}).greyscale().normalise().raw().toBuffer()
const glyph={D:[30,17,17,17,17,17,30],O:[14,17,17,17,17,17,14],T:[31,4,4,4,4,4,4],E:[31,16,16,30,16,16,31],R:[30,17,17,30,20,18,17]}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const rand=i=>Math.abs(Math.sin(i*12.9898+78.233)*43758.5453)%1
const out='profile/cards/blue-gray/'
const versions=new Map()
fs.mkdirSync(out,{recursive:true})
let md,preview=''
for(const dark of [true,false]){
 const mode=dark?'dark':'light'
 const [bg,border,fg,mut,...pal]=(dark?'0D1117 30363D F0F6FC A9B5C3 1B222B 25476D 1F6FEB 4493F8 79C0FF':'FFFFFF D1D9E0 1F2328 59636E EFF2F5 A5CDFB 54AEFF 0969DA 0550AE').split(' ').map(x=>'#'+x)
 const hot=pal[4],accent=pal[3]
 const rect=(x,y,w,h,c,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const sq=(x,y,w,c,r)=>rect(x,y,w,w,c,r)
 const txt=(x,y,s,size=24,c=fg,a='start')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="${a}">${esc(s)}</text>`
 const anim=(s,d=0,k='pop')=>`<g style="animation:${k} 12s ${(d-11.5).toFixed(3)}s infinite;transform-box:fill-box;transform-origin:center">${s}</g>`
 const title=(s)=>sq(34,31,16,accent)+txt(65,49,s,26)
 const pic=(name,alt,width,url)=>{
 const img=`<picture><source media="(prefers-color-scheme: dark)" srcset="${out}${name}-dark.svg?v=${versions.get(name+"-dark")}"><img width="${width}%" src="${out}${name}-light.svg?v=${versions.get(name+"-light")}" alt="${esc(alt)}"></picture>`
 return url?`<a href="${esc(url)}">${img}</a>`:img
 }
 md=''
 preview+='<section style="background:'+bg+'">'
 async function card(name,w,h,body,alt,width=100,url='',live=false){
 if(live&&sample)body+=txt(w-26,46,'Sample data',18,mut,'end')
 const chars=[...new Set(body.replace(/<[^>]+>/g,'').replaceAll('&amp;','&').replaceAll('&gt;','>'))].join('')
 const face=font?`@font-face{font-family:JB;src:url(data:font/woff2;base64,${(await subset(font,chars,{targetFormat:'woff2'})).toString('base64')}) format('woff2')}`:''
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><style>${face}text{font-family:JB,monospace}
 @keyframes pop{0%,82%{opacity:1;transform:scale(1)}86%,96%{opacity:0;transform:scale(.2)}100%{opacity:1;transform:scale(1)}}
 @keyframes drop{0%,82%{opacity:1;transform:none}87%,96%{opacity:0;transform:translateY(-42px)}100%{opacity:1;transform:none}}
 @keyframes flip{0%,82%,100%{transform:scaleX(1)}87%,95%{transform:scaleX(0)}}
 @keyframes glow{0%,82%,100%{opacity:1}87%,95%{opacity:0}98%{opacity:1;fill:${fg}}}
 @media(prefers-reduced-motion:reduce){g{animation:none!important}}</style>
 <rect x="1" y="1" width="${w-2}" height="${h-2}" rx="24" fill="${bg}" stroke="${border}" stroke-width="2"/>${body}</svg>`
 if(validate&&validate.validate(svg)!==true)throw Error(name+' invalid SVG')
 versions.set(name+'-'+mode,createHash('sha256').update(svg).digest('hex').slice(0,12))
 fs.writeFileSync(out+name+'-'+mode+'.svg',svg)
 md+=pic(name,alt,width,url)+(width===100?'\n\n':' ')
 preview+='<img width="'+width+'%" src="'+out+name+'-'+mode+'.svg" alt="'+esc(alt)+'"> '
 }
 const shades=dark?['0D1117','273341','536578','899BAD','B7C7D8','DCE6F0','F0F6FC']:['161B22','25374A','465C73','71879C','A1B2C3','CBD8E5','EFF2F5']
 let body=range(1600,i=>{
 const x=i%40,y=Math.floor(i/40),v=avatar?avatar[i]:255
 const level=avatar?Math.round(v*6/255):(glyph.D[Math.floor(y/5)-1]&(16>>Math.floor((x-8)/5))&&x>=8?5:0)
 const tint=level>=2&&level<=4&&rand(i)<.14&&(x<8||x>31||y>32)
 return anim(sq(32+9*x,31+9*y,7,tint?pal[level-1]:'#'+shades[level],1.6),(x+y)*.016)
 })
 body+=range(45*9,i=>{
 const x=i%45,y=Math.floor(i/45),a=445+x*17,b=73+y*17,k=x-2
 const on=k>=0&&k%6<5&&(glyph[cfg.user.toUpperCase()[Math.floor(k/6)]]?.[y-1]&(16>>(k%6)))
 return sq(a,b,14,pal[Math.floor(rand(i)**4*2)])+(on?anim('<rect fill="'+(k<30?fg:hot)+'" x="'+a+'" y="'+b+'" width="14" height="14" rx="4"/>',x*.035,'glow'):'')
 })
 await card('header',1280,420,'<g fill="'+hot+'">'+body+'</g>'+txt(446,283,cfg.name,38)+txt(446,330,cfg.role,28,hot)+txt(446,374,cfg.location,24,mut),cfg.name+' | '+cfg.role+' | '+cfg.location)
 body=title('git log --graph')+txt(1240,49,'HEAD -> master',22,hot,'end')
 cfg.about.forEach(([date,line],i)=>{
 const y=106+i*55
 body+=anim((i?rect(42,y-60,4,56,accent):'')+sq(34,y-17,20,hot)+txt(84,y,createHash('sha1').update(line).digest('hex').slice(0,7),23,hot)+txt(218,y,line,26)+txt(1240,y,[data.weeks.at(-1)?.at(-1)?.date,'ongoing',data.dates.react_native_examen,data.dates.Examen_cpp][i]||date,22,mut,'end'),i*.3)
 })
 await card('about',1280,310,body,cfg.about.map(a=>a[1]).join('. '))
 function logo(label,x,y,size){
 const key=({'C++':'cplusplus','Node.js':'nodedotjs','VS Code':'visualstudiocode'})[label]||label.toLowerCase()
 const icon=Object.values(icons).find(o=>o.slug===key)
 const d=icon?'<path fill="'+hot+'" d="'+icon.path+'"/>':'<path fill="none" stroke="'+hot+'" stroke-width="1.8" d="'+({Email:'M2 5H22V19H2Z M2 5L12 13L22 5',Activity:'M1 12H6L10 3L14 21L18 12H23',Repositories:'M4 3H20V21H4Z M8 3V21','VS Code':'M2 7L6 4L21 18V6L17 3L2 17L5 20L17 9V21L21 18'}[label]||'M8 5L1 12L8 19M16 5L23 12L16 19')+'"/>'
 return '<g transform="translate('+x+' '+y+') scale('+size/24+')">'+d+'</g>'
 }
 await card('stack',1280,392,title('Toolbox')+cfg.stack.map((s,i)=>{
 const x=34+i%8*153,y=78+Math.floor(i/8)*152
 return anim(sq(x,y,140,pal[0],16)+logo(s,x+42,y+23,56)+txt(x+70,y+115,s,20,fg,'middle'),i*.085,'flip')
 }).join(''),cfg.stack.join(', '))
 const labels=['Commits','PRs','Issues','Stars','Repos']
 body=title('GitHub')+txt(34,88,'Past year: commits, PRs, issues',19,mut)
 labels.forEach((s,i)=>{
 const x=74+i*120,n=data.stats[i],height=n?Math.ceil(9*Math.log1p(n)/Math.log1p(Math.max(...data.stats))):0
 body+=range(height,j=>anim(rect(x-38,292-j*19,76,15,j<height*.35?mut:pal[2+Math.floor(3*j/height)]),j*.11+i*.09,'drop'))+txt(x,295-height*19,n??'–',25,fg,'middle')+txt(x,342,s,20,mut,'middle')
 })
 await card('stats',630,376,body,labels.map((s,i)=>s+' '+(data.stats[i]??'–')).join(', '),49,'',true)
 const rows=Object.entries(data.lang).sort((a,b)=>b[1]-a[1])
 const total=rows.reduce((s,r)=>s+r[1],0)
 if(rows.length>6)rows.splice(5,Infinity,['Other',rows.slice(5).reduce((s,r)=>s+r[1],0)])
 const colors=(dark?'76B7FF B7C3D0 1F6FEB 778495 CFE9FF 435263':'0969DA 536476 54AEFF 939EAA 002C66 C3CFDA').split(' ').map(x=>'#'+x)
 let sum=0,pos=0
 body=title('Languages')
 rows.forEach(([s,n],i)=>{
 sum+=n
 const end=Math.round(100*sum/total)
 const y=110+i*44
 body+=sq(316,y-15,16,colors[i])+txt(346,y,s,18,fg)+txt(600,y,(end-pos)+'%',19,mut,'end')
 for(;pos<end;pos++)body+=anim(sq(34+pos%10*26,84+Math.floor(pos/10)*26,22,colors[i]),pos*.013)
 })
 await card('languages',630,376,body,'Code by size: '+rows.map(x=>x[0]).join(', '),49,'',true)
 md+='\n\n'
 const days=data.weeks.flat()
 let run=[],best=[]
 for(const d of days){
 if(d.contributionCount)run.push(d)
 else if(d!==days.at(-1))run=[]
 if(run.length>best.length)best=run.slice()
 }
 const max=Math.max(1,...days.map(d=>d.contributionCount))
 body=title('Contribution streak')+txt(34,100,(data.total??'–')+' contributions',30)+txt(34,139,days.length?days[0].date+' / '+days.at(-1).date:'',18,mut)
 data.weeks.forEach((week,i)=>week.forEach(d=>{
 const x=390+i*16,y=105+new Date(d.date).getUTCDay()*16,k=best.indexOf(d)
 body+=anim(sq(x,y,13,pal[d.contributionCount?Math.ceil(3*Math.sqrt(d.contributionCount/max)):0],3),i*.012)
 if(k>=0)body+=anim(sq(x,y,13,hot,3),.75+k/best.length*.95)
 }))
 ;[run,best].forEach((r,i)=>{
 body+=txt(34,190+i*78,(i?'Longest':'Current')+' · '+r.length+' days',24,i?hot:fg)+txt(34,220+i*78,r.length?r[0].date+' / '+r.at(-1).date:'',18,mut)
 })
 body+=txt(390,258,'Sun – Sat   /   brightest squares mark the longest run',20,mut)
 await card('streak',1280,330,body,'Contributions: '+(data.total??'–')+', current streak '+run.length+', longest '+best.length,100,'',true)
 await card('projects',1280,82,anim(title('Selected projects')),'Selected projects')
 for(const [i,[name,line,lang,tags]] of cfg.projects.entries()){
 await card('project-'+i,630,194,anim(title(name)+txt(585,51,'/>',25,hot,'end')+txt(34,102,line,19)+sq(34,145,14,accent,7)+txt(60,158,lang,20)+txt(595,158,tags,20,mut,'end'),i*.2,'drop'),name+' | '+line,49,'https://github.com/'+cfg.user+'/'+name)
 if(i%2)md+='\n\n'
 }
 for(const [i,[label,url]] of cfg.links.entries())await card('link-'+i,300,86,anim(logo(label,24,25,36)+txt(79,51,label,24),i*.2,'flip'),label,23,url)
 md+='\n\n'
 await card('footer',1280,98,txt(32,58,'$ git push origin master',22)+range(28,i=>anim(sq(393+i*20,40,16,i<10?mut:pal[i<20?3:4]),i*.05))+anim(txt(1244,58,'Everything up-to-date',21,mut,'end'),1.55),'git push origin master · Everything up-to-date')
 preview+='</section>'
}
fs.writeFileSync('preview.html','<!doctype html><meta charset="utf-8"><title>DoterDe</title><style>body{margin:auto;max-width:900px}section{padding:20px;text-align:center}img{vertical-align:top;margin-bottom:12px}</style>'+preview)
if(!sample)fs.writeFileSync('Readme.md','<div align="center">\n\n'+md.trim()+'\n\n</div>\n')
