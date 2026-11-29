'use client';

import { CheckIcon } from '@phosphor-icons/react';
import clsx from 'clsx';

export type FullCheckboxVariant = 'accent' | 'green' | 'yellow' | 'orange' | 'purple' | 'red';

interface FullCheckboxOption<T extends string> {
  value: T;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  variant?: FullCheckboxVariant; // overrides the group's variant for this one option
}

interface FullCheckboxGroupProps<T extends string> {
  options: FullCheckboxOption<T>[];
  value: T[];
  onChange: (value: T[]) => void;
  disabled?: boolean;
  variant?: FullCheckboxVariant;
}

// Full class names spelled out so Tailwind can find them (no `bg-${color}` building)
const VARIANTS: Record<FullCheckboxVariant, { card: string; hover: string; icon: string; dot: string; check: string; ring: string }> = {
  accent: {
    card: 'border-accent/40 bg-accent/10',
    hover: 'hover:border-accent/20',
    icon: 'bg-accent/20 text-accent',
    dot: 'border-accent bg-accent',
    check: 'text-black', // black on the yellow accent reads better than white
    ring: 'focus-visible:ring-accent/50',
  },
  green: {
    card: 'border-green-500/40 bg-green-500/10',
    hover: 'hover:border-green-500/20',
    icon: 'bg-green-500/20 text-green-400',
    dot: 'border-green-500 bg-green-500',
    check: 'text-black',
    ring: 'focus-visible:ring-green-500/50',
  },
  yellow: {
    card: 'border-yellow-400/40 bg-yellow-400/10',
    hover: 'hover:border-yellow-400/20',
    icon: 'bg-yellow-400/20 text-yellow-300',
    dot: 'border-yellow-400 bg-yellow-400',
    check: 'text-black',
    ring: 'focus-visible:ring-yellow-400/50',
  },
  orange: {
    card: 'border-orange-400/40 bg-orange-400/10',
    hover: 'hover:border-orange-400/20',
    icon: 'bg-orange-400/20 text-orange-300',
    dot: 'border-orange-400 bg-orange-400',
    check: 'text-black',
    ring: 'focus-visible:ring-orange-400/50',
  },
  purple: {
    card: 'border-purple-400/40 bg-purple-400/10',
    hover: 'hover:border-purple-400/20',
    icon: 'bg-purple-400/20 text-purple-300',
    dot: 'border-purple-400 bg-purple-400',
    check: 'text-black',
    ring: 'focus-visible:ring-purple-400/50',
  },
  red: {
    card: 'border-red-500/40 bg-red-500/10',
    hover: 'hover:border-red-500/20',
    icon: 'bg-red-500/20 text-red-400',
    dot: 'border-red-500 bg-red-500',
    check: 'text-white',
    ring: 'focus-visible:ring-red-500/50',
  },
};

// Shared look for the card (both the group items and the standalone version)
const cardClass = (selected: boolean, variant: FullCheckboxVariant, disabled?: boolean) => clsx(
  // transition-colors, NOT transition-all: "all" also animates the focus outline from the
  // text color to transparent on click, which flashes a white border
  'flex w-full items-center gap-3.5 rounded-xl border p-3.5 text-left transition-colors',
  'focus:outline-none focus-visible:ring-2',
  VARIANTS[variant].ring,
  selected
    ? VARIANTS[variant].card
    : clsx('border-secondary-border bg-zinc-900/40 hover:bg-zinc-900/80', VARIANTS[variant].hover),
  disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
);

function FullCheckboxIcon({ selected, icon, variant }: { selected: boolean; icon: React.ReactNode; variant: FullCheckboxVariant }) {
  return (
    <div className={clsx(
      'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors', // not size-9: Tailwind 3.3 lacks size-*
      selected ? VARIANTS[variant].icon : 'bg-zinc-900 text-subtle',
    )}>
      {icon}
    </div>
  );
}

function FullCheckboxDot({ selected, variant }: { selected: boolean; variant: FullCheckboxVariant }) {
  return (
    <div className={clsx(
      'flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border-2 transition-colors',
      selected ? VARIANTS[variant].dot : 'border-zinc-600 bg-transparent',
    )}>
      {selected && <CheckIcon size={10} weight="bold" className={VARIANTS[variant].check} />}
    </div>
  );
}

function FullCheckboxText({ label, description }: { label: string; description?: string }) {
  return (
    <div className="flex-1">
      <p className="text-sm font-medium text-zinc-200">{label}</p>
      {description && <p className="mt-0.5 text-xs text-subtle">{description}</p>}
    </div>
  );
}

export function FullCheckboxGroup<T extends string>({ options, value, onChange, disabled, variant = 'accent' }: FullCheckboxGroupProps<T>) {
  function toggle(opt: T) {
    if (disabled) return;
    onChange(value.includes(opt) ? value.filter((v) => v !== opt) : [...value, opt]);
  }

  return (
    <div className="flex flex-col gap-2">
      {options.map((opt) => {
        const selected = value.includes(opt.value);
        const v = opt.variant ?? variant;
        return (
          <button
            key={opt.value}
            type="button"
            role="checkbox"
            aria-checked={selected}
            onClick={() => toggle(opt.value)}
            disabled={disabled}
            className={cardClass(selected, v, disabled)}
          >
            {opt.icon && <FullCheckboxIcon selected={selected} icon={opt.icon} variant={v} />}
            <FullCheckboxText label={opt.label} description={opt.description} />
            <FullCheckboxDot selected={selected} variant={v} />
          </button>
        );
      })}
    </div>
  );
}

// Single standalone FullCheckbox for simpler use cases
interface FullCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  variant?: FullCheckboxVariant;
}

export function FullCheckbox({ checked, onChange, label, description, icon, disabled, variant = 'accent' }: FullCheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      className={cardClass(checked, variant, disabled)}
    >
      {icon && <FullCheckboxIcon selected={checked} icon={icon} variant={variant} />}
      <FullCheckboxText label={label} description={description} />
      <FullCheckboxDot selected={checked} variant={variant} />
    </button>
  );
}
