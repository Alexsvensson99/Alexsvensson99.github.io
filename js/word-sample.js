(function(){
 const box=document.querySelector('#word-sample');if(!box)return;
 const grid=box.querySelector('.word-grid'), letters=box.querySelector('#word-letters'),current=box.querySelector('#word-current'),status=box.querySelector('#word-result');
 const puzzles={SOL:[[0,0],[0,1],[0,2]],SOT:[[0,0],[1,0],[2,0]],LÅS:[[0,2],[1,2],[2,2]]};
 const alphabet=['S','O','L','T','Å'];let selected=[],solved=new Set();
 const squares=new Map();
 Object.entries(puzzles).forEach(([word,coords])=>coords.forEach(([r,c],i)=>{const k=r+','+c;if(!squares.has(k))squares.set(k,{r,c,letter:word[i]});}));
 function draw(){
  grid.replaceChildren();for(let r=0;r<3;r++)for(let c=0;c<3;c++){const key=r+','+c,square=squares.get(key),cell=document.createElement('span');cell.className=square?'word-cell':'word-empty';
   const reveal=[...solved].some(w=>puzzles[w].some(([a,b])=>a===r&&b===c));cell.textContent=reveal?square.letter:'';
   cell.setAttribute('aria-label',square?('Rad '+(r+1)+', kolumn '+(c+1)+': '+(reveal?square.letter:'tom ruta')):'Ingen ruta');grid.appendChild(cell);}
  current.textContent=selected.length?selected.map(i=>alphabet[i]).join(''):'Välj bokstäver';
  letters.querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-pressed',String(selected.includes(i)));b.setAttribute("aria-disabled",String(selected.includes(i)));});
 }
 alphabet.forEach((letter,i)=>{const b=document.createElement('button');b.type='button';b.className='button button-secondary';b.textContent=letter;b.addEventListener('click',()=>{if(!selected.includes(i)){selected.push(i);draw();}});letters.appendChild(b);});
 box.querySelector('#word-clear').addEventListener('click',()=>{selected=[];draw();});
 box.querySelector('#word-reset').addEventListener('click',()=>{solved.clear();selected=[];status.textContent='Ny omgång.';draw();});
 box.querySelector('#word-submit').addEventListener('click',()=>{const word=selected.map(i=>alphabet[i]).join('');if(!Object.hasOwn(puzzles,word))status.textContent='Ordet passar inte in här. Prova igen.';else if(solved.has(word))status.textContent='Det ordet är redan hittat.';else{solved.add(word);status.textContent=solved.size===3?'Alla tre ord hittade!':'Bra! '+solved.size+' av 3 ord hittade.';}selected=[];draw();});
 box.hidden=false;draw();
})();
