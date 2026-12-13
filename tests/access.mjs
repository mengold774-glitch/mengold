import assert from 'node:assert/strict';
import { hasFullAccess, hasPaidAccess, restrictedModule, safeCount } from '../src/quiz/access.js';
const free={tier:'free'}, plus={tier:'plus',expiresAt:2000}, pro={tier:'pro',expiresAt:2000};
assert.equal(hasFullAccess(null,1000),false);
assert.equal(hasFullAccess(free,1000),false);
assert.equal(hasPaidAccess(null,1000),false);
assert.equal(hasPaidAccess(free,1000),false);
assert.equal(hasPaidAccess({tier:'free',creator:true},1000),false,'Creator is not a paid subscription');
for(const member of [plus,pro]) {
 assert.equal(hasFullAccess(member,1000),true);
 assert.equal(hasPaidAccess(member,1000),true);
 assert.equal(hasPaidAccess(member,2000),false);
 assert.equal(hasFullAccess(member,2000),false);
 assert.equal(hasFullAccess(member,2001),false);
}
assert.equal(hasFullAccess({tier:'free',creator:true},1000),true);
assert.equal(hasFullAccess({tier:'free',badges:['creator']},1000),true,'server-provided Creator badge grants access');
for(const id of ['all','soc','pol','mix','rus','culture']){
 const set={id,defaultCount:20};
 assert.equal(restrictedModule(set),true);
 for(const count of [10,20,30])assert.equal(safeCount(set,count,150,free),count);
 for(const count of [31,50,150,151])assert.equal(safeCount(set,count,151,free),20);
 assert.equal(safeCount(set,151,151,{tier:'pro',expiresAt:Date.now()+86400000}),151);
 assert.equal(safeCount(set,150,150,{creator:true}),150);
 assert.equal(safeCount(set,150,150,{tier:'pro',expiresAt:Date.now()-1}),20);
}
for(const set of [{id:'fix'},{id:'user:fixture',custom:true},{id:'blitz',fixedCount:10}]){
 assert.equal(restrictedModule(set),false);
 assert.equal(safeCount(set,50,150,free),set.fixedCount || 50);
}
console.log('PASS entitlement expiry, safe stored count, all orbit modules, practice/community exemptions');
