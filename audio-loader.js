// Each course's recordings load independently, after the interface is usable.
const audioClips=Object.create(null)
const pendingAudioPacks=new Map()
function registerPronunciationPack(clips){
 Object.assign(audioClips,clips)
}
function packForWord(word){
 const verbMatch=/^(v\d{3})-[0-4]$/.exec(word)
 if(verbMatch)return verbMatch[1]
 const listeningMatch=/^L(\d+)-(\d+)$/.exec(word)
 if(listeningMatch)return 'listen-'+listeningMatch[1].padStart(2,'0')+'-'+listeningMatch[2]
 const entry=words.find(item=>wordId(item)===word)
 if(!entry)return null
 const group=words.filter(item=>item.n===entry.n)
 const index=group.findIndex(item=>wordId(item)===word)
 return 'words-'+String(entry.n).padStart(2,'0')+'-'+String(Math.floor(index/5)+1).padStart(2,'0')
}
function loadAudioPack(word){
 if(audioClips[word])return Promise.resolve(true)
 const key=packForWord(word)
 if(!key)return Promise.resolve(false)
 if(pendingAudioPacks.has(key))return pendingAudioPacks.get(key)
 const task=new Promise(resolve=>{
  const script=document.createElement('script')
  script.async=true
  script.src='sounds/'+key+'.js?v=fast4'
  script.onload=()=>resolve(true)
  script.onerror=()=>{
   pendingAudioPacks.delete(key)
   script.remove()
   resolve(false)
  }
  document.head.appendChild(script)
 })
 pendingAudioPacks.set(key,task)
 return task
}

