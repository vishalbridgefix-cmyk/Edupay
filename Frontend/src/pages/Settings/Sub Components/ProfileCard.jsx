
import { Camera, Shield } from "lucide-react";

function ProfileCard({
  profile,
  imagePreview,
  initials,
  isEditing,
  imageInputRef,
  onImageChange,
  formattedCreatedAt,
}) {
  return (
    <aside className="h-fit rounded-xl border border-gray-200 bg-white px-6 py-7 text-center">

      {/* PROFILE IMAGE */}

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

        {/* CHANGE IMAGE BUTTON */}

        <button
          type="button"
          onClick={() => imageInputRef.current?.click()}
          disabled={!isEditing}
          className="absolute bottom-0 right-0 flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-violet-600 text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Change profile image"
        >
          <Camera size={18} />
        </button>

        {/* IMAGE INPUT */}

        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          onChange={onImageChange}
          className="hidden"
        />

      </div>

      {/* USER NAME */}

      <h2 className="mt-4 text-sm font-bold text-[#30313a]">
        {profile?.fullName || "Learner"}
      </h2>

      {/* USER ROLE */}

      <p className="mt-1 flex items-center justify-center gap-1 text-[11px] text-gray-400">
        <Shield size={11} />
        {String(profile?.role || "learner").toUpperCase()}
      </p>

      {/* MEMBER SINCE */}

      <div className="mt-5 border-t border-gray-100 pt-4 text-left">

        <p className="text-[10px] text-gray-400">
          Member since
        </p>

        <p className="mt-1 text-xs font-semibold text-[#454752]">
          {formattedCreatedAt}
        </p>

      </div>

    </aside>
  );
}

export default ProfileCard;
