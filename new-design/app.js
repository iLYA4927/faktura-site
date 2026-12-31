'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const categories={bamboo:'Бамбуковые панели','bamboo-louver':'Бамбуковые луверы',louver:'PS луверы',rock:'Скала'};
let products=[],projects=[],category='all',bambooFormat='all',limit=12,projectLimit=3;
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const image=id=>window.FAKTURA_IMAGES[id]||'';
const price=p=>Number.isFinite(p.price)&&p.price>0?new Intl.NumberFormat('ru-RU').format(p.price)+' ₽ / шт.':'Цена по запросу';
function syncImages(){for(const el of $$('[data-image]'))el.src=image(el.dataset.image)}
function norm(s){return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[авекмнорстух]/g,c=>({'а':'a','в':'b','е':'e','к':'k','м':'m','н':'h','о':'o','р':'p','с':'c','т':'t','у':'y','х':'x'}[c])).replace(/\s+/g,'')}
function select(cat){category=cat;bambooFormat='all';limit=12;$$('[data-filter]').forEach(x=>{x.classList.toggle('active',x.dataset.filter===category);x.setAttribute('aria-pressed',String(x.dataset.filter===category))});$('#bamboo-formats').hidden=category!=='bamboo';selectFormat('all')}
function selectFormat(fmt){bambooFormat=fmt;limit=12;$$('[data-format]').forEach(x=>{x.classList.toggle('active',x.dataset.format===fmt);x.setAttribute('aria-pressed',String(x.dataset.format===fmt))});render()}
function matchesCategory(p){if(category==='all')return true;if(category==='bamboo')return (p.category==='bamboo'||p.category==='bamboo-louver')&&(bambooFormat==='all'||p.category===bambooFormat);return p.category===category}
function pairOf(p){
 if(!p.pair_image||!p.related_id)return null;
 const r=products.find(x=>x.id===p.related_id);if(!r)return null;
 const panel=p.category==='bamboo'?p:r,louver=p.category==='bamboo-louver'?p:r;
 return {panel,louver,image:panel.pair_image,title:panel.name.replace(/^Бамбуковая панель /,'Декор ')};
}
function pairPrices(pair){
 return '<div class="paired-prices"><span><small>Панель</small><strong>'+esc(price(pair.panel))+'</strong></span><span><small>Лувер</small><strong>'+esc(price(pair.louver))+'</strong></span></div>';
}
function productCard(p){
 const pair=pairOf(p);
 if(pair){
  const specs=[pair.panel.weight?'5 мм · '+pair.panel.weight:'5 мм',pair.panel.texture].filter(Boolean).join(' · ');
  return '<button class="product paired" type="button" data-product="'+esc(p.id)+'"><div class="product-image paired-image"><img src="'+image(pair.image)+'" alt="'+esc(pair.title)+' — панель 290 × 115 см и лувер 290 × 15 см" loading="lazy"><span class="open-arrow" aria-hidden="true">↗</span></div><h3>'+esc(pair.title)+'</h3><span class="spec">'+esc(specs)+'</span>'+pairPrices(pair)+'</button>';
 }
 const tech=!!p.technical_image;
 return '<button class="product'+(tech?' technical':'')+'" type="button" data-product="'+esc(p.id)+'"><div class="product-image'+(tech?' technical-image':'')+'"><img src="'+image(p.technical_image||p.id)+'" alt="'+esc(p.name)+(p.dimension_note?' — фактура':tech?' — вид изделия и схема размеров':'')+'" loading="lazy"><span class="open-arrow" aria-hidden="true">↗</span></div><h3>'+esc(p.name)+'</h3><span class="spec">'+esc(p.size)+'</span><span class="price">'+esc(price(p))+'</span></button>';
}
function render(){
 let q=$('#search').value.trim(),matches=products.filter(p=>matchesCategory(p)&&(!q||norm([p.code,p.name,p.texture,p.finish,p.size,categories[p.category]].join(' ')).includes(norm(q))));
 const seen=new Set(),cards=matches.filter(p=>{const key=p.pair_image||p.id;if(seen.has(key))return false;seen.add(key);return true;});
 const allBamboo=category==='bamboo'&&bambooFormat==='all';
 $('#count').textContent=cards.length===matches.length?matches.length+' позиций':cards.length+(allBamboo||cards.every(p=>p.pair_image)?' декоров':' карточек')+' · '+matches.length+' позиций';
 $('#product-grid').innerHTML=cards.length?cards.slice(0,limit).map(productCard).join(''):'<p class="empty">Ничего не найдено. Попробуйте другой артикул или категорию.</p>';
 $('#more').hidden=cards.length<=limit;
}
function renderProjects(){$('#projects-grid').innerHTML=projects.slice(0,projectLimit).map(p=>'<article class="project"><img src="'+image(p.id)+'" alt="'+esc(p.title)+'" loading="lazy"><h3>'+esc(p.title)+'</h3><p>'+esc(p.meta)+'</p></article>').join('');$('#more-projects').hidden=projectLimit>=projects.length}
function detail(id){
 const p=products.find(x=>x.id===id);if(!p)return;
 const pair=pairOf(p),dialog=$('#product-modal');
 dialog.classList.toggle('paired-modal',!!pair||!!p.technical_image);
 $('#modal-image').src=image(pair?pair.image:(p.technical_image||p.id));
 $('#modal-image').alt=pair?pair.title+' — панель и лувер с размерами':p.name;
 $('#modal-title').textContent=pair?pair.title:p.name;
 $('#modal-category').textContent=pair?'Бамбуковые панели и луверы':categories[p.category];
 $('#modal-price').innerHTML=pair?pairPrices(pair):esc(price(p));
 const spec=pair?[
 ['Артикул',pair.panel.code],['Размер панели',pair.panel.size],['Размер лувера',pair.louver.size],['Вес панели',pair.panel.weight],['Текстура панели',pair.panel.texture],['Фактура',pair.panel.finish]
 ]:[['Артикул',p.code],['Размер',p.size],['Текстура',p.texture],['Фактура',p.finish],['Примечание',p.dimension_note]];
 $('#modal-spec').innerHTML=spec.filter(x=>x[1]).map(([a,b])=>'<div><dt>'+esc(a)+'</dt><dd>'+esc(b)+'</dd></div>').join('');
 $('#modal-related').hidden=true;if(!dialog.open)dialog.showModal();
}

syncImages();
$('.menu-toggle').onclick=()=>{let isOpen=$('#navigation').classList.toggle('open');$('.menu-toggle').setAttribute('aria-expanded',String(isOpen))};
$$('nav a').forEach(x=>x.addEventListener('click',()=>{$('#navigation').classList.remove('open');$('.menu-toggle').setAttribute('aria-expanded','false')}));
$$('[data-filter]').forEach(x=>x.onclick=()=>select(x.dataset.filter));
$$('[data-format]').forEach(x=>x.onclick=()=>selectFormat(x.dataset.format));
$$('[data-category]').forEach(x=>x.onclick=()=>{$('#search').value='';select(x.dataset.category)});
$('#search').addEventListener('input',()=>{limit=12;render()});
$('#more').onclick=()=>{limit+=12;render()};
$('#more-projects').onclick=()=>{projectLimit=projects.length;renderProjects()};
$('#product-grid').addEventListener('click',e=>{let b=e.target.closest('[data-product]');if(b)detail(b.dataset.product)});
$('.close').onclick=()=>$('#product-modal').close();$('#product-modal').addEventListener('click',e=>{if(e.target===$('#product-modal'))$('#product-modal').close()});
Promise.all([fetch('products.json?v=4').then(r=>{if(!r.ok)throw Error('catalog');return r.json()}),fetch('projects.json').then(r=>{if(!r.ok)throw Error('projects');return r.json()})]).then(([a,b])=>{products=a;projects=b;render();renderProjects()}).catch(()=>{$('#product-grid').innerHTML='<p class="empty">Не удалось загрузить каталог. <a href="/">Открыть действующую версию сайта.</a></p>'});
