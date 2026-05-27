interface Props {
  label: string;
  goal: number;
  current: number;
  progress: number;
  barColor: string;
}

export function MacroProgressBar({ label, goal, current, progress, barColor }: Props) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div>
          <p className="font-semibold">{label}</p>
          <p className="text-xs text-gray-400">Goal: {goal}g</p>
        </div>
        <span className="text-sm font-medium">{current}g</span>
      </div>
      <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
        <div
          className={`${barColor} h-full rounded-full transition-all duration-500`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
