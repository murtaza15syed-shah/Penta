'use client';

import React, {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export interface TransparentSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface TransparentSelectProps {
  id?: string;
  name?: string;
  value: string | number;
  onChange?: (e: { target: { value: string; name?: string } }) => void;
  onValueChange?: (value: string) => void;
  options?: TransparentSelectOption[];
  children?: React.ReactNode;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  surface?: 'light' | 'dark';
  className?: string;
  menuClassName?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
}

function extractText(node: React.ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (isValidElement(node)) {
    const props = node.props as { children?: React.ReactNode };
    return extractText(props.children);
  }
  return '';
}

function parseOptionsFromChildren(children: React.ReactNode): TransparentSelectOption[] {
  const result: TransparentSelectOption[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    if (child.type === 'option') {
      const props = child.props as {
        value?: string | number;
        disabled?: boolean;
        children?: React.ReactNode;
      };
      const label = extractText(props.children).trim();
      const val = props.value !== undefined ? String(props.value) : label;
      result.push({ value: val, label: label || val, disabled: Boolean(props.disabled) });
    } else if (child.type === 'optgroup' || child.type === React.Fragment) {
      const props = child.props as { children?: React.ReactNode };
      result.push(...parseOptionsFromChildren(props.children));
    }
  });
  return result;
}

export function TransparentSelect({
  id,
  name,
  value,
  onChange,
  onValueChange,
  options,
  children,
  placeholder = 'Select an option…',
  disabled = false,
  required = false,
  surface = 'light',
  className = '',
  menuClassName = '',
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
}: TransparentSelectProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});
  const listboxId = useId();

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const parsedOptions = useMemo(
    () => (options ? options : parseOptionsFromChildren(children)),
    [options, children]
  );

  const strValue = value === undefined || value === null ? '' : String(value);
  const selectedIndex = useMemo(
    () => parsedOptions.findIndex((o) => o.value === strValue),
    [parsedOptions, strValue]
  );
  const selectedOption = selectedIndex >= 0 ? parsedOptions[selectedIndex] : undefined;

  useEffect(() => {
    setMounted(true);
  }, []);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const viewportH = window.innerHeight;
    const viewportW = window.innerWidth;
    const spaceBelow = viewportH - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const estimatedHeight = Math.min(272, Math.max(88, parsedOptions.length * 38 + 16));
    const openUpward = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;

    const minWidth = Math.max(rect.width, 160);
    const maxWidth = Math.min(viewportW - 16, Math.max(rect.width, 360));
    let left = rect.left;
    if (left + minWidth > viewportW - 8) {
      left = Math.max(8, viewportW - minWidth - 8);
    }

    setMenuStyle({
      position: 'fixed',
      left: `${Math.round(left)}px`,
      width: `${Math.round(rect.width)}px`,
      minWidth: `${Math.round(minWidth)}px`,
      maxWidth: `${Math.round(maxWidth)}px`,
      top: openUpward ? undefined : `${Math.round(rect.bottom + 6)}px`,
      bottom: openUpward ? `${Math.round(viewportH - rect.top + 6)}px` : undefined,
      zIndex: 90,
    });
  }, [parsedOptions.length]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const onScrollOrResize = () => updatePosition();
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('scroll', onScrollOrResize, true);
    return () => {
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize, true);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);

    function handlePointerDown(e: MouseEvent | TouchEvent) {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setOpen(false);
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, selectedIndex]);

  function selectValue(opt: TransparentSelectOption) {
    if (opt.disabled) return;
    onValueChange?.(opt.value);
    onChange?.({ target: { value: opt.value, name } });
    setOpen(false);
    triggerRef.current?.focus();
  }

  function handleTriggerKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else {
        setHighlightedIndex((i) => Math.min(parsedOptions.length - 1, i + 1));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else {
        setHighlightedIndex((i) => Math.max(0, i - 1));
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (open && highlightedIndex >= 0 && parsedOptions[highlightedIndex]) {
        selectValue(parsedOptions[highlightedIndex]);
      } else {
        setOpen((v) => !v);
      }
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  }

  const isDark = surface === 'dark';

  const baseTriggerClass = isDark
    ? 'border border-white/25 bg-navy-950/35 text-white backdrop-blur-md hover:bg-navy-950/50 focus-visible:border-gold-400'
    : 'border border-navy-200/75 bg-white/55 text-charcoal backdrop-blur-md hover:bg-white/75 focus-visible:border-navy-600';

  const menuSurfaceClass = isDark
    ? 'bg-navy-950/55 text-white ring-1 ring-white/20 shadow-[0_18px_45px_rgba(6,18,32,0.42)] backdrop-blur-xl'
    : 'bg-white/60 text-navy-900 border border-white/70 ring-1 ring-navy-900/10 shadow-[0_18px_45px_rgba(18,52,90,0.18)] backdrop-blur-xl';

  return (
    <>
      {name && (
        <input
          type="hidden"
          name={name}
          value={strValue}
          required={required}
          readOnly
        />
      )}
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-controls={listboxId}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        disabled={disabled}
        onClick={() => !disabled && setOpen((v) => !v)}
        onKeyDown={handleTriggerKeyDown}
        className={`penta-select-trigger inline-flex items-center justify-between gap-2 rounded-xl px-3 text-left text-sm transition-colors focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${baseTriggerClass} ${className}`}
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          } ${isDark ? 'text-gold-300' : 'text-navy-600'}`}
          aria-hidden="true"
        />
      </button>

      {mounted &&
        open &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            style={menuStyle}
            data-transparent-dropdown="true"
            className={`max-h-64 overflow-y-auto rounded-2xl p-1.5 ${menuSurfaceClass} ${menuClassName}`}
          >
            {parsedOptions.length === 0 ? (
              <div
                className={`px-3 py-2 text-xs ${
                  isDark ? 'text-white/70' : 'text-muted-foreground'
                }`}
              >
                No options available
              </div>
            ) : (
              parsedOptions.map((opt, idx) => {
                const isSelected = opt.value === strValue;
                const isHighlighted = idx === highlightedIndex;
                const itemCls = isDark
                  ? isSelected
                    ? 'bg-white/20 font-semibold text-gold-300'
                    : isHighlighted
                      ? 'bg-white/15 text-gold-200'
                      : 'text-white/95 hover:bg-white/15 hover:text-gold-300'
                  : isSelected
                    ? 'bg-navy-700/15 font-semibold text-navy-900'
                    : isHighlighted
                      ? 'bg-navy-700/10 text-navy-900'
                      : 'text-navy-900 hover:bg-navy-700/10';

                return (
                  <button
                    key={`${opt.value}-${idx}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={opt.disabled}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={() => selectValue(opt)}
                    className={`penta-select-option flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${itemCls}`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && (
                      <Check
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isDark ? 'text-gold-300' : 'text-gold-600'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })
            )}
          </div>,
          document.body
        )}
    </>
  );
}

export default TransparentSelect;
