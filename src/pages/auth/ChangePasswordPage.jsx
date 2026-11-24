import { useState } from "react";
import { api } from "@/api";
import { useForm } from "@/hooks";
import { Button, Card, Message } from "@/components/ui";

export default function ChangePasswordPage({ forced, onDone, onCancel }) {
  const [f, set] = useForm(); const [m, setM] = useState();
  const submit = async (e) => {
    e.preventDefault();
    try { await api("password/change/", "POST", f); onDone(); } catch (er) { setM({ err: 1, text: er.message }); }
  };
  return (
    <Card>
      <h2>{forced ? "Set a new password" : "Change password"}</h2>
      {forced && <p className="hint">You are using a temporary password. Choose your own to continue.</p>}
      <form onSubmit={submit}>
        <label>Current password<input required type="password" onChange={set("old_password")} /></label>
        <label>New password (8+ characters)<input required minLength={8} type="password" onChange={set("new_password")} /></label>
        <Button>Save password</Button>
      </form>
      <Message m={m} />
      {!forced && <Button variant="alt" onClick={onCancel}>Cancel</Button>}
    </Card>
  );
}
