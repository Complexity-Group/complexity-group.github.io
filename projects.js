// The Projects list: filters, and a preview beside the list, of the first project until someone points at a project or reaches it with the keyboard.
// On narrow windows styles.css shows each description under its title instead of the preview.
(()=>{
const $=id=>document.getElementById(id),rows=[...document.querySelectorAll('#projects li')],buttons=[...$('filters').querySelectorAll('button')];
const show=(li,first)=>{const name=document.createElement('p'),text=document.createElement('p'),hint=document.createElement('p'),about=li.querySelector('.what p');name.className='name';name.textContent=li.querySelector('h3').firstChild.textContent.trim();text.textContent=about?about.textContent:li.querySelector('.field').textContent+' · '+li.querySelector('.act').textContent;hint.className='hint';hint.textContent=first?'Point at any project to preview it.':li.querySelector('a')?'Select the project to open it.':'';$('preview').replaceChildren(name,text,hint)};
rows.forEach(li=>{li.addEventListener('pointerenter',()=>show(li));li.addEventListener('focusin',()=>show(li))});

// A project is ongoing unless it has data-status="past". Its activity is the text in its last column. Its challenges are in data-challenge, separated by spaces.
const chosen={status:'ongoing',activity:'',challenge:''};
function filter(){
 rows.forEach(li=>{li.hidden=!!(chosen.status&&(li.dataset.status||'ongoing')!==chosen.status||chosen.activity&&li.querySelector('.act').textContent!==chosen.activity||chosen.challenge&&!(li.dataset.challenge||'').split(' ').includes(chosen.challenge))});
 const first=rows.find(li=>!li.hidden);$('none').hidden=!!first;
 // Until someone points at a project, the first one in the list is described
 if(first)show(first,true);else $('preview').replaceChildren();
 buttons.forEach(b=>{const kind=Object.keys(b.dataset)[0];b.setAttribute('aria-pressed',b.dataset[kind]===chosen[kind])})}
buttons.forEach(b=>b.addEventListener('click',()=>{Object.assign(chosen,b.dataset);filter()}));
$('filters').hidden=false;filter();
// The links under Global challenges lead here and choose their challenge, with ongoing and past projects together.
document.querySelectorAll('.related').forEach(a=>a.addEventListener('click',()=>{chosen.status=chosen.activity='';chosen.challenge=a.dataset.challenge;filter()}));
})();
