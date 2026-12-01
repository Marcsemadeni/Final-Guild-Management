export interface FilterOption {
  value: string
  label: string
}

export interface FilterDef {
  id: string
  label: string
  /** "" means no filter ("Any …") */
  value: string
  anyLabel: string
  options: FilterOption[]
  onChange: (value: string) => void
}

interface FilterBarProps {
  filters: FilterDef[]
  onClear: () => void
}

/**
 * Dropdown filters plus Clear Filters. Reused on All Adventurers and, later, the
 * Quest Board with different options (docs/components.md).
 */
export default function FilterBar({ filters, onClear }: FilterBarProps) {
  const active = filters.some((f) => f.value !== '')

  return (
    <div
      role="search"
      aria-label="Filters"
      className="flex flex-col gap-3 rounded-lg border border-parchment-dark bg-white/60 p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-end"
    >
      {filters.map((filter) => (
        <div key={filter.id} className="sm:w-56">
          <label htmlFor={`filter-${filter.id}`} className="mb-1 block text-sm font-medium text-ink">
            {filter.label}
          </label>
          <select
            id={`filter-${filter.id}`}
            value={filter.value}
            onChange={(event) => filter.onChange(event.target.value)}
            className="w-full rounded border border-leather/30 bg-white/70 px-3 py-2 text-ink focus:border-leather focus:ring-2 focus:ring-leather/30 focus:outline-none"
          >
            <option value="">{filter.anyLabel}</option>
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      ))}
      <button
        type="button"
        onClick={onClear}
        disabled={!active}
        className="rounded px-3 py-2 text-sm font-medium text-leather underline-offset-2 hover:underline disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:no-underline"
      >
        Clear Filters
      </button>
    </div>
  )
}
