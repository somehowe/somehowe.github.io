// Surveyed 2026-12-11. Evidence, alternate names and uncertainties in survey/plaza/.
// Each row uses an OSM way from the world, and two ring indices, left to right
// when standing outside. Optional fractions subdivide a shared storefront.
// The same frontage drives rendering, map selection, walking and teleporting.
window.WaterlooShops = (() => {
  const shops = [];
  let address, block;
  function row(streetNumber, key) { address = streetNumber; block = key; }
  function shop(way, edge, unit, name, palette, sign, subtitle = "", aliases = [], slice = [0,1]) {
    shops.push({address, block, way, edge, unit, name, palette, sign, subtitle, aliases, slice});
  }

  row(170, "rail");
  shop(39606069,21,"1A","Hakka Nation","red","HAKKA NATION","",[],[0,.47]);
  shop(39606069,21,"1B","Indian Sweet Master","gold","Indian Sweet Master","",[],[.47,1]);
  shop(39606068,21,"4–6A","Farah Foods","green","FARAH FOODS","24 HOURS",["Farah's Food Mart","6IX Vape University","Canada Post","post office","BMO ATM","Bank of Montreal"]);
  shop(626283191,10,"6B","Izna Poké Plus","ink","IZNA","POKÉ PLUS",["Izna Poke"],[0,.5]);
  shop(626283191,10,"7","The Alley","black","THE ALLEY","鹿角巷",["bubble tea"],[.5,1]);
  shop(626283190,10,"8","Waterloo BBQ House","red","WATERLOO BBQ","HOUSE",["Wah Kee BBQ House"],[0,.43]);
  shop(626283190,10,"9","Kabob Hut","wine","KABOB HUT","",["kebab"],[.43,1]);
  shop(39606064,21,"10","Harvey's","blue","HARVEY'S");
  shop(39606063,21,"11","Sowon","black","SOWON","KOREAN RESTAURANT");
  shop(39606062,21,"12","Campus Pharmasave","white","PHARMASAVE","Campus Pharmacy",["pharmacy"]);
  shop(39606061,21,"13","Waterloo Walk-In Clinic","clinic","✚   Waterloo Walk-In Clinic","",["walk in clinic","walkin clinic"]);
  shop(39606060,32,"14","Sweet Dreams Teashop","coffee","Sweet Dreams","TEASHOP",["tea shop","bubble tea","SDT"]);

  row(170, "bend");
  shop(39606053,[13,12],"15","Phở Anh Vũ","wine","PHỞ ANH VŨ","",["pho anh vu","pho ahn vu"]);
  shop(39606053,[10,9],"16","Bánh Mì Saigon","gold","BÁNH MÌ SAIGON");
  row(170, "williams");
  shop(39606057,32,"19","Rani Chettinad","ink","RANI CHETTINAD","THE INDIAN KITCHEN");
  shop(39606054,32,"20","Seoul Soul","black","SEOUL SOUL","서울 소울");
  shop(39606056,32,"21","iPotato","brown","iPOTATO");
  shop(39606058,32,"22–23","Lazeez Shawarma","red","LAZEEZ SHAWARMA","FALAFEL   ·   WRAPS   ·   SALADS",["laz"]);
  shop(39606059,32,"","Williams Fresh Café","coffee","Williams","Fresh Café",["Williams Cafe"]);

  row(170, "north");
  shop(39606038,32,"26A","Mom's Pan Fried Bun","cream","Mom's Pan Fried Bun","",["Moms Pan-Fried Bun"]);
  shop(39606039,32,"27","Hero Tea","cream","HERO TEA","英歌魂",["bubble tea"]);
  shop(39606047,32,"29","Baba Chicken Grill","wine","BABA CHICKEN GRILL","快宜美");
  shop(39606049,32,"30","University Convenience","blue","UNIVERSITY","CONVENIENCE");
  shop(39606036,32,"31","Fresh Burrito","green","Fresh Burrito");
  shop(39606042,32,"32","Slap Burgers","gold","SLAP BURGERS");
  shop(39606041,32,"33–34","Dine Stination","ink","DINE STINATION","",["Dinestination"]);
  shop(39606043,32,"35","Yunshang Rice Noodle","black","YUNSHANG","RICE NOODLE",["云尚米线"]);
  shop(1285259162,10,"36","Yang's Braised Chicken Rice","yellow","YANG'S","BRAISED CHICKEN RICE");
  shop(1285259163,10,"37","Hou Kee Chinese Bistro","red","HOU KEE","好记隆江猪脚饭",["Houkee"]);
  shop(39606050,32,"38","Fantastic Wok","white","FANTASTIC WOK");
  row(170, "pub");
  shop(39606016,10,"40","Molly Bloom's Irish Pub","irish","Molly Bloom's","IRISH PUB",["Mollys","pub"]);

  row(160, "middle");
  shop(39606033,32,"1","Chungchun Rice Hotdog","yellow","CHUNGCHUN","RICE HOTDOG",["Chung Chun","Rice Dog"]);
  shop(39606032,32,"2","Campus Pizza","pizza","Campus Pizza");
  shop(39606029,32,"3–4","Shinwa Asian Cuisine","red","SHINWA","ASIAN CUISINE");
  shop(39606027,32,"5–6","Subway","sub","SUBWAY");
  shop(39606026,32,"7–8","Nuri Village","black","NURI VILLAGE","KOREAN RESTAURANT");
  shop(39606023,32,"9","Yummy Chongqing Family Cuisine","white","YUMMY","CHONGQING FAMILY CUISINE",["Yummy Chongqin"]);
  shop(39606021,32,"11","Home Garden","green","HOME GARDEN","A TASTE OF TAIWAN");
  shop(39606020,32,"12","Akkila Dental Clinic","clinic","Akkila Dental Clinic","",["Dr Akkila","dentist"]);
  shop(39606018,32,"14","D Spot Dessert Café","ink","d spot","DESSERT CAFÉ",["Dspot"]);
  row(160, "xiang");
  shop(39606017,21,"19","Xiang Hotpot","wine","XIANG HOTPOT","香满楼",["Xiang Hot Pot"]);
  row(160, "return");
  shop(39606014,3,"20","Kismet","red","KISMET");
  shop(39606013,3,"21","Qing Shu Hot Pot","green","QING SHU","青蔬麻辣烫",["Malatang","Qingshu"]);
  shop(39606011,3,"22–23","Souper Hot Pot & Tea","cream","SOUPER","HOT POT & TEA",["Souper Hotpot"]);

  row(160, "kitchen");
  shop(39606010,30,"16","Aunty's Kitchen","ink","AUNTY'S KITCHEN","",["Cluck Clucks","Cluck Cluck's","Cheesecake & Desserts","Handmade Burgers","Aunties"]);
  shop(520926519,1,"17B","Shawerma Plus","red","SHAWERMA PLUS","",["Shawarma Plus"]);
  shop(39606008,23,"17A","Rooster's Fried Chicken","yellow","ROOSTER'S","FRIED CHICKEN & MORE");
  row(158, "optical");
  shop(39606003,10,"1","Tandoori Zaika","wine","TANDOORI ZAIKA","INDIAN & HAKKA CUISINE");
  shop(39606004,10,"2","University Vision Centre","clinic","University Vision Centre","",["optician","optical"]);
  shop(39606007,10,"3","Popeye's Supplements","blue","POPEYE'S","SUPPLEMENTS");

  row(150, "avenue");
  shop(553610430,3,"","Pizza Nova","green","PIZZA NOVA");
  shop(553610431,32,"","LK Apartments","ink","LK APARTMENTS");
  shop(553610432,43,"3","Brown Donkatsu","brown","BROWN DONKATSU","",["tonkatsu"]);
  shop(553610433,32,"2","The Bingsu Cafe","cream","The Bingsu Cafe","",["Cub & Co Cafe and Desserts"]);
  shop(553610434,32,"1B","Campus Convenience","blue","CAMPUS CONVENIENCE","校园便利店");
  shop(553610435,32,"1A","Burger King","cream","BURGER KING","",["BK"]);
  row(150, "court");
  shop(800167150,3,"","Ye House","wine","YE HOUSE","",["Ye's House"]);
  shop(555850418,40,"5B","Kabob Shack","black","KABOB SHACK","",[],[0,.34]);
  shop(555850423,10,"5A","Live Switchboard","orange","LIVE SWITCHBOARD","PRINTING & SHIPPING",["copy shop","FedEx"]);
  shop(555850422,3,"6A","iPho","red","iPho","VIETNAMESE CUISINE");
  shop(555850419,3,"6B","Gol's Lanzhou Noodle","ink","GOL'S","LANZHOU NOODLE",["Gol Lanzhou"]);
  shop(555850420,10,"8B","Mizu Restaurant","black","MIZU","RESTAURANT");
  shop(555850421,23,"8A","Asakusa","red","ASAKUSA","",["Asakusa Ramen"]);

  row(140, "diner");
  shop(553610427,3,"7","Mel's Diner","aqua","Mel's","DINER");
  shop(553610428,1,"6B","Onnuri","black","ONNURI");
  shop(553610429,1,"6A","Momoya","wine","MOMOYA","JAPANESE RESTAURANT");
  row(140, "market");
  shop(555850424,98,"101","Super Vape","ink","SUPER VAPE");
  shop(555850424,76,"2–5","Waterloo Central Supermarket","red","WATERLOO CENTRAL","SUPERMARKET",["Xiang La Xiao Guan","grocery","groceries","Asian market"]);
  row(140, "east");
  shop(147349533,21,"","","","",""); // Former Machi Machi. No verified replacement.
  shop(1286020912,32,"","UniClaw","pink","UniClaw","",["arcade","claw machines"]);
  shop(1286020911,12,"A1","bb.q Village","black","bb.q VILLAGE","",["bbq chicken","Korean fried chicken"]);

  // A second shop window on another street face shares the primary map record.
  const returns = new Map([
    [39606059,21],[39606008,30],[39606003,32],[39606004,32],[39606007,32],
    [555850419,21],[555850422,21],[553610430,10],[553610435,21],
    [553610427,10],[555850424,87],
  ]);
  const heights = {rail:6.8,bend:6.1,williams:6.1,north:4.8,pub:5.3,middle:6,
    xiang:7.5,return:6.5,kitchen:5.4,optical:6.2,avenue:7.1,court:7,diner:7,market:6.9,east:6.7};
  const parents = new Map([[1389151534,6.8],[1389151535,6.1],[1538000962,6.2],[1285660152,5.25]]);
  function front(b,edge,[lo,hi]=[0,1]) {
    const [i,j]=Array.isArray(edge)?edge:[Math.floor(edge/10),edge%10];
    const [x,z]=b.ring[i], [u,v]=b.ring[j], length=Math.hypot(u-x,v-z);
    const dx=(u-x)/length, dz=(v-z)/length, width=length*(hi-lo);
    const point=(s,d=0)=>[x+dx*(length*lo+s)-dz*d,z+dz*(length*lo+s)+dx*d];
    return {point,width,dx,dz};
  }
  function district(placeId,name,x,z,tx,tz,aliases){
    return {id:placeId,placeId,name,x,z,yaw:Math.atan2(tx-x,tz-z),aliases,
      ring:[[x-2,z-2],[x+2,z-2],[x+2,z+2],[x-2,z+2]]};
  }
  function prepare(ctx){
    const byId=new Map(ctx.buildings.map(b=>[+b.id,b]));
    const parts=[], locations=[];
    function shell(b,height) {
      Object.assign(b,{height,renderHeight:height,minHeight:0,skipRendering:true,plazaShell:true});
    }
    for(const [id,height] of parents) shell(byId.get(id),height);
    // The envelope includes the covered walk (OSM 1538000961).
    // Move its south wall back to the tenant line so the arcade stays open.
    const main=byId.get(1538000962), edges=main.ring;
    main.ring=[edges[1],edges[2],edges[3],edges[4],byId.get(39606017).ring[2],byId.get(39606018).ring[2]];
    for(const s of shops){
      const b=byId.get(s.way);
      shell(b,heights[s.block]);
      b.name=s.name;
      const face=front(b,s.edge,s.slice);
      parts.push({...s,b,...face});
      if(returns.has(s.way) && s.unit!=="101")
        parts.push({...s,b,...front(b,returns.get(s.way)),secondary:true});
      if(!s.name)continue;
      const {point,width,dx,dz}=face;
      const [x,z]=point(width/2,3.25),placeId="shop-"+s.way+"-"+s.unit;
      const short=s.address+" University Ave W"+(s.unit?" · "+s.unit:"");
      const aliases=[...s.aliases,s.sign,s.subtitle,s.address+" University Ave W",s.address+" University Avenue West",
        s.address>=158?"University Shops Plaza":"Campus Court", "University Plaza", "UW Plaza"];
      const ring=(s.slice[1]-s.slice[0]<1&&s.way!==555850418)||s.way===555850424||s.way===39606053?
        [point(0),point(width),point(width,-4),point(0,-4)]:b.ring;
      locations.push({id:placeId,placeId,shop:true,name:s.name,short,aliases,ring,x,z,
        yaw:Math.atan2(dz,-dx),way:s.way,address:s.address,unit:s.unit});
    }
    const places=[
      district("plaza","University Shops Plaza",432,-66,419,-89,["University Plaza","UW Plaza","The Plaza","USP"]),
      district("campus-court","Campus Court",696,-132,687,-156,["Campus Court Plaza"]),
    ];
    for(const part of parts)part.middle=part.point(part.width/2,2);
    ctx.plaza={parts,locations,places,byId};
  }
  return {prepare,front,heights};
})();
