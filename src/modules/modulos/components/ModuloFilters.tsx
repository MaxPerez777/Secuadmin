"use client";

import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface Props {
  empresas: any[];
  sistemas: any[];
  selectedEmpresa: string;
  selectedSistema: string;
  searchTerm: string;
  onEmpresaChange: (v: string) => void;
  onSistemaChange: (v: string) => void;
  onSearchChange: (v: string) => void;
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
}: Props) {
  const handleSistemaChange = (idSistema: string) => {
    onSistemaChange(idSistema);
    onSearchChange(""); // Clear search when sistema changes
  };

  const handleEmpresaChange = (idEmpresa: string) => {
    onEmpresaChange(idEmpresa);
    onSistemaChange(""); // Reset sistema when empresa changes
    onSearchChange(""); // Clear search when empresa changes
  };

  return (
    <div className="flex flex-wrap items-end gap-4 justify-end">
      <div className="w-[260px]">
        <label className="block text-sm font-medium text-gray-700 mb-1">Empresa</label>
        <select
          className="h-10 w-full rounded-md border border-black bg-white px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          value={selectedEmpresa}
          onChange={(e) => handleEmpresaChange(e.target.value)}
        >
          <option value="">Selecciona una empresa</option>
          {empresas.map((e) => (
            <option key={e.idEmpresa} value={e.idEmpresa}>
              {e.razonSocial}
            </option>
          ))}
        </select>
      </div>

      <div className="w-[250px]">
        <label className="block text-sm font-medium text-gray-700 mb-1">Sistema</label>
        <select
          className="h-10 w-full rounded-md border border-gray-300 bg-white px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:opacity-50 disabled:bg-gray-50"
          value={selectedSistema}
          onChange={(e) => handleSistemaChange(e.target.value)}
          disabled={!selectedEmpresa}
        >
          <option value="">
            {!selectedEmpresa
              ? "Primero selecciona empresa"
              : "Selecciona sistema"}
          </option>
          {sistemas.map((s) => (
            <option key={s.idSistema} value={s.idSistema}>
              {s.nombre}
            </option>
          ))}
        </select>
      </div>

      <div className="relative w-[260px]">
        <label className="block text-sm font-medium text-gray-700 mb-1">&nbsp;</label>
        <div className="relative">
          <Search className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 ${!selectedSistema ? 'text-gray-300' : 'text-gray-400'}`} />
          <Input
            placeholder={!selectedSistema ? "Selecciona un sistema para buscar" : "Buscar módulos..."}
            className={`pl-10 border rounded-md text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-black ${!selectedSistema ? 'border-gray-300 bg-gray-50' : 'border-gray-400'}`}
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            disabled={!selectedSistema}
          />
        </div>
      </div>
    </div>
  );
}