
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

import api from "../../service/api";
import { authSuccess } from "../../store/slice/authSlice";

import {
  fetchLearnerProfile,
  updateLearnerProfile,
} from "../../store/slice/learnerSlice";

// Sub Components
import ProfileCard from "./Sub Components/ProfileCard";
import ProfileDetails from "./Sub Components/ProfileDetails";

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

  const { user, token } = useSelector(
    (state) => state?.auth || {}
  );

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

    if (!file) return;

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
        throw new Error(
          "Updated profile was not returned by the server."
        );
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

      <ProfileCard
        profile={profile}
        imagePreview={imagePreview}
        initials={initials}
        isEditing={isEditing}
        imageInputRef={imageInputRef}
        onImageChange={handleImageChange}
        formattedCreatedAt={formattedCreatedAt}
      />

      {/* PROFILE DETAILS */}

      <ProfileDetails
        profile={profile}
        isEditing={isEditing}
        profileSaving={profileSaving}
        onEdit={() => setIsEditing(true)}
        onChange={handleChange}
        onCancel={handleCancelEdit}
      />
    </form>
  );
}

export default Settings;
