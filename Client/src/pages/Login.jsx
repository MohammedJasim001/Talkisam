import { useEffect, useState } from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { loginThunk } from "../redux/login/loginThunk";

const initialValues = {
  email: "",
  password: "",
  remember: false,
};

const validate = ({ email, password }) => {
  const errors = {};

  if (!email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  }

  return errors;
};

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error, success, accessToken, user } = useSelector(
    (state) => state.auth,
  );

  // Navigate after successful login
  useEffect(() => {
    if (success && accessToken && user) {
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("user", JSON.stringify(user));

      if (user.role?.toLowerCase() === "admin") {
        navigate("/add-user", { replace: true });
      } else {
        navigate("/chat", { replace: true });
      }
    }
  }, [success, accessToken, user, navigate]);

  const handleSubmit = async ({ email, password }) => {
    try {
      await dispatch(loginThunk({ email, password })).unwrap();
    } catch (err) {
      console.error("Login failed:", err);
    }
  };

  return (
    <main className="grid min-h-screen min-h-[100svh] bg-white text-slate-800">
      <section className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top_right,_#f1edff,_transparent_42%)] px-6 py-12 sm:px-10 lg:px-14">
        <div className="w-full max-w-md">
          <header className="mb-8">
            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-green-600 uppercase">
              Welcome back
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Sign in to your account
            </h2>
          </header>

          <Formik
            initialValues={initialValues}
            validate={validate}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting }) => (
              <Form noValidate className="space-y-5">
                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Email address
                  </label>

                  <Field
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email"
                    aria-describedby="email-error"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-green-500 focus:ring-4 focus:ring-green-100"
                  />

                  <ErrorMessage
                    name="email"
                    component="p"
                    id="email-error"
                    className="mt-2 text-xs font-medium text-rose-600"
                  />
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <Field
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      aria-describedby="password-error"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-green-500 focus:ring-4 focus:ring-green-100"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      aria-pressed={showPassword}
                      className="absolute inset-y-0 right-2 grid w-10 place-items-center rounded-lg text-slate-400 transition hover:text-green-700"
                    >
                      {showPassword ? (
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          fill="none"
                          className="size-5"
                        >
                          <path
                            d="m3 3 18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 5.2A10.7 10.7 0 0 1 12 5c5.2 0 8.5 5.2 8.5 7s-1.1 3.2-2.8 4.7M6.2 6.3C3.9 7.7 2.5 10.5 2.5 12c0 1.8 3.3 7 9.5 7 1.1 0 2.1-.2 3-.5"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                          />
                        </svg>
                      ) : (
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          fill="none"
                          className="size-5"
                        >
                          <path
                            d="M2.5 12s3.3-7 9.5-7 9.5 7 9.5 7-3.3 7-9.5 7-9.5-7-9.5-7Z"
                            stroke="currentColor"
                            strokeWidth="1.7"
                          />
                          <circle
                            cx="12"
                            cy="12"
                            r="2.5"
                            stroke="currentColor"
                            strokeWidth="1.7"
                          />
                        </svg>
                      )}
                    </button>
                  </div>

                  <ErrorMessage
                    name="password"
                    component="p"
                    id="password-error"
                    className="mt-2 text-xs font-medium text-rose-600"
                  />
                </div>

                {/* Login error */}
                {error && (
                  <p
                    role="alert"
                    className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700"
                  >
                    {typeof error === "string"
                      ? error
                      : error.message || "Login failed. Please try again."}
                  </p>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isSubmitting || loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-700 to-green-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-700/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? "Signing in..." : "Sign in"}

                  <span aria-hidden="true" className="text-lg leading-none">
                    →
                  </span>
                </button>
              </Form>
            )}
          </Formik>
        </div>
      </section>
    </main>
  );
};

export default Login;
