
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

import {
  fetchLearnerProfile,
  updateLearnerProfile,
} from "../../store/slice/learnerSlice";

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

  // Redux State
  const { user, token } = useSelector((state) => state?.auth || {});

  const {
    learnerProfile,
    profileLoading,
    profileSaving,
    profileError,
    profileUpdateError,
  } = useSelector((state) => state?.learner || {});

  const imageInputRef = useRef(null);

  // Local State
  const [profile, setProfile] = useState(emptyProfile);
  const [originalProfile, setOriginalProfile] = useState(emptyProfile);

  const [imagePreview, setImagePreview] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);

  const [isEditing, setIsEditing] = useState(false);

  // ==========================================
  // FETCH LEARNER PROFILE
  // ==========================================

  useEffect(() => {
    dispatch(fetchLearnerProfile())
      .unwrap()
      .catch((error) => {
        toast.error(error || "Unable to load your profile.");
      });
  }, [dispatch]);

  // ==========================================
  // SET PROFILE DATA FROM REDUX
  // ==========================================

  useEffect(() => {
    if (learnerProfile) {
      const loadedProfile = {
        ...emptyProfile,
        ...learnerProfile,
        age: learnerProfile?.age ?? "",
      };

      setProfile(loadedProfile);
      setOriginalProfile(loadedProfile);
      setImagePreview(loadedProfile?.profileImage || "");
    }
  }, [learnerProfile]);

  // ==========================================
  // HANDLE INPUT CHANGE
  // ==========================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((current) => ({
      ...current,
      [name]: value,
    }));
  };

  // ==========================================
  // HANDLE PROFILE IMAGE
  // ==========================================

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Profile image must be less than 5MB.");
      event.target.value = "";
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // ==========================================
  // UPDATE LEARNER PROFILE
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !profile?.fullName?.trim() ||
      profile.fullName.trim().length < 2
    ) {
      toast.error("Full name must be at least 2 characters.");
      return;
    }

    if (!/^[0-9]{10}$/.test(profile?.phone || "")) {
      toast.error("Phone number must contain 10 digits.");
      return;
    }

    if (
      profile.age !== "" &&
      (Number(profile.age) < 13 || Number(profile.age) > 100)
    ) {
      toast.error("Age must be between 13 and 100.");
      return;
    }

    try {
      let profileImage = profile?.profileImage || "";

      // Upload Profile Image
      if (selectedImage) {
        const formData = new FormData();

        formData.append("image", selectedImage);

        const imageResponse = await api.post(
          "/upload/image",
          formData
        );

        profileImage =
          imageResponse?.data?.data?.imageUrl || profileImage;
      }

      // Prepare Update Payload
      const payload = {
        fullName: profile.fullName.trim(),
        phone: profile.phone.trim(),

        age:
          profile.age === "" || profile.age === null
            ? undefined
            : Number(profile.age),

        gender: profile.gender || "other",
        address: profile.address?.trim() || "",

        ...(profileImage ? { profileImage } : {}),
      };

      // Update Profile Through Redux
      const response = await dispatch(
        updateLearnerProfile(payload)
      ).unwrap();

      const updatedProfile = response?.user;

      if (!updatedProfile) {
        throw new Error("Updated profile was not returned by the server.");
      }

      const savedProfile = {
        ...emptyProfile,
        ...updatedProfile,
        age: updatedProfile?.age ?? "",
      };

      // Update Local Form State
      setProfile(savedProfile);
      setOriginalProfile(savedProfile);

      setImagePreview(savedProfile?.profileImage || "");
      setSelectedImage(null);
      setIsEditing(false);

      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }

      // Update Authentication Redux State
      const updatedUser = {
        ...(user || {}),
        ...(updatedProfile || {}),
        name: updatedProfile?.fullName,
      };

      localStorage.setItem(
        "user",
        JSON.stringify(updatedUser)
      );

      dispatch(
        authSuccess({
          user: updatedUser,
          token,
        })
      );

      toast.success(
        response?.message || "Profile updated successfully."
      );

    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          profileUpdateError ||
          "Unable to update your profile."
      );
    }
  };

  // ==========================================
  // CANCEL EDITING
  // ==========================================

  const handleCancelEdit = () => {
    setProfile(originalProfile || emptyProfile);

    setImagePreview(originalProfile?.profileImage || "");

    setSelectedImage(null);
    setIsEditing(false);

    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  };

  // ==========================================
  // PROFILE INITIALS
  // ==========================================

  const initials =
    profile?.fullName
      ?.split(" ")
      .filter(Boolean)
      .map((name) => name?.[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  // ==========================================
  // MEMBER SINCE DATE
  // ==========================================

  const createdAt = profile?.createdAt
    ? new Date(profile.createdAt)
    : null;

  const formattedCreatedAt =
    createdAt && !Number.isNaN(createdAt.getTime())
      ? new Intl.DateTimeFormat(undefined, {
          dateStyle: "medium",
        }).format(createdAt)
      : "-";

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (profileLoading && !learnerProfile) {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-xl border border-gray-200 bg-white text-sm text-gray-500">
        Loading profile...
      </div>
    );
  }

  // ==========================================
  // ERROR STATE
  // ==========================================

  if (profileError && !learnerProfile) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white text-sm text-gray-500">
        <p>{profileError}</p>

        <button
          type="button"
          onClick={() => dispatch(fetchLearnerProfile())}
          className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-700"
        >
          Retry
        </button>
      </div>
    );
  }

  // ==========================================
  // SETTINGS UI
  // ==========================================

  return (
    <form
      onSubmit={handleSubmit}
      className="grid w-full grid-cols-1 gap-4 pb-6 xl:grid-cols-[320px_minmax(0,1fr)]"
    >
      {/* PROFILE CARD */}

      <aside className="h-fit rounded-xl border border-gray-200 bg-white px-6 py-7 text-center">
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
            className="absolute bottom-0 right-0 flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-violet-600 text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Change profile image"
          >
            <Camera size={18} />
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
          <p className="text-[10px] text-gray-400">
            Member since
          </p>

          <p className="mt-1 text-xs font-semibold text-[#454752]">
            {formattedCreatedAt}
          </p>
        </div>
      </aside>

      {/* PROFILE DETAILS */}

      <section className="min-w-0 rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-4 py-4 sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-sm font-bold text-[#30313a]">
                Profile details
              </h1>

              <p className="mt-1 text-[11px] text-gray-400">
                {isEditing
                  ? "Update your personal information."
                  : "View your personal information."}
              </p>
            </div>

            {!isEditing && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="flex h-9 shrink-0 items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
              >
                <Pencil size={13} />
                Edit
              </button>
            )}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

            {/* FULL NAME */}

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

            {/* EMAIL */}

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

            {/* PHONE */}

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

            {/* AGE */}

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

            {/* GENDER */}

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

            {/* ADDRESS */}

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

          {/* ACTION BUTTONS */}

          <div className="mt-5 flex justify-end border-t border-gray-100 pt-4">
            {isEditing && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={profileSaving}
                  className="flex h-10 items-center gap-2 rounded-lg border border-gray-200 px-4 text-xs font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  <X size={14} />
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={profileSaving}
                  className="flex h-10 items-center gap-2 rounded-lg bg-violet-600 px-5 text-xs font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save size={14} />

                  {profileSaving
                    ? "Saving..."
                    : "Save changes"}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </form>
  );
}

export default Settings;
