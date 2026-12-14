type TranslateFn = (key: string) => string;

export type TapeCounterValue = { days: number; hours: number; minutes: number; seconds: number };

type TapeCounterProps = {
  t: TranslateFn;
  title: string;
  value: TapeCounterValue;
};

export default function TapeCounter({ t, title, value }: TapeCounterProps) {
  const parts = [
    ["showcase.countdown.days", value.days],
    ["showcase.countdown.hours", value.hours],
    ["showcase.countdown.minutes", value.minutes],
    ["showcase.countdown.seconds", value.seconds],
  ] as const;

  return (
    <div className="tape-counter" role="group" aria-label={title}>
      <span className="tape-label tape-counter-title">{title}</span>
      <div className="tape-counter-readout">
        {parts.map(([key, amount]) => (
          <span className="tape-counter-part" key={key}>
            <span className="tape-counter-number">{String(amount).padStart(2, "0")}</span>
            <span className="tape-counter-unit">{t(key)}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
