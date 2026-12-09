import { useState, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Eye } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import FormInput from "../../components/auth/FormInput";
import CourseThumbnail from "./CourseThumbnail";
import LearningOutcomes from "./LearningOutcomes";
import PublishChecklist from "./PublishChecklist";
import PublishingOptions from "./PublishingOptions";
import {
  createCourse,
  updateCourse as updateCourseAPI,
  fetchCourseById,
  fetchMyCourses,
  publishCourse,
  draftCourse,
} from "../../store/slice/instructorSlice";
import {
  learningOutcomes,
  initialVisibility,
  initialEnrollment,
} from "../../helper/courseBuilderData";
import {
  COURSE_STATUS,
  COURSE_MESSAGES,
  COURSE_STEPS,
  COURSE_LEVELS,
} from "../../enums/courseEnums";

const cloneData = (data) => JSON.parse(JSON.stringify(data));

function CourseBuilder() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { courseId } = useParams();

  const selectedCourse = location.state?.selectedCourse;
  const id = courseId || selectedCourse?._id;
  const isEditing = Boolean(id);

  const { courseDetails } = useSelector((state) => state.instructor || {});

  const [loading, setLoading] = useState(false);
  const [thumbnailLoading, setThumbnailLoading] = useState(false);
  const [validationMessage, setValidationMessage] = useState("");

  const [step, setStep] = useState(
    location.state?.showPreview ? COURSE_STEPS.PREVIEW : COURSE_STEPS.DETAILS,
  );

  const [course, setCourse] = useState(() => ({
    title: selectedCourse?.title || "",
    category: selectedCourse?.category || "",
    difficultyLevel: selectedCourse?.difficultyLevel || "",
    duration: selectedCourse?.duration ?? "",
    description: selectedCourse?.description || "",
    price: selectedCourse?.price ?? "",
    thumbnail: selectedCourse?.thumbnail || "",
  }));

  useEffect(() => {
    if (id) {
      dispatch(fetchCourseById(id));
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (id && courseDetails?._id === id) {
      setCourse({
        title: courseDetails?.title || "",
        category: courseDetails?.category || "",
        difficultyLevel: courseDetails?.difficultyLevel || "",
        duration: courseDetails?.duration ?? "",
        description: courseDetails?.description || "",
        price: courseDetails?.price ?? "",
        thumbnail: courseDetails?.thumbnail || "",
      });
    }
  }, [courseDetails, id]);

  const [modules] = useState(() => {
    if (Array.isArray(location.state?.modules)) {
      return cloneData(location.state.modules);
    }

    if (Array.isArray(selectedCourse?.modules)) {
      return cloneData(selectedCourse.modules);
    }

    return [];
  });

  const [visibility, setVisibility] = useState(
    selectedCourse?.visibility || initialVisibility,
  );

  const [enrollment, setEnrollment] = useState(
    selectedCourse?.enrollment || initialEnrollment,
  );

  const totalLessons = modules.reduce(
    (total, module) => total + (module?.lessons?.length || 0),
    0,
  );

  const updateCourseField = (e) => {
    const { name, value } = e.target;

    setValidationMessage("");

    setCourse((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async (status = null) => {
    if (thumbnailLoading) {
      setValidationMessage("Please wait for thumbnail upload to complete.");
      return;
    }

    if (!course?.title?.trim()) {
      setValidationMessage(COURSE_MESSAGES.TITLE_REQUIRED);
      setStep(COURSE_STEPS.DETAILS);
      return;
    }

    if (
      !course?.description?.trim() ||
      course?.description?.trim().length < 10
    ) {
      setValidationMessage(COURSE_MESSAGES.DESCRIPTION_REQUIRED);
      setStep(COURSE_STEPS.DETAILS);
      return;
    }

    if (!course?.category?.trim()) {
      setValidationMessage(COURSE_MESSAGES.CATEGORY_REQUIRED);
      setStep(COURSE_STEPS.DETAILS);
      return;
    }

    if (!COURSE_LEVELS.includes(course?.difficultyLevel)) {
      setValidationMessage(COURSE_MESSAGES.INVALID_LEVEL);
      setStep(COURSE_STEPS.DETAILS);
      return;
    }

    const duration = Number(course?.duration);

    if (!course?.duration || !Number.isFinite(duration) || duration < 1) {
      setValidationMessage(COURSE_MESSAGES.INVALID_DURATION);
      setStep(COURSE_STEPS.DETAILS);
      return;
    }

    const courseData = {
      title: course?.title?.trim(),
      description: course?.description?.trim(),
      category: course?.category?.trim(),
      difficultyLevel: course?.difficultyLevel,
      duration,
      thumbnail: course?.thumbnail || "",
      price: Number(course?.price || 0),
    };

    const currentStatus =
      (id && courseDetails?._id === id
        ? courseDetails?.status
        : selectedCourse?.status) || COURSE_STATUS.DRAFT;

    const isPublishing = status === COURSE_STATUS.PUBLISHED;

    const showUpdateToast =
      !isPublishing || currentStatus === COURSE_STATUS.PUBLISHED;

    setLoading(true);
    setValidationMessage("");

    try {
      let savedCourse;

      if (isEditing) {
        savedCourse = await dispatch(
          updateCourseAPI(id, courseData, undefined, showUpdateToast),
        );
      } else {
        savedCourse = await dispatch(createCourse(courseData, !isPublishing));
      }

      const savedCourseId = savedCourse?._id || id;

      if (!savedCourseId) {
        setValidationMessage(COURSE_MESSAGES.COURSE_ID_MISSING);
        return;
      }

      if (isPublishing && currentStatus !== COURSE_STATUS.PUBLISHED) {
        await dispatch(publishCourse(savedCourseId));
      } else if (
        status === COURSE_STATUS.DRAFT &&
        isEditing &&
        currentStatus === COURSE_STATUS.PUBLISHED
      ) {
        await dispatch(draftCourse(savedCourseId));
      }

      await dispatch(fetchMyCourses());

      navigate("/instructor/my-courses");
    }  finally {
      setLoading(false);
    }
  };

  const openCurriculum = () => {
    if (!course?.title?.trim()) {
      setValidationMessage(COURSE_MESSAGES.TITLE_REQUIRED_FOR_CURRICULUM);
      return;
    }

    navigate("/instructor/curriculum", {
      state: {
        selectedCourse: {
          ...course,
          ...(isEditing ? { _id: id } : {}),
          visibility,
          enrollment,
        },
        modules: cloneData(modules),
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {step === COURSE_STEPS.DETAILS
            ? isEditing
              ? "Edit course"
              : "Create a new course"
            : "Preview and publish"}
        </h1>

        <p className="text-sm text-gray-500 mt-1">
          {step === COURSE_STEPS.DETAILS
            ? isEditing
              ? "Update your course information and details."
              : "Start with the course information learners will see before enrolling."
            : "Review the learner experience before making your course available."}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setStep(COURSE_STEPS.DETAILS)}
          className={`rounded-full px-4 py-2 text-xs font-medium ${
            step === COURSE_STEPS.DETAILS
              ? "bg-violet-600 text-white"
              : "bg-emerald-50 text-emerald-700"
          }`}
        >
          1. Course details
        </button>

        <button
          onClick={openCurriculum}
          className="rounded-full px-4 py-2 text-xs font-medium bg-white text-gray-500"
        >
          2. Curriculum
        </button>

        <button
          onClick={() => setStep(COURSE_STEPS.PREVIEW)}
          className={`rounded-full px-4 py-2 text-xs font-medium ${
            step === COURSE_STEPS.PREVIEW
              ? "bg-violet-600 text-white"
              : "bg-white text-gray-500"
          }`}
        >
          3. Preview & publish
        </button>
      </div>

      {validationMessage && (
        <p className="text-sm text-red-500">{validationMessage}</p>
      )}

      {step === COURSE_STEPS.DETAILS && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2 bg-white rounded-xl border border-gray-100 p-5 sm:p-6">
            <h2 className="font-semibold text-gray-900">Course information</h2>

            <p className="text-xs text-gray-400 mt-1 mb-7">
              Add a clear title, description and learning outcomes.
            </p>

            <div className="space-y-5">
              <FormInput
                label="Course Title"
                name="title"
                value={course?.title || ""}
                onChange={updateCourseField}
                placeholder="Enter course title"
              />

              <FormInput
                label="Price"
                name="price"
                value={course?.price ?? ""}
                onChange={updateCourseField}
                placeholder="Enter the price"
              />

              <FormInput
                label="Category"
                name="category"
                value={course?.category || ""}
                onChange={updateCourseField}
                placeholder="Enter category"
              />

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2">
                  Difficulty Level
                </label>

                <select
                  name="difficultyLevel"
                  value={course?.difficultyLevel || ""}
                  onChange={updateCourseField}
                  className="w-full border border-gray-200 rounded-lg px-3 py-3 text-sm outline-none focus:border-violet-500 bg-white"
                >
                  <option value="" disabled>
                    Select course difficulty level
                  </option>

                  {COURSE_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>

              <FormInput
                label="Duration"
                name="duration"
                type="number"
                value={course?.duration ?? ""}
                onChange={updateCourseField}
                placeholder="Enter duration in hours"
                min="1"
                step="1"
              />

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2">
                  Course description
                </label>

                <textarea
                  name="description"
                  value={course?.description || ""}
                  onChange={updateCourseField}
                  rows={4}
                  minLength={10}
                  placeholder="Enter at least 10 characters"
                  className="w-full border border-gray-200 rounded-lg px-3 py-3 text-sm outline-none resize-none focus:border-violet-500"
                />

                <p className="text-[10px] text-gray-400 mt-1">
                  Minimum 10 characters required.
                </p>
              </div>
            </div>

            <div className="flex justify-between gap-3 mt-7 pt-5 border-t border-gray-100">
              <button
                onClick={() =>
                  handleSave(isEditing ? null : COURSE_STATUS.DRAFT)
                }
                disabled={loading || thumbnailLoading}
                className="border border-gray-200 rounded-lg px-6 py-3 text-xs font-semibold disabled:opacity-50"
              >
                {loading
                  ? "Saving..."
                  : isEditing
                    ? "Save changes"
                    : "Save draft"}
              </button>

              <button
                onClick={openCurriculum}
                className="bg-violet-600 text-white rounded-lg px-6 py-3 text-xs font-semibold"
              >
                Continue to Curriculum →
              </button>
            </div>
          </div>

          <div className="space-y-5">
            <CourseThumbnail
              thumbnail={course?.thumbnail}
              isUploading={thumbnailLoading}
              onUploadingChange={setThumbnailLoading}
              onUploaded={(thumbnailUrl) => {
                setCourse((prev) => ({
                  ...prev,
                  thumbnail: thumbnailUrl,
                }));
              }}
            />

            <LearningOutcomes outcomes={learningOutcomes} />
          </div>
        </div>
      )}

      {step === COURSE_STEPS.PREVIEW && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2 bg-white rounded-xl border border-gray-100 p-5 sm:p-6 space-y-6">
            <div className="bg-violet-100 rounded-xl p-6 sm:p-8">
              <p className="text-[10px] font-semibold text-violet-600 uppercase">
                {course?.category}
              </p>

              <h2 className="text-xl font-bold text-gray-900 mt-4">
                {course?.title}
              </h2>

              <p className="text-xs text-gray-500 mt-3">
                {course?.difficultyLevel} · {course?.duration} hours ·{" "}
                {totalLessons} lessons
              </p>

              <button
                onClick={() =>
                  setValidationMessage(COURSE_MESSAGES.LEARNER_PREVIEW)
                }
                className="flex items-center gap-2 bg-white text-violet-600 rounded-full px-4 py-2 text-xs mt-5"
              >
                <Eye size={14} />
                Preview as learner
              </button>
            </div>

            <div>
              <h2 className="font-semibold text-gray-900">
                What learners will study
              </h2>

              <div className="space-y-3 mt-5">
                {modules.length > 0 ? (
                  modules.map((module, index) => (
                    <div
                      key={module?._id || module?.id || index}
                      className="bg-gray-50 rounded-lg p-4 flex gap-4"
                    >
                      <span className="text-xs font-semibold text-violet-500">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div className="flex-1">
                        <h3 className="text-xs font-semibold">
                          {module?.title}
                        </h3>

                        <p className="text-[10px] text-gray-400 mt-2">
                          {module?.lessons?.length || 0} lessons
                        </p>

                        {module?.lessons?.length > 0 && (
                          <ul className="mt-3 space-y-2">
                            {module.lessons.map((lesson, lessonIndex) => (
                              <li
                                key={lesson?._id || lesson?.id || lessonIndex}
                                className="flex justify-between gap-3 text-[10px] text-gray-500"
                              >
                                <span>{lesson?.title}</span>

                                <span className="shrink-0">
                                  {lesson?.duration ||
                                    lesson?.type ||
                                    lesson?.format ||
                                    ""}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="bg-gray-50 rounded-lg p-5 text-xs text-gray-400">
                    No curriculum modules added yet.
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <PublishChecklist
              course={course}
              modules={modules}
              totalLessons={totalLessons}
              learningOutcomes={learningOutcomes}
              visibility={visibility}
              enrollment={enrollment}
            />

            <PublishingOptions
              visibility={visibility}
              setVisibility={setVisibility}
              enrollment={enrollment}
              setEnrollment={setEnrollment}
              onPublish={() => handleSave(COURSE_STATUS.PUBLISHED)}
              isEditing={isEditing}
              loading={loading || thumbnailLoading}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default CourseBuilder;
