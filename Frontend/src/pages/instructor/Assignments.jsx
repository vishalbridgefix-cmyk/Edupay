import { useState } from "react";
import { Inbox, Eye, MessageSquare } from "lucide-react";

function Assignments() {
  const [activeTab, setActiveTab] = useState("Needs grading");

  const tabs = ["Needs grading", "Reviewed", "All submissions"];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`rounded-full px-5 py-2 text-sm font-medium transition ${
              activeTab === tab
                ? "bg-violet-600 text-white"
                : "bg-white text-gray-500 hover:bg-gray-100"
            }`}
          >
            {tab}
            <span className="ml-2">0</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="min-h-470px rounded-xl border border-gray-100 bg-white p-5 xl:col-span-2">
          <div className="mb-5">
            <h2 className="font-semibold text-gray-900">Recent submissions</h2>
            <p className="mt-1 text-xs text-gray-500">
              Review learner work and leave actionable feedback.
            </p>
          </div>

          <div className="grid grid-cols-4 border-b border-gray-100 px-2 pb-3 text-xs font-medium uppercase text-gray-400">
            <span>Assignment</span>
            <span>Learner</span>
            <span>Submitted</span>
            <span>Status</span>
          </div>

          <div className="flex min-h-[320px] flex-col items-center justify-center text-center">
            <div className="mb-3 rounded-full bg-violet-50 p-4">
              <Inbox size={25} className="text-violet-500" />
            </div>
            <h3 className="text-sm font-medium text-gray-700">
              No submissions yet
            </h3>
            <p className="mt-1 max-w-xs text-xs text-gray-400">
              Learner submissions will appear here once learners complete their
              assignments.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div className="min-h-[285px] rounded-xl border border-gray-100 bg-white p-5">
            <h2 className="font-semibold text-gray-900">Submission preview</h2>
            <p className="mt-1 text-xs text-gray-400">
              Select a submission to preview learner work.
            </p>

            <div className="mt-5 flex h-32 flex-col items-center justify-center rounded-lg bg-violet-50">
              <Eye size={25} className="text-violet-400" />
              <span className="mt-2 text-xs font-medium text-violet-500">
                No preview available
              </span>
            </div>

            <div className="mt-5">
              <label className="text-xs font-medium text-gray-500">
                Learner notes
              </label>
              <p className="mt-2 text-xs text-gray-400">
                Learner notes will appear here.
              </p>
            </div>

            <div className="mt-5 flex gap-2">
              <select
                disabled
                className="w-1/3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-400"
                defaultValue=""
              >
                <option value="">Grade</option>
              </select>

              <button
                disabled
                className="flex-1 rounded-lg bg-violet-300 px-3 py-2 text-sm font-medium text-white opacity-60"
              >
                Send feedback
              </button>
            </div>
          </div>

          <div className="min-h-[160px] rounded-xl border border-gray-100 bg-white p-5">
            <h2 className="font-semibold text-gray-900">Feedback history</h2>

            <div className="mt-7 flex items-center gap-3 text-xs text-gray-400">
              <MessageSquare size={17} />
              No feedback has been sent yet.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Assignments;
