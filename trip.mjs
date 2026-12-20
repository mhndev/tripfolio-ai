#!/usr/bin/env node
// Optional Node 20+ command line. No package install. Only 'plan' uses a network.
import { readFileSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { pathToFileURL } from 'node:url';

const template = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
// Evaluate only the fixed, trusted local planner code. Treat trip and model input as JSON.
const script = template.split('<script id="engine">')[1].split('function skyline(')[0];
export const { Core, prague, artifactRequest, setupSteps, makeDraft, planRequest, applyPlan } =
  runInNewContext(script+'\n;({Core, prague, artifactRequest, setupSteps, makeDraft, planRequest, applyPlan})', {}, {timeout: 2000});

const marker = '<script id="trip-data" type="application/json">null</script>';
export function build(trip) {
  Core.validate(trip);
  if (!template.includes(marker)) throw Error('Use the public template to build a new trip.');
  const payload = JSON.stringify({...trip,storageId:randomUUID()}).replaceAll('<','\\u003c');
  return template.replace(marker, () => marker.replace('>null<', ()=>'>'+payload+'<'));
}
export function parse(text) {
  return JSON.parse(text.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''));
}
export async function plan(trip,base,model,key,send=fetch) {
  if(!base || !model) throw Error('Set TRIP_BASE_URL and TRIP_MODEL for your chosen endpoint.');
  const u = new URL(base);
  const local = ['127.0.0.1','localhost','[::1]'].includes(u.hostname);
  if ((u.protocol!=='https:' && !(local&&u.protocol==='http:')) || u.username || u.password || u.search || u.hash)
    throw Error('Use a clean HTTPS base URL or local loopback HTTP.');
  u.pathname = u.pathname.replace(/\/+$/,'')+'/chat/completions';
  const headers={'Content-Type':'application/json'};
  if(key) headers.Authorization='Bearer '+key;
  const response=await send(u,{
    method:'POST',headers,redirect:'error',signal:AbortSignal.timeout(240000),
    body:JSON.stringify({model,stream:false,max_tokens:6000,messages:[{role:'user',content:planRequest(trip)}]})
  });
  if(!response.ok) throw Error('Provider returned HTTP '+response.status+'. Check endpoint, model, quota and credentials.');
  const json=await response.json(), text=json.choices?.[0]?.message?.content;
  if(typeof text!=='string') throw Error('Expected a Chat Completions text response.');
  return applyPlan(trip,parse(text));
}
const usage=`node trip.mjs sample output.private.json [en|fa]
node trip.mjs check trip.private.json
node trip.mjs build trip.private.json guide.private.html
node trip.mjs prompt trip.private.json [en|fa]
node trip.mjs data-prompt trip.private.json
node trip.mjs apply trip.private.json answer.json updated.private.json
node trip.mjs plan trip.private.json proposed.private.json --send-brief`;
function save(file,value) {
  if(!file)throw Error('Choose a new output file.');
  writeFileSync(file,typeof value==='string'?value:JSON.stringify(value,null,2)+'\n',{flag:'wx',mode:0o600});
}
async function main([op,input,output,extra]) {
  if(!input||!['sample','build','check','prompt','data-prompt','apply','plan'].includes(op)) throw Error(usage);
  if(op==='sample')return save(input,prague(output));
  const trip=Core.validate(parse(readFileSync(input,'utf8')));
  if(op==='check'){
    Core.validatePlan(trip);
    return console.log('Valid timeline. Days',trip.days.length,'· Stops',trip.days.flatMap(d=>d.items).length,'· Expenses',trip.expenses.length);
  }
  if(op==='build')return save(output,build(trip));
  if(op==='prompt')return console.log(artifactRequest(trip,output));
  if(op==='data-prompt')return console.log(planRequest(trip));
  if(op==='apply')return save(extra,applyPlan(trip,parse(readFileSync(output,'utf8'))));
  if(extra!=='--send-brief')throw Error('First review the data-prompt command. To transmit that brief, explicitly add --send-brief.');
  const {TRIP_BASE_URL,TRIP_MODEL,TRIP_API_KEY}=process.env;
  save(output,await plan(trip,TRIP_BASE_URL,TRIP_MODEL,TRIP_API_KEY));
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  main(process.argv.slice(2)).catch(e=>{console.error(e instanceof SyntaxError?'Invalid JSON. Check your input or model response.':e.message);process.exitCode=1});
