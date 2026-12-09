import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../api/client";

function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
    const [apiError, setApiError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (submitting) return;

        const found: { email?: string; password?: string } = {};
        if (!email.includes("@")) found.email = "Geçerli bir e-posta girin.";
        if (password.length < 6) found.password = "Şifre en az 6 karakter olmalı.";
        setErrors(found);
        setApiError("");

        if (Object.keys(found).length > 0) return;

        try {
            setSubmitting(true);
            await login(email.trim(), password);
            navigate("/admin");
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 401) {
                setApiError("E-posta ya da şifre hatalı.");
            } else {
                setApiError(getApiErrorMessage(err));
            }
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <>
            {apiError && (
                <p className="mesaj mesaj-hata" role="alert">
                    {apiError}
                </p>
            )}
            <form className="form" noValidate onSubmit={handleSubmit}>
                <p className="alan">
                    <label htmlFor="email">E-posta</label>
                    <input
                        type="email"
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        aria-invalid={errors.email ? true : undefined}
                    />
                    <span className="hata-metni">{errors.email}</span>
                </p>
                <p className="alan">
                    <label htmlFor="password">Şifre</label>
                    <input
                        type="password"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        aria-invalid={errors.password ? true : undefined}
                    />
                    <span className="hata-metni">{errors.password}</span>
                </p>
                <p className="form-butonlar">
                    <button type="submit" className="buton" disabled={submitting}>
                        {submitting ? "Giriş yapılıyor..." : "Giriş yap"}
                    </button>
                </p>
            </form>
            <p className="form-baglantilar">
                <Link to="/forgot-password">Şifremi unuttum</Link>
                <Link to="/register">Hesabın yok mu? Kayıt ol</Link>
            </p>
        </>
    );
}

export default LoginPage;
