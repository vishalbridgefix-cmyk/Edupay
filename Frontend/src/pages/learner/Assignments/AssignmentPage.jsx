import { useEffect, useMemo, useState } from "react";
import { Award, ClipboardList } from "lucide-react";

import api from "../../../service/api";
import AssignmentTabs from "./Sub Components/AssignmentTabs.jsx";
import AssignmentCard from "./Sub Components/AssignmentCard.jsx";

const isPastDue = (assignment) => {
  const deadline = new Date(assignment.deadline).getTime();
  return Number.isFinite(deadline) && deadline < Date.now();
};

function Assignments() {
  const [activeTab, setActiveTab] = useState("all");
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const loadAssignments = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/learner/assignments", {
          signal: controller.signal,
        });
        const assignmentRecords = response.data?.data;

        if (!Array.isArray(assignmentRecords)) {
          throw new Error("The assignments response was invalid.");
        }

        if (!controller.signal.aborted) {
          setAssignments(assignmentRecords);
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Unable to load assignments.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadAssignments();
    return () => controller.abort();
  }, []);

  const assignmentCounts = useMemo(() => {
    const pastDue = assignments.filter(isPastDue).length;

    return {
      all: assignments.length,
      upcoming: assignments.length - pastDue,
      overdue: pastDue,
    };
  }, [assignments]);

  const filteredAssignments = useMemo(() => {
    if (activeTab === "upcoming") {
      return assignments.filter((assignment) => !isPastDue(assignment));
    }

    if (activeTab === "overdue") {
      return assignments.filter(isPastDue);
    }

    return assignments;
  }, [activeTab, assignments]);

  return (
    <div className="grid w-full grid-cols-1 gap-4 pb-6 xl:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]">
      <div className="min-w-0">
        <AssignmentTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          counts={assignmentCounts}
        />

        <div className="mt-3 rounded-xl border border-gray-200 bg-white px-3 py-4 sm:px-4">
          <div className="mb-2">
            <h2 className="text-sm font-semibold text-[#30313a]">
              Your assignments
            </h2>
            <p className="mt-0.5 text-[11px] text-gray-400">
              Stay on top of your coursework and upcoming deadlines.
            </p>
          </div>

          {loading ? (
            <p className="py-10 text-center text-sm text-gray-500">
              Loading assignments...
            </p>
          ) : error ? (
            <p role="alert" className="py-10 text-center text-sm text-red-600">
              {error}
            </p>
          ) : filteredAssignments.length ? (
            <div className="divide-y divide-gray-100">
              {filteredAssignments.map((assignment) => (
                <AssignmentCard key={assignment._id} assignment={assignment} />
              ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <ClipboardList size={30} className="mx-auto text-gray-300" />
              <h3 className="mt-3 text-sm font-semibold text-gray-800">
                No assignments found
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Published assignments from your enrolled courses will appear here.
              </p>
            </div>
          )}
        </div>
      </div>

      <aside className="space-y-4">
        <section className="rounded-xl border border-gray-200 bg-white px-4 py-4">
          <h2 className="text-sm font-semibold text-[#30313a]">
            Assignment grading
          </h2>
          <p className="mt-1 text-[11px] text-gray-400">
            Grades will appear here when an assignment is assessed.
          </p>

          <div className="mt-5 flex items-center gap-3 rounded-lg bg-gray-50 p-3">
            <Award size={18} className="shrink-0 text-gray-400" />
            <p className="text-xs text-gray-500">
              Graded submissions are not available yet.
            </p>
          </div>

          <div className="mt-4 border-t border-gray-100 pt-3">
            <h3 className="text-xs font-semibold text-[#3b3d46]">
              Grading breakdown
            </h3>
            <p className="mt-2 text-[11px] text-gray-400">
              Scores will be shown after grading.
            </p>
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white px-4 py-4">
          <h2 className="text-sm font-semibold text-[#30313a]">
            Instructor feedback
          </h2>
          <p className="mt-2 text-[11px] leading-5 text-gray-500">
            Feedback will appear here after your work has been reviewed.
          </p>
        </section>
      </aside>
    </div>
  );
}

export default Assignments;
