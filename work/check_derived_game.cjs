const fs=require('fs'),vm=require('vm'),assert=require('assert');
const shared=fs.readFileSync('ukulele/chord-shapes.js','utf8');
const game=vm.createContext({console,assert});
vm.runInContext(shared+['music.js','state.js','build.js'].map(f=>fs.readFileSync('ukulele/'+f,'utf8')).join('\n')+`
globalThis.gameData={templates,intervals,roots,movable};
globalThis.checkGrip=(type,index,offset)=>{
 quality=type;root=(roots[index]+offset+24)%12;chord=true;limited=true;family=families[index];
 const grip=movable(type,index,offset);
 assert(accepts(grip),'Rejected generated '+type+'/'+family+'/'+offset);
 const tones=[...new Set(grip.map((f,i)=>(tuning[i]+f-root+12)%12))].sort((a,b)=>a-b);
 assert.deepEqual(tones,Array.from(intervals[type]).sort((a,b)=>a-b));
 return [...families].filter(n=>matchesFamily(grip,n));
};
`,game);
const src=fs.readFileSync('ukulele/learn/learn.js','utf8');const learn=vm.createContext({});
vm.runInContext(shared+src.slice(0,src.lastIndexOf('\ndrawMap();'))+'\nglobalThis.lesson={four,shapes,positions};',learn);
const {four,shapes,positions}=learn.lesson;const types=[3,2,7,8,4,9];let count=0;
four.forEach((option,t)=>shapes.forEach((shape,i)=>{
 assert.deepEqual(Array.from(positions(shape,four,option[2]),p=>p.fret),Array.from(game.gameData.movable(types[t],i,shape[1])).reverse());
 const base=Array.from(game.gameData.movable(types[t],i,0));
 for(let offset=-Math.min(...base);offset<=15-Math.max(...base);offset++){
  const accepted=game.checkGrip(types[t],i,offset);assert(accepted.includes(shape[0]));count++;
 }
}));
assert.deepEqual(Array.from(game.gameData.templates[5]),['5323','2353','0131','4542','1215']);
assert.equal(game.gameData.templates.length,10); // Augmented was not added to the game.
for(const type of [2,3,7,8])assert(game.checkGrip(type,0,0).includes('D'));
assert(game.checkGrip(4,0,0).includes('A'));
vm.runInContext('tuning[3]=55;',game);game.checkGrip(9,4,0);
console.log('Passed: all 30 lesson family/quality pairs match; '+count+' playable transpositions grade correctly; duplicate labels accepted; low-G checked; diminished unchanged and augmented absent.');
