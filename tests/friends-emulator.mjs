// Run with firebase@11.10.0 and the Firestore emulator on port 8877 using firestore.rules.
import {initializeApp} from 'firebase/app';
import * as api from 'firebase/firestore';
import assert from 'node:assert/strict';
const projectId='demo-murtime';
const users=['alice','bob','carol'].map(x=>x+Date.now());
const [a,b,c]=users;
function db(uid){
 const d=api.getFirestore(initializeApp({projectId},uid));
 api.connectFirestoreEmulator(d,'127.0.0.1',8877,{mockUserToken:{sub:uid,firebase:{sign_in_provider:'google.com'}}});
 return d;
}
const [A,B,C]=users.map(db);
const link=d=>api.doc(d,'links',a+'_'+b);
const status=d=>api.doc(d,'activity',a);
const deny=p=>assert.rejects(p,e=>e.code==='permission-denied');
const read=d=>api.getDocFromServer(status(d));
const query=(d,id)=>api.getDocs(api.query(api.collection(d,'links'),api.where('members','array-contains',id)));
api.setLogLevel('silent');
await api.setDoc(status(A),{title:'Study',at:api.serverTimestamp()});
await deny(read(B));
await api.setDoc(link(A),{members:[a,b],names:['A',''],accepted:false});
assert.equal((await query(B,b)).size,1);
await deny(query(C,a));
await deny(read(B));
const accept={names:['A','B'],accepted:true};
await deny(api.updateDoc(link(A),accept));
await api.updateDoc(link(B),accept);
assert.equal((await read(B)).data().title,'Study');
await deny(read(C));
await deny(api.getDocFromServer(api.doc(B,'users',a,'devices','abc')));
await deny(api.setDoc(status(B),{title:'x',at:api.serverTimestamp()}));
await api.deleteDoc(link(B));
await deny(read(B));
console.log('PASS');process.exit();
