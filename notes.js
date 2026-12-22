const lectures={}
function unit(id,text){
 let section
 const list=lectures[id]=[]
 for(const line of text.trim().split(/\r?\n/)){
  const [key,...items]=line.slice(1).split('|')
  if('#+%'.includes(line[0])){
   const [formula,refs='']=items
   section={type:line[0],title:key,formula,refs,points:[],samples:[],table:[]}
   list.push(section)
  }else if(line[0]==='=')section.table.push([key,...items])
  else if(line[0]==='>')section.samples.push([key,...items])
  else section.points.push(line.split('|'))
 }
}
function examplesFor(i,s){
 const list=s.refs.split(' ').filter(Boolean).flatMap(ref=>{
  const [group,range]=ref.split('.'),rows=sentenceBook[i][group-1].lines
  if(!range)return rows
  const [first,last=first]=range.split('-').map(Number)
  return rows.slice(first-1,last)
 })
 return [...list,...s.samples]
}
