// Experimental local humanitarian coordination. Synthetic identifiers only.
export function initialState(){return {people:{},requests:{},eventIds:[]}}

export function applyEvent(state,event){
 const fail=(m)=>{throw new Error(m)};
 const id=(v)=>typeof v==="string"&&/^[A-Z0-9-]{1,40}$/.test(v);
 if(!event||!id(event.id)||state.eventIds.includes(event.id))fail("invalid or duplicate event ID");
 const p=event.payload||{};
 const next={people:{...state.people},requests:{...state.requests},eventIds:[...state.eventIds,event.id]};
 if(event.kind==="person"){
   if(!id(p.personId)||Object.hasOwn(next.people,p.personId)||!["farmer","worker","technician","volunteer","aid-team"].includes(p.role))fail("invalid person");
   next.people[p.personId]={role:p.role,available:true};
 }else if(event.kind==="request"){
   if(!id(p.requestId)||Object.hasOwn(next.requests,p.requestId)||!["food","water","medical","shelter","agricultural-support"].includes(p.need)||!["SV","PE","DO","PA"].includes(p.country)||!["routine","urgent"].includes(p.priority))fail("invalid request");
   next.requests[p.requestId]={country:p.country,need:p.need,priority:p.priority,status:"open",assigned:null};
 }else if(event.kind==="assign"){
   const r=next.requests[p.requestId];const person=next.people[p.personId];
   if(!id(p.requestId)||!id(p.personId)||!r||r.status!=="open"||!person||!person.available||!["technician","volunteer","aid-team"].includes(person.role))fail("assignment not allowed");
   next.requests[p.requestId]={...r,status:"assigned",assigned:p.personId};
   next.people[p.personId]={...person,available:false};
 }else if(event.kind==="complete"||event.kind==="release"){
   const r=next.requests[p.requestId];
   if(!id(p.requestId)||!r||r.status!=="assigned"||r.assigned!==p.personId)fail("invalid transition");
   next.requests[p.requestId]={...r,status:event.kind==="complete"?"completed":"open",assigned:event.kind==="complete"?r.assigned:null};
   next.people[p.personId]={...next.people[p.personId],available:true};
 }else fail("unsupported event");
 return next;
}
