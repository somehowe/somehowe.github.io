'use strict';

async function firstPhoto(file){
  const image=await createImageBitmap(file);
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d',{alpha:false});
  try{
    for(const [edge,quality] of [[1600,.9],[1600,.8],[1280,.76],[960,.7],[720,.65]]){
      const scale=Math.min(1,edge/Math.max(image.width,image.height));
      canvas.width=Math.max(1,Math.round(image.width*scale));
      canvas.height=Math.max(1,Math.round(image.height*scale));
      ctx.drawImage(image,0,0,canvas.width,canvas.height);
      const data=canvas.toDataURL('image/jpeg',quality);
      if(data.startsWith('data:image/jpeg;base64,') && data.length<=1497000)return data;
    }
    throw Error('No usable JPEG');
  }finally{
    image.close();
    canvas.width=canvas.height=0;
  }
}

const get=id=>document.getElementById(id);
const form=get('firstForm'), picker=get('firstPhoto'), preview=get('firstPreview');
const output=get('firstNext'), save=get('firstSave'), statusText=get('firstStatus');
const day=get('firstDay'), locationField=get('firstLocation'), caption=get('firstCaption');
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Toronto'}).format(new Date());
day.max=today<'2027-12-31'?today:'2027-12-31';
day.defaultValue=day.max;
let photo,stamp;
function resetPicture(){
  photo=null;
  output.hidden=preview.hidden=save.disabled=true;
  preview.removeAttribute('src');
  get('pickText').textContent='Choose a photo';
  statusText.textContent='';
}
picker.onchange=async()=>{
  const file=picker.files[0];
  resetPicture();
  if(!file)return;
  statusText.textContent='Preparing preview…';
  try{
    const jpeg=await firstPhoto(file);
    if(file!==picker.files[0])return;
    preview.src=jpeg;
    await preview.decode();
    if(file!==picker.files[0])return;
    photo=jpeg;
    get('pickText').textContent='Change photo';
    statusText.textContent='';
    preview.hidden=save.disabled=false;
  }catch{
    if(file!==picker.files[0])return;
    picker.value='';
    statusText.textContent='Couldn’t open this photo. Try a JPEG or PNG.';
  }
};
form.oninput=event=>{event.target.setCustomValidity('');output.hidden=true};
form.onreset=()=>{stamp=null;resetPicture();picker.focus()};
form.onsubmit=event=>{
  event.preventDefault();
  if(!photo || !day.value || !day.checkValidity())return;
  for(const field of [locationField,caption]){
    if(!field.value.trim()){
      field.setCustomValidity('Enter some text.');
      field.reportValidity();
      return;
    }
  }
  const entry={day:day.value,location:locationField.value.trim(),caption:caption.value.trim(),photo};
  const blob=new Blob([JSON.stringify(entry)],{type:'application/json'});
  if(blob.size>1500000){statusText.textContent='Choose a smaller photo.';return}
  const link=document.createElement('a');
  stamp??=Date.now();
  link.download='first-'+day.value+'-'+stamp+'.json';
  link.href=URL.createObjectURL(blob);
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  get('firstName').textContent=link.download;
  output.hidden=false;
  output.querySelector('a').focus({preventScroll:true});
  output.scrollIntoView({block:'nearest'});
};
