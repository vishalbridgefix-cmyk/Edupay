import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import FormInput from "../../components/auth/FormInput";
import { UserPlus, Camera } from "lucide-react";
import { registerUser } from "../../store/slice/authSlice";

const roles = ["Learner", "Instructor", "Admin"];

const Register = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [role, setRole] = useState("Learner");
  const [showPassword, setShowPassword] = useState(false);

  const profileImageRef = useRef(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});

  const clearImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    profileImageRef.current = null;
    setImagePreview(null);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required.";
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = "Full name must be at least 2 characters.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required.";
    } else if (!/^\+?[0-9\s()-]{10,20}$/.test(formData.phone.trim())) {
      newErrors.phone = "Please enter a valid phone number.";
    } else if (formData.phone.replace(/\D/g, "").length < 10) {
      newErrors.phone = "Phone number must contain at least 10 digits.";
    }

    if (!formData.password) {
      newErrors.password = "Password is required.";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters.";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password.";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    if (role === "Admin") {
      newErrors.role =
        "Admin accounts can only be created through an authorized process.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));

    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: "",
      ...(name === "password" ? { confirmPassword: "" } : {}),
      ...(name === "confirmPassword" ? { confirmPassword: "" } : {}),
    }));
  };

 const handleImageChange = async (event) => {
  const file = event.target.files?.[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    clearImage();
    setErrors((prevErrors) => ({
      ...prevErrors,
      profileImage: "Please select a valid image.",
    }));
    event.target.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    clearImage();
    setErrors((prevErrors) => ({
      ...prevErrors,
      profileImage: "Image size must be less than 5MB.",
    }));
    event.target.value = "";
    return;
  }

  clearImage();
  profileImageRef.current = file;
  setImagePreview(URL.createObjectURL(file));

  setErrors((prevErrors) => ({
    ...prevErrors,
    profileImage: "",
  }));

  const imageUrl = await dispatch(uploadProfileImage(file));

  if (imageUrl) {
    setUploadedImageUrl(imageUrl);
  }
};
  const handleSubmit = (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    const registerData = new FormData();
    registerData.append("role", role.toLowerCase());
    registerData.append("fullName", formData.fullName.trim());
    registerData.append("email", formData.email.trim());
    registerData.append("phone", formData.phone.trim());
    registerData.append("password", formData.password);

    if (profileImageRef.current) {
      registerData.append("image", profileImageRef.current);
    }

    dispatch(registerUser(registerData, navigate));
  };

  return (
    <main className="min-h-screen w-full bg-[#f7f7fb]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] justify-center bg-white">
        <section className="flex w-full justify-center px-4 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
          <div className="w-full max-w-2xl">
            <div className="mb-7">
              <h2 className="text-2xl font-bold tracking-tight text-[#19182f] sm:text-3xl">
                Welcome to EduPay
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Create your account and start your learning journey.
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8 lg:p-9">
              <div className="mb-7">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <UserPlus />
                </div>

                <h3 className="text-xl font-bold text-[#19182f] sm:text-2xl">
                  Create your EduPay account
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Fill in your details to get started.
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div>
                  <label className="mb-3 block text-sm font-semibold text-gray-700">
                    Create account as
                  </label>

                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {roles.map((item) => (
                      <button
                        type="button"
                        key={item}
                        onClick={() => {
                          setRole(item);
                          setErrors((prevErrors) => ({
                            ...prevErrors,
                            role: "",
                          }));
                        }}
                        className={`rounded-xl border px-2 py-3 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                          role === item
                            ? "border-violet-500 bg-violet-50 text-violet-700 ring-2 ring-violet-100"
                            : "border-gray-200 bg-white text-gray-500 hover:border-violet-300 hover:bg-violet-50"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>

                  {errors.role && (
                    <p className="mt-2 text-xs font-medium text-red-500">
                      {errors.role}
                    </p>
                  )}
                </div>

                <div className="border-t border-gray-100" />

                <div className="flex flex-col items-center rounded-2xl bg-gradient-to-b from-violet-50 to-white px-4 py-6 text-center">
                  <label
                    htmlFor="profileImage"
                    className="group relative cursor-pointer"
                  >
                    <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-white text-violet-300 shadow-md ring-4 ring-violet-200 transition group-hover:ring-violet-400">
                      {imagePreview ? (
                        <img
                          src={imagePreview}
                          alt="Profile preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <UserPlus className="h-10 w-10" />
                      )}
                    </div>
                    <span className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-violet-600 text-white shadow transition group-hover:scale-110">
                      <Camera className="h-4 w-4" />
                    </span>
                  </label>

                  <input
                    id="profileImage"
                    name="profileImage"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />

                  <p className="mt-3 text-sm font-semibold text-[#19182f]">
                    {imagePreview ? "Change photo" : "Add profile photo"}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Optional. PNG, JPG or JPEG, max 5MB.
                  </p>
                  {errors.profileImage && (
                    <p className="mt-1 text-xs font-medium text-red-500">
                      {errors.profileImage}
                    </p>
                  )}
                </div>

                <div>
                  <h4 className="mb-4 text-sm font-bold text-[#19182f]">
                    Personal information{" "}
                  </h4>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <FormInput
                      label="Full name"
                      name="fullName"
                      type="text"
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={handleChange}
                      error={errors.fullName}
                      className="sm:col-span-2"
                    />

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
                      label="Phone number"
                      name="phone"
                      type="tel"
                      placeholder="Enter phone number"
                      value={formData.phone}
                      onChange={handleChange}
                      error={errors.phone}
                    />
                  </div>
                </div>

                <div className="border-t border-gray-100" />

                <div>
                  <h4 className="mb-4 text-sm font-bold text-[#19182f]">
                    Security information
                  </h4>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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

                    <FormInput
                      label="Confirm password"
                      name="confirmPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="Confirm password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      error={errors.confirmPassword}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-violet-600 px-5 py-4 text-sm font-bold text-white shadow-sm transition hover:bg-violet-700 focus:outline-none focus:ring-4 focus:ring-violet-200"
                >
                  Create account →
                </button>
              </form>

              <div className="mt-6 border-t border-gray-100 pt-6 text-center">
                <p className="text-sm text-gray-500">
                  Already have an account?
                  <button
                    type="button"
                    onClick={() => navigate("/")}
                    className="ml-2 font-bold text-violet-600 hover:text-violet-800"
                  >
                    Sign in
                  </button>
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Register;