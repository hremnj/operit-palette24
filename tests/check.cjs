const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const data = require('../dist/palettes.json');
const {COLOR_FIELDS, withPalette} = require('../dist/appearance');
assert.equal(data.length, 24); assert.equal(new Set(data.map(p=>p.id)).size,24);
assert.equal(new Set(data.map(p=>p.name)).size,24); assert.equal(new Set(data.map(p=>p.groupId)).size,12);
assert.equal(data.filter(p=>p.mode==='light').length,12); assert.equal(data.filter(p=>p.mode==='dark').length,12);
for(const p of data){
 assert.deepEqual(Object.keys(p.colors).sort(),[...COLOR_FIELDS].sort());
 assert.equal(p.palette.length,5); assert(p.palette.every(c=>/^#[0-9A-F]{6}$/.test(c)));
 const original={fontScale:1.17,avatarShape:'circle',showModelName:true,chatContentHorizontalPadding:23};
 const result=withPalette(original,p); for(const [k,v]of Object.entries(original))assert.deepEqual(result[k],v);
}
let hostCalls=0; global.Tools={SoftwareSettings:{exec:()=>{hostCalls++;throw new Error('Unexpected automatic host call');}}};
const state = new Map(), refs = new Map();
const ctx={UI:new Proxy({}, {get:(_,type)=>(props,children)=>({type,props,children:children===undefined?[]:(Array.isArray(children)?children:[children])})}),
 useState:(key,initial)=>{if(!state.has(key))state.set(key,initial);return [state.get(key),v=>state.set(key,v)]},
 useRef:(key,initial)=>{if(!refs.has(key))refs.set(key,{current:initial});return refs.get(key)},showToast:async()=>{}};
const Screen = require('../dist/screen').default;
function walk(node,result=[]){result.push(node);for(const c of node.children||[])walk(c,result);return result;}
let nodes=walk(Screen(ctx));assert.equal(nodes.filter(n=>n.type==='Card').length,12);
function luminance(hex){const rgb=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);return rgb[0]*0.2126+rgb[1]*0.7152+rgb[2]*0.0722;}
function assertButtonContrast(button){const a=luminance(button.props.containerColor),b=luminance(button.props.contentColor);assert((Math.max(a,b)+0.05)/(Math.min(a,b)+0.05)>=4.5,'Button label contrast: '+button.props.key);}
for(const p of data){const picker=nodes.find(n=>n.props?.key==='pick_'+p.id);assert(picker);assertButtonContrast(picker);picker.props.onClick();nodes=walk(Screen(ctx));assert.equal(nodes.find(n=>n.props?.key==='apply-palette').props.text,'应用「'+p.name+'」');assertButtonContrast(nodes.find(n=>n.props?.key==='apply-palette'));}
assert.equal(hostCalls,0,'render/selection must not apply a theme');
const registrations=[];global.ToolPkg=new Proxy({}, {get:(_,name)=>value=>registrations.push({name,value})});
assert.equal(require('../dist/main').registerToolPkg(),true);assert.equal(registrations.length,2);
assert(registrations.every(r=>['registerToolboxUiModule','registerUiRoute','registerNavigationEntry'].includes(r.name)));
assert.equal(hostCalls,0);
const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json')));
assert.equal(manifest.api_version,'2.0.1');assert.deepEqual(manifest.supported_platforms,['android']);assert.deepEqual(manifest.subpackages,[]);
assert(!JSON.stringify(data).match(/originalActiveThemeId|theme_config_|\/sdcard|fontScale|original-theme/));
console.log('PASS: 24 palettes, 12 groups, pure-color merges, 24 preview selections, no automatic host calls, registration and manifest');
