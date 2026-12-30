(() => {
'use strict';
const el=document.getElementById('district-geo-map'), data=window.REVIEW_DATA?.coverage, geo=window.DENPASAR_OSM_DISTRICTS;
if(!el || !data || !geo || typeof L==='undefined'){if(el)el.textContent='Interactive map unavailable. The original district tables and QGIS gallery remain available below.';return;}
const n=document.getElementById('network'), group=document.getElementById('district-metric'), choice=document.getElementById('district-choice'), panel=document.getElementById('district-map-summary');
const readThreshold=()=> +document.querySelector('[data-threshold][aria-pressed="true"]').dataset.threshold;
const find=(name)=>data.find(x=>x.group===group.value&&x.network===n.value&&x.district===name&&x.scenario==='primary');
const fmt=v=>Number(v).toFixed(2)+'%';
const color=v=>v<=5?'#e8f2ee':v<=15?'#a2d5c5':v<=30?'#53ad95':'#176956';
const map=L.map(el,{scrollWheelZoom:false,attributionControl:true,minZoom:9,maxZoom:16});
map.attributionControl.setPrefix(false);
map.attributionControl.addAttribution('© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · <a href="geo/BOUNDARY_LICENSE.txt">ODbL</a>');
let selected=choice.value;
let layers=L.geoJSON(geo,{style:f=>({color:'#27574b',weight:1.7,fillOpacity:.88,fillColor:'#e8f2ee'}),onEachFeature:(f,l)=>{
 const name=f.properties.name;l.bindTooltip(name,{permanent:false,sticky:true});
 l.on('click',()=>{choice.value=name; selected=name;render();});
 l.on('add',()=>{let p=l.getElement();if(p){p.setAttribute('tabindex','0');p.setAttribute('role','button');p.setAttribute('aria-label',name);p.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choice.value=name;selected=name;render()}})}});
}}).addTo(map);
const fit=()=>map.fitBounds(layers.getBounds(),{padding:[24,24]});fit();
function addLine(dl,k,v){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;dl.append(dt,dd)}
function render(){
 const m=readThreshold(),key='within_'+m+'m_pct_total';
 layers.eachLayer(l=>{const name=l.feature.properties.name,r=find(name),v=Number(r?.[key]); l.setStyle({fillColor:Number.isFinite(v)?color(v):'#bbb',weight:name===selected?4:1.7,color:name===selected?'#102f2a':'#27574b',fillOpacity:name===selected?.96:.84});const path=l.getElement();if(path)path.setAttribute('aria-label',name+': '+(Number.isFinite(v)?fmt(v):'unavailable'));l.setTooltipContent(name+' · '+(Number.isFinite(v)?fmt(v):'unavailable'))});
 const x=find(selected);panel.replaceChildren();if(!x){panel.textContent='No matching public district aggregate.';return;}
 const h=document.createElement('h4'),v=document.createElement('p'),d=document.createElement('dl');h.textContent=selected;v.className='da-value';v.textContent=fmt(x[key]);panel.append(h,v);
 addLine(d,'Network',n.value==='strict'?'Strict baseline':'Inclusive sensitivity');addLine(d,'Distance band',m+' m');addLine(d,'Origin group',group.value==='residential'?'Residential weights':'Mapped lodging');addLine(d,'Unknown route weight',fmt(x.unknown_weight_pct));addLine(d,'Modelled origins',Number(x.modeled_origins).toLocaleString('en-US'));addLine(d,'All origins',Number(x.origins).toLocaleString('en-US'));panel.append(d);
}
choice.addEventListener('change',()=>{selected=choice.value;render()});group.addEventListener('change',render);n.addEventListener('change',render);document.querySelectorAll('[data-threshold]').forEach(b=>b.addEventListener('click',render));document.getElementById('district-fit').addEventListener('click',fit);
if('ResizeObserver' in window){new ResizeObserver(()=>{map.invalidateSize();}).observe(el)}
render();
})();
