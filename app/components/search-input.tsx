'use client'

import { forwardRef } from 'react'

interface SearchInputProps {
  onSearchChange: (query: string) => void
  defaultValue?: string
  placeholder?: string
  className?: string
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  function SearchInput({ onSearchChange, defaultValue, placeholder = 'type to search', className }, ref) {
    return (
      <label className={`flex items-baseline gap-2 w-full max-w-xs ${className ?? ''}`}>
        <span className="text-gray select-none">/</span>
        <input
          ref={ref}
          type="text"
          placeholder={placeholder}
          defaultValue={defaultValue}
          onChange={e => onSearchChange(e.target.value)}
          className="w-full bg-transparent border-b border-gray/40 focus:border-accent focus:outline-none py-1 text-foreground placeholder:text-gray"
        />
      </label>
    )
  }
)
