import { useEffect, useState } from "react";

type StageKey = "confirmed" | "shipped" | "delivered";

const STAGES: {
  key: StageKey;
  icon: string;
  title: string;
  phrases: string[];
}[] = [
  {
    key: "confirmed",
    icon: "✓",
    title: "تم تأكيد الطلب",
    phrases: ["تم تأكيد طلبك ✅", "بنجهزله بعناية فائقة", "أفضل خامة ليك"],
  },
  {
    key: "shipped",
    icon: "🚚",
    title: "تم شحن الطلب",
    phrases: [
      "في الطريق ليك 🚚",
      "هيوصلك قريب جدًا",
      "هنتصل بيك لتنسيق التسليم",
    ],
  },
  {
    key: "delivered",
    icon: "🎁",
    title: "تم استلام الطلب",
    phrases: ["وصل بالسلامة 🎉", "استمتع بيه!", "يلا قيّم تجربتك"],
  },
];

function statusToIndex(status: string): number {
  if (status === "confirmed") return 0;
  if (status === "shipped") return 1;
  if (status === "delivered") return 2;
  return -1; // pending or unknown — nothing reached yet
}

function StageCircle({
  stage,
  state,
}: {
  stage: (typeof STAGES)[number];
  state: "done" | "active" | "upcoming";
}) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (state !== "active") return;
    const cycle = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setPhraseIndex((i) => (i + 1) % stage.phrases.length);
        setVisible(true);
      }, 400);
    }, 2400);
    return () => clearInterval(cycle);
  }, [state, stage.phrases.length]);

  const size =
    state === "active"
      ? "w-28 h-28 sm:w-32 sm:h-32"
      : "w-20 h-20 sm:w-24 sm:h-24";

  return (
    <div className="flex flex-col items-center gap-3 flex-1">
      <div className={`relative ${size} shrink-0`}>
        {state === "active" && (
          <>
            <div className="absolute -inset-3 rounded-full border-2 border-dashed border-blush-300/60 animate-spin-slower" />
            <div
              className="absolute -inset-6 rounded-full border border-lavender-200/50 animate-spin-slow"
              style={{ animationDirection: "reverse" }}
            />
            <div className="absolute inset-0 rounded-full bg-blush-300/30 blur-xl animate-pulse-soft" />
          </>
        )}

        <div
          className={`relative w-full h-full rounded-full flex items-center justify-center text-2xl sm:text-3xl font-black shadow-glow transition-all duration-700 ${
            state === "done"
              ? "bg-gradient-to-br from-green-400 to-emerald-500 text-white animate-breathe"
              : state === "active"
                ? "bg-gradient-to-br from-blush-400 to-lavender-400 text-white animate-breathe"
                : "bg-white/40 text-beige-300 border-2 border-dashed border-beige-200"
          }`}
        >
          {state === "done" ? "✓" : stage.icon}
        </div>

        {state === "active" && (
          <div
            className={`absolute -top-3 left-1/2 -translate-x-1/2 -translate-y-full whitespace-nowrap glass rounded-2xl px-3 py-1.5 text-[11px] font-bold text-blush-700 shadow-glass transition-all duration-400 ${
              visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"
            }`}
            style={{
              transform: visible
                ? "translate(-50%, -100%)"
                : "translate(-50%, -90%)",
            }}
          >
            {stage.phrases[phraseIndex]}
          </div>
        )}
      </div>

      <span
        className={`text-xs sm:text-sm font-bold text-center ${
          state === "upcoming"
            ? "text-beige-300"
            : state === "done"
              ? "text-green-700"
              : "text-beige-900"
        }`}
      >
        {stage.title}
      </span>
    </div>
  );
}

export default function OrderJourney({ status }: { status: string }) {
  const currentIndex = statusToIndex(status);

  if (status === "cancelled") return null;

  return (
    <div className="glass-card rounded-3xl p-6 sm:p-8 mb-8 overflow-visible">
      <div className="flex items-start justify-center gap-1 sm:gap-2 mt-6">
        {STAGES.map((stage, i) => {
          const state =
            i < currentIndex
              ? "done"
              : i === currentIndex
                ? "active"
                : "upcoming";
          return (
            <div key={stage.key} className="flex items-start flex-1">
              <StageCircle stage={stage} state={state} />
              {i < STAGES.length - 1 && (
                <div
                  className={`h-1 flex-1 mt-10 sm:mt-12 rounded-full transition-colors duration-700 ${
                    i < currentIndex
                      ? "bg-gradient-to-r from-green-400 to-emerald-400"
                      : "bg-white/40"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {currentIndex === -1 && (
        <p className="text-center text-beige-500 text-sm mt-6">
          لسه بنراجع طلبك، هيبدأ يظهر تقدّمه هنا قريبًا ✨
        </p>
      )}
    </div>
  );
}
