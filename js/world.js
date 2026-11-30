// Yol kenarı yerleşimleri ve her binaya özel iç mekân planları.
// Tamamen Canvas/JavaScript ile çizilir; harici görsel veya ağ bağlantısı gerektirmez.
(()=>{
  const catalog = [
    ...[
      'Çınar Sokak Evi','Gül Bahçesi Evi','Kiremit Çatı Evi','Mavi Panjurlu Ev','Taş Avlu Evi',
      'Lale Apartmanı Dairesi','Güneşli Ev','Köşe Bağ Evi','Sedir Aile Evi','Yasemin Konutu',
      'Kırmızı Kapılı Ev','Küçük Şehir Evi','Palmiye Konağı','Bahçe Katı Evi','Sessiz Sokak Evi'
    ].map(name=>({type:'home',category:'EV',name})),
    ...[
      'FOREVYE Bank','NEXUS Bank','Marmara Finans','KentBank Şubesi',
      'Birlik Bankası','Atlas Finans','Pusula Bank','Vadi Bankası'
    ].map(name=>({type:'bank',category:'BANKA',name})),
    ...[
      'Şifa Eczanesi','Umut Eczanesi','Yeni Hayat Eczanesi','Merkez Eczanesi','Güneş Eczanesi'
    ].map(name=>({type:'pharmacy',category:'ECZANE',name})),
    ...[
      'Fırın 7/24','Taze Somun Pastanesi','Karamel Pasta & Fırın'
    ].map(name=>({type:'bakery',category:'PASTANE',name})),
    ...[
      ['market','Yolüstü Market'],['electronics','Nexus Teknoloji'],['clothing','Moda Durağı'],
      ['bookstore','Sayfa Kitabevi'],['furniture','EvMod Mobilya'],['florist','Renkli Çiçekler'],
      ['toyshop','Oyuncak Dünyası'],['hardware','Usta Hırdavat'],['cafe','Kahve Molası'],
      ['petshop','Dostlar Pet Shop'],['sport','Aktif Spor'],['jewelry','Işık Kuyumcu']
    ].map(([type,name])=>({type,category:'DÜKKÂN',name})),
    ...[
      'Nexus Grand Otel','Forevye Sahil Otel'
    ].map(name=>({type:'hotel',category:'OTEL',name}))
  ];

  const palettes = {
    home:[['#b88c68','#ead7b7','#668c78'],['#7c9aa6','#e7e0d5','#d58b58'],['#9b8064','#e6d2ae','#a65c4c'],['#6f8d78','#eadfc7','#b68a4d']],
    bank:[['#344b62','#d8dfe4','#c5a15c'],['#3d5368','#e4e6e7','#5ba7ad'],['#51465b','#e4dfe8','#c9a66b']],
    pharmacy:[['#537f77','#edf0e6','#7dbbb0'],['#668f9b','#f1f1e9','#8dc7d0']],
    bakery:[['#9c6846','#f0d8b5','#d89c55'],['#875e54','#f4e0ca','#d97d63']],
    hotel:[['#51465e','#e8dfd2','#c4a36b'],['#4a6070','#e7e8e5','#b78e67']],
    market:[['#647b54','#e8e5d5','#d6b35b']],electronics:[['#465469','#e3e8ed','#5b9ecb']],
    clothing:[['#77566b','#eee3e7','#cd8da9']],bookstore:[['#795e43','#e9dec9','#b28a56']],
    furniture:[['#6f685a','#e4ddcd','#a27d55']],florist:[['#657f65','#e6eadb','#d58eaa']],
    toyshop:[['#5d7390','#e8e4d8','#e2ad58']],hardware:[['#666b6e','#e0ddd2','#c17c42']],
    cafe:[['#73584a','#e6d7c5','#bd9165']],petshop:[['#647e70','#e8e5d6','#d3a66d']],
    sport:[['#526b83','#e5e9ea','#65a6b5']],jewelry:[['#5b4d5c','#ece4de','#d8b66d']]
  };

  function makeBuildings(lim){
    return catalog.map((entry,index)=>{
      const side=index%2===0?-1:1;
      const y=-620-index*470;
      return {
        id:'b'+index,index,type:entry.type,category:entry.category,name:entry.name,side,y,
        x:side*(lim+110),door:{x:side*(lim+35),y},width:150,depth:184,
        palette:palettes[entry.type]||palettes.home
      };
    });
  }

  function createInterior(building){
    const w=17,h=15,mid=8;
    const map=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>(x===0||y===0||x===w-1||y===h-1)?1:0));
    const addH=(row,x1,x2,gaps=[])=>{for(let x=x1;x<=x2;x++)if(!gaps.includes(x))map[row][x]=1};
    const addV=(col,y1,y2,gaps=[])=>{for(let y=y1;y<=y2;y++)if(!gaps.includes(y))map[y][col]=1};
    const props=[];
    const seed=building.index+31;
    let s=seed>>>0;
    const rand=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
    const add=(type,x,y,label)=>props.push({type,x:x+.5+(rand()-.5)*.08,y:y+.5+(rand()-.5)*.08,label:label||type,w:({bed:1.5,sofa:1.55,counter:1.9,display:1.75,shelf:1.15,wardrobe:1.1,vault:1.6,elevator:1.2}[type]||.85),h:({bed:.58,sofa:.72,counter:1.05,display:1.05,shelf:1.8,wardrobe:1.8,vault:1.75,elevator:2}[type]||1.05),blockX:({bed:.55,sofa:.52,counter:.48,display:.44,shelf:.32,bookshelf:.35,wardrobe:.38,vault:.55,elevator:.48,atm:.34,fridge:.38,oven:.38,desk:.38,table:.4,chair:.28,plant:.22}[type]||.3),blockY:({bed:.42,sofa:.4,counter:.34,display:.34,shelf:.34,bookshelf:.34,wardrobe:.34,vault:.45,elevator:.4,atm:.32,fridge:.34,oven:.34,desk:.34,table:.32,chair:.28,plant:.22}[type]||.28)});

    // Ev planları aynı şablona sıkışmaz: her evde farklı bölme, eşya yönü ve oda düzeni bulunur.
    if(building.type==='home'){
      const v=building.index;
      const row=7,gap1=3+(v%3),gap2=8,gap3=13-(v%3);
      addH(row,1,15,[gap1,gap2,gap3]);
      const sofaX=2+(v%5),sofaY=2+((v*2)%3),bedX=11+(v%4),bedY=2+(v%3);
      add('sofa',sofaX,sofaY,v%3===0?'Köşe koltuk':v%3===1?'Koltuk takımı':'Salon koltuğu');
      add(v%4===0?'bookshelf':v%4===1?'tv':'table',6+(v%3),2+(v%2),v%4===0?'Salon kitaplığı':v%4===1?'Televizyon ünitesi':'Orta sehpa');
      add('table',3+((v*2)%5),4+(v%2),'Yemek masası');
      add('bed',bedX,bedY,v%2?'Çift kişilik yatak':'Yatak odası');
      add('wardrobe',13+(v%3),4+(v%2),'Gardırop');
      add('fridge',2+(v%4),9,'Buzdolabı');add(v%3===0?'oven':'counter',5+(v%5),9+(v%2),'Mutfak tezgâhı');
      add(v%3===1?'shower':'sink',11+(v%3),9+(v%2),'Banyo bölümü');
      add('chair',6+(v%3),4,'Sandalye');add('plant',2+(v%3),11,'Ev bitkisi');
      const extras=[
        ['piano',5,3,'Piyano'],['aquarium',7,4,'Akvaryum'],['fireplace',3,5,'Şömine'],
        ['desk',12,9,'Çalışma masası'],['mirror',14,10,'Boy aynası'],['lamp',10,4,'Lambader'],
        ['bookshelf',3,10,'Kitaplık'],['table',13,11,'Hobi masası'],['chair',10,10,'Okuma koltuğu'],
        ['plant',14,8,'Büyük salon bitkisi'],['shower',13,10,'Duş kabini'],['fridge',7,10,'İkinci buzdolabı'],
        ['wardrobe',10,3,'Gömme dolap'],['tv',4,2,'Duvar televizyonu'],['desk',13,3,'Çalışma köşesi']
      ];
      const ex=extras[v];add(ex[0],ex[1],ex[2],ex[3]);
    } else if(building.type==='bank'){
      const v=building.index-15,row=5+(v%3),gap=7+(v%3),vaultX=13-(v%4);
      addH(row,1,15,[gap,gap+1,gap+2]);addV(11+(v%3),1,row-1,[2+(v%3)]);
      add('counter',4+(v%3),row-1,'Müşteri gişesi');add('counter',7+(v%2),row-1,'İşlem gişesi');add('counter',10+(v%3),row-1,'Danışma bankosu');
      add('chair',2+(v%3),3,'Bekleme koltuğu');add('chair',5+(v%3),3+(v%2),'Bekleme koltuğu');add('chair',8,3,'Müşteri koltuğu');
      add('atm',2+(v%4),9,'ATM');add('atm',4+(v%3),10,'Hızlı işlem ATM');add('desk',10+(v%3),3,'Müşteri temsilcisi');
      add('vault',vaultX,9,'Güvenlik kasası');add('plant',14,12,'Salon bitkisi');add('queue',8,8+(v%2),'Sıra bariyeri');
      const extras=[['desk',12,3,'Özel müşteri masası'],['display',13,10,'Dijital bankacılık ekranı'],['locker',14,11,'Güvenlik dolabı'],['chair',11,10,'Finans danışmanı koltuğu'],['atm',13,11,'Döviz ATM'],['plant',3,11,'İç mekân peyzajı'],['display',4,2,'Finans ekranı'],['vault',13,10,'Arşiv kasası']];
      const ex=extras[v];add(ex[0],ex[1],ex[2],ex[3]);
    } else if(building.type==='pharmacy'){
      const v=building.index-23,row=7;addH(row,1,15,[6+(v%3),8,11+(v%3)]);
      const shelves=[[2,5,10,14],[3,6,11,14],[2,7,10,13],[3,5,9,13],[2,6,11,14]][v];
      shelves.forEach((x,i)=>{add('shelf',x,3+(v%2),'İlaç rafı '+(i+1));add('shelf',x,8+(v%2),'Sağlık ürünleri rafı '+(i+1))});
      add('counter',7+(v%3),4+(v%2),'Eczacı bankosu');add('desk',8,2,'Danışma masası');
      add('chair',4+(v%3),11,'Bekleme koltuğu');add('plant',13-(v%3),11,'Bitki');
      const ex=[['fridge',13,3,'Aşı ve soğuk zincir dolabı'],['display',3,10,'Vitamin vitrini'],['desk',12,10,'Danışman eczacı masası'],['locker',14,10,'Medikal dolap'],['chair',11,11,'Danışma koltuğu']][v];add(ex[0],ex[1],ex[2],ex[3]);
    } else if(building.type==='bakery'){
      const v=building.index-28,row=7;addH(row,1,15,[7+(v%2),8,10+(v%2)]);
      add('display',4+(v%3),row-1,'Pasta vitrini');add('display',8+(v%2),row-1,'Fırın ürünleri vitrini');add('counter',12-(v%2),row-1,'Kasa');
      add('oven',13-(v%3),2+(v%2),'Taş tabanlı fırın');add('table',3+(v%3),9,'Kafe masası');add('chair',2+(v%3),10,'Sandalye');
      add('table',9+(v%2),10,'Kafe masası');add('chair',8,11,'Sandalye');add('plant',2,3+(v%2),'Dekoratif bitki');
      if(v===1)add('display',6,10,'Çikolata ve makaron vitrini');if(v===2)add('table',13,10,'Unlu mamul hazırlık masası');
    } else if(building.type==='hotel'){
      const v=building.index-43;addH(7,1,15,[6+v,8,10+v]);
      add('counter',v===0?8:7,3,'Resepsiyon');add('sofa',v===0?4:12,3,'Lobi koltuğu');add('sofa',v===0?12:4,3,'Dinlenme koltuğu');
      add('plant',2,3,'Lobi bitkisi');add('plant',14,3,'Lobi bitkisi');add('elevator',8,8,'Asansör');
      add('bed',v===0?3:13,10,'Otel yatağı');add('desk',v===0?5:11,11,'Oda çalışma masası');add('bed',v===0?13:3,10,'Otel yatağı');
      add('wardrobe',v===0?14:2,11,'Gardırop');add('table',8,11,'Lobi sehpası');
      if(v===0){add('display',5,8,'Konaklama bilgi panosu');add('chair',11,8,'Lobi koltuğu')}else{add('counter',11,8,'Otel concierge masası');add('plant',5,9,'Saksılı palmiye')}
    } else {
      // On iki farklı dükkânın her biri kendi ürün ve teşhir düzenine sahiptir.
      const kind=building.type;
      if(kind==='market'){
        [3,6,10,13].forEach((x,i)=>{add('shelf',x,4,'Market rafı '+(i+1));add('shelf',x,8,'Ürün reyonu '+(i+1))});
        add('counter',8,2,'Market kasası');add('fridge',14,11,'Soğutucu dolap');add('display',3,11,'Manav tezgâhı');
      } else if(kind==='electronics'){
        add('display',3,4,'Telefon vitrini');add('display',7,4,'Bilgisayar vitrini');add('display',11,4,'Ses sistemi');add('counter',8,10,'Teknik servis bankosu');add('desk',13,9,'Satış danışmanı');add('shelf',3,10,'Aksesuar rafı');
      } else if(kind==='clothing'){
        add('shelf',3,3,'Kadın giyim rafı');add('shelf',13,3,'Erkek giyim rafı');add('wardrobe',3,9,'Kıyafet dolabı');add('wardrobe',13,9,'Kıyafet dolabı');add('mirror',8,3,'Boy aynası');add('counter',8,10,'Kasa');add('sofa',8,7,'Deneme alanı koltuğu');
      } else if(kind==='bookstore'){
        [3,6,10,13].forEach((x,i)=>add('bookshelf',x,5,'Kitaplık '+(i+1)));add('counter',8,10,'Kitapçı kasası');add('table',8,3,'Yeni çıkanlar masası');add('chair',10,3,'Okuma koltuğu');
      } else if(kind==='furniture'){
        add('sofa',4,4,'Köşe koltuk takımı');add('table',4,6,'Orta sehpa');add('bed',12,4,'Yatak teşhiri');add('wardrobe',13,9,'Gardırop teşhiri');add('chair',7,9,'Berjer');add('counter',8,2,'Satış masası');
      } else if(kind==='florist'){
        [3,6,10,13].forEach((x,i)=>{add('plant',x,3,'Çiçek standı '+(i+1));add('plant',x,8,'Saksılı bitki '+(i+1))});add('counter',8,10,'Çiçek hazırlama masası');add('display',8,4,'Buket vitrini');
      } else if(kind==='toyshop'){
        add('shelf',3,4,'Oyuncak rafı');add('shelf',13,4,'Peluş oyuncaklar');add('display',8,3,'Lego ve maket vitrini');add('table',5,8,'Oyun masası');add('table',11,8,'Oyuncak teşhir masası');add('counter',8,11,'Kasa');
      } else if(kind==='hardware'){
        [3,6,10,13].forEach((x,i)=>add('shelf',x,5,'Hırdavat rafı '+(i+1)));add('counter',8,10,'Usta bankosu');add('locker',14,10,'Takım dolabı');add('display',4,2,'El aletleri vitrini');
      } else if(kind==='cafe'){
        add('counter',8,3,'Kahve barı');add('display',11,3,'Tatlı vitrini');add('table',4,7,'Pencere masası');add('chair',3,8,'Sandalye');add('chair',5,8,'Sandalye');add('table',12,8,'Kafe masası');add('chair',11,9,'Sandalye');add('plant',2,3,'Salon bitkisi');
      } else if(kind==='petshop'){
        add('shelf',3,4,'Mama rafı');add('shelf',13,4,'Aksesuar rafı');add('display',8,3,'Akvaryum');add('counter',8,10,'Pet shop kasası');add('plant',3,9,'Kedi evi');add('locker',13,9,'Bakım malzemeleri');
      } else if(kind==='sport'){
        add('display',3,4,'Koşu ayakkabıları');add('shelf',7,4,'Spor giyim rafı');add('shelf',13,4,'Ekipman rafı');add('counter',8,10,'Spor mağazası kasası');add('mirror',3,9,'Boy aynası');add('display',13,9,'Bisiklet standı');
      } else if(kind==='jewelry'){
        add('display',4,4,'Mücevher vitrini');add('display',8,4,'Saat vitrini');add('display',12,4,'Altın takı vitrini');add('counter',8,10,'Kuyumcu bankosu');add('desk',4,9,'Usta masası');add('vault',13,9,'Güvenlik kasası');
      }
      add('plant',2,11,'Dekoratif bitki');
    }

    const palettesFor=building.palette||[['#596b70','#e8e1d4','#bf9c64']];
    const palette=palettesFor[building.index%palettesFor.length];
    const entrance={x:mid+.5,y:12.35};
    return {
      map,props,entrance,yaw:0,w,h,
      theme:{floor:palette[1],wall:palette[0],accent:palette[2],ceiling:'#d9d7d0'},
      title:building.name,category:building.category
    };
  }

  window.WorldData={makeBuildings,createInterior,catalogCount:catalog.length};
})();
