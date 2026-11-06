interface ToggleProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}

/** Saklar on/off (dipakai untuk status "Dokter aktif"). Keterangan rata kiri di bawah saklar (HF-07). */
export function Toggle({ id, checked, onChange, label, description, disabled }: ToggleProps) {
  return (
    <div>
      <div className="toggle-row">
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={checked}
          disabled={disabled}
          className={`toggle${checked ? ' is-on' : ''}`}
          onClick={() => onChange(!checked)}
        >
          <span className="toggle__thumb" />
        </button>
        <label htmlFor={id} className="toggle-row__label">
          {label}
        </label>
      </div>
      {description && <p className="toggle-row__desc">{description}</p>}
    </div>
  );
}
