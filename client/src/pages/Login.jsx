import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";
import FormInput from "../components/FormInput";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(form);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to your grocery planner">
      <form onSubmit={onSubmit}>
        <FormInput label="Email" type="email" name="email" value={form.email} onChange={onChange} required />
        <FormInput label="Password" type="password" name="password" value={form.password} onChange={onChange} required />

        <div className="text-right -mt-2 mb-4">
          <Link to="/forgot-password" className="text-sm text-green-700">Forgot password?</Link>
        </div>

        {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

        <button disabled={busy}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-lg disabled:opacity-60">
          {busy ? "Logging in…" : "Log in"}
        </button>
      </form>
      <p className="text-sm text-gray-600 text-center mt-5">
        New here? <Link to="/signup" className="text-green-700 font-medium">Create an account</Link>
      </p>
    </AuthLayout>
  );
}