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
    if(!Number.isSafeInteger(count)||count<1||!Number.isSafeInteger(minutes)||minutes<count||minutes>99*count)continue;
    const [m,n]=result[day]||[0,0];
    result[day]=[m+minutes,n+count];
   }
  }
  return result;
 }
 async function connect(config,client){
  const base='https://www.gstatic.com/firebasejs/11.10.0/';
  const [core,authApi,dbApi]=await Promise.all(['app','auth','firestore'].map(name=>import(base+'firebase-'+name+'.js')));
  const app=core.initializeApp(config);
  const auth=authApi.getAuth(app),db=dbApi.getFirestore(app);
  let stop,unsubscribe,generation=0;
  function detach(){
   generation++;
   unsubscribe?.();unsubscribe=null;
   stop?.();stop=null;
   client.replace([]);
  }
  let explicit=false;
  authApi.onAuthStateChanged(auth,async user=>{
   detach();
   if(!user){client.state('signedOut');return}
   const id=generation;
   const state=k=>{if(id===generation)client.state(k,user.email)};
   const byUser=explicit;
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
    client.state('wrongProfile',user.email);
    return;
   }
   const devices=dbApi.collection(db,'users',user.uid,'devices');
   const doc=dbApi.doc(devices,source);
   const fail=error=>state(error.code==='permission-denied'?'cloudBlocked':'syncError');
   const push=()=>{
    if(id!==generation)return;
    const history=client.local(user.uid);
    if(!history)return;
    state('syncing');
    dbApi.setDoc(doc,{days:encode(history)}).catch(fail);
   };
   stop=client.listen(push);
   push();
   unsubscribe=dbApi.onSnapshot(devices,{includeMetadataChanges:true},snapshot=>{
    if(id!==generation)return;
    if(!snapshot.metadata.fromCache){
     client.replace(snapshot.docs.filter(d=>d.id!==source).map(d=>d.data().days));
     state(snapshot.metadata.hasPendingWrites?'syncing':'synced');
    }else state('syncing');
   },fail);
  });
  return async ()=>{
   if(auth.currentUser)return authApi.signOut(auth);
   explicit=true;
   try{
    await authApi.signInWithPopup(auth,new authApi.GoogleAuthProvider());
   }catch(error){explicit=false;throw error}
  };
 }
 return {connect,merge,encode};
})();
