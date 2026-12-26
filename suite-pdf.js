(function(root,factory){const api=factory(typeof module==="object"&&module.exports?require("./suite-core.js"):root.TradeSuite);if(typeof module==="object"&&module.exports)module.exports=api;else root.TradePDF=api;})(globalThis,function(T){
"use strict";
const W=595,H=842,M=42;
const ascii=s=>String(s??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[\u2013\u2014]/g,"-").replace(/[^\x20-\x7e\n]/g,"?");
const esc=s=>ascii(s).replace(/\\/g,"\\\\").replace(/\(/g,"\\(").replace(/\)/g,"\\)").replace(/\n/g," ");
function wrap(s,n){const out=[];for(const line of ascii(s).split("\n")){let v=line;while(v.length>n){let at=v.lastIndexOf(" ",n);if(at<1)at=n;out.push(v.slice(0,at));v=v.slice(at).trimStart();}out.push(v);}return out;}
const amount=(n,c)=>c+" "+Number(n).toLocaleString("en-US",{minimumFractionDigits:c==="OMR"?3:2,maximumFractionDigits:c==="OMR"?3:2});
function build(q,a,s,pi=false,logo=null){
 const pages=[];let cmds=[],y=H-M;
 const color=(r,g,b)=>cmds.push(r+" "+g+" "+b+" rg");
 const text=(x,yy,v,size=11,bold=false)=>cmds.push("BT /"+(bold?"F2":"F1")+" "+size+" Tf 1 0 0 1 "+x+" "+yy+" Tm ("+esc(v)+") Tj ET");
 const rule=yy=>cmds.push(".85 .89 .86 RG "+M+" "+yy+" m "+(W-M)+" "+yy+" l S");
 function start(){cmds=[];y=H-M;if(q.demo==="Yes"){cmds.push(".94 .96 .95 rg");text(127,400,"DEMO",100,true);}cmds.push(".08 .36 .27 rg "+M+" "+(H-57)+" "+(W-2*M)+" 4 re f");y-=45;color(.08,.36,.27);text(M,y,pi?"PROFORMA INVOICE - DRAFT":"QUOTATION",22,true);color(.15,.2,.18);text(M,y-21,T.docReference(q,pi)+"  |  "+q.date,10);if(logo){const scale=Math.min(85/logo.width,44/logo.height);const lw=(logo.width*scale).toFixed(2),lh=(logo.height*scale).toFixed(2);cmds.push("q "+lw+" 0 0 "+lh+" "+(W-M-Number(lw))+" "+(y-24)+" cm /Logo Do Q");}y-=48;}
 function finish(){rule(44);color(.4,.45,.42);text(M,28,"OpenTrade Suite | Indicative document",9);text(W-M-55,28,"Page "+(pages.length+1),9);pages.push(cmds.join("\n")+"\n");}
 function need(h){if(y-h<62){finish();start();}}
 function paragraph(label,value,n=85){const ls=wrap(value||"-",n);need(27);color(.08,.36,.27);text(M,y,label,10,true);y-=13;color(.15,.2,.18);for(const line of ls){need(13);text(M,y,line,10);y-=12;}y-=7;}
 start();
 paragraph("SELLER",[s.company||"Seller details not configured",s.address,s.email,s.phone,s.website,s.taxId&&"Registration: "+s.taxId,s.iec&&"IEC: "+s.iec,s.gst&&"GST: "+s.gst].filter(Boolean).join("\n"));
 paragraph("BUYER",[q.buyer||"Not specified",q.buyerAddress,q.buyerEmail,q.buyerPhone].filter(Boolean).join("\n"));
 paragraph("COMMERCIAL TERMS",(pi?"Quote reference: "+(q.number||"Draft")+"\n":"")+q.term+" - "+(q.place||"Named place to be agreed")+" | Valid until "+T.expiryDate(q)+"\nRoute: "+[q.originPort,q.originCountry].filter(Boolean).join(", ")+" to "+[q.destinationPort,q.destinationCountry].filter(Boolean).join(", ")+" | "+(q.mode||"Mode to be agreed"));
 function headings(){need(30);cmds.push(".90 .94 .92 rg "+M+" "+(y-8)+" "+(W-2*M)+" 24 re f");color(.08,.36,.27);text(M+7,y,"PRODUCT / HS REFERENCE",9,true);text(296,y,"QUANTITY",9,true);text(369,y,"UNIT PRICE",9,true);text(459,y,"AMOUNT",9,true);y-=23;}
 headings();
 for(const l of a.rows){const product=wrap([l.product,l.spec,l.packing&&"Packing: "+l.packing,T.packingText(l).replace(/ \| /g,"\n")].filter(Boolean).join("\n"),40),hs=wrap(l.hs?"HS "+l.hs:"",40);const qty=wrap(l.quantity+" "+l.unit,14),price=wrap(amount(l.unitPrice,q.currency),16),total=wrap(amount(l.amount,q.currency),16);const details=[...product,...(l.hs?hs:[])];const lines=Math.max(details.length,qty.length,price.length,total.length);
 if(y-40<62){finish();start();headings();}
 for(let j=0;j<lines;j++){if(y-16<62){finish();start();headings();}color(.15,.2,.18);if(details[j]!==undefined)text(M+7,y,details[j],10,j===0);if(qty[j]!==undefined)text(296,y,qty[j],9);if(price[j]!==undefined)text(369,y,price[j],9);if(total[j]!==undefined)text(459,y,total[j],9,true);y-=13;}
 y-=8;rule(y);y-=15;
 }
 need(44);cmds.push(".90 .94 .92 rg "+M+" "+(y-27)+" "+(W-2*M)+" 36 re f");color(.08,.36,.27);text(M+8,y-7,"TOTAL",13,true);text(312,y-7,amount(a.total,q.currency),14,true);y-=50;
 if(T.amountWords(a.total,q.currency))paragraph("AMOUNT IN WORDS",T.amountWords(a.total,q.currency));
 paragraph("PAYMENT / LEAD TIME",(q.payment||"To be agreed")+"\n"+(q.leadTime||"To be confirmed"));if(s.bankDetails)paragraph("BANK DETAILS",s.bankDetails);if(q.notes)paragraph("NOTES / EXCLUSIONS",q.notes);
 paragraph("IMPORTANT","Indicative commercial document. Not a tax invoice or customs declaration. Verify taxes, duties, rates, product specifications, payment and contractual responsibilities before use.");need(54);color(.15,.2,.18);text(M,y,"For "+(s.company||"Seller"),10,true);y-=22;rule(y);y-=12;text(M,y,s.signatory||"Authorized signatory",10);y-=14;text(M,y,"Signature / company stamp",9);finish();
 const objects=["<< /Type /Catalog /Pages 2 0 R >>","", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"];
 let logoId=0;if(logo){logoId=objects.length+1;const hex=logo.hex+">";objects.push("<< /Type /XObject /Subtype /Image /Width "+logo.width+" /Height "+logo.height+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter [/ASCIIHexDecode /DCTDecode] /Length "+hex.length+" >>\nstream\n"+hex+"\nendstream");}
 const kids=[];for(const stream of pages){const pageId=objects.length+1,contentId=pageId+1;kids.push(pageId+" 0 R");objects.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+W+" "+H+"] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>"+(logoId?" /XObject << /Logo "+logoId+" 0 R >>":"")+" >> /Contents "+contentId+" 0 R >>");objects.push("<< /Length "+stream.length+" >>\nstream\n"+stream+"endstream");}
 objects[1]="<< /Type /Pages /Count "+pages.length+" /Kids ["+kids.join(" ")+"] >>";let pdf="%PDF-1.4\n",offsets=[0];objects.forEach((o,i)=>{offsets.push(pdf.length);pdf+=(i+1)+" 0 obj\n"+o+"\nendobj\n";});const xref=pdf.length;pdf+="xref\n0 "+offsets.length+"\n0000000000 65535 f \n";for(const o of offsets.slice(1))pdf+=String(o).padStart(10,"0")+" 00000 n \n";pdf+="trailer\n<< /Size "+offsets.length+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n";return new TextEncoder().encode(pdf);
}
async function logoFromDataURL(data){if(!data)return null;const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=data;});const scale=Math.min(1,400/Math.max(img.width,img.height));const c=document.createElement("canvas");c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));const ctx=c.getContext("2d");ctx.fillStyle="#ffffff";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);const bytes=atob(c.toDataURL("image/jpeg",0.85).split(",")[1]);let hex="";for(let i=0;i<bytes.length;i++)hex+=bytes.charCodeAt(i).toString(16).padStart(2,"0");return {width:c.width,height:c.height,hex};}
return {build,logoFromDataURL,ascii};
});
