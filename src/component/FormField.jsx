export function Field({
  id,
  label,
  prefix,
  suffix,
  addon,
  value,
  error,
  hint,
  onChange,
  onBlur,
  inputMode = "decimal",
}) {
  return (
    <div className={`field ${error ? "field--bad" : ""}`}>
      <label htmlFor={id}>{label}</label>

      <div className="field__box">
        {prefix && <span className="field__affix">{prefix}</span>}
        <input
          id={id}
          type="text"
          inputMode={inputMode}
          autoComplete="off"
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-err` : undefined}
        />
        {suffix && <span className="field__affix">{suffix}</span>}
        {addon}
      </div>

      {error ? (
        <p id={`${id}-err`} className="field__msg" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="field__hint">{hint}</p>
      ) : null}
    </div>
  );
}

export function Slider({ label, min, max, step, value, onChange, display }) {
  const safeValue = Math.min(Math.max(value, min), max);
  const percent = ((safeValue - min) / (max - min)) * 100;

  return (
    <input
      className="range"
      type="range"
      aria-label={`${label} slider`}
      aria-valuetext={display(safeValue)}
      min={min}
      max={max}
      step={step}
      value={safeValue}
      style={{ "--pct": `${percent}%` }}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );
}
