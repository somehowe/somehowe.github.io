const archive={
 wells:['Search the Leicester index','https://www.freebmd.org.uk/cgi/search.pl?type=Marriages&surname=Vickers&s_surname=Wells&start=1934&end=1934'],
 calendar:['UVic calendar, 1986–87','https://dspace.library.uvic.ca/bitstreams/854bec09-97ec-4ade-ab6b-da1aeeb5966b/download#page=171'],
 patent:['View the patent','https://patents.google.com/patent/US4886597A/en'],
 uvic:['UVic research notes','https://www.uvic.ca/news/archive/topics/2004%2Bgrant-fuels-researchers-to-probe-life-s-secrets%2Bbackgrounder'],
 comox:['Comox Valley archives','https://www.courtenaymuseum.ca/comox-valley-history/archive-collection/'],
 vic:['Victoria family history guide','https://www.victoria.ca/city-government/archives/whats-archives/family-history-research-guide'],
 mar:['Search the marriage index','https://www.freebmd.org.uk/cgi/search.pl?type=Marriages&surname=Vickers&given=Geoffrey%20W&s_surname=Dewsnap&start=1966&end=1966'],
 first:['Search the Sheffield index','https://www.freebmd.org.uk/cgi/search.pl?type=Marriages&surname=Dewsnap&s_surname=Meese&start=1938&end=1938'],
 uk:['English civil registers','https://www.gov.uk/order-copy-birth-death-marriage-certificate'],
 maps:['Natural Earth','https://www.naturalearthdata.com/about/terms-of-use/']
};
const link=key=>{
 const restricted=key==='calendar'&&Date.now()<Date.parse('2027-01-04T08:00:00Z');
 const notice=restricted?'<small class="fine">UVic is limiting public archive access through January 3, 2027. <a href="https://www.uvic.ca/library/about-us/news-stories/news/announcements/platform-access-restrictions-during-winter-break.php" target="_blank" rel="noopener noreferrer">Library notice</a></small>':'';
 return `<a class="lineLink" href="${archive[key][1].replaceAll('&','&amp;')}" target="_blank" rel="noopener noreferrer">${archive[key][0]} ${svg('external')}</a>`+notice;
};
const svg=id=>`<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const button=(id,txt,method='person')=>`<button class="lineLink" data-action="${method}" data-id="${id}">${svg(method==='locate'?'place':method==='record'?'book':'tree')}${txt}</button>`;
const pin={
 victoria:['Victoria',69.04,76.98,'left','University of Victoria','Geoffrey taught mechanical engineering here. The university lists his English qualifications in its calendar, and a later research note describes his work on cleaning water.','calendar','invention'],
 comox:['Comox',49,43.35,'right','Family recollection','The family remembers ties to Comox as well as Victoria. The Courtenay and District Museum holds issues of the Comox District Free Press from 1927 to 1994, a place to look for family notices.','comox','howe'],
 manchester:['Manchester',43.61,39.22,'left','University record','The University of Victoria lists Geoffrey’s master’s degree and doctorate from Manchester. His later engineering work would bring his name to a patent for making fresh water.','calendar','invention'],
 sheffield:['Sheffield',52.23,41.8,'right','Possible earlier link','George E. Dewsnap and Irene Meese appear on the same marriage register page here in 1938. Their connection to Susan still needs confirmation.','first','earlier'],
 birmingham:['Birmingham',47.42,64.71,'left','University record','Geoffrey’s listing in the engineering faculty gives Birmingham as the source of his engineering diploma.','calendar','invention'],
 leicester:['Leicester',55.97,60.8,'right','Marriage index','Susan J. Dewsnap and Geoffrey W. Vickers appear in the same registration district in the second quarter of 1966. Each entry names the other surname.','mar','marriage']
};
function pinInfo(id){
 const [name,,,,type,story,source,entry]=pin[id];
 return `<div><p class="kicker">${svg('shine')}${type}</p><h3>${name}</h3></div><div><p>${story}</p><div class="read">${button(entry,'Read the story','record')}${link(source)}</div></div>`;
}
function map(asset,name,ids){
 return `<figure><figcaption>${name}</figcaption><div class="atlas" style="background-image:url(${asset}.webp)">${ids.map(id=>{
  const [town,x,y,dir]=pin[id];return `<button data-place="${id}" class="pin ${dir}" aria-pressed="${id==='victoria'}" style="left:${x}%;top:${y}%"><span>${town}</span></button>`;
 }).join('')}</div></figure>`;
}
function places(){
 return `<p class="kicker">${svg('shine')} Family atlas</p><h2>From England to the Island</h2><p class="lede">Choose a place to meet the person or read the record that put it on the map.</p>
 <div class="maps">${map('island','Vancouver Island',['comox','victoria'])}${map('england','England',['manchester','sheffield','birmingham','leicester'])}</div>
 <article id="pinStory" aria-live="polite">${pinInfo('victoria')}</article><p class="fine">Pins mark towns and cities. The two maps use different scales. Coastlines from ${link('maps')}.</p>`;
}
function selectPlace(id){
 const target=document.getElementById('pinStory');if(!target||!pin[id])return;
 for(const b of document.querySelectorAll('[data-place]'))b.setAttribute('aria-pressed',String(id===b.dataset.place));
 target.innerHTML=pinInfo(id);
 if(target.getBoundingClientRect().bottom>innerHeight)target.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function wheel(){
 return `<svg class="blueprint" viewBox="0 0 124 124" aria-hidden="true"><circle cx="62" cy="62" r="57"/><circle cx="62" cy="62" r="52" stroke-dasharray="1 4.45"/><circle cx="62" cy="62" r="43"/><circle cx="62" cy="62" r="17"/><g class="rotor">${Array.from({length:8},(_,i)=>`<path transform="rotate(${i*45} 62 62)" d="M63 45Q84 24 62 19Q72 30 53 48Z"/>`).join('')}</g><path d="M62 51c1 5 7 8 7 13a7 7 0 0 1-14 0c0-4 6-10 7-13Z"/></svg>`;
}
function records(all,escape,icon){
 return `<p class="kicker">${icon('shine')} The family archive</p>
 <h2>Stories behind the names</h2>
 <p class="lede">The same family appears in a Leicester register, a university calendar and the drawings of a machine built to turn salt water into fresh water.</p>
 <details style="margin-top:22px;padding:16px 20px;border-radius:16px;background:#f4ead5">
 <summary style="cursor:pointer;font:550 1.17rem var(--serif);color:var(--wine)">Questions for a visit in Victoria</summary>
 <p>Pick one question and see where it leads. Let everyone tell their version before looking at the older names below.</p>
 <ol style="padding-left:22px;line-height:1.55">
 <li style="margin:10px 0">Which Christmas would you love to visit again? Who was at the table?</li>
 <li style="margin:10px 0">What do you each remember about the day you met? Which detail do you tell differently?</li>
 <li style="margin:10px 0">What did people call your parents at home? How did they write their names on official papers?</li>
 <li style="margin:10px 0">Geoffrey, who chose your middle name? Did anyone else in the family share it?</li>
 <li style="margin:10px 0">Susan, what would we see on a walk from your childhood home to school? Who lived nearby?</li>
 <li style="margin:10px 0">What brought you to Vancouver Island? What made it feel like home?</li>
 <li style="margin:10px 0">What do you remember about meeting Anthony’s parents? Who had connections to Comox?</li>
 <li style="margin:10px 0">Which family photograph should we turn over and read together? Who could name everyone in it?</li>
 </ol>
 <p class="fine">Ask which stories can go on the tree. You can save one on a person’s profile using “Edit details or add a memory”.</p></details>
 <article class="entry" id="marriage"><div class="date"><strong>1966</strong>Leicester</div><div><p class="smalltitle">Marriage index · Family confirmed</p><h3>Two surnames on one page</h3>
 <p>To find Josephine’s mother in an English register, start with Dewsnap. Susan’s entry points to Vickers, and Geoffrey’s points back to Dewsnap. Both lead to the very same page.</p>
 <div class="slip"><span>England &amp; Wales &nbsp;·&nbsp; Apr–Jun 1966</span><div><b>Dewsnap, Susan J.</b><em>Vickers</em></div><div><b>Vickers, Geoffrey W.</b><em>Dewsnap</em></div><span>Leicester &nbsp;·&nbsp; Vol. 3A &nbsp;·&nbsp; p. 1155</span></div>
 <p class="fine">Transcribed from the FreeBMD index. The quarter and district describe registration. The precise day and wedding venue are still open.</p>
 <div class="read">${button('susan','Susan’s profile')}${button('leicester','Leicester','locate')}${link('mar')}</div></div></article>
 <article class="entry" id="invention"><div class="date"><strong>1989</strong>Victoria${wheel()}</div><div><p class="smalltitle">Patent US4886597A</p><h3>Could spinning seawater make it drinkable?</h3>
 <p>Geoffrey studied engineering in Birmingham and Manchester. By the 1986–87 academic year he was a professor at the University of Victoria.</p>
 <p>On December 12, 1989, a patent appeared with four names on it. Geoffrey W. Vickers, Peter M. Wild, David A. Hopkin and Antony Moilliet had designed a way to spin salt water fast enough to build up pressure. Water could pass through a membrane while much of the salt stayed behind.</p>
 <p>Fifteen years later, the university described Geoffrey working with a mechanical engineer and a chemist to bring that idea to other water sources.</p>
 <div class="read">${button('geoffrey','Geoffrey’s profile')}${link('patent')}${link('calendar')}${link('uvic')}</div></div></article>
 <article class="entry" id="wells"><div class="date"><strong>1934</strong>Leicester</div><div><p class="smalltitle">Research lead · Unconfirmed</p><h3>What did the W stand for?</h3>
 <p>A Leicester birth entry for a Geoffrey W. Vickers gives Wells as his mother’s surname. Three other Vickers entries in that district have the same surname for the mother and the same middle initial. A family naming tradition is one possibility.</p>
 <p>In the first quarter of 1934, Sidney F. Vickers and Flora Wells appear together in the Leicester marriage index, volume 7A, page 432. Other districts also have a Geoffrey W. Vickers. His parents’ names on a family document would tell us whether this is our branch.</p>
 <div class="read">${button('geoffrey','Geoffrey’s profile')}${link('wells')}${link('uk')}</div></div></article>
 <article class="entry" id="earlier"><div class="date"><strong>1938</strong>Sheffield</div><div><p class="smalltitle">Research lead · Unconfirmed</p><h3>One more generation?</h3>
 <p>A birth index entry for a Susan J. Dewsnap in the Blaby district of Leicestershire gives the mother’s surname as Meese. Going back to Sheffield, George E. Dewsnap and Irene Meese appear together in the first quarter of 1938, volume 9C, page 837.</p>
 <p>They could be Susan’s parents. A family document naming both, or the full birth record, would settle the connection. Until then, their names stay here in the archive.</p>
 <div class="read">${button('sheffield','Sheffield','locate')}${link('first')}${link('uk')}</div></div></article>
 <article class="entry" id="howe"><div class="date"><strong>Howe</strong>Vancouver Island</div><div><p class="smalltitle">Family recollections</p><h3>Who remembers Paul’s story?</h3>
 <p>Anthony’s father was called Paul. The family remembers Comox and Victoria. A school, an employer or the name of Anthony’s other parent could help distinguish this family from others with the same name.</p>
 <p>The surname Howe is inferred for Paul. Josephine’s brothers are shown with her parents based on the family’s account. Simon and Adrian each have a spouse whose name is still missing.</p>
 <div class="read">${button('paul','Paul’s profile')}${button('comox','Comox','locate')}${link('comox')}${link('vic')}</div></div></article>`;
}
export { records, places, selectPlace };
