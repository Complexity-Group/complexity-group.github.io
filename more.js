// On phones, some of the home page starts folded, to keep the page short. Wider screens show everything, and so does a browser without this script.
const folds=[['#who .cells','what we do and why'],['#about .wrap.box > .cells:not(.three)','the founder and team'],['#why .stack','more about complexity']];
folds.forEach(([pick,what],i)=>{
 const parts=[...document.querySelectorAll(pick)];if(!parts.length)return;
 parts.forEach((p,n)=>{p.id=p.id||`fold-${i}-${n}`;p.classList.add('fold')});
 const b=document.createElement('button');b.type='button';b.className='unfold';b.setAttribute('aria-controls',parts.map(p=>p.id).join(' '));
 const set=open=>{b.setAttribute('aria-expanded',open);b.textContent=`${open?'Hide':'Show'} ${what}`;parts.forEach(p=>p.classList.toggle('shut',!open))};
 b.addEventListener('click',()=>{set(b.getAttribute('aria-expanded')!=='true');dispatchEvent(new Event('resize'))});
 parts[0].before(b);set(false);
});
