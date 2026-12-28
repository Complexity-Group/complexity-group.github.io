// Shows the description of a project beside the list when someone points at it or reaches it with the keyboard.
// On narrow windows styles.css shows each description under its title instead.
(()=>{
const box=document.getElementById('preview');
const show=li=>{const name=document.createElement('p'),text=document.createElement('p');name.className='name';name.textContent=li.querySelector('h3').textContent;text.textContent=li.querySelector('.what p').textContent;box.replaceChildren(name,text)};
document.querySelectorAll('#projects li').forEach(li=>{li.addEventListener('pointerenter',()=>show(li));li.addEventListener('focusin',()=>show(li))});
})();
