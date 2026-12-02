import { useState } from "react";
import { api, setDairy, setToken } from "@/api";
import { useForm } from "@/hooks";
import { Button, Logo, Message } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

function PasswordField({ label, ...props }) {
  const [show, setShow] = useState(false);
  return (
    <label>{label}
      <span className="pw">
        <input {...props} type={show ? "text" : "password"} />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>{show ? "Hide" : "Show"}</button>
      </span>
    </label>
  );
}

const MODES = [["login", "Log in"], ["signup", "Start a dairy"], ["join", "I am a farmer"]];
const TITLES = {
  login: ["Welcome back", "Log in to manage milk, payments and your feed store."],
  signup: ["Start your dairy", "Free trial, no card needed. You can add farmers in minutes."],
  join: ["Join your dairy", "Ask your dairy for its code. Your phone number is your username."],
  forgot: ["Reset your password", "We will text a 6-digit code to the phone number on your account."],
};
const SUBMIT = { login: "Log in", signup: "Create my dairy", join: "Register", forgot: "Send me a code" };

export default function AuthPage() {
  const { reload: onIn } = useAuth();
  const [mode, setMode] = useState("login");
  const [step, setStep] = useState(1);
  const [f, set] = useForm();
  const [m, setM] = useState();
  const go = (md) => { setMode(md); setStep(1); setM(null); };

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (mode === "forgot") {
        if (step === 1) { const r = await api("password/forgot/", "POST", f); setM({ text: r.detail }); setStep(2); }
        else { const r = await api("password/reset/", "POST", { username: f.username, code: f.code, new_password: f.new_password }); go("login"); setM({ text: r.detail }); }
        return;
      }
      let creds = { username: f.username, password: f.password };
      if (mode === "signup") {
        const r = await api("signup/", "POST", f);
        setDairy(r.org); creds = { username: r.username, password: f.password };
      } else if (mode === "join") {
        await api("register/", "POST", f);
        setDairy(f.org.trim().toLowerCase()); creds = { username: f.phone, password: f.password };
      } else setDairy(null);
      const t = await api("login/", "POST", creds);
      setToken(t.token); onIn();
    } catch (er) { setM({ err: 1, text: er.message }); }
  };

  const [title, subtitle] = TITLES[mode];
  const last = mode === "forgot" && step === 2 ? "Set new password" : SUBMIT[mode];
  return (
    <div className="auth">
      <aside className="auth-hero">
        <Logo size={34} />
        <h2>Run your whole dairy from one place</h2>
        <ul>
          <li>Record milk from every route and see quality at a glance</li>
          <li>Pay farmers and staff by M-Pesa, with feed and advances deducted</li>
          <li>Keep stock, sales, expenses and profit in one set of books</li>
          <li>Works on any phone, so farmers can check their own payments</li>
        </ul>
      </aside>
      <section className="auth-panel">
        <div className="auth-card">
          <div className="mobile-brand"><Logo /></div>
          {mode !== "forgot" && (
            <div className="seg" role="tablist" aria-label="Choose what to do">
              {MODES.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={mode === k} className={mode === k ? "on" : ""} onClick={() => go(k)}>{l}</button>)}
            </div>
          )}
          <h2 style={{ margin: "18px 0 2px" }}>{title}</h2>
          <p className="hint" style={{ margin: 0 }}>{subtitle}</p>
          <form onSubmit={submit}>
            {mode === "login" && (<>
              <label>Username (farmers: phone number)<input required autoFocus autoComplete="username" onChange={set("username")} /></label>
              <PasswordField label="Password" required autoComplete="current-password" onChange={set("password")} />
            </>)}
            {mode === "signup" && (<>
              <label>Dairy or cooperative name<input required autoFocus onChange={set("org_name")} /></label>
              <label>Your full name<input autoComplete="name" onChange={set("full_name")} /></label>
              <label>Contact phone<input type="tel" autoComplete="tel" onChange={set("phone")} /></label>
              <label>Choose a username<input required autoComplete="username" onChange={set("username")} /></label>
              <PasswordField label="Password (8+ characters, not common)" required minLength={8} autoComplete="new-password" onChange={set("password")} />
              <p className="hint">Already have an account on Maziwa Cloud? Use your existing username and password to start a second dairy.</p>
            </>)}
            {mode === "join" && (<>
              <label>Dairy code<input required autoFocus placeholder="from your dairy" onChange={set("org")} /></label>
              <label>Full name<input required autoComplete="name" onChange={set("full_name")} /></label>
              <label>Phone number<input required type="tel" autoComplete="tel" placeholder="0712 345 678" onChange={set("phone")} /></label>
              <label>National ID (optional)<input onChange={set("national_id")} /></label>
              <label>Village (optional)<input onChange={set("village")} /></label>
              <PasswordField label="Password (8+ characters)" required minLength={8} autoComplete="new-password" onChange={set("password")} />
            </>)}
            {mode === "forgot" && (<>
              <label>Username (farmers: phone number)<input required autoFocus onChange={set("username")} /></label>
              {step === 2 && (<>
                <label>6-digit code from the SMS<input required inputMode="numeric" autoComplete="one-time-code" onChange={set("code")} /></label>
                <PasswordField label="New password (8+ characters)" required minLength={8} autoComplete="new-password" onChange={set("new_password")} />
              </>)}
            </>)}
            <Button>{last}</Button>
          </form>
          <Message m={m} />
          {mode === "login" && <p style={{ textAlign: "center" }}><a href="#/" onClick={(e) => { e.preventDefault(); go("forgot"); }}>Forgot your password?</a></p>}
          {mode === "forgot" && <p style={{ textAlign: "center" }}><a href="#/" onClick={(e) => { e.preventDefault(); go("login"); }}>Back to log in</a></p>}
        </div>
      </section>
    </div>
  );
}
