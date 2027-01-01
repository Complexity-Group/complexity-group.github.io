// Past members are one row, in alphabetical order. Each visit opens it at a different place.
{
const row=document.querySelector(".past ul"),people=[...row.children],buttons=[...document.querySelectorAll(".past button")];
const at=li=>li.offsetLeft-people[0].offsetLeft,end=()=>row.scrollWidth-row.clientWidth;
const marks=()=>buttons.forEach(b=>b.disabled=b.dataset.step<0?row.scrollLeft<2:row.scrollLeft>end()-2);
buttons.forEach(b=>b.addEventListener("click",()=>row.scrollBy({left:b.dataset.step*row.clientWidth*.8,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})));
row.addEventListener("scroll",marks,{passive:true});addEventListener("resize",marks);
// The names set the widths, so wait for the fonts
document.fonts.ready.then(()=>{const starts=people.map(at).filter(x=>x<end());starts.push(end());row.scrollLeft=starts[Math.floor(Math.random()*starts.length)];marks()});
}
