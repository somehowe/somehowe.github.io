// Inject the test harness only into this browser's copy of the game.
const {chromium}=require("playwright-core");
const fs=require("node:fs"),path=require("node:path"),{pathToFileURL}=require("node:url");
const root=path.resolve(process.argv[2]||path.join(__dirname,".."));
const failures=[];
async function run(browser){
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  page.setDefaultTimeout(90000);
  page.on("pageerror",e=>failures.push(e.stack));
  page.on("console",m=>{if(m.type()==="error")failures.push(m.text().slice(0,400));});
  await page.route("**/campus-engine.js*",async route=>{
    let src=fs.readFileSync(path.join(root,"campus-engine.js"),"utf8");
    const hook="requestAnimationFrame(ea)",i=src.lastIndexOf(hook);
    if(i<0)throw Error("Startup hook missing");
    src=src.slice(0,i)+"(window.checks={b,n,h,Wt,Ut,Iu,m,En,a,yaw:()=>S})"+src.slice(i+hook.length);
    await route.fulfill({contentType:"application/javascript",body:src});
  });
  await page.goto(pathToFileURL(path.join(root,"index.html")).href+"#plaza");
  await page.waitForFunction(()=>window.checks||document.querySelector(".failed"));
  if(await page.locator("#play").isVisible())await page.locator("#play").click();
  await page.evaluate(()=>checks.En(.016));
  if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+"-start.jpg"});
  await page.locator("#mini-button").click();
  const result=await page.evaluate(camera=>{
    const {b,n,h,Iu,Ut,m,yaw}=checks;
    const doors=n.plaza.locations,issues=[];
    const search=query=>{
      const input=document.getElementById("search-field");
      input.value=query;input.dispatchEvent(new Event("input",{bubbles:true}));
      return [...document.querySelectorAll("#results button")];
    };
    if(Math.hypot(b.x-432,b.z+66)>1)issues.push(["#plaza",b.x,b.z]);
    const seen=new Set(),stats={};
    let routes=0,localRoutes=0;
    const overlaps=(p,c,pad)=>{
      const dx=p.x-c.x,dz=p.z-c.z,u=Math.cos(c.yaw),v=Math.sin(c.yaw);
      return Math.abs(dx*u-dz*v)<c.style.width/2+pad && Math.abs(dx*v+dz*u)<c.style.length/2+pad;
    };
    for(const s of doors){
      const {x,z,name}=s;
      stats[s.address]=(stats[s.address]||0)+1;
      const hit=search(name).find(el=>el.dataset.building===s.id);
      if(!hit)issues.push(["search",name]);
      else{
        hit.click();
        if(!document.getElementById("chosen-name").textContent.includes(name))issues.push(["selection",name]);
      }
      if(seen.has(s.id))issues.push(["duplicate",s.id]);
      seen.add(s.id);
      const route=Iu(n,[-6.21,-21.01],s);
      if(route.length>1&&Math.hypot(route.at(-1)[0]-x,route.at(-1)[1]-z)<.2)routes++;
      else issues.push(["walking route",name]);
      Ut(s);
      if(Math.hypot(b.x-x,b.z-z)>.12||h.blocked(x,z,.52)||!Number.isFinite(b.y)||Math.abs(yaw()-s.yaw)>.001)
        issues.push(["landing",name,x,z,b.x,b.z]);
      if(h.location(x,z)!==name)issues.push(["location",name,h.location(x,z)]);
      if(!h.blocked(x+3.41*Math.sin(s.yaw),z+3.41*Math.cos(s.yaw),.12))issues.push(["wall",name]);
      if(m.parkedCars.some(c=>overlaps(s,c,.75)))issues.push(["car at landing",name]);
      for(const origin of n.plaza.places){
        const legs=Iu(n,origin,s);
        if(legs.length<2){issues.push(["local route",name]);continue;}
        localRoutes++;
        for(let i=1;i<legs.length;i++){
          const [ax,az]=legs[i-1],[bx,bz]=legs[i];
          const steps=Math.ceil(Math.hypot(bx-ax,bz-az)/.2);
          for(let j=0;j<steps;j++){
            const px=ax+(bx-ax)*j/steps,pz=az+(bz-az)*j/steps;
            if(h.blocked(px,pz,.34)){issues.push(["obstacle",name,px,pz]);break;}
          }
        }
      }
      if(camera){
        checks.En(0);
        const eye=checks.a.position;
        if(h.blocked(eye.x,eye.z,.12)||m.parkedCars.some(c=>eye.y-c.y<2.22&&overlaps(eye,c,.28)))
          issues.push(["camera clearance",name]);
      }
    }
    const towns=search("University Plaza").filter(t=>/^shop-/.test(t.dataset.building));
    if(towns.length!==doors.length)issues.push(["directory",towns.length]);
    for(const old of ["Phoenix Cannabis","Morals Village","Super Chicken","The Friendly Vapour","Meet Fresh","Machi Machi"]){
      if(search(old).length)issues.push(["retired listing",old]);
    }
    for(const [query,target] of [["pho anh vu","Phở Anh Vũ"],["Cluck Clucks","Aunty's Kitchen"],["Wah Kee","Waterloo BBQ House"],["Gols","Gol's"],["Canada Post","Farah Foods"]]){
      if(target&&!search(query).some(el=>el.textContent.includes(target)))issues.push(["alias",query]);
    }
    for(const [x,z] of [[477,-70],[492,-77.5],[508,-85.5],[520,-91.4]]){
      if(h.blocked(x,z,.25))issues.push(["walkway",x,z]);
    }
    if(doors.length!==70)issues.push(["roster size",doors.length]);
    return {stats,routes,localRoutes,parked:m.parkedCars.filter(c=>c.plaza).length,issues};
  },!!process.env.CAMERAS);
  console.log(JSON.stringify(result,null,2));
  failures.push(...result.issues);
  if(process.env.CAPTURE){
    if(!await page.locator("#search-field").isVisible())await page.locator("#mini-button").click();
    await page.fill("#search-field","Lazeez");
    await page.locator("#results button").first().click();
    await page.screenshot({path:process.env.CAPTURE+"-map.jpg"});
  }
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({channel:process.env.PW_CHANNEL||"chrome",headless:true,args:["--enable-unsafe-swiftshader","--mute-audio"]});
  try{await run(browser);}finally{await browser.close();}
  if(failures.length)throw Error(JSON.stringify(failures));
})().catch(e=>{console.error(e);process.exitCode=1;});
