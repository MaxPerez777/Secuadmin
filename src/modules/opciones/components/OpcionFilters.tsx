"use client";

import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Search } from "lucide-react";

interface Props {
  empresas: any[];
  sistemas: any[];
  modulos: any[];
  selectedEmpresa: string;
  selectedSistema: string;
  selectedModulo: string;
  searchTerm: string;
  onEmpresaChange: (v: string) => void;
  onSistemaChange: (v: string) => void;
  onModuloChange: (v: string) => void;
  onSearchChange: (v: string) => void;
}

export function OpcionFilters({
  empresas,
  sistemas,
  modulos,
  selectedEmpresa,
  selectedSistema,
  selectedModulo,
  searchTerm,
  onEmpresaChange,
  onSistemaChange,
  onModuloChange,
  onSearchChange,
}: Props) {
  const handleSistemaChange = (idSistema: string) => {
    onSistemaChange(idSistema);
    onModuloChange(""); // Reset modulo when sistema changes
    onSearchChange(""); // Clear search when sistema changes
  };

  const handleEmpresaChange = (idEmpresa: string) => {
    onEmpresaChange(idEmpresa);
    onSistemaChange(""); // Reset sistema when empresa changes
    onModuloChange(""); // Reset modulo when empresa changes
    onSearchChange(""); // Clear search when empresa changes
  };

  const handleModuloChange = (idModulo: string) => {
    onModuloChange(idModulo);
    onSearchChange(""); // Clear search when modulo changes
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

      <div className="w-[250px]">
        <label className="block text-sm font-medium text-gray-700 mb-1">Modulos</label>
        <Select
          className="h-10 w-full cursor-pointer"
          options={[
            { 
              value: "",
              label: !selectedSistema ? "Primero selecciona sistema" : "Selecciona módulo"
            },
            ...modulos.map((m) => ({
              value: m.modulos_id.toString(),
              label: m.nombre
            }))
          ]}
          value={selectedModulo}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleModuloChange(e.target.value)}
          disabled={!selectedSistema}
        />
      </div>
    </div>
  );
}
