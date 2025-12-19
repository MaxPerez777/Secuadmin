import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Filter, X } from 'lucide-react';
import { useState, useEffect } from 'react';

interface Empresa {
  id: number;
  razonSocial: string;
}

interface Sistema {
  id: number;
  nombre: string;
}

interface ModuloFiltersProps {
  empresas: Empresa[];
  sistemas: Sistema[];
  selectedEmpresa: string;
  selectedSistema: string;
  searchTerm: string;
  onEmpresaChange: (value: string) => void;
  onSistemaChange: (value: string) => void;
  onSearchChange: (value: string) => void;
  onResetFilters: () => void;
  loading?: boolean;
}

export function ModuloFilters({
  empresas,
  sistemas,
  selectedEmpresa,
  selectedSistema,
  searchTerm,
  onEmpresaChange,
  onSistemaChange,
  onSearchChange,
  onResetFilters,
  loading = false
}: ModuloFiltersProps) {
  const [hasFilters, setHasFilters] = useState(false);

  // Verificar si hay filtros activos
  useEffect(() => {
    setHasFilters(!!selectedEmpresa || !!selectedSistema || !!searchTerm);
  }, [selectedEmpresa, selectedSistema, searchTerm]);

  return (
    <div className="space-y-4 mb-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-gray-500" />
          <h2 className="text-lg font-medium">Filtros</h2>
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onResetFilters}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              <X className="h-4 w-4 mr-1" />
              Limpiar filtros
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        {/* Filtro de Empresa */}
        <div className="w-full md:w-64">
          <label htmlFor="empresa" className="block text-sm font-medium text-gray-700 mb-1">
            Empresa
          </label>
          <div className="relative">
            <select
              id="empresa"
              value={selectedEmpresa}
              onChange={(e) => onEmpresaChange(e.target.value)}
              className="w-full pl-3 pr-10 py-2 text-base border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
              disabled={loading}
            >
              <option value="">Selecciona una empresa</option>
              {empresas.map((empresa) => (
                <option key={empresa.id} value={empresa.id}>
                  {empresa.razonSocial}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg
                className="h-5 w-5 text-gray-400"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 011.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Filtro de Sistema */}
        <div className="w-full md:w-64">
          <label htmlFor="sistema" className="block text-sm font-medium text-gray-700 mb-1">
            Sistema
          </label>
          <div className="relative">
            <select
              id="sistema"
              value={selectedSistema}
              onChange={(e) => onSistemaChange(e.target.value)}
              disabled={!selectedEmpresa || loading}
              className="w-full pl-3 pr-10 py-2 text-base border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none disabled:opacity-75"
            >
              <option value="">Selecciona un sistema</option>
              {sistemas.map((sistema) => (
                <option key={sistema.id} value={sistema.id}>
                  {sistema.nombre}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg
                className={`h-5 w-5 ${!selectedEmpresa ? 'text-gray-300' : 'text-gray-400'}`}
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 011.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Búsqueda */}
        <div className="flex-1">
          <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
            Buscar
          </label>
          <div className="relative rounded-md shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <Input
              id="search"
              type="text"
              placeholder="Buscar módulos..."
              className="pl-10 w-full"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              disabled={loading}
            />
            {searchTerm && (
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => onSearchChange('')}
              >
                <X className="h-4 w-4 text-gray-400 hover:text-gray-600" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}