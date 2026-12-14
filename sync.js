import {initializeApp} from 'firebase/app'
import {getAuth,signInAnonymously} from 'firebase/auth'
import {getFirestore,doc,getDoc,setDoc} from 'firebase/firestore'
export async function connect(config){
 const app=initializeApp(JSON.parse(config)),auth=getAuth(app)
 await auth.authStateReady()
 const user=auth.currentUser||(await signInAnonymously(auth)).user
 const ref=doc(getFirestore(app),'observers',user.uid)
 return {saved:(await getDoc(ref)).data()?.saved,write:saved=>setDoc(ref,{saved})}
}
