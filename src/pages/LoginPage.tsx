import { ArrowLeft, KeyRound, LoaderCircle, Mail, ShieldCheck } from 'lucide-react'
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
    <section className="login-context">
      <div className="login-brand"><ShieldCheck size={26} /><span>Tazty Godfather</span></div>
      <div><span className="eyebrow">Owner operations</span><h1>One clear view of every Tazty system.</h1><p>Buyer, seller, rider, data stores, incidents, and revenue signals in one protected control plane.</p></div>
      <div className="security-note"><KeyRound size={20} /><div><strong>Passwordless by design</strong><p>Access is restricted to approved owner emails. Codes expire after five minutes.</p></div></div>
    </section>
    <section className="login-panel">
      <div className="login-form-wrap">
        {step === 'code' && <button className="back-button" onClick={() => { setStep('email'); setCode(''); setError('') }}><ArrowLeft size={16} />Change email</button>}
        <span className="eyebrow">Secure access</span>
        <h2>{step === 'email' ? 'Sign in to Godfather' : 'Enter your access code'}</h2>
        <p>{step === 'email' ? 'Use an approved owner or operator email.' : `We sent a 6-digit code to ${email}.`}</p>
        <form onSubmit={step === 'email' ? submitEmail : submitCode}>
          {step === 'email' ? <label>Email address<div className="input-with-icon"><Mail size={18} /><input type="email" required autoFocus autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="owner@tazty.in" /></div></label> : <label>Access code<input className="otp-input" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required autoFocus autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="000000" /></label>}
          {error && <p className="form-error">{error}</p>}
          <button className="primary-button" disabled={busy || (step === 'code' && code.length !== 6)}>{busy && <LoaderCircle className="spin" size={17} />}{step === 'email' ? 'Send access code' : 'Verify and continue'}</button>
        </form>
      </div>
    </section>
  </main>
}

