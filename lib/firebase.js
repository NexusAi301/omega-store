import {initializeApp,getApps} from 'firebase/app';
import {getAuth} from 'firebase/auth';
import {getFirestore} from 'firebase/firestore';
import {FB} from './config';
const a = getApps()[0] || initializeApp(FB);
export const auth = getAuth(a), db = getFirestore(a);
