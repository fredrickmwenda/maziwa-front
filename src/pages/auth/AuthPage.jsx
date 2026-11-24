import { useState } from "react";
import { api, setDairy, setToken } from "@/api";
import { useForm } from "@/hooks";
import { Button, Card, Message } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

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
  const titles = { login: "Log in", signup: "Start a dairy (free trial)", join: "Join a dairy as a farmer", forgot: "Reset password by SMS" };
  return (
    <Card>
      <h2>Maziwa Cloud</h2>
      <p className="hint">{titles[mode]}</p>
      <form onSubmit={submit}>
        {mode === "login" && (<>
          <label>Username (farmers: phone)<input required onChange={set("username")} /></label>
          <label>Password<input required type="password" onChange={set("password")} /></label>
        </>)}
        {mode === "signup" && (<>
          <label>Dairy / cooperative name<input required onChange={set("org_name")} /></label>
          <label>Contact phone<input onChange={set("phone")} /></label>
          <label>Your full name<input onChange={set("full_name")} /></label>
          <label>Username<input required onChange={set("username")} /></label>
          <label>Password (8+ characters, not common). Reuse your existing one if you already have an account.<input required minLength={8} type="password" onChange={set("password")} /></label>
        </>)}
        {mode === "join" && (<>
          <label>Dairy code (ask your dairy)<input required onChange={set("org")} /></label>
          <label>Full name<input required onChange={set("full_name")} /></label>
          <label>Phone (07...)<input required onChange={set("phone")} /></label>
          <label>National ID<input onChange={set("national_id")} /></label>
          <label>Village<input onChange={set("village")} /></label>
          <label>Password (8+ characters). If this phone already has an account, enter its password.<input required type="password" minLength={8} onChange={set("password")} /></label>
        </>)}
        {mode === "forgot" && (<>
          <label>Username (farmers: phone)<input required onChange={set("username")} /></label>
          {step === 2 && (<>
            <label>6-digit code from SMS<input required inputMode="numeric" onChange={set("code")} /></label>
            <label>New password (8+ characters)<input required minLength={8} type="password" onChange={set("new_password")} /></label>
          </>)}
        </>)}
        <Button>{mode === "login" ? "Log in" : mode === "signup" ? "Create dairy" : mode === "join" ? "Register" : step === 1 ? "Send me a code" : "Set new password"}</Button>
      </form>
      <Message m={m} />
      {mode !== "login" ? <Button variant="alt" onClick={() => go("login")}>Back to log in</Button> : (<>
        <Button variant="alt" onClick={() => go("signup")}>Start a dairy</Button>{" "}
        <Button variant="alt" onClick={() => go("join")}>I am a farmer</Button>{" "}
        <Button variant="alt" onClick={() => go("forgot")}>Forgot password</Button>
      </>)}
    </Card>
  );
}
