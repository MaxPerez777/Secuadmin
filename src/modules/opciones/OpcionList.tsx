"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { toast } from "@/components/ui/use-toast";

import {getEmpresas} from "@/services/apiEmpresa";
import { getEmpresaSistemas } from "@/services/apiEmpresaSistema";
import { getEmpresaSistemaModulos } from "@/services/apiEmpresaSistemaModulo";
import { getSistemas } from "@/services/apiSistema";
import {
  getOpciones,
  createOpcion,
  deleteOpcion,
} from "@/services/apiOpciones";

import { OpcionFilters } from "./components/OpcionFilters";
import { OpcionCard } from "./OpcionCard";
import { OpcionManager } from "./OpcionManager";

import { Opcion } from "@/types/opciones";
import { ModuloFilters } from "../modulos/components/ModuloFilters";

export default function OpcionList() {
  const [empresas, setEmpresas] = useState<any[]>([]);
  const [sistemas, setSistemas] = useState<any[]>([]);
  const [relaciones, setRelaciones] = useState<any[]>([]);
  const [opciones, setOpciones] = useState<Opcion[]>([]);

  const [empresa, setEmpresa] = useState("");
  const [sistema, setSistema] = useState("");
  const [search, setSearch] = useState("");
  
  // Handle empresa change and reset sistema
  const handleEmpresaChange = (idEmpresa: string) => {
    setEmpresa(idEmpresa);
    setSistema(""); // Reset sistema when empresa changes
  };

  const [tab, setTab] = useState<"todos" | "activos" | "recientes">("todos");
  const [openManager, setOpenManager] = useState(false);

  useEffect(() => {
    (async () => {
      const emp = await getEmpresas();
      const rel = await getEmpresaSistemas(1, 1000);
      setEmpresas(emp.data || []);
      setRelaciones(rel.data || []);
    })();
  }, []);

  useEffect(() => {
    if (!empresa) return;
    (async () => {
      const sis = await getSistemas();
      setSistemas(
        sis.data.filter((s: any) =>
          relaciones.some(
            (r) =>
              r.idEmpresa === Number(empresa) &&
              r.idSistema === s.idSistema
          )
        )
      );
    })();
  }, [empresa, relaciones]);

  const [todasLasOpciones, setTodasLasOpciones] = useState<Opcion[]>([]);

  // Cargar todas las opciones al inicio
  useEffect(() => {
    const cargarTodasLasOpciones = async () => {
      const res = await getOpciones(1, 1000);
      setTodasLasOpciones(res.data || []);
    };
    cargarTodasLasOpciones();
  }, []);
  
  // Filtrar opciones cuando cambia empresa, sistema o se cargan todas las opciones
  useEffect(() => {
    const filtrarOpciones = async () => {
      if (!empresa || !sistema) {
        setOpciones([]);
        return;
      }
      try {
        // Obtener las relaciones empresa-sistema-módulo
        const relaciones = await getEmpresaSistemaModulos(1, 1000);
      
        // Obtener los datos completos de las opciones filtradas
        const opcionesFiltradas = relaciones.data
          .filter(rel => 
            rel.idEmpresa === Number(empresa) && 
            rel.idSistema === Number(sistema) &&
            rel.estado === 'ACTIVO'
          )
          // Obtener los datos completos de las opciones filtradas
          .map(rel => todasLasOpciones.find(op => op.idOpcion === rel.idModulo))
          .filter((op): op is Opcion => op !== undefined); // Type guard para asegurar que solo hay Opcion

        setOpciones(opcionesFiltradas);
      } catch (error) {
        console.error('Error al filtrar opciones:', error);
        setOpciones([]);
      }
    };
    filtrarOpciones();
  }, [empresa, sistema, todasLasOpciones]);

const handleCreate = async (data: any) => {
  try {
    // 1. Primero creamos la opción
    console.log('Creando opción con datos:', data);
    const nuevaOpcion = await createOpcion(data);
    console.log('Opción creada:', nuevaOpcion);
    
    // 2. Luego creamos la relación empresa-sistema-módulo
    if (empresa && sistema) {
      const fechaActual = new Date().toISOString();
      const relacionData = {
        id_empresa: Number(empresa),
        id_sistema: Number(sistema),
        id_opcion: (nuevaOpcion as any)?.data?.opciones_id || (nuevaOpcion as any)?.opciones_id,
        estado: 'ACTIVO',
        fecha_activacion: fechaActual,
        fecha_expiracion: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() // 1 año después
      };
      
      console.log('Creando relación con:', relacionData);
      
      const response = await fetch('/api/proxy?service=config&path=empresa-sistema-opcion', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(relacionData),
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Error en la respuesta del servidor:', {
          status: response.status,
          statusText: response.statusText,
          errorData
        });
        throw new Error(errorData.message || 'Error al crear la relación empresa-sistema-opcion');
      }

      const relacionCreada = await response.json();
      console.log('Relación creada:', relacionCreada);
    }
    
    toast({ 
      title: "Opción creada correctamente",
      description: "La opción se ha creado y vinculado al sistema correctamente."
    });
    
    setOpenManager(false);
    
    // Recargar las opciones
    const res = await getOpciones(1, 1000);
    setTodasLasOpciones(res.data || []);
  } catch (error) {
    console.error('Error detallado:', {
      error,
      message: error instanceof Error ? error.message : 'Error desconocido',
      stack: error instanceof Error ? error.stack : undefined
    });
    
    toast({ 
      title: "Error al crear opción",
      description: error instanceof Error ? error.message : "Ocurrió un error inesperado",
      variant: "destructive"
    });
  }
};

  const handleDelete = async (id: number) => {
    if (!confirm("¿Eliminar opción?")) return;
    await deleteOpcion(id);
    toast({ title: "Opción eliminada" });
    // Actualizar la lista de opciones después de eliminar
    const res = await getOpciones(1, 1000);
    setTodasLasOpciones(res.data || []);
  };
  // Procesamiento de las opciones
  const opcionesProcesadas = (() => {
    let data = [...opciones];

    if (search) {
      data = data.filter(
        (m) =>
          m.nombre.toLowerCase().includes(search.toLowerCase()) ||
          m.descripcion?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (tab === "activos") {
      data = data.filter((m) => m.esActivo);
    }

    if (tab === "recientes") {
      data.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
    }

    return data;
  })();

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-black">Gestión de Opciones</h2>
        <Button 
          onClick={() => setOpenManager(true)} 
          className="bg-blue-900 hover:bg-[#10174B]"
          disabled={!sistema}
        >
          <Plus className="mr-2 h-4 w-4" /> Agregar Opción
        </Button>
      </div>

      {/* CONTENEDOR */}
      <div className="bg-white border rounded-lg p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold text-black">Lista de opciones disponibles</h3>
          <ModuloFilters
            empresas={empresas}
            sistemas={sistemas}
            selectedEmpresa={empresa}
            selectedSistema={sistema}
            searchTerm={search}           
            onEmpresaChange={handleEmpresaChange}
            onSistemaChange={setSistema}
            onSearchChange={setSearch}
          />
        </div>

        {/* TABS */}
        <div className="flex gap-2 border-b pb-2">
          {["recientes", "activos", "todos"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t as any)}
              className={`px-4 py-2 rounded-md text-sm font-medium ${
                tab === t
                  ? "bg-[#10174B] text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* CARDS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
          {opcionesProcesadas.map((op) => (
            <OpcionCard
              key={op.idOpcion}
              opcion={op}
              onEdit={() => {}}
              onDelete={() => handleDelete(op.idOpcion)}
            />
          ))}
        </div>
      </div>+

      {/* MODAL */}
      <OpcionManager
        open={openManager}
        onClose={() => setOpenManager(false)}
        onSubmit={handleCreate}
        sistemaId={sistema}
      />
    </div>
  );
}
