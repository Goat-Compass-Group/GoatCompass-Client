import { Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';

interface Props {
  initialValue?: string;
  placeholder?: string;
  size?: 'md' | 'lg';
  /** Gọi khi gõ (live search). Không truyền thì chỉ tìm khi nhấn Enter / nút Tìm. */
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
}

export function SearchBox({ initialValue = '', placeholder, size = 'md', onChange, onSubmit }: Props) {
  const [value, setValue] = useState(initialValue);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit?.(value.trim());
  };

  const large = size === 'lg';
  return (
    <form role="search" onSubmit={submit} className="relative w-full">
      <label htmlFor="skill-search" className="sr-only">
        Tìm kỹ năng
      </label>
      <Search
        className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 ${large ? 'h-5 w-5' : 'h-4 w-4'}`}
        aria-hidden="true"
      />
      <input
        id="skill-search"
        type="search"
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(e) => {
          setValue(e.target.value);
          onChange?.(e.target.value);
        }}
        className={`w-full rounded-xl border border-slate-200 bg-white text-slate-800 shadow-sm placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 ${
          large ? 'py-4 pl-12 pr-28 text-base' : 'py-2.5 pl-10 pr-4 text-sm'
        }`}
      />
      {large && (
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Tìm
        </button>
      )}
    </form>
  );
}
