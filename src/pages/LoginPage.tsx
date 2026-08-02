import { Activity, ArrowLeft, Database, KeyRound, LoaderCircle, LockKeyhole, Mail, Server, ShieldCheck, TerminalSquare } from 'lucide-react'
import { FormEvent, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../auth'

export function LoginPage() {
  const { signIn } = useAuth()
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submitEmail(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError('')
    try { await api.requestOtp(email); setStep('code') } catch (err) { setError(err instanceof Error ? err.message : 'Unable to send code') } finally { setBusy(false) }
  }
  async function submitCode(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError('')
    try { await signIn(email, code) } catch (err) { setError(err instanceof Error ? err.message : 'Access code was not accepted') } finally { setBusy(false) }
  }

  return <main className="login-page">
    <header className="login-topbar">
      <div className="login-brand"><ShieldCheck size={21} /><span>TAZTY</span><strong>GODFATHER</strong></div>
      <div className="login-system-state"><span className="pulse-dot" />CONTROL PLANE AVAILABLE</div>
    </header>
    <section className="login-console">
      <div className="login-form-wrap">
        {step === 'code' && <button className="back-button" onClick={() => { setStep('email'); setCode(''); setError('') }}><ArrowLeft size={16} />Change email</button>}
        <div className="login-command"><TerminalSquare size={14} /> godfather auth/session --verify</div>
        <span className="eyebrow">Restricted operator access</span>
        <h1>{step === 'email' ? 'Enter the control room.' : 'Verify your access code.'}</h1>
        <p>{step === 'email' ? 'Use an approved owner or operator identity. There are no passwords in this system.' : `A single-use code was sent to ${email}.`}</p>
        <form onSubmit={step === 'email' ? submitEmail : submitCode}>
          {step === 'email' ? <label>Email address<div className="input-with-icon"><Mail size={18} /><input type="email" required autoFocus autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="owner@tazty.in" /></div></label> : <label>Access code<input className="otp-input" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required autoFocus autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="000000" /></label>}
          {error && <p className="form-error">{error}</p>}
          <button className="primary-button login-submit" disabled={busy || (step === 'code' && code.length !== 6)}>{busy && <LoaderCircle className="spin" size={17} />}{step === 'email' ? 'SEND ACCESS CODE' : 'VERIFY AND ENTER'}<span aria-hidden="true">-&gt;</span></button>
        </form>
        <div className="access-facts"><span><LockKeyhole size={14}/>OTP expires in 5 minutes</span><span><KeyRound size={14}/>Approved identities only</span></div>
      </div>
    </section>
    <aside className="login-context">
      <div className="login-context-head"><span>OWNER OPERATIONS / PRODUCTION</span><strong>Security, business and infrastructure command in one protected workspace.</strong></div>
      <div className="login-systems">
        <article><Activity/><span>BUYER / SELLER / RIDER</span><strong>APPLICATION CONTROL</strong></article>
        <article><Server/><span>KVM8 / SWARM / SERVICES</span><strong>INFRASTRUCTURE COMMAND</strong></article>
        <article><Database/><span>POSTGRES / REDIS / BACKUPS</span><strong>DATA PLANE OVERSIGHT</strong></article>
      </div>
      <div className="security-note"><ShieldCheck size={18}/><div><strong>Every access attempt is recorded.</strong><p>IP address, browser identity, session history, operator action and risk signals are retained in the security ledger.</p></div></div>
    </aside>
  </main>
}
