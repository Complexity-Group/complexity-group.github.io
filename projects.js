// The Projects list: filters, and a preview beside the list, of the first project until someone points at a project or reaches it with the keyboard.
// On narrow windows styles.css shows each description under its title instead of the preview.
(()=>{
const $=id=>document.getElementById(id),rows=[...document.querySelectorAll('#projects li')],buttons=[...$('filters').querySelectorAll('button')];
const show=(li,first)=>{const name=document.createElement('p'),text=document.createElement('p'),hint=document.createElement('p'),about=li.querySelector('.what p');name.className='name';name.textContent=li.querySelector('h3').firstChild.textContent.trim();text.textContent=about?about.textContent:li.querySelector('.field').textContent+' · '+li.querySelector('.act').textContent;hint.className='hint';hint.textContent=first?'Point at any project to preview it.':li.querySelector('a')?'Select the project to open it.':'';$('preview').replaceChildren(name,text,hint)};
rows.forEach(li=>{li.addEventListener('pointerenter',()=>show(li));li.addEventListener('focusin',()=>show(li))});

// A project is ongoing unless it has data-status="past". Its activity is the text in its last column. Its challenges are in data-challenge, separated by spaces.
const chosen={status:'ongoing',activity:'',challenge:''};
// Ten projects show at a time. The rest scroll, and the column headings stay lined up with them.
const list=document.querySelector('#projects ol'),heads=document.querySelector('#projects .heads');
function fit(){
 const shown=rows.filter(li=>!li.hidden),more=shown.length>10;
 list.classList.toggle('scroll',more);
 list.style.maxHeight=more?shown[10].offsetTop-shown[0].offsetTop+'px':'';
 if(more){list.tabIndex=0;list.setAttribute('aria-label','Projects, scroll for more')}else{list.removeAttribute('tabindex');list.removeAttribute('aria-label')}
 heads.style.paddingRight=list.offsetWidth-list.clientWidth+'px';
}
// Row heights change with the width of the window and when the fonts arrive
let width=0;new ResizeObserver(()=>{if(list.clientWidth!==width){width=list.clientWidth;fit()}}).observe(list);
document.fonts.ready.then(fit);
function filter(){
 rows.forEach(li=>{li.hidden=!!(chosen.status&&(li.dataset.status||'ongoing')!==chosen.status||chosen.activity&&li.querySelector('.act').textContent!==chosen.activity||chosen.challenge&&!(li.dataset.challenge||'').split(' ').includes(chosen.challenge))});
 const first=rows.find(li=>!li.hidden);$('none').hidden=!!first;
 // Until someone points at a project, the first one in the list is described
 if(first)show(first,true);else $('preview').replaceChildren();
 list.scrollTop=0;fit();
 buttons.forEach(b=>{const kind=Object.keys(b.dataset)[0];b.setAttribute('aria-pressed',b.dataset[kind]===chosen[kind])})}
buttons.forEach(b=>b.addEventListener('click',()=>{Object.assign(chosen,b.dataset);filter()}));
$('filters').hidden=false;filter();
// The links under Global challenges lead here and choose their challenge, with ongoing and past projects together.
document.querySelectorAll('.related').forEach(a=>a.addEventListener('click',()=>{chosen.status=chosen.activity='';chosen.challenge=a.dataset.challenge;filter()}));
})();
