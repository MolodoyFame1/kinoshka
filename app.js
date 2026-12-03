// названия и даты выхода: kinoafisha.info, список на ноябрь 2026
const films=[
 ["Колотун и Волшебное королевство","фэнтези, семейный","с 19 ноября","#2b2d6e"],
 ["Дворняшка","анимация, семейный","с 26 ноября","#245c45"],
 ["Дедмобиль","комедия","с 19 ноября","#8a4b1f"],
 ["Рокки — это я","драма","с 19 ноября","#7a2630"],
 ["Голодные игры: Рассвет Жатвы","фантастика, боевик","с 26 ноября","#4a2350"],
 ["Александр I","документальный","с 26 ноября","#155e75"],
 ["Турбозавры. Суперфильм","Россия","с 19 ноября","#1f5f9a"],
 ["Годзилла: Минус ноль","Япония","с 19 ноября","#3d4654"]];
// фото: posters/номер.jpg, .jpeg или .png; если файла нет, показывается заглушка
const img=(i,cls)=>`<img class="${cls}" alt="" src="posters/${i+1}.jpg" onerror="nextPhoto(this,${i+1})">`;
function nextPhoto(el,n){const list=[`posters/${n}.jpeg`,`posters/${n}.png`,"posters/empty.svg"],k=+el.dataset.k||0;if(k<list.length){el.dataset.k=k+1;el.src=list[k]}}
// залы: название, рядов, мест в ряду, цена, с какого ряда дороже, цена там
// возрастные метки с постеров; у «Годзиллы» метки на постере нет
const ages=["6+","6+","12+","18+","18+","12+","0+",""];
const halls=[["Большой зал",7,10,350,6,550],["Комфорт",5,8,500,4,700],["VIP-лаунж",3,6,900,4,900]];
let room=0;
const times=["10:30","14:00","18:20","21:45"];
const days=[0,1,2].map(i=>{const d=new Date();d.setDate(d.getDate()+i);return d.toLocaleDateString("ru-RU",{day:"numeric",month:"long"})});
let film=0,day=days[0],time=null,picked=new Set(),store={cart:[],orders:[],name:""};
try{store=Object.assign(store,JSON.parse(localStorage.getItem("meridian3")))}catch(e){}
const $=id=>document.getElementById(id);
let genre="Все";
function toast(t){$("toast").textContent=t;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2200)}
const all=()=>store.cart.concat(store.orders);
const save=()=>{try{localStorage.setItem("meridian3",JSON.stringify(store))}catch(e){}};
const sum=a=>a.reduce((x,o)=>x+o.price,0)+" ₽";
const key=()=>[film,day,time,room].join("|");
const price=s=>+s.split("-")[0]>=halls[room][4]?halls[room][5]:halls[room][3];
const label=s=>{const[r,n]=s.split("-");return `ряд ${r}, место ${n}`};
const started=t=>{if(day!==days[0])return false;const[h,m]=t.split(":");return new Date().setHours(h,m,0,0)<Date.now()};
// часть мест «уже занята», набор зависит от сеанса
const taken=s=>{let h=0;for(const c of key()+s)h=(h*31+c.charCodeAt(0))%997;return h%5===0||all().some(o=>o.key===key()&&o.seat===s)};
function btn(box,text,on,click,cls){const b=document.createElement("button");b.type="button";b.innerHTML=text;b.className=cls||"";b.setAttribute("aria-pressed",on);b.onclick=click;$(box).append(b);return b}
function reset(){picked.clear();$("msg").textContent=""}
function render(){
 if(!time||started(time))time=times.find(t=>!started(t))||null;
 if(!time){day=days[1];time=times[0]}
 const focus=document.activeElement&&document.activeElement.dataset.id;
 ["genres","films","days","times","halls","seats"].forEach(i=>$(i).innerHTML="");
 ["Все","семейный","анимация","комедия","драма","фантастика","документальный"].forEach(g=>btn("genres",g,g===genre,()=>{genre=g;render()},"chip").dataset.id="g"+g);
 const q=$("search").value.trim().toLowerCase();
 const shown=films.map((f,i)=>[f,i]).filter(([f])=>f[0].toLowerCase().includes(q)&&(genre==="Все"||f[1].includes(genre)));
 $("empty").hidden=shown.length>0;
 shown.forEach(([f,i])=>btn("films",`<div class="frame">${img(i,"art")}<em>Купить билет</em></div><span><b>${f[0]}</b><br><small>${ages[i]?ages[i]+" · ":""}${f[1]}<br>${f[2]}</small></span>`,false,()=>openFilm(i),"film").dataset.id="f"+i);
 days.forEach(d=>btn("days",d,d===day,()=>{day=d;time=null;reset();render()}).dataset.id=d);
 times.forEach(t=>{const b=btn("times",t,t===time,()=>{time=t;reset();render()});b.disabled=started(t);b.dataset.id=t});
 halls.forEach((h,i)=>btn("halls",`<b>${h[0]}</b><br><small>${h[1]*h[2]} мест · от ${h[3]} ₽</small>`,i===room,()=>{room=i;reset();render()}).dataset.id="h"+i);
 const[hallName,rows,cols,low,vipFrom,high]=halls[room];
 $("seats").style.gridTemplateColumns=`24px repeat(${cols},32px)`;
 $("prices").textContent=vipFrom>rows?`Все места: ${low} ₽. Тусклые заняты.`:`Ряды 1–${vipFrom-1}: ${low} ₽. С ${vipFrom} ряда (фиолетовая рамка): ${high} ₽. Тусклые заняты.`;
 for(let r=1;r<=rows;r++){
  const n=document.createElement("small");n.textContent=r;n.className="mute";$("seats").append(n);
  for(let c=1;c<=cols;c++){const s=r+"-"+c,b=btn("seats",c,picked.has(s),()=>{picked.has(s)?picked.delete(s):picked.add(s);$("msg").textContent="";render()},r>=vipFrom?"seat vip":"seat");
   b.disabled=taken(s);b.setAttribute("aria-label",label(s));b.dataset.id=s}
 }
 if(focus){const el=document.querySelector(`[data-id="${focus}"]`);el&&el.focus({preventScroll:true})}
 $("filmHead").innerHTML=`${img(film,"")}<div><h2>${films[film][0]}</h2><p>${ages[film]?ages[film]+" · ":""}${films[film][1]} · ${films[film][2]}</p></div>`;
 const list=[...picked];
 $("summary").innerHTML=`<b>${films[film][0]}</b><br>${day}, ${time}<br>${hallName}<br>${list.map(label).join("<br>")||"Выберите места в зале"}`;
 $("total").textContent=list.reduce((a,s)=>a+price(s),0)+" ₽";
 $("buy").disabled=$("buyNow").disabled=!list.length;
}
function addPicked(){
 picked.forEach(seat=>store.cart.push({key:key(),seat,title:films[film][0],film,price:price(seat),when:`${day}, ${time}, ${halls[room][0]}`}));
 picked.clear();save();render();lists();toast("Билеты в корзине");
}
function openFilm(i){film=i;day=days[0];time=null;reset();render();location.hash="booking"}
$("buy").onclick=()=>{addPicked();$("msg").innerHTML='Добавлено. <a href="#cart">Открыть корзину</a>'};
$("buyNow").onclick=()=>{addPicked();location.hash="pay"};
$("clear").onclick=()=>{store.cart=[];save();lists();render()};
function line(box,o,cls){const d=document.createElement("div");d.className=cls;[o.title,o.when,label(o.seat),o.price+" ₽"].concat(o.name?[`Зритель: ${o.name}`,o.method,"Учебный билет"]:[]).forEach(x=>{const p=document.createElement("p");p.textContent=x;d.append(p)});d.insertAdjacentHTML("afterbegin",img(o.film,"thumb"));$(box).append(d);return d}
function lists(){
 $("cartList").innerHTML=store.cart.length?"":"<p>Корзина пуста.</p>";
 store.cart.forEach((o,i)=>{const b=document.createElement("button");b.textContent="Удалить";b.onclick=()=>{store.cart.splice(i,1);save();lists();render()};line("cartList",o,"item").append(b)});
 $("orders").innerHTML=store.orders.length?"":"<p>Билетов пока нет.</p>";
 store.orders.forEach(o=>line("orders",o,"ticket"));
 $("payList").innerHTML="";store.cart.forEach(o=>line("payList",o,"item"));
 if(!store.cart.length)$("payList").innerHTML='<p>Корзина пуста. <a href="#films-page">Выбрать фильм</a></p>';
 $("cartActions").hidden=!store.cart.length;
 $("count").textContent=store.cart.length;
 $("cartTotal").textContent="Итого: "+sum(store.cart);$("payTotal").textContent="К оплате: "+sum(store.cart);
 $("payBtn").disabled=!store.cart.length;
}
for(const id of["name","payName"]){$(id).value=store.name;$(id).oninput=()=>{store.name=$(id).value;$("name").value=$("payName").value=store.name;save()}}
$("payBtn").onclick=()=>{
 const name=store.name.trim();
 if(!name){$("payMsg").textContent="Введите имя на билете.";$("payName").focus();return}
 store.orders.push(...store.cart.map(o=>({...o,name,method:$("method").value})));
 store.cart=[];save();lists();render();$("payMsg").innerHTML='Заказ оформлен, деньги не списаны. <a href="#account">Мои билеты</a>';
};
function route(){const h=location.hash.slice(1),pages=[...document.querySelectorAll("[data-page]")],cur=pages.some(p=>p.dataset.page===h)?h:"home";pages.forEach(p=>p.hidden=p.dataset.page!==cur);$("payMsg").textContent="";document.querySelectorAll("nav a").forEach(a=>a.toggleAttribute("aria-current",a.hash==="#"+(cur==="booking"?"films-page":cur)));scrollTo(0,0)}
$("search").oninput=()=>{if(location.hash!=="#films-page")location.hash="films-page";render()};
const featured=[4,1,2,7];let slide=0;
function hero(){const i=featured[slide],f=films[i];$("heroArt").innerHTML=img(i,"");$("heroTitle").textContent=f[0];$("heroInfo").textContent=f[1]+" · "+f[2];
 $("dots").innerHTML="";featured.forEach((_,n)=>btn("dots","",n===slide,()=>{slide=n;hero()}).setAttribute("aria-label","Слайд "+(n+1)))}
$("heroBuy").onclick=e=>{e.preventDefault();openFilm(featured[slide])};
if(!matchMedia("(prefers-reduced-motion: reduce)").matches)setInterval(()=>{if(!document.querySelector(".hero:hover,.hero:focus-within")){slide=(slide+1)%featured.length;hero()}},5000);
films.forEach((f,i)=>{const b=btn("popular",`${img(i,"art")}<b>${f[0]}</b>`,false,()=>openFilm(i),"mini")});
hero();
addEventListener("hashchange",route);lists();route();
render();
