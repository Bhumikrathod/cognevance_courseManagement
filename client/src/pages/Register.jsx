import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    async function submit(e) {
        e.preventDefault();
        // Check on the frontend first so the user gets instant feedback
        if (form.password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }
        setBusy(true);
        setError("");
        try {
            await register(form.name, form.email, form.password);
            navigate("/my-courses");
        } catch (err) {
            setError(err.message);
        }
        setBusy(false);
    }

    return (
        <form className="auth-box" onSubmit={submit}>
            <h1>Create account</h1>
            <input name="name" placeholder="Full name" value={form.name} onChange={change} required />
            <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
            <input name="password" type="password" placeholder="Password (min 6 characters)" value={form.password} onChange={change} required />
            <button className="btn" disabled={busy}>{busy ? "Creating..." : "Sign up"}</button>
            {error && <p className="error">{error}</p>}
            <p>Already have an account? <Link to="/login">Log in</Link></p>
        </form>
    );
}