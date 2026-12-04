import { useState, type FormEvent } from 'react'

interface Props {
  loading: boolean
  onSearch: (name: string) => void
}

export function SearchForm({ loading, onSearch }: Props) {
  const [query, setQuery] = useState('')
  const disabled = query.trim().length < 2 || loading

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!disabled) onSearch(query.trim())
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-2xl bg-white/15 p-4 shadow-lg backdrop-blur sm:flex-row sm:items-end"
    >
      <div className="flex-1">
        <label htmlFor="city" className="mb-1 block text-sm font-medium text-sky-50">
          Cidade
        </label>
        <input
          id="city"
          name="city"
          type="text"
          autoComplete="off"
          placeholder="Ex.: Campinas"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full rounded-xl border border-white/30 bg-white/90 px-4 py-3 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-sky-300"
        />
      </div>
      <button
        type="submit"
        disabled={disabled}
        className="rounded-xl bg-amber-400 px-6 py-3 font-semibold text-slate-900 shadow transition hover:bg-amber-300 focus:outline-none focus:ring-4 focus:ring-amber-200 disabled:cursor-not-allowed disabled:opacity-60"
      >
        Buscar
      </button>
    </form>
  )
}
