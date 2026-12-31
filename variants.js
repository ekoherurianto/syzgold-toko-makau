// Catalog models point to individual physical pieces. Stable slot numbers preserve old carts and orders.
const designs = [
  {name:'Kalung Italy',type:'Kalung',prefix:'KI',pos:[3,4],dim:45},
  {name:'Cincin Ring',type:'Cincin',prefix:'CR',pos:[3,630],dim:10},
  {name:'Kalung Nori',type:'Kalung',prefix:'KN',pos:[630,4],dim:42},
  {name:'Cincin MP Cor',type:'Cincin',prefix:'MC',pos:[630,630],dim:11}
]
const initialUnits=[
 [0,45,215],[1,10,200],[2,42,175],[3,11,240],
 [0,45,250],[0,45,320],[0,45,410],
 [1,10,205],[1,11,213],[1,12,225],[1,13,237],[1,14,250],
 [2,42,220],[2,45,295],[3,12,265],[3,13,285]
].map(([design,dim,cg])=>({design,dim,cg,rate:1800000,fee:0,active:true}))
const gram=cg=>(cg/100).toFixed(2).replace('.',',')
const valueOfUnit=u=>Math.round(u.cg*u.rate/100)+u.fee
const unit=i=>db.pieces[i-6]
const model=i=>6+unit(i).design
const codeOf=i=>designs[unit(i).design].prefix+'-'+String(i-5).padStart(3,'0')
const piecesOf=d=>db.pieces.flatMap((u,j)=>u.design===d?[j+6]:[])
const taken=i=>db.orders.some(o=>o.list.includes(i))
const inUse=i=>taken(i)||db.cart.includes(i)
const available=i=>unit(i).active&&!taken(i)
const dimName=d=>designs[d].type==='Cincin'?'Ukuran':'Panjang'
const dimText=u=>u.dim+(u.design%2?'':' cm')
function syncUnits(){
 if(!db.pieces)db.pieces=structuredClone(initialUnits)
 items.length=6
 for(const [j,u] of db.pieces.entries()){
  const d=designs[u.design]
  items.push([d.name,'Emas','18K',gram(u.cg),valueOfUnit(u),d.type,dimName(u.design),
   dimText(u),codeOf(j+6),u.fee,'produk',...d.pos,620,620])
 }
}
function choicesOf(i){
 return piecesOf(unit(i).design).filter(available).sort((a,b)=>
  (unit(i).design%2?unit(a).dim-unit(b).dim:0)||unit(a).cg-unit(b).cg||a-b)
}
function modelInfo(i){
 const a=choicesOf(i),ring=unit(i).design%2
 const count=new Set(a.map(j=>ring?unit(j).dim:unit(j).cg)).size
 return {choices:a,desc:a.length?count+(ring?' ukuran':' pilihan berat'):'Stok habis',
 price:a.length?(a.length>1?'Mulai ':'')+money(Math.min(...a.map(j=>items[j][4]))):'Habis'}
}
function displayCard(i){
 if(i<6)return originalCards([i])
 const m=modelInfo(i)
 return `<article class="card">${btn('item '+i,photo(i)+`<h3>${items[i][0]}</h3><small>Emas 18K · ${m.desc}</small><span class="price">${m.price}</span>`)}${fav(i)}</article>`
}
function catalogMatch(i){
 const clean=x=>x.toLowerCase().trim().replaceAll('italy','itali').replaceAll('.',',')
 const q=clean(term)
 return (i<6?[i]:[i,...choicesOf(i)]).some(j=>clean(items[j].slice(0,9).join(' ')).includes(q))
}
function modelRow(i){
 const m=modelInfo(i)
 return btn('item '+i,photo(i)+`<div class="grow"><h3>${items[i][0]}</h3><small>Emas 18K · ${m.desc}</small><span class="price">${m.price}</span></div>${m.choices.length?'<span class="plus">'+icon('plus',20)+'</span>':''}`,'item modelrow')
}
function categoryBar(){
 return '<div class="quick">'+[2,1,3,4].map(j=>btn('quick '+j,icon(['','','necklace','bracelet','ear'][j]||'ring',21)+cats[j])).join('')+'</div>'
}
function chip(action,label,active,sub=''){
 return `<button type="button" class="variant ${active?'chosen':''}" data-do="${action}" aria-pressed="${active}"><span>${label}</span>${sub?'<small>'+sub+'</small>':''}</button>`
}
function openModel(root,chosen=null,editing=null){
 const d=unit(root).design,design=designs[d],ring=design.type==='Cincin',all=choicesOf(root)
 const current=all.includes(chosen)?chosen:all.find(i=>!db.cart.includes(i))??all[0]
 if(current===undefined){
  sheet(design.name,empty('bag','Stok habis','Semua variasi model ini sedang tidak tersedia.','all','Lihat model lain'))
  return
 }
 const u=unit(current),takenByCart=db.cart.includes(current)
 const sizeList=[...new Set(all.map(j=>unit(j).dim))]
 const allowed=ring?all.filter(j=>unit(j).dim===u.dim):all
 const replacement=editing!==null
 const suffix=replacement?' '+editing:''
 const sizeBlock=ring?`<div class="option"><div class="row"><b>Ukuran cincin</b><small>${sizeList.length} ukuran</small></div><div class="chips sizes">${sizeList.map(size=>{
   const matches=all.filter(j=>unit(j).dim===size)
   const first=matches.find(j=>!db.cart.includes(j))??matches[0]
   return chip('choose '+first+suffix,size,size===u.dim,matches.length===1?gram(unit(first).cg)+' g':matches.length+' barang')
 }).join('')}</div></div>`:''
 const grams=allowed.map(j=>{
  const v=unit(j),dual=allowed.some(k=>j!==k&&unit(k).cg===v.cg)
  return chip('choose '+j+suffix,gram(v.cg)+' g',j===current,
    (dual?codeOf(j)+' · ':'')+(db.cart.includes(j)?'Dalam tas':money(valueOfUnit(v))))
 }).join('')
 const weightBlock=`<div class="option"><div class="row"><b>${ring&&allowed.length===1?'Berat aktual':'Pilih berat'}</b><small>${ring?'Ukuran '+u.dim:'Panjang '+u.dim+' cm'}</small></div>${ring&&allowed.length===1?'<div class="weightline">'+gram(u.cg)+' g</div>':'<div class="chips grams">'+grams+'</div>'}</div>`
 const name=design.name,price=items[current][4]
 const action=replacement?'replace '+current+suffix:takenByCart?'cart':'add '+current
 const title=replacement?'Simpan pilihan':takenByCart?'Lihat Tas':'Masukkan ke Tas'
 const blocked=replacement&&takenByCart&&current!==editing
 const body=`<div class="panelbody variants">
  <div class="vhead">${photo(root)}<div class="grow"><h3>${name}</h3><small>Emas 18K</small><strong class="price" aria-live="polite">${money(price)}</strong></div>${fav(root)}</div>
  ${sizeBlock}${weightBlock}
  <div class="unitSummary"><div class="row"><strong>${codeOf(current)}</strong><span class="status">${takenByCart?'Dalam tas':'Tersedia 1 buah'}</span></div>
  <div class="row"><span>${gram(u.cg)} g × ${money(u.rate)}</span><b>${money(price-u.fee)}</b></div>
  ${u.fee?row('Ongkos pembuatan',money(u.fee)):''}</div>
  ${ring&&new Set(allowed.map(j=>unit(j).cg)).size>1?'<p class="small">Ada beberapa cincin dengan ukuran ini. Pilih berat yang Anda inginkan.</p>':''}
 </div>`
 const previous=modal.scrollTop
 sheet(replacement?'Ubah variasi':'Pilih variasi',body,blocked?'<button class="act wide" disabled>Barang sudah ada di tas</button>':btn(action,icon('bag')+title,'act wide'))
 if(chosen!==null)modal.scrollTop=previous
}
let manageDesign=0
function manager(){
 const d=manageDesign
 return box(`<div class="row"><h2>Variasi Barang</h2>${btn('go user','Akun','link')}</div>
 <p class="small">Satu baris untuk satu perhiasan fisik. Masukkan berat hasil timbangan sesuai barangnya.</p>
 <label class="field">Model<select id="manageModel">${designs.map((v,j)=>`<option value="${j}" ${j===d?'selected':''}>${v.name}</option>`).join('')}</select></label>
 <div class="mgrHead">${photo(6+d)}<div><h3>${designs[d].name}</h3><small>Emas 18K · ${choicesOf(6+d).length} tersedia</small><br>${btn('preview '+d,'Lihat di katalog','link')}</div></div>
 <div class="manageActions">${btn('batch',icon('plus',17)+'Tambah beberapa barang','act wide')}${btn('newpiece','Tambah satu barang','alt wide')}</div>
 <div>${piecesOf(d).sort((a,b)=>unit(a).dim-unit(b).dim||unit(a).cg-unit(b).cg).map(i=>{
 const u=unit(i)
 return `<div class="manageItem row"><div><strong>${dimName(d)} ${dimText(u)} · ${gram(u.cg)} g</strong><p>${money(items[i][4])}</p><small>${codeOf(i)} · ${inUse(i)?taken(i)?'Dipesan':'Dalam tas':u.active?'Tersedia':'Disembunyikan'}</small></div>${inUse(i)?'<small>Terkunci</small>':btn('editpiece '+i,'Ubah','alt')}</div>`
 }).join('')}</div>
 <div class="info">Barang di dalam tas atau pesanan terkunci agar rinciannya tetap sama. Perubahan demo hanya berlaku di browser ini.</div>`)
}
function editPiece(i){
 const d=manageDesign,u=i===-1?{dim:designs[d].dim,cg:0,rate:1800000,fee:0,active:true}:unit(i)
 if(i!==-1&&inUse(i))return
 const input=(id,label,v,type='numeric')=>`<label class="field">${label}<input id="${id}" type="text" inputmode="${type}" autocomplete="off" maxlength="10" value="${v}" required></label>`
 sheet(i===-1?'Tambah barang':'Ubah '+codeOf(i),`<div class="panelbody stack"><h3>${designs[d].name}</h3>
 <div class="pair">${input('pieceDim',d%2?'Ukuran cincin':'Panjang (cm)',u.dim)}${input('pieceGrams','Berat aktual (g)',u.cg?gram(u.cg):'','decimal')}</div>
 ${input('pieceRate','Harga per gram (Rp)',u.rate)}
 ${input('pieceFee','Ongkos pembuatan (Rp)',u.fee)}
 <label class="flex"><input type="checkbox" id="pieceActive" ${u.active?'checked':''}>Tampilkan di katalog</label>
 <div class="info" role="status" id="pieceTotal"></div></div>`,btn('savepiece '+i,'Simpan barang','act wide'))
 calcInput()
}
function calcInput(){
 const field=id=>qs('#'+id).value.trim()
 const whole=id=>/^[0-9]+$/.test(field(id))?Number(field(id)):NaN
 const dim=whole('pieceDim'),g=field('pieceGrams').replace(',','.'),rate=whole('pieceRate'),fee=whole('pieceFee')
 const cg=Math.round(Number(g)*100)
 const u={design:manageDesign,dim,cg,rate,fee,active:qs('#pieceActive').checked}
 let error=''
 if(!(dim>=1&&dim<=999))error='Isi ukuran atau panjang dengan bilangan bulat 1–999.'
 else if(!/^[0-9]+([.][0-9]{1,2})?$/.test(g)||!(cg>=1&&cg<=999999))error='Masukkan berat 0,01–9.999,99 g. Contoh 2,05.'
 else if(!(rate>0&&fee>=0))error='Isi harga dan ongkos dalam rupiah tanpa pemisah ribuan. Harga harus lebih dari nol.'
 qs('#pieceTotal').textContent=error||'Harga jual '+money(valueOfUnit(u))
 qs('[data-do^="savepiece "]').disabled=!!error
 return error?null:u
}
function savePiece(i){
 const u=calcInput()
 if(!u)return
 if(i===-1)db.pieces.push(u)
 else if(!inUse(i))db.pieces[i-6]=u
 else return
 syncUnits();save();go('manage');info('Data barang tersimpan')
}
function variantAction(a,i,extra){
 switch(a){
 case 'quick':term='';mat=0;cat=i;go('bag');break
 case 'choose':openModel(model(i),i,extra);break
 case 'change':openModel(model(i),i,i);break
 case 'replace':{
   const ix=db.cart.indexOf(extra)
   if(ix>=0&&available(i)&&model(i)===model(extra)&&(!db.cart.includes(i)||i===extra))db.cart[ix]=i
   save();redraw();cart();break
 }
 case 'preview':term='';cat=designs[i].type==='Cincin'?1:2;mat=0;go('bag');openModel(6+i);break
 case 'batch':batchSheet();break
 case 'moreline':addLine();break
 case 'delline':qs('#line'+i)?.remove();checkLines();break
 case 'savebatch':saveBatch();break
 case 'newpiece':editPiece(-1);break
 case 'editpiece':editPiece(i);break
 case 'savepiece':savePiece(i);break
 }
}
document.addEventListener('change',e=>{
 if(e.target.id==='manageModel'){manageDesign=Number(e.target.value);redraw()}
})
document.addEventListener('input',e=>{if(e.target.id?.startsWith('piece'))calcInput();if(e.target.closest('.multi'))checkLines()})


let lineNum=0
function batchSheet(){
 const d=manageDesign
 lineNum=0
 sheet('Tambah beberapa barang',`<div class="panelbody stack multi">
 <div class="mgrHead">${photo(6+d)}<div><h3>${designs[d].name}</h3><small>Emas 18K · Satu baris per barang</small></div></div>
 <div class="pair">
 <label class="field">Harga/g (Rp)<input id="multiRate" inputmode="numeric" maxlength="10" value="1800000"></label>
 <label class="field">Ongkos/buah (Rp)<input id="multiFee" inputmode="numeric" maxlength="10" value="0"></label></div>
 <div><div class="batchRow labels"><span>${d%2?'Ukuran':'Panjang (cm)'}</span><span>Berat (g)</span><span>Harga jual</span></div>
 <div id="lines"></div>${btn('moreline',icon('plus',16)+'Tambah baris','link')}</div>
 <small id="batchStatus" role="status"></small></div>`,btn('savebatch','Simpan barang','act wide'))
 addLine(false);addLine(false)
}
function addLine(focus=true){
 const d=manageDesign, n=++lineNum
 qs('#lines').insertAdjacentHTML('beforeend',`<div class="batchRow" id="line${n}">
 <input aria-label="${dimName(d)} barang ${n}" maxlength="3" inputmode="numeric" placeholder="${designs[d].dim}">
 <input aria-label="Berat barang ${n}" maxlength="7" inputmode="decimal" placeholder="${d%2?'2,00':'2,50'}">
 <output>—</output>${btn('delline '+n,icon('close',16),'','Hapus baris '+n)}</div>`)
 checkLines()
 if(focus)qs('#line'+n+' input').focus()
}
function checkLines(){
 const rows=[...document.querySelectorAll('#lines .batchRow')]
 const rate=qs('#multiRate').value.trim(),fee=qs('#multiFee').value.trim()
 const valid=/^\d+$/.test(rate)&&Number(rate)>0&&/^\d+$/.test(fee)
 let error=valid?'':'Isi harga dan ongkos dalam rupiah tanpa tanda pemisah. Harga harus lebih dari nol.'
 const result=[]
 for(const row of rows){
  row.querySelector('button').disabled=rows.length===1
  const [a,b]=row.querySelectorAll('input'),dim=a.value.trim(),weight=b.value.trim().replace(',','.')
  const cg=Math.round(Number(weight)*100)
  const good=/^\d{1,3}$/.test(dim)&&Number(dim)>0&&/^\d+([.]\d{1,2})?$/.test(weight)&&cg>0&&cg<=999999
  const u={design:manageDesign,dim:Number(dim),cg,rate:Number(rate),fee:Number(fee),active:true}
  row.querySelector('output').textContent=valid&&good?money(valueOfUnit(u)):'—'
  if(good)result.push(u)
  else if(dim||weight)error=error||'Isi '+dimName(manageDesign).toLowerCase()+' dengan angka bulat dan berat hingga dua angka desimal.'
 }
 const ok=!error&&result.length>0
 qs('#batchStatus').textContent=error||(ok?'Setiap barang akan mendapat kode sendiri dan tampil di katalog.':'Isi hasil timbangan setiap barang. Baris kosong akan dilewati.')
 const submit=qs('[data-do="savebatch"]')
 submit.disabled=!ok
 submit.textContent=ok?'Simpan '+result.length+' barang':'Simpan barang'
 return ok?result:null
}
function saveBatch(){
 const a=checkLines()
 if(!a)return
 db.pieces.push(...a)
 syncUnits();save();go('manage');info(a.length+' barang ditambahkan ke katalog')
}
function demoLink(){
 const demo=new URLSearchParams(location.search).get('demo')
 if(demo==='kalung-italy'||demo==='cincin-ring')variantAction('preview',demo==='kalung-italy'?0:1,null)
 if(demo==='kelola'){manageDesign=1;go('manage')}
}
