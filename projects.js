// The Projects list: filters, and a preview beside the list when someone points at a project or reaches it with the keyboard.
// On narrow windows styles.css shows each description under its title instead of the preview.
(()=>{
const $=id=>document.getElementById(id),rows=[...document.querySelectorAll('#projects li')],buttons=[...$('filters').querySelectorAll('button')];
const show=li=>{const name=document.createElement('p'),text=document.createElement('p'),about=li.querySelector('.what p');name.className='name';name.textContent=li.querySelector('h3').firstChild.textContent.trim();text.textContent=about?about.textContent:li.querySelector('.field').textContent+' · '+li.querySelector('.act').textContent;$('preview').replaceChildren(name,text)};
rows.forEach(li=>{li.addEventListener('pointerenter',()=>show(li));li.addEventListener('focusin',()=>show(li))});

// A project's activity is the text in its last column. Its challenge, if it has one, is in data-challenge.
const chosen={activity:'',challenge:''};
function filter(){
 rows.forEach(li=>{li.hidden=!!(chosen.activity&&li.querySelector('.act').textContent!==chosen.activity||chosen.challenge&&li.dataset.challenge!==chosen.challenge)});
 $('none').hidden=rows.some(li=>!li.hidden);
 buttons.forEach(b=>{const kind='activity' in b.dataset?'activity':'challenge';b.setAttribute('aria-pressed',b.dataset[kind]===chosen[kind])})}
buttons.forEach(b=>b.addEventListener('click',()=>{Object.assign(chosen,b.dataset);filter()}));
$('filters').hidden=false;
// The links under Global challenges lead here and choose their challenge.
document.querySelectorAll('.related').forEach(a=>a.addEventListener('click',()=>{chosen.activity='';chosen.challenge=a.dataset.challenge;filter()}));
})();
