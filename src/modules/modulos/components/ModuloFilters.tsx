"use client";

import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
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
        <Select
          className="h-10 w-full cursor-pointer"
          options={[
            { value: "", label: "Selecciona una empresa" },
            ...empresas.map((e) => ({
              value: e.idEmpresa.toString(),
              label: e.razonSocial
            }))
          ]}
          value={selectedEmpresa}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleEmpresaChange(e.target.value)}
        />
      </div>

      <div className="w-[250px]">
        <label className="block text-sm font-medium text-gray-700 mb-1">Sistema</label>
        <Select
          className="h-10 w-full cursor-pointer"
          options={[
            { 
              value: "",
              label: !selectedEmpresa ? "Primero selecciona empresa" : "Selecciona sistema"
            },
            ...sistemas.map((s) => ({
              value: s.idSistema.toString(),
              label: s.nombre
            }))
          ]}
          value={selectedSistema}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleSistemaChange(e.target.value)}
          disabled={!selectedEmpresa}
        />
      </div>

      <div className="relative w-[260px]">
        <label className="block text-sm font-medium text-gray-700 mb-1">&nbsp;</label>
        <div className="relative">
          <Search className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 ${!selectedSistema ? 'text-gray-300' : 'text-gray-400'}`} />
          <Input
            placeholder={!selectedSistema ? "Selecciona un sistema para buscar" : "Buscar módulos..."}
            className={`pl-10 border rounded-md text-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-black transition-all duration-200 hover:border-orange-400 ${!selectedSistema ? 'border-gray-300 bg-gray-50' : 'border-gray-400 hover:shadow-sm'}`}
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            disabled={!selectedSistema}
          />
        </div>
      </div>
    </div>
  );
}