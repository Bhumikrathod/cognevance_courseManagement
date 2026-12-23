import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: "", password: "" });
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    // Updates one field of the form
    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    async function submit(e) {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
            const loggedIn = await login(form.email, form.password);
            navigate(loggedIn.role === "admin" ? "/admin" : "/my-courses");
        } catch (err) {
            setError(err.message);
        }
        setBusy(false);
    }

    return (
        <form className="auth-box" onSubmit={submit}>
            <h1>Log in</h1>
            <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
            <input name="password" type="password" placeholder="Password" value={form.password} onChange={change} required />
            <button className="btn" disabled={busy}>{busy ? "Logging in..." : "Log in"}</button>
            {error && <p className="error">{error}</p>}
            <p>New here? <Link to="/register">Create an account</Link></p>
        </form>
    );
}