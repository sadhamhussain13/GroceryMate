import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import AuthLayout from "../components/AuthLayout";
import FormInput from "../components/FormInput";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) return setError("Passwords do not match");

    setBusy(true);
    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      setDone(true);
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Set a new password">
      {done ? (
        <p className="text-green-700">Password updated. Redirecting to login…</p>
      ) : (
        <form onSubmit={onSubmit}>
          <FormInput label="New password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <FormInput label="Confirm new password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />

          {error && (
            <p className="text-sm text-red-600 mb-3">
              {error}{" "}
              {error.includes("expired") && (
                <Link to="/forgot-password" className="underline">Request a new link</Link>
              )}
            </p>
          )}

          <button disabled={busy}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-lg disabled:opacity-60">
            {busy ? "Updating…" : "Reset password"}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}