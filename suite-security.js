(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.TradeSecurity=api;})(globalThis,function(){
"use strict";
const iterations=600000;
const b64=bytes=>{let s="";for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s);};
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function api(){if(!globalThis.crypto?.subtle)throw Error("Encrypted backups require a secure browser context (HTTPS or localhost).");return globalThis.crypto;}
async function key(password,salt){if(typeof password!=="string"||password.length<12||password.length>256)throw Error("Passphrase must contain 12–256 characters.");const c=api();const material=await c.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveKey"]);return c.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt,iterations},material,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);}
async function encrypt(raw,password){const c=api(),salt=c.getRandomValues(new Uint8Array(16)),iv=c.getRandomValues(new Uint8Array(12));const k=await key(password,salt);const content=new TextEncoder().encode(JSON.stringify(raw));const encrypted=new Uint8Array(await c.subtle.encrypt({name:"AES-GCM",iv,additionalData:new TextEncoder().encode("OpenTrade Backup v1")},k,content));return {format:"opentrade-encrypted-v1",kdf:"PBKDF2-SHA256",iterations,salt:b64(salt),iv:b64(iv),ciphertext:b64(encrypted)};}
async function decrypt(raw,password){if(!raw||raw.format!=="opentrade-encrypted-v1"||raw.kdf!=="PBKDF2-SHA256"||raw.iterations!==iterations||typeof raw.ciphertext!=="string"||raw.ciphertext.length>28000000)throw Error("Unsupported encrypted backup.");const salt=bytes(raw.salt),iv=bytes(raw.iv);if(salt.length!==16||iv.length!==12)throw Error("Invalid encrypted backup.");const k=await key(password,salt);let plain;try{plain=await api().subtle.decrypt({name:"AES-GCM",iv,additionalData:new TextEncoder().encode("OpenTrade Backup v1")},k,bytes(raw.ciphertext));}catch{throw Error("Incorrect passphrase or damaged backup.");}return JSON.parse(new TextDecoder().decode(plain));}
return {encrypt,decrypt};
});
