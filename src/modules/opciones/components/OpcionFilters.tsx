"use client";

import { Input } from "@/components/ui/input";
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

      <div className="w-[250px]">
        <label className="block text-sm font-medium text-gray-700 mb-1">Modulos</label>
        <select
          className="h-10 w-full rounded-md border border-gray-300 bg-white px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:opacity-50 disabled:bg-gray-50"
          value={selectedModulo}
          onChange={(e) => handleModuloChange(e.target.value)}
          disabled={!selectedSistema}
        >
          <option value="">
            {!selectedSistema
              ? "Primero selecciona sistema"
              : "Selecciona módulo"}
          </option>
          {modulos.map((m) => (
            <option key={m.modulos_id} value={m.modulos_id}>
              {m.nombre}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
