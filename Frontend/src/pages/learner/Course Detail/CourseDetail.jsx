import { useEffect, useState } from "react";
import { ArrowLeft, BookOpen, Clock3, GraduationCap } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { fetchCourseById } from "../../../store/slice/instructorSlice";
import CoursePaymentCard from "./Sub Component/CoursePaymentCard.jsx";
import CourseCheckoutForm from "./Sub Component/CourseCheckoutForm.jsx";

function CourseDetail() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const courseDetails = useSelector(
    (state) => state.instructor?.courseDetails,
  );
  const course = courseDetails?._id === courseId ? courseDetails : null;
  const [courseFetchState, setCourseFetchState] = useState(() => ({
    courseId,
    loading: true,
    error: "",
  }));
  const loading =
    courseFetchState.courseId !== courseId || courseFetchState.loading;
  const error =
    courseFetchState.courseId === courseId ? courseFetchState.error : "";
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);//For check out pop up

  useEffect(() => {
    let isActive = true;

    dispatch(fetchCourseById(courseId)).then((fetchedCourse) => {
      if (!isActive) {
        return;
      }

      setCourseFetchState({
        courseId,
        loading: false,
        error: fetchedCourse ? "" : "Unable to load course details.",
      });
    }).catch((requestError) => {
      if (!isActive) {
        return;
      }

      setCourseFetchState({
        courseId,
        loading: false,
        error: requestError?.message || "Unable to load course details.",
      });
    });

    return () => {
      isActive = false;
    };
  }, [dispatch, courseId]);

  const goBackToCourses = () => navigate("/learner/explore-courses");

  if (loading) {
    return (
      <div className="rounded-xl border border-gray-100 bg-white px-4 py-12 text-center text-sm text-gray-500">
        Loading course details...
      </div>
    );
  }

  if (error || !course || course.status !== "Published") {
    return (
      <section className="rounded-xl border border-gray-100 bg-white px-5 py-12 text-center">
        <h1 className="text-lg font-bold text-[#24213d]">
          Course unavailable
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
          {error ||
            "This course is not available for enrollment right now."}
        </p>
        <button
          type="button"
          onClick={goBackToCourses}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
        >
          <ArrowLeft size={16} />
          Back to explore courses
        </button>
      </section>
    );
  }

  const instructorName =
    typeof course.instructor === "object"
      ? course.instructor?.fullName || course.instructor?.name || "Instructor"
      : "Instructor"; //For showing the instructor name comes from backend

  return (
    <div className="space-y-5 pb-4">
      <button
        type="button"
        onClick={goBackToCourses}
        className="inline-flex items-center gap-2 text-sm font-medium text-violet-600 transition hover:text-violet-800"
      >
        <ArrowLeft size={16} />
        Back to explore courses
      </button>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          {isCheckoutOpen && (
            <div
              className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/40 px-4 py-8 sm:py-12"
              role="presentation"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                  setIsCheckoutOpen(false);
                }
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Demo payment checkout"
              >
                <CourseCheckoutForm
                  course={course}
                  onClose={() => setIsCheckoutOpen(false)}
                />
              </div>
            </div>
          )}

          <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
            {course.thumbnail ? (
              <img
                src={course.thumbnail}
                alt={course.title}
                className="h-52 w-full object-cover sm:h-72"
              />
            ) : (
              <div className="flex h-52 items-center justify-center bg-gradient-to-br from-violet-100 via-indigo-50 to-purple-100 sm:h-72">
                <BookOpen size={52} className="text-violet-400" />
              </div>
            )}

            <div className="p-5 sm:p-7">
              <span className="inline-flex rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-600">
                {course.category}
              </span>
              <h1 className="mt-3 text-2xl font-bold leading-tight text-[#24213d] sm:text-3xl">
                {course.title}
              </h1>
              <p className="mt-3 text-sm leading-6 text-gray-600">
                {course.description}
              </p>

              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm text-gray-600">
                <span className="inline-flex items-center gap-2">
                  <GraduationCap size={17} className="text-violet-600" />
                  {course.difficultyLevel}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Clock3 size={16} className="text-violet-600" />
                  {course.duration} hours
                </span>
                <span>By {instructorName}</span>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-7">
            <h2 className="text-lg font-bold text-[#24213d]">
              About this course
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-6 text-gray-600">
              {course.description}
            </p>
          </section>
        </div>

        <div className="lg:sticky lg:top-28">
          <CoursePaymentCard
            course={course}
            onContinuePayment={() => setIsCheckoutOpen(true)}
          />
        </div>
      </div>
    </div>
  );
}

export default CourseDetail;
