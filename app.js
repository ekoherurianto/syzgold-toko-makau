const qs=s=>document.querySelector(s),main=qs('main'),modal=qs('dialog'),panel=qs('#panel')
const paths={
gem:'M2 9l4-6h12l4 6-10 12L2 9ZM2 9h20M6 3l2 6 4-6 4 6 2-6M8 9l4 12 4-12',
home:'M3 10l9-7 9 7v10H3ZM10 20v-7h4v7',
heart:'M12 21C10 19 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-8 11-10 13Z',
bag:'M4 7h16l1 14H3L4 7ZM8 9V6a4 4 0 0 1 8 0v3',
receipt:'M5 3h14v19l-4-2-3 2-3-2-4 2V3ZM9 8h6M9 12h6M9 16h4',
user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
shop:'M3 10v11h18V10M9 21v-7h6v7M2 8l3-6h14l3 6a3.33 3.33 0 0 1-6.67 0 3.33 3.33 0 0 1-6.66 0A3.33 3.33 0 0 1 2 8ZM8.67 8 10 2m5.33 6L14 2',
gift:'M4 12v9h16v-9M2 8h20v4H2zM12 8v13M12 8C0 8 4-6 12 8 20-6 24 8 12 8Z',
pin:'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0ZM14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
close:'M5 5l14 14M5 19 19 5',plus:'M4 12h16M12 4v16',check:'m4 12 5 5L20 6',
ring:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 6 9 3l1-1h4l1 1-3 3Z',
necklace:'M2 2Q4 14 12 14 20 14 22 2M12 14l-3 4 3 4 3-4Z',
bracelet:'M22 12a10 7 0 1 1-20 0 10 7 0 1 1 20 0ZM5 14q7 4 14 0M10 5v3h4V5',
ear:'M6 3v3Q-2 19 6 19T6 6M18 3v3Q10 19 18 19T18 6',
trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2'
}
const icon=(k,s=22,on=false)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="${on?'currentColor':'none'}" stroke="currentColor" stroke-width="${s>=30?1.25:1.65}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
const items=[
['Cincin Aurora','Emas','18K','2,50',4750000,'Cincin','Ukuran','14','EM-014',250000,'aurora',1018,257,488,354],
['Kalung Luna','Perak','925','4,20',425000,'Kalung','Panjang rantai','45 cm','PR-025',110000,'luna',45,190,810,574],
['Gelang Aruna','Emas','17K','5,00',8950000,'Gelang','Panjang','17 cm','EM-023',450000,'gallery',790,632,332,244],
['Anting Stella','Perak','925','2,10',285000,'Anting','Diameter','14 mm','PR-015',127500,'gallery',1160,627,329,251],
['Cincin Sora','Emas','18K','3,20',6100000,'Cincin','Ukuran','15','EM-030',340000,'gallery',862,154,319,268],
['Cincin Esti','Perak','925','3,00',575000,'Cincin','Ukuran','13','PR-013',350000,'gallery',1105,215,323,230]]
const ids=[6,7,0,1,8,9,2,3,4,5],money=v=>'Rp'+v.toLocaleString('id-ID'),sum=arr=>arr.reduce((a,i)=>a+items[i][4],0)
const btn=(action,content,cl='',name='')=>`<button type="button" class="${cl}" data-do="${action}" ${name?'aria-label="'+name+'"':''}>${content}</button>`
const art=(file,rect,cl='')=>`<svg class="${cl}" viewBox="${rect.join(' ')}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="${file}.png" width="${file==='produk'?1254:1536}" height="${file==='produk'?1254:1024}" /></svg>`
const photo=(i,c='')=>`<div class="photo ${c}">${art(items[i][10],items[i].slice(11))}</div>`
const blank={cart:[],fav:[],orders:[],mode:0}
let db;try{db=JSON.parse(localStorage.getItem('makau-v1'))||structuredClone(blank)}catch{db=structuredClone(blank)}
function save(){try{localStorage.setItem('makau-v1',JSON.stringify(db))}catch{}}
let page='home',mat=0,cat=0,term='',slide=0,timer,viewOrder=0,slot='Besok, 10.00–11.00',zone='Bogor Kota',confirming=false
const modes=['Ambil','Kirim'],materials=['Semua','Emas','Perak'],cats=['Pilihan','Cincin','Kalung','Gelang','Anting'],navs=[['home','Beranda'],['bag','Belanja'],['receipt','Pesanan'],['user','Akun']]
const fav=i=>btn('fav '+i,icon('heart',20,db.fav.includes(i)),'ic like',db.fav.includes(i)?'Hapus dari favorit':'Simpan ke favorit')
const credit='<div class="credit">Powered by <b>SYZGOLD</b> &nbsp; · &nbsp; Demo</div>'
const rate='Harga akhir dikonfirmasi saat pengambilan.'
const seg=(labels,active,act,cl='seg')=>`<div class="${cl}">${labels.map((l,i)=>btn(act+' '+i,l,i===active?'active':'')).join('')}</div>`
const row=(k,v)=>`<div class="row"><span>${k}</span><b>${v}</b></div>`
function bars(){
qs('header').innerHTML=btn('go home',icon('gem',39)+'<span>MAKAU<small>by SYZGOLD</small></span>','logo','Beranda Makau')+`<div class="flex actions">${btn('search',icon('search'),'ic','Cari perhiasan')}${btn('favs',icon('heart'),'ic','Favorit')}${btn('cart',icon('bag')+(db.cart.length?'<b class="badge">'+db.cart.length+'</b>':''),'ic','Tas belanja')}</div>`
qs('nav').innerHTML=navs.map(([k,l])=>btn('go '+k,icon(k,23)+l,(page==='checkout'?'bag':page==='order'||page==='letter'?'receipt':page==='manage'?'user':page)===k?'active':'')).join('')
qs('aside').innerHTML=(page==='bag'&&db.cart.length)?btn('cart',`<span class="flex">${icon('bag')} ${db.cart.length} &nbsp; ${money(sum(db.cart))}</span><strong>Lihat Tas</strong>`):''
}
function cards(arr){return arr.map(displayCard).join('')}
function originalCards(arr){return arr.map(i=>`<article class="card">${btn('item '+i,photo(i)+`<h3>${items[i][0]}</h3><small>${items[i][1]} ${items[i][2]} · ${items[i][3]} g</small><span class="price">${money(items[i][4])}</span>`)}${fav(i)}</article>`).join('')}
function hero(){
let a=[['gallery',[745,120,787,325],'Koleksi Pilihan','Kilau Emas<br><em>& Perak</em>','Jelajahi Koleksi','all'],['luna',[46,194,805,565],'Koleksi Perak','Kalung<br><em>Luna</em>','Lihat Kalung','item 1'],['aurora',[1022,260,479,350],'Koleksi Emas','Cincin<br><em>Aurora</em>','Lihat Cincin','item 0']][slide]
return art(a[0],a[1],'scene')+`<div class="intro"><span class="label">${a[2]}</span><h1>${a[3]}</h1>${btn(a[5],a[4],'act')}<div class="pager">${[0,1,2].map(i=>btn('slide '+i,'<i></i>',slide===i?'active':'','Koleksi '+(i+1))).join('')}</div></div>`}
function home(){return `<section class="hero">${hero()}</section><div class="choices">${btn('pick 0',icon('shop',40)+'<span><b>Ambil di Toko</b><small>Makau Bogor</small></span>')}${btn('pick 1',icon('gift',40)+'<span><b>Kirim ke Rumah</b><small>Antar ke alamat Anda</small></span>')}</div><section class="section collection">${categoryBar()}<div class="row"><h2>Koleksi Pilihan</h2>${btn('all','Lihat semua','link')}</div><div class="grid">${cards(ids.slice(0,4))}</div>${credit}</section>`}
function shop(){return `<div class="shop"><div class="shopTop"><div class="row">${btn('store',icon('pin',19)+'Makau Bogor','link')}${seg(modes,db.mode,'mode')}</div><label class="flex search">${icon('search',20)}<input id="query" type="search" placeholder="Cari perhiasan" aria-label="Cari perhiasan"></label>${seg(materials,mat,'mat','tabs')}</div><div class="menu"><div class="rail">${cats.map((n,i)=>btn('cat '+i,icon(['gem','ring','necklace','bracelet','ear'][i],25)+n,cat===i?'active':'')).join('')}</div><div class="products"></div></div></div>`}
function updateList(){
let results=ids.filter(i=>(!mat||items[i][1]===materials[mat])&&(!cat||items[i][5]===cats[cat])&&catalogMatch(i))
qs('.products').innerHTML='<h2>'+(term?'Hasil pencarian':cats[cat])+'</h2>'+results.map(i=>{
if(i>=6)return modelRow(i)
let [n,m,k,w,p]=items[i];let sold=db.orders.some(o=>o.list.includes(i))
return btn('item '+i,photo(i)+`<div class="grow"><h3>${n}</h3><small>${m} ${k} · ${w} g</small><span class="price">${money(p)}</span>${sold?'<small>Sudah dipesan</small>':''}</div>${sold?'':'<span class="plus">'+icon(db.cart.includes(i)?'check':'plus',20)+'</span>'}`,'item')}).join('')+(results.length?'':empty('search','Belum ada hasil','Coba kategori atau logam lain.','all','Reset filter'))
}
function empty(ic,t,p,a,l){return `<div class="empty">${icon(ic,42)}<h3>${t}</h3><p>${p}</p>${btn(a,l,'act')}</div>`}
function sheet(title,body,foot=''){
 panel.innerHTML=`<div class="row paneltop"><h2>${title}</h2>${btn('close',icon('close'),'ic','Tutup')}</div>${body}${foot?'<div class="bottom">'+foot+'</div>':''}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function item(i){
if(i>=6)return openModel(model(i))
let [n,m,k,w,p,t,key,v,code,fee]=items[i],used=db.orders.findIndex(o=>o.list.includes(i)),added=db.cart.includes(i)
sheet('Detail Produk',photo(i,'bigpic')+`<div class="panelbody stack sp"><div><div class="row"><h2>${n}</h2>${fav(i)}</div><h3 class="price" style="font:700 23px DM">${money(p)}</h3></div><div class="row"><span>${m} ${k} · ${w} g</span><span class="status">${used<0?'Tersedia 1':'Sudah dipesan'}</span></div><div class="desc">${row(key,v)}${row('Kode barang',code)}</div><div class="desc"><h3>Rincian harga</h3>${row('Nilai '+m.toLowerCase(),money(p-fee))}${row('Ongkos pembuatan',money(fee))}</div></div>`,btn(used>=0?'order '+used:added?'cart':'add '+i,icon('bag')+(used>=0?'Lihat Pesanan':added?'Lihat Tas':'Masukkan ke Tas'),'wide act'))
}
function mini(i,remove=false){let [n,m,k,w,p,t,key,v]=items[i];return `<div class="item mini">${photo(i)}<div class="grow"><h3>${n}</h3><small>${m} ${k} · ${w} g</small><small>${key} ${v}${i>=6?' · '+items[i][8]:''}</small>${remove&&i>=6?btn('change '+i,'Ubah variasi','link change'):''}<span class="price">${money(p)}</span></div>${remove?btn('remove '+i,icon('trash',19),'ic','Hapus '+n):''}</div>`}
function cart(){let a=db.cart
sheet('Tas Belanja ('+a.length+')',`<div class="panelbody">${a.length?a.map(i=>mini(i,true)).join('')+`<div class="stack sp"><div class="flex wine">${icon(db.mode?'gift':'shop')}${db.mode?'Kirim ke rumah':'Ambil di Makau Bogor'}</div>${row('Subtotal',money(sum(a)))}<div class="info">${db.mode?'Ongkir dihitung pada langkah berikutnya.':rate}</div></div>`:empty('bag','Tas masih kosong','Temukan perhiasan pilihan Anda.','all','Lihat koleksi')}</div>`,a.length?btn('checkout','Lanjut ke Pemesanan','act wide'):'')}

const box=b=>'<div class="box stack">'+b+'</div>'
const select=(k,label,opts,val)=>`<label class="field">${label}<select id="${k}">${opts.map(o=>`<option ${o===val?'selected':''}>${o}</option>`).join('')}</select></label>`
const shipping=()=>!db.mode?0:zone==='Bogor Kota'?25000:45000
function checkout(){let send=db.mode
return box(`<div class="row"><h2>Konfirmasi Pesanan</h2>${btn('cart','Ubah tas','link')}</div>${seg(['Ambil di Toko','Kirim'],send,'mode')}<div class="flex wine">${icon('pin')} Makau Bogor</div>${send?select('zone','Wilayah pengiriman demo',['Bogor Kota','Kabupaten Bogor'],zone)+'<div class="info">Alamat contoh di '+zone+'. Tidak ada pengiriman sungguhan.</div>':select('slot','Waktu pengambilan',['Besok, 10.00–11.00','Besok, 13.00–14.00','Besok, 15.00–16.00'],slot)}<div>${db.cart.map(i=>mini(i)).join('')}</div>${row('Pembayaran',send?'Transfer (demo)':'Bayar di toko')}${send?row('Ongkos kirim',money(shipping())):''}<div class="desc wine">${row('Estimasi total',money(sum(db.cart)+shipping()))}</div><div class="info">${send?'Harga dan ongkir hanya ilustrasi.':rate} Simulasi ini tidak mengirim pesanan ke toko.</div>${btn('submit','Buat Pesanan Demo','wide act')}`)}
function orders(){return box('<h2>Pesanan Saya</h2>'+(db.orders.length?db.orders.map((o,i)=>btn('order '+i,photo(o.list[0])+`<div class="grow"><h3>#${o.ref}</h3><small>${o.paid?'Lunas':o.send?'Menunggu pembayaran':'Siap diambil'}</small><b class="price">${money(o.total)}</b></div>`,'item mini')).join(''):empty('receipt','Belum ada pesanan','Pesanan demo Anda akan tampil di sini.','all','Mulai belanja'))+credit)}
function order(){let o=db.orders[viewOrder];if(!o)return orders()
return box(`<div class="row"><h2>Pesanan #${o.ref}</h2>${btn('go receipt','Semua','link')}</div><div class="timeline">${(o.send?['Diterima','Pembayaran','Dikirim']:['Diterima','Disiapkan','Siap diambil']).map((s,i)=>`<div class="${o.send&&!o.paid&&i?'wait':''}">${icon(o.send&&!o.paid&&i?'time':'check',27)}${s}</div>`).join('')}</div><section class="ticket stack">${o.send?'<h3>Pengiriman ke '+o.zone+'</h3>':'<div>Kode pengambilan<div class="code">'+o.code+'</div></div>'}<div class="flex">${icon('shop')} Makau Bogor</div>${o.send?row('Ongkir',money(o.fee)):'<div class="flex">'+icon('time')+o.slot+'</div>'}<div>${o.list.map(i=>mini(i)).join('')}</div>${row(o.paid?'Total':'Estimasi total',money(o.total))}${row('Status',o.paid?'Lunas':'Belum dibayar')}</section>${o.paid?btn('letter','Lihat Surat Perhiasan','act'):'<div class="info">Simulasi presentasi. Tidak ada uang yang ditagih.</div>'+btn('pay','Simulasikan Pembayaran','act')+btn('cancel','Batalkan pesanan demo','link')}${credit}`)}
function letter(){let o=db.orders[viewOrder]
if(!o?.paid)return orders()
return box(`<div class="noprint">${btn('order '+viewOrder,'Kembali ke pesanan','link')}</div><div class="receipt stack"><div style="justify-self:center">${icon('gem',36)}</div><h3>MAKAU</h3><h2>Surat Perhiasan</h2><small>CONTOH · #${o.ref}</small>${o.list.map(i=>{let [n,m,k,w,p,t,key,v,code]=items[i];return `<div class="stack desc">${photo(i)}<h3>${n}</h3>${row('Kode',code)}${row('Kadar',m+' '+k)}${row('Berat',w+' g')}${row(key,v)}${row('Harga',money(p))}</div>`}).join('')}<strong class="status">Lunas (simulasi)</strong><small>Dokumen demo tanpa nilai transaksi</small></div>${btn('print','Cetak / Simpan PDF','act noprint')}`)}
function account(){return box(`<h2>Akun Demo</h2><div class="flex">${icon('user',32)}<div><b>Nadia Putri</b><br><small>Pelanggan Makau Bogor</small></div></div><div class="stack desc">${btn('favs',icon('heart')+'Favorit ('+db.fav.length+')','alt')}${btn('go receipt',icon('receipt')+'Pesanan Saya ('+db.orders.length+')','alt')}${btn('store',icon('shop')+'Informasi Toko','alt')}</div><section class="demoManage stack"><span class="label">Demo pengelola toko</span>${btn('go manage',icon('ring')+'Kelola Variasi Barang','act wide')}<small>Atur ukuran dan berat tiap perhiasan sesuai hasil timbangan.</small></section><div class="info">Prototipe SYZGOLD. Semua data adalah contoh dan hanya tersimpan di browser ini.</div>${btn('reset','Atur ulang demo','link')}${credit}`)}
function redraw(){
 bars(); main.innerHTML=({home,bag:shop,receipt:orders,order,manage:manager,user:account,checkout,letter,favs:()=>box('<h2>Favorit</h2>'+(db.fav.length?'<div class="grid favgrid">'+cards(db.fav)+'</div>':empty('heart','Belum ada favorit','Ketuk ikon hati untuk menyimpan produk.','all','Cari koleksi')))})[page]()
 if(page==='bag'){qs('#query').value=term;updateList()}
}
function go(k){modal.close();page=k;redraw();scrollTo(0,0)}
function info(t){clearTimeout(timer);qs('#toast').textContent=t;timer=setTimeout(()=>qs('#toast').textContent='',1900)}
function start(){term='';mat=cat=0;go('bag')}
function confirmBox(title,message,a,label){sheet(title,'<div class="panelbody">'+message+'</div>',btn(a,label,'act wide')+btn('close','Kembali','link wide'))}
document.addEventListener('click',e=>{
if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom)modal.close();return}
let b=e.target.closest('button[data-do]');if(!b)return
let [a,p,extra]=b.dataset.do.split(' '),i=Number(p)
switch(a){
 default:variantAction(a,i,extra===undefined?null:Number(extra));break
 case 'go':go(p);break
 case 'all':start();break
 case 'search':start();qs('#query').focus();break
 case 'slide':slide=i;qs('.hero').innerHTML=hero();break
 case 'pick':db.mode=i;save();start();break
 case 'mode':db.mode=i;save();redraw();break
 case 'mat':mat=i;redraw();scrollTo(0,0);break
 case 'cat':cat=i;qs('.rail').querySelectorAll('button').forEach((el,j)=>el.classList.toggle('active',i===j));updateList();scrollTo(0,0);break
 case 'item':item(i);break
 case 'favs':go('favs');break
 case 'fav':if(db.fav.includes(i))db.fav=db.fav.filter(n=>n!==i);else db.fav.push(i);save()
 b.outerHTML=fav(i)
 if(page==='favs'||page==='user'||page==='home')redraw()
 break
 case 'close':modal.close();break
 case 'cart':cart();break
 case 'add':if((i<6||available(i))&&!db.cart.includes(i)&&!db.orders.some(o=>o.list.includes(i)))db.cart.push(i);save();bars();if(page==='bag'){updateList();modal.close();info('Masuk ke tas belanja')}else cart();break
 case 'remove':db.cart=db.cart.filter(n=>n!==i);save();if(page==='checkout'&&!db.cart.length)go('bag');redraw();cart();break
 case 'checkout':if(db.cart.length)go('checkout');break
 case 'submit':if(db.cart.length&&page==='checkout'){
 let n=db.seq||0;db.seq=n+1
 db.orders.unshift({ref:'ON-'+(1028+n),code:'482 '+(619+n),list:[...db.cart],paid:false,slot,zone,send:db.mode,fee:shipping(),total:sum(db.cart)+shipping()})
 db.cart=[];viewOrder=0;save();go('order')
 }break
 case 'order':viewOrder=i;go('order');break
 case 'cancel':confirmBox('Batalkan pesanan?','Barang akan tersedia lagi di katalog.','drop','Ya, batalkan');break
 case 'drop':db.orders.splice(viewOrder,1);save();go('receipt');break
 case 'pay':db.orders[viewOrder].paid=true;save();go('letter');break
 case 'letter':go('letter');break
 case 'print':window.print();break
 case 'reset':confirmBox('Atur ulang demo?','Tas, favorit, dan pesanan demo akan dikosongkan. Variasi barang kembali ke contoh awal.','clear','Atur ulang');break
 case 'clear':db=structuredClone(blank);syncUnits();manageDesign=0;save();slide=mat=cat=viewOrder=0;term='';slot='Besok, 10.00–11.00';zone='Bogor Kota';go('home');break
 case 'store':sheet('Makau Bogor','<div class="panelbody stack"><div class="flex">'+icon('pin')+'Bogor, Jawa Barat</div><div class="flex">'+icon('time')+'Pengambilan pukul 10.00–16.00</div><div class="info">Gerai contoh untuk demo SYZGOLD.</div></div>',btn('close','Mengerti','act wide'));break
}
})
document.addEventListener('input',e=>{if(e.target.id==='query'){term=e.target.value;updateList();scrollTo(0,0)}})
document.addEventListener('change',e=>{if(e.target.id==='slot')slot=e.target.value;if(e.target.id==='zone'){zone=e.target.value;redraw()}})
let startX,startY
document.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY},{passive:true})
document.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;if(e.target.closest('.hero')&&Math.abs(dx)>55&&Math.abs(dy)<50){slide=(slide+(dx>0?2:1))%3;qs('.hero').innerHTML=hero()}if(e.target.closest('.paneltop')&&dy>60)modal.close()},{passive:true})
syncUnits()
redraw()
demoLink()
