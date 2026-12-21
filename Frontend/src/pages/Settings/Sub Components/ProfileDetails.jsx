
import {
  CalendarDays,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Save,
  User,
  VenusAndMars,
  X,
} from "lucide-react";

function ProfileDetails({
  profile,
  isEditing,
  profileSaving,
  onEdit,
  onChange,
  onCancel,
}) {
  return (
    <section className="min-w-0 rounded-xl border border-gray-200 bg-white">

      {/* HEADER */}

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
              onClick={onEdit}
              className="flex h-9 shrink-0 items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
            >
              <Pencil size={13} />
              Edit
            </button>
          )}

        </div>
      </div>

      {/* PROFILE FORM FIELDS */}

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
              onChange={onChange}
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
              onChange={onChange}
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
              onChange={onChange}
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
              onChange={onChange}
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
              onChange={onChange}
              readOnly={!isEditing}
              rows={3}
              maxLength={200}
              className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-xs outline-none focus:border-violet-400"
            />
          </label>

        </div>

        {/* ACTION BUTTONS */}

        {isEditing && (
          <div className="mt-5 flex justify-end border-t border-gray-100 pt-4">

            <div className="flex items-center gap-2">

              {/* CANCEL BUTTON */}

              <button
                type="button"
                onClick={onCancel}
                disabled={profileSaving}
                className="flex h-10 items-center gap-2 rounded-lg border border-gray-200 px-4 text-xs font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                <X size={14} />
                Cancel
              </button>

              {/* SAVE BUTTON */}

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
          </div>
        )}

      </div>
    </section>
  );
}

export default ProfileDetails;
