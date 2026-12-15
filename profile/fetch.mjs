import fs from 'node:fs'
import config from './config.json' with {type:'json'}
const token=process.env.GITHUB_TOKEN
if(!token){console.log('No GITHUB_TOKEN. Keeping cached data.'); process.exit(0)}
const query=`query($login:String!,$cursor:String){
 user(login:$login){
 avatarUrl(size:400) followers{totalCount}
 contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions
 contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
 repositories(first:50,after:$cursor,ownerAffiliations:[OWNER],privacy:PUBLIC,isFork:false){
 pageInfo{hasNextPage endCursor}
 nodes{name stargazerCount createdAt languages(first:30,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}
 }}`
let cursor=null,u,repos=[]
do{
 const res=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+token},body:JSON.stringify({query,variables:{login:config.user,cursor}})})
 const json=await res.json()
 if(!res.ok||json.errors)throw Error(JSON.stringify(json.errors||res.status))
 u=json.data.user
 repos.push(...u.repositories.nodes)
 cursor=u.repositories.pageInfo.hasNextPage?u.repositories.pageInfo.endCursor:null
}while(cursor)
const lang={}
for(const repo of repos)for(const {size,node} of repo.languages.edges)lang[node.name]=(lang[node.name]||0)+size
const c=u.contributionsCollection
const data={followers:u.followers.totalCount,stats:[c.totalCommitContributions,c.totalPullRequestContributions,c.totalIssueContributions,repos.reduce((s,r)=>s+r.stargazerCount,0),repos.length],lang,weeks:c.contributionCalendar.weeks.map(w=>w.contributionDays),total:c.contributionCalendar.totalContributions,dates:Object.fromEntries(repos.map(r=>[r.name,r.createdAt.slice(0,10)]))}
fs.mkdirSync('profile/data',{recursive:true})
if(!fs.existsSync('profile/avatar.jpg')){
 const photo=await fetch(u.avatarUrl)
 if(!photo.ok)throw Error('Avatar unavailable')
 const sharp=(await import('sharp')).default
 fs.writeFileSync('profile/avatar.jpg',await sharp(Buffer.from(await photo.arrayBuffer())).jpeg({quality:95}).toBuffer())
}
fs.writeFileSync('profile/data/github.json',JSON.stringify(data))
