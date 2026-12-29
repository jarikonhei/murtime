// Each installation owns one document. Never upload a merged account total.
const studyCloud=(()=>{
 function encode(history){
  return Object.fromEntries(Object.entries(history).map(([day,[minutes,count]])=>[day,{minutes,count}]));
 }
 function merge(local,others){
  const result={...local};
  for(const days of others){
   for(const [day,row] of Object.entries(days||{})){
    if(!/^\d{4}-\d\d-\d\d$/.test(day)||!row)continue;
    const {minutes,count}=row;
    if(!Number.isSafeInteger(count)||count<1||!Number.isSafeInteger(minutes)||minutes<count||minutes>525600*count)continue;
    const [m,n]=result[day]||[0,0];
    result[day]=[m+minutes,n+count];
   }
  }
  return result;
 }
 async function connect(config,client){
  const base='https://www.gstatic.com/firebasejs/11.10.0/';
  const native=window.MurtimeNative;
  const [core,authApi,dbApi]=native?.firebase||await Promise.all(['app','auth','firestore'].map(name=>import(base+'firebase-'+name+'.js')));
  const app=core.initializeApp(config);
  // Avoid buffered streaming responses on WebKit and mobile networks.
  const auth=native?authApi.initializeAuth(app,{persistence:authApi.indexedDBLocalPersistence}):authApi.getAuth(app);
  const db=dbApi.initializeFirestore(app,{experimentalForceLongPolling:true});
  let stop,unsubscribe,generation=0;
  function detach(clear){
   generation++;
   client.friends(null);
   unsubscribe?.();unsubscribe=null;
   stop?.();stop=null;
   if(clear)client.replace([]);
  }
  let explicit=false;
  async function attach(user,retry=false){
   detach(!retry);
   if(!user){client.state('signedOut');return}
   const id=generation;
   const state=k=>{if(id===generation)client.state(k,user.email,user.uid)};
   const byUser=retry||explicit;
   explicit=false;
   state('syncing');
   // Refuse to upload into an open test database. Only probe a fixed dummy path.
   if(config.projectId){
    try{
     const root='https://firestore.googleapis.com/v1/projects/'+config.projectId+'/databases/(default)/documents';
     const check=await fetch(root+'/users/murtime-setup-check/devices/permission-check?mask.fieldPaths=ready',{credentials:'omit',cache:'no-store'});
     const status=await check.json();
     if(check.status!==403||status.error?.status!=='PERMISSION_DENIED'||
        status.error.details?.some(detail=>detail.reason)){
      state('cloudBlocked');return;
     }
    }catch{state('syncError');return}
    if(id!==generation)return;
   }
   const source=client.source(user.uid,byUser);
   if(!source){
    // A restored Google session may still need consent to upload local history.
    // Keep requests available without importing guest progress.
    if(source==='')client.friends({api:dbApi,db,uid:user.uid});
    state(source===''?'confirmSync':'wrongProfile');
    return;
   }
   client.friends({api:dbApi,db,uid:user.uid});
   const devices=dbApi.collection(db,'users',user.uid,'devices');
   const doc=dbApi.doc(devices,source);
   // Firestore can return maps in a different key order.
   const fingerprint=data=>JSON.stringify(data,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)
    ?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
   let ready=false,failed=false,lastSent='',confirmed='',others='';
   const fail=error=>{
    if(id!==generation)return;
    failed=true;
    state(error.code==='permission-denied'?'cloudBlocked':'syncError');
   };
   const push=()=>{
    if(id!==generation||failed||!ready)return;
    const days=client.local(user.uid);
    if(!days)return;
    const key=fingerprint(days);
    if(key===lastSent)return;
    lastSent=key;
    state('syncing');
    dbApi.setDoc(doc,{days}).then(()=>{
     if(id!==generation||failed||key!==lastSent)return;
     confirmed=key;
     state('synced');
    },fail);
   };
   stop=client.listen(push);
   unsubscribe=dbApi.onSnapshot(devices,{includeMetadataChanges:true},snapshot=>{
    if(id!==generation||failed)return;
    if(snapshot.metadata.fromCache||snapshot.metadata.hasPendingWrites){state('syncing');return}
    const self=snapshot.docs.find(d=>d.id===source);
    const remote=snapshot.docs.filter(d=>d.id!==source).map(d=>d.data().days);
    const signature=JSON.stringify(remote);
    if(signature!==others){others=signature;client.replace(remote,user.uid)}
    if(!ready){
     const saved=self?.data().days;
     client.restore(saved);
     if(saved)lastSent=confirmed=fingerprint(saved);
     ready=true;
     push();
    }
    if(self&&confirmed&&confirmed===lastSent)state('synced');
   },fail);
  }
  authApi.onAuthStateChanged(auth,user=>attach(user));
  const action=async ()=>{
   if(auth.currentUser){
    await authApi.signOut(auth);
    await native?.signOut();
    return;
   }
   explicit=true;
   try{
    if(native){
     const {idToken}=await native.google();
     await authApi.signInWithCredential(auth,authApi.GoogleAuthProvider.credential(idToken));
    }else await authApi.signInWithPopup(auth,new authApi.GoogleAuthProvider());
   }catch(error){explicit=false;throw error}
  };
  // Reauthenticate the signed-in UID so choosing a different account cannot switch the planner.
  action.authorizeTasks=async uid=>{
   const user=auth.currentUser;
   if(!user||user.uid!==uid)throw Object.assign(new Error(),{code:'auth/user-mismatch'});
   const scope='https://www.googleapis.com/auth/tasks';
   let result,token;
   if(native){
    const login=await native.google(scope);
    result=await authApi.reauthenticateWithCredential(user,authApi.GoogleAuthProvider.credential(login.idToken));
    token=login.accessToken?.token;
   }else{
    const provider=new authApi.GoogleAuthProvider();
    provider.addScope(scope);
    provider.setCustomParameters({login_hint:user.email});
    result=await authApi.reauthenticateWithPopup(user,provider);
    token=authApi.GoogleAuthProvider.credentialFromResult(result)?.accessToken;
   }
   if(auth.currentUser?.uid!==uid||result.user.uid!==uid)throw Object.assign(new Error(),{code:'auth/user-mismatch'});
   if(!token)throw Object.assign(new Error(),{gt:'gtDenied'});
   return token;
  };
  action.retry=()=>auth.currentUser&&attach(auth.currentUser,true);
  return action;
 }
 return {connect,merge,encode};
})();
