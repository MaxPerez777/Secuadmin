"use client"

import React from "react"
import Select, { StylesConfig } from "react-select"

export interface ComboboxOption {
    label: string
    value: string | number
}

interface ComboboxProps {
    options: ComboboxOption[]
    placeholder?: string
    emptyMessage?: string
    selected?: string | number
    onChange?: (value: string) => void
    disabled?: boolean
}

// Estilos personalizados para react-select
const customStyles: StylesConfig<ComboboxOption, false> = {
    control: (base, state) => ({
        ...base,
        height: '40px', // h-10
        minHeight: '40px',
        borderColor: state.isFocused ? '#F97316' : '#a6abad',
        boxShadow: 'none',
        '&:hover': {
            borderColor: '#F97316',
        },
        '&:focus': {
            borderColor: '#F97316',
        },
        borderRadius: '0.375rem',
        border: '1px solid #a6abad',
    }),
    option: (base, state) => ({
        ...base,
        backgroundColor: state.isSelected ? '#fff7ed' : 'white',
        color: '#374151',
        '&:hover': {
            backgroundColor: '#fff7ed',
        },
        cursor: 'pointer',
        fontSize: '0.875rem',
    }),
    menu: (base) => ({
        ...base,
        borderRadius: '0.375rem',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        border: '1px solid #a6abad',
        zIndex: 50,
    }),
    menuList: (base) => ({
        ...base,
        borderRadius: '0.375rem',
        padding: '0.25rem 0',
    }),
    singleValue: (base) => ({
        ...base,
        color: '#374151',
        fontSize: '0.875rem',
    }),
    placeholder: (base) => ({
        ...base,
        color: '#9ca3af',
        fontSize: '0.875rem',
    }),
    dropdownIndicator: (base) => ({
        ...base,
        color: '#6b7280',
        '&:hover': {
            color: '#374151',
        },
    }),
    indicatorSeparator: (base) => ({
        ...base,
        backgroundColor: '#e5e7eb',
    }),
    // Eliminar bordes internos del input
    input: (base) => ({
        ...base,
        border: 'none',
        boxShadow: 'none',
        outline: 'none',
        padding: 0,
        margin: 0,
        '&:focus-visible': {
            outline: 'none',
        },
    }),
    valueContainer: (base) => ({
        ...base,
        padding: '0 0.75rem',
        border: 'none',
        boxShadow: 'none',
    }),

}

export function Combobox({
    options,
    placeholder = "Seleccionar opción...",
    emptyMessage = "No se encontraron resultados.",
    selected,
    onChange,
    disabled,
}: ComboboxProps) {
    // Encontrar la opción seleccionada
    const selectedOption = options.find(option => option.value === selected)

    const handleChange = (selectedOption: ComboboxOption | null) => {
        if (selectedOption && onChange) {
            onChange(String(selectedOption.value))
        }
    }

    return (
        <div className="relative w-full mt-2">
            <Select<ComboboxOption, false>
                options={options}
                value={selectedOption || null}
                onChange={handleChange}
                placeholder={placeholder}
                isDisabled={disabled}
                isSearchable={true}
                noOptionsMessage={() => emptyMessage}
                styles={customStyles}
                className="w-full"
                classNamePrefix="rs"
            />
        </div>
    )
}
