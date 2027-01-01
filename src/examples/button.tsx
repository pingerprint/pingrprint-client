interface ButtonProps {
  label: string;
  disabled?: boolean;
}

export const Button = ({ label, disabled = false }: ButtonProps) => (
  <button
    type="button"
    disabled={disabled}
    className="rounded-ds-8 bg-fill-primary px-ds-16 py-ds-8 font-sans text-body-16m text-label-normal disabled:opacity-50"
  >
    {label}
  </button>
);
