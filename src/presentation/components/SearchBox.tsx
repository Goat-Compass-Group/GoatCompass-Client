import { Search, X } from 'lucide-react';
import { useId, useState } from 'react';

/** Ô tìm kiếm có icon và nút xoá; gọi `onChange` khi gõ. */
export function SearchBox({ initialValue = '', placeholder, label = 'Tìm kiếm', large = false, onChange }: {
  initialValue?: string;
  placeholder?: string;
  label?: string;
  large?: boolean;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const [value, setValue] = useState(initialValue);
  const update = (next: string) => {
    setValue(next);
    onChange(next);
  };

  return (
    <div role="search" className={`input-wrap input-wrap--icon w-full ${value ? 'input-wrap--action' : ''}`}>
      <label htmlFor={id} className="sr-only">{label}</label>
      <span className="input-wrap__icon"><Search aria-hidden="true" /></span>
      <input
        id={id}
        type="search"
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(e) => update(e.target.value)}
        className={`input ${large ? 'input-lg' : ''} [&::-webkit-search-cancel-button]:hidden`}
      />
      {value && (
        <button type="button" className="input-wrap__action" aria-label="Xoá từ khoá" onClick={() => update('')}>
          <X aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
