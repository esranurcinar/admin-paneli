export default function QuantityStepper({ value, min = 1, max, onChange, disabled = false, label = 'Adet' }) {
    const set = (next) => onChange(Math.min(Math.max(next, min), max));

    return (
        <div className="inline-flex items-center rounded-md border border-line bg-white" role="group" aria-label={label}>
            <button
                type="button"
                onClick={() => set(value - 1)}
                disabled={disabled || value <= min}
                className="h-10 w-10 text-lg text-ink transition-colors hover:bg-mist disabled:cursor-not-allowed disabled:text-ink/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-pine"
                aria-label="Bir azalt"
            >
                −
            </button>
            <span className="w-8 text-center tabular-nums" aria-live="polite">
                {value}
            </span>
            <button
                type="button"
                onClick={() => set(value + 1)}
                disabled={disabled || value >= max}
                className="h-10 w-10 text-lg text-ink transition-colors hover:bg-mist disabled:cursor-not-allowed disabled:text-ink/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-pine"
                aria-label="Bir artır"
            >
                +
            </button>
        </div>
    );
}
