import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { loginUser } from "../../store/slice/authSlice";
import FormInput from "../../components/auth/FormInput";

export default function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState("");

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!formData.password) {
      newErrors.password = "Password is required.";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  function handleSubmit(event) {
    event.preventDefault();
    setApiError("");

    if (!validateForm()) return;

    const loginData = {
      email: formData.email.trim(),
      password: formData.password,
    };

    dispatch(loginUser(loginData, navigate));
  }

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));

    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: "",
    }));
  };

  return (
    <main className="min-h-screen w-full bg-[#f7f7fb]">
      <div className="mx-auto flex h-full w-full max-w-[1600px] justify-center bg-white">
        <section className="flex min-h-screen w-full items-center justify-center px-4 py-6 sm:px-8 sm:py-8 lg:px-12 lg:py-6">
          <div className="w-full max-w-xl">
            <h2 className="text-2xl font-bold text-[#19182f] sm:text-3xl">
              Welcome to EduPay
            </h2>

            <p className="mt-1.5 text-sm text-gray-500">
              Sign in or create your account to continue.
            </p>

            <div className="mt-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:mt-6 sm:p-7">
              <div>
                <h3 className="text-xl font-bold text-[#19182f]">
                  Good to see you again
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Use your EduPay account details to sign in.
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                noValidate
                className="mt-7 space-y-4"
              >
                <FormInput
                  label="Email address"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  error={errors.email}
                />

                <FormInput
                  label="Password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create password"
                  value={formData.password}
                  onChange={handleChange}
                  error={errors.password}
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-xs font-bold text-violet-600"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  }
                />

                <div className="flex items-center justify-between gap-3 text-xs text-gray-500">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      name="rememberMe"
                      className="h-4 w-4 rounded border-gray-300 accent-violet-600"
                    />
                    Remember me
                  </label>

                  <button
                    type="button"
                    className="font-semibold text-violet-600 hover:text-violet-800"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-violet-600 px-5 py-4 text-sm font-bold text-white transition hover:bg-violet-700 focus:outline-none focus:ring-4 focus:ring-violet-200"
                >
                  Sign in →
                </button>
                {apiError && (
                  <p className="text-sm text-red-500">{apiError}</p>
                )}
              </form>

              <p className="mt-6 text-sm text-gray-500">
                New to EduPay?
                <button
                  type="button"
                  onClick={() => navigate("/register")}
                  className="ml-2 font-bold text-violet-600 hover:text-violet-800"
                >
                  Create an account
                </button>
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
