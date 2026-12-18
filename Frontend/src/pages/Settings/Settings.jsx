import { useEffect, useRef, useState } from "react";
import {
  Camera,
  CalendarDays,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Save,
  Shield,
  User,
  VenusAndMars,
  X,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

import api from "../../service/api";
import { authSuccess } from "../../store/slice/authSlice";

const emptyProfile = {
  fullName: "",
  email: "",
  phone: "",
  age: "",
  gender: "other",
  address: "",
  role: "learner",
  profileImage: "",
  createdAt: "",
};

function Settings() {
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state?.auth || {});
  const imageInputRef = useRef(null);

  const [profile, setProfile] = useState(emptyProfile);
  const [imagePreview, setImagePreview] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [originalProfile, setOriginalProfile] = useState(emptyProfile);

  useEffect(() => {
    let ignore = false;

    const loadProfile = async () => {
      setLoading(true);

      try {
        const response = await api.get("/users/getProfile");
        const profileData = response?.data?.user;

        if (!ignore && profileData) {
          const loadedProfile = {
            ...emptyProfile,
            ...profileData,
            age: profileData?.age ?? "",
          };
          setProfile(loadedProfile);
          setOriginalProfile(loadedProfile);
          setImagePreview(profileData?.profileImage || "");
        }
      } catch (error) {
        toast.error(
          error?.response?.data?.message || "Unable to load your profile.",
        );
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadProfile();
    return () => {
      ignore = true;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event?.target || {};
    setProfile((current) => ({ ...current, [name]: value }));
  };

  const handleImageChange = (event) => {
    const file = event?.target?.files?.[0];

    if (!file) {
      return;
    }

    if (!file?.type?.startsWith("image/")) {
      toast.error("Please select a valid image.");
      if (event?.target) event.target.value = "";
      return;
    }

    if (file?.size > 5 * 1024 * 1024) {
      toast.error("Profile image must be less than 5MB.");
      if (event?.target) event.target.value = "";
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (event) => {
    event?.preventDefault?.();

    if (!profile?.fullName?.trim() || profile?.fullName?.trim().length < 2) {
      toast.error("Full name must be at least 2 characters.");
      return;
    }

    if (!/^[0-9]{10}$/.test(profile?.phone || "")) {
      toast.error("Phone number must contain 10 digits.");
      return;
    }

    setSaving(true);

    try {
      let profileImage = profile?.profileImage || "";

      if (selectedImage) {
        const formData = new FormData();
        formData.append("image", selectedImage);
        const imageResponse = await api.post("/upload/image", formData);
        profileImage =
          imageResponse?.data?.data?.imageUrl || profileImage;
      }

      const payload = {
        fullName: profile?.fullName?.trim(),
        phone: profile?.phone?.trim(),
        age:
          profile?.age === "" || profile?.age === null
            ? undefined
            : Number(profile?.age),
        gender: profile?.gender || "other",
        address: profile?.address?.trim() || "",
        ...(profileImage ? { profileImage } : {}),
      };

      const response = await api.patch("/users/updateProfile", payload);
      const updatedProfile = response?.data?.user;

      if (updatedProfile) {
        const savedProfile = {
          ...emptyProfile,
          ...updatedProfile,
          age: updatedProfile?.age ?? "",
        };
        setProfile(savedProfile);
        setOriginalProfile(savedProfile);
        setImagePreview(updatedProfile?.profileImage || "");
        setSelectedImage(null);
        setIsEditing(false);

        const updatedUser = {
          ...(user || {}),
          ...(updatedProfile || {}),
          name: updatedProfile?.fullName,
        };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        dispatch(authSuccess({ user: updatedUser, token }));
      }

      toast.success(response?.data?.message || "Profile updated successfully.");
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Unable to update your profile.",
      );
    } finally {
      setSaving(false);
    }
  };

  const initials =
    profile?.fullName
      ?.split(" ")
      .filter(Boolean)
      .map((name) => name?.[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  const createdAt = profile?.createdAt ? new Date(profile.createdAt) : null;
  const formattedCreatedAt =
    createdAt && !Number.isNaN(createdAt?.getTime())
      ? new Intl.DateTimeFormat(undefined, {
          dateStyle: "medium",
        }).format(createdAt)
      : "-";

  const handleCancelEdit = () => {
    setProfile(originalProfile || emptyProfile);
    setImagePreview(originalProfile?.profileImage || "");
    setSelectedImage(null);
    setIsEditing(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-xl border border-gray-200 bg-white text-sm text-gray-500">
        Loading profile...
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid w-full grid-cols-1 gap-4 pb-6 xl:grid-cols-[320px_minmax(0,1fr)]"
    >
      <aside className="h-fit rounded-xl border border-gray-200 bg-white px-6  py-7 text-center">
        <div className="relative mx-auto h-35 w-35 max-w-full sm:h-44 sm:w-44">
          <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-4 border-violet-100 bg-violet-50 text-xl font-bold text-violet-600">
            {imagePreview ? (
              <img
                src={imagePreview}
                alt={profile?.fullName || "Profile"}
                className="h-full w-full object-cover"
              />
            ) : (
              initials
            )}
          </div>
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            disabled={!isEditing}
            className="absolute bottom-0 right-0 flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-violet-600 text-white shadow-sm"
            aria-label="Change profile image"
          >
            <Camera size={18}/>
          </button>
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />
        </div>

        <h2 className="mt-4 text-sm font-bold text-[#30313a]">
          {profile?.fullName || "Learner"}
        </h2>
        <p className="mt-1 flex items-center justify-center gap-1 text-[11px] text-gray-400">
          <Shield size={11} />
          {String(profile?.role || "learner").toUpperCase()}
        </p>

        <div className="mt-5 border-t border-gray-100 pt-4 text-left">
          <p className="text-[10px] text-gray-400">Member since</p>
          <p className="mt-1 text-xs font-semibold text-[#454752]">
            {formattedCreatedAt}
          </p>
        </div>
      </aside>

      <section className="min-w-0 rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-4 py-4 sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-sm font-bold text-[#30313a]">Profile details</h1>
              <p className="mt-1 text-[11px] text-gray-400">
                {isEditing
                  ? "Update your personal information."
                  : "View your personal information."}
              </p>
            </div>
            {!isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="flex h-9 shrink-0 items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
              >
                <Pencil size={13} />
                Edit
              </button>
            ) : null}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="sm:col-span-2">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                <User size={13} className="text-gray-400" />
                Full name
              </span>
              <input
                name="fullName"
                value={profile?.fullName || ""}
                onChange={handleChange}
                readOnly={!isEditing}
                className="h-10 w-full rounded-lg border border-gray-200 px-3 text-xs outline-none focus:border-violet-400"
              />
            </label>

            <label>
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                <Mail size={13} className="text-gray-400" />
                Email address
              </span>
              <input
                value={profile?.email || ""}
                readOnly
                className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs text-gray-500 outline-none"
              />
            </label>

            <label>
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                <Phone size={13} className="text-gray-400" />
                Phone number
              </span>
              <input
                name="phone"
                value={profile?.phone || ""}
                onChange={handleChange}
                readOnly={!isEditing}
                inputMode="numeric"
                maxLength={10}
                className="h-10 w-full rounded-lg border border-gray-200 px-3 text-xs outline-none focus:border-violet-400"
              />
            </label>

            <label>
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                <CalendarDays size={13} className="text-gray-400" />
                Age
              </span>
              <input
                name="age"
                type="number"
                min="13"
                max="100"
                value={profile?.age ?? ""}
                onChange={handleChange}
                readOnly={!isEditing}
                className="h-10 w-full rounded-lg border border-gray-200 px-3 text-xs outline-none focus:border-violet-400"
              />
            </label>

            <label>
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                <VenusAndMars size={13} className="text-gray-400" />
                Gender
              </span>
              <select
                name="gender"
                value={profile?.gender || "other"}
                onChange={handleChange}
                disabled={!isEditing}
                className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-xs outline-none focus:border-violet-400"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </label>

            <label className="sm:col-span-2">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                <MapPin size={13} className="text-gray-400" />
                Address
              </span>
              <textarea
                name="address"
                value={profile?.address || ""}

                onChange={handleChange}
                readOnly={!isEditing}
                rows={3}
                maxLength={200}
                className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-xs outline-none focus:border-violet-400"
              />
            </label>
          </div>

          <div className="mt-5 flex justify-end border-t border-gray-100 pt-4">
            {isEditing ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="flex h-10 items-center gap-2 rounded-lg border border-gray-200 px-4 text-xs font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  <X size={14} />
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex h-10 items-center gap-2 rounded-lg bg-violet-600 px-5 text-xs font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save size={14} />
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </form>
  );
}

export default Settings;