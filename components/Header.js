'use client';
import Link from 'next/link';
import {useAuth} from './Auth';
export default function Header() {
  const {me,isDev,isOwner} = useAuth();
  return (<header>
    <Link href="/" className="logo"><i>Ω</i><span>متجر أوميغا</span></Link>
    <form action="/"><input name="q" placeholder="ابحث عن تطبيق..." aria-label="بحث"/></form>
    <nav>{me ? <>
      {isDev && <Link className="btn s" href="/upload">+ رفع</Link>}
      {isOwner && <Link className="btn" href="/owner">المالك</Link>}
      <Link className="btn s" href={`/user/${me.uid}`}>حسابي</Link></> : <Link className="btn" href="/login">دخول</Link>}</nav>
  </header>);
}
