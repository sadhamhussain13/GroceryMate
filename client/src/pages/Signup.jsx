import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";
import FormInput from "../components/FormInput";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) return setError("Passwords do not match");

    setBusy(true);
    try {
      await signup({ name: form.name, email: form.email, password: form.password });
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Plan your monthly groceries in minutes">
      <form onSubmit={onSubmit}>
        <FormInput label="Name" name="name" value={form.name} onChange={onChange} required />
        <FormInput label="Email" type="email" name="email" value={form.email} onChange={onChange} required />
        <FormInput label="Password" type="password" name="password" value={form.password} onChange={onChange} required />
        <FormInput label="Confirm password" type="password" name="confirm" value={form.confirm} onChange={onChange} required />
        <p className="text-xs text-gray-500 -mt-2 mb-4">At least 8 characters, with a letter and a number.</p>

        {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

        <button disabled={busy}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-lg disabled:opacity-60">
          {busy ? "Creating account…" : "Sign up"}
        </button>
      </form>
      <p className="text-sm text-gray-600 text-center mt-5">
        Already have an account? <Link to="/login" className="text-green-700 font-medium">Log in</Link>
      </p>
    </AuthLayout>
  );
}