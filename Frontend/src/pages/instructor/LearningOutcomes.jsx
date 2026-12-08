import { Check } from "lucide-react";

function LearningOutcomes({ outcomes }) {
  return (
    <div>
      <h2 className="font-semibold text-sm">Learning outcomes</h2>

      <div className="bg-white rounded-xl border border-gray-100 p-5 min-h-[300px]">
        <div className="space-y-5 mt-6">
          {outcomes.map((item) => (
            <div key={item} className="flex items-center gap-3">
              <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Check size={12} />
              </span>

              <p className="text-xs text-gray-600">{item}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default LearningOutcomes;
