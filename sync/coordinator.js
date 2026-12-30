'use strict';
// Transport-independent staging code. Not loaded by the production app.
const Merge=typeof module==='object'&&module.exports?require('./merge.js'):globalThis.MusicLabMerge;
class MusicLabSyncCoordinator{
 constructor({account,store,transport,readLocal,applyLocal,validate}){if(!account)throw Error('Account required');Object.assign(this,{account,store,transport,readLocal,applyLocal,validate});this.busy=false}
 async run({consent=false,resolutions={},review=null}={}){
  if(this.busy)return {status:'busy'};this.busy=true;
  try{
   const state=this.store.read(this.account);
   if(!state&&!consent)return {status:'consent-required'};
   for(let retry=0;retry<3;retry++){
    const local=Merge.project(this.readLocal()),remote=await this.transport.read();
    if(!remote||!Number.isSafeInteger(remote.revision)||remote.revision<0||((remote.document===null)!==(remote.revision===0)))throw Error('Invalid remote envelope');
    if(state&&remote.revision<state.revision)return {status:'server-reset'};
    if(remote.document!==null&&!this.validate(remote.document))throw Error('Invalid remote document');
    const hasChoices=Object.keys(resolutions).length>0;
    if(hasChoices&&(!review||review.revision!==remote.revision||!Merge.equal(review.local,local)||!Merge.equal(review.base,state?.base||{})))return {status:'review-changed'};
    const result=remote.document===null?{document:local,conflicts:[]}:Merge.merge(state?.base||{},local,remote.document,resolutions);
    if(result.conflicts.length)return {status:'conflict',...result,review:{revision:remote.revision,local,base:state?.base||{}}};
    if(!this.validate(result.document))throw Error('Invalid merged document');
    let revision=remote.revision;
    if(!Merge.equal(result.document,remote.document)){
     try{const ack=await this.transport.write(remote.revision,result.document);if(!Number.isSafeInteger(ack.revision)||ack.revision!==remote.revision+1)throw Error('Invalid acknowledgement');revision=ack.revision}
     catch(e){if(e.code==='40001')continue;throw e}
    }
    // Keep edits made while the request was in flight; they remain pending for the next pass.
    const fresh=Merge.project(this.readLocal()),rebased=Merge.merge(local,fresh,result.document);
    if(rebased.conflicts.length)return {status:'local-changed',conflicts:rebased.conflicts};
    if(!this.validate(rebased.document))throw Error('Invalid rebased document');
    if(!this.applyLocal(rebased.document))return {status:'local-save-failed'};
    // Advance the baseline only after durable local application succeeds.
    this.store.write(this.account,{revision,base:result.document});
    return {status:Merge.equal(rebased.document,result.document)?'synced':'pending',revision};
   }
   return {status:'retry-needed'};
  }catch(e){return {status:'error',code:typeof e.code==='string'?e.code:'sync-unavailable'}}
  finally{this.busy=false}
 }
}
if(typeof module==='object'&&module.exports)module.exports=MusicLabSyncCoordinator;
