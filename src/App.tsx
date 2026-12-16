import {lazy,Suspense} from 'react';
import Descent from './descent/Descent';
const LabApp=lazy(()=>import('./LabApp'));
export default function App(){
 const lab=new URLSearchParams(window.location.search).get('lab')==='1';
 return lab?<Suspense fallback={<div style={{background:'#05090d',height:'100svh',color:'#b7c7c7',display:'grid',placeItems:'center'}}>Loading laboratory…</div>}><LabApp/></Suspense>:<Descent/>;
}