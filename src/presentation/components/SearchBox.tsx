import { Search, X } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';

interface Props {
  initialValue?: string;
  placeholder?: string;
  label?: string;
  size?: 'md' | 'lg';
  /** Gọi khi gõ (tìm ngay). Không truyền thì chỉ tìm khi nhấn Enter / nút Tìm. */
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
}

/** Ô tìm kiếm: 44px (52px ở hero), icon trái chuyển màu primary khi đang gõ, nút xoá khi có chữ. */
export function SearchBox({ initialValue = '', placeholder, label = 'Tìm kỹ năng', size = 'md', onChange, onSubmit }: Props) {
  const id = useId();
  const [value, setValue] = useState(initialValue);
  const large = size === 'lg';

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit?.(value.trim());
  };

  const update = (next: string) => {
    setValue(next);
    onChange?.(next);
  };

  return (
    <form role="search" onSubmit={submit} className="flex w-full min-w-0 gap-2">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className={`input-wrap input-wrap--icon flex-1 ${value ? 'input-wrap--action' : ''}`}>
        <Search className="input-wrap__icon" aria-hidden="true" />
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
      {large && (
        <button type="submit" className="btn btn-primary min-h-[52px]">
          Tìm
        </button>
      )}
    </form>
  );
}
