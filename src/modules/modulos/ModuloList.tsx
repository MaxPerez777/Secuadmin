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
  getModulos,
  createModulo,
  deleteModulo,
} from "@/services/apiModulos";

import { ModuloFilters } from "./components/ModuloFilters";
import { ModuloCard } from "./ModuloCard";
import { ModuloManager } from "./ModuloManager";

import { Modulo } from "@/types/modulos";

export default function ModuloList() {
  const [empresas, setEmpresas] = useState<any[]>([]);
  const [sistemas, setSistemas] = useState<any[]>([]);
  const [relaciones, setRelaciones] = useState<any[]>([]);
  const [modulos, setModulos] = useState<Modulo[]>([]);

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

  const [todosLosModulos, setTodosLosModulos] = useState<Modulo[]>([]);

  // Cargar todos los módulos al inicio
  useEffect(() => {
    const cargarTodosLosModulos = async () => {
      const res = await getModulos(1, 1000);
      setTodosLosModulos(res.data || []);
    };
    cargarTodosLosModulos();
  }, []);
  // Filtrar módulos cuando cambia empresa, sistema o se cargan todos los módulos
  useEffect(() => {
    const filtrarModulos = async () => {
      if (!empresa || !sistema) {
        setModulos([]);
        return;
      }
      try {
        // Obtener las relaciones empresa-sistema-módulo
        const relaciones = await getEmpresaSistemaModulos(1, 1000);
      
        // Obtener los datos completos de los módulos filtrados
        const modulosFiltrados = relaciones.data
          .filter(rel => 
            rel.idEmpresa === Number(empresa) && 
            rel.idSistema === Number(sistema) &&
            rel.estado === 'ACTIVO'
          )
          // Obtener los datos completos de los módulos filtrados
          .map(rel => todosLosModulos.find(mod => mod.modulos_id === rel.idModulo))
          .filter((mod): mod is Modulo => mod !== undefined); // Type guard para asegurar que solo hay Modulo

        setModulos(modulosFiltrados);
      } catch (error) {
        console.error('Error al filtrar módulos:', error);
        setModulos([]);
      }
    };
    filtrarModulos();
  }, [empresa, sistema, todosLosModulos]);

const handleCreate = async (data: any) => {
  try {
    // 1. Primero creamos el módulo
    console.log('Creando módulo con datos:', data);
    const nuevoModulo = await createModulo(data);
    console.log('Módulo creado:', nuevoModulo);
    
    // 2. Luego creamos la relación empresa-sistema-módulo
    if (empresa && sistema) {
      const fechaActual = new Date().toISOString();
      const relacionData = {
        id_empresa: Number(empresa),
        id_sistema: Number(sistema),
        id_modulo: (nuevoModulo as any)?.data?.modulos_id || (nuevoModulo as any)?.modulos_id,
        estado: 'ACTIVO',
        fecha_activacion: fechaActual,
        fecha_expiracion: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() // 1 año después
      };
      
      console.log('Creando relación con:', relacionData);
      
      const response = await fetch('/api/proxy?service=config&path=empresa-sistema-modulo', {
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
        throw new Error(errorData.message || 'Error al crear la relación empresa-sistema-módulo');
      }

      const relacionCreada = await response.json();
      console.log('Relación creada:', relacionCreada);
    }
    
    toast({ 
      title: "Módulo creado correctamente",
      description: "El módulo se ha creado y vinculado al sistema correctamente."
    });
    
    setOpenManager(false);
    
    // Recargar los módulos
    const res = await getModulos(1, 1000);
    setTodosLosModulos(res.data || []);
  } catch (error) {
    console.error('Error detallado:', {
      error,
      message: error instanceof Error ? error.message : 'Error desconocido',
      stack: error instanceof Error ? error.stack : undefined
    });
    
    toast({ 
      title: "Error al crear módulo",
      description: error instanceof Error ? error.message : "Ocurrió un error inesperado",
      variant: "destructive"
    });
  }
};

{/*  const handleCreate = async (data: any) => {
  try {
    // 1. Primero creamos el módulo
    const nuevoModulo = await createModulo(data);
    
    // 2. Luego creamos la relación con el sistema
    if (sistema) {
      await fetch('/api/proxy?service=config&path=modulos-sistemas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          idModulo: nuevoModulo.modulos_id,
          idSistema: Number(sistema),
          estado: 'ACTIVO'
        }),
        credentials: 'include',
      });
    }
    
    toast({ title: "Módulo creado correctamente" });
    setOpenManager(false);
    
    // Recargar todos los módulos después de crear uno nuevo
    const res = await getModulos(1, 1000);
    setTodosLosModulos(res.data || []);
  } catch (error) {
    console.error('Error al crear módulo:', error);
    toast({ 
      title: "Error al crear módulo",
      variant: "destructive"
    });
    throw error;
  }
};*/}
{/*  const handleCreate = async (data: any) => {
    try {
      // 1. Primero creamos el módulo
      const nuevoModulo = await createModulo(data);
      
      // 2. Luego creamos la relación con el sistema
      if (sistema) {
        await fetch('/api/proxy?service=config&path=modulos-sistemas', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            idModulo: nuevoModulo.modulos_id,
            idSistema: Number(sistema),
            estado: 'ACTIVO'
          }),
          credentials: 'include',
        });
      }
      
      toast({ title: "Módulo creado correctamente" });
      setOpenManager(false);
      
      // Recargar todos los módulos después de crear uno nuevo
      const res = await getModulos(1, 1000);
      setTodosLosModulos(res.data || []);
    } catch (error) {
      console.error('Error al crear módulo:', error);
      toast({ 
        title: "Error al crear módulo",
        variant: "destructive"
      });
      throw error; // Re-lanzar el error para manejarlo en el componente padre si es necesario
    }
  };*/}

  const handleDelete = async (id: number) => {
    if (!confirm("¿Eliminar módulo?")) return;
    await deleteModulo(id);
    toast({ title: "Módulo eliminado" });
    // Actualizar la lista de módulos después de eliminar
    const res = await getModulos(1, 1000);
    setTodosLosModulos(res.data || []);
  };
  //  PROCESAMIENTO (COMO TU CÓDIGO ORIGINAL)
  const modulosProcesados = (() => {
    let data = [...modulos];

    if (search) {
      data = data.filter(
        (m) =>
          m.nombre.toLowerCase().includes(search.toLowerCase()) ||
          m.descripcion?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (tab === "activos") {
      data = data.filter((m) => m.es_activo);
    }

    if (tab === "recientes") {
      data.sort(
        (a, b) =>
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
      );
    }

    return data;
  })();

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-black">Gestión de Módulos</h2>
        <Button 
          onClick={() => setOpenManager(true)} 
          className="bg-blue-900 hover:bg-blue-700"
          disabled={!sistema}
        >
          <Plus className="mr-2 h-4 w-4" /> Agregar Módulo
        </Button>
      </div>

      {/* CONTENEDOR */}
      <div className="bg-white border rounded-lg p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold text-black">Lista de módulos disponibles</h3>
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
                  ? "bg-blue-900 text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* CARDS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
          {modulosProcesados.map((m) => (
            <ModuloCard
              key={m.modulos_id}
              modulo={m}
              onEdit={() => {}}
              onDelete={() => handleDelete(m.modulos_id)}
            />
          ))}
        </div>
      </div>

      {/* MODAL */}
      <ModuloManager
        open={openManager}
        onClose={() => setOpenManager(false)}
        onSubmit={handleCreate}
        sistemaId={sistema}
      />
    </div>
  );
}
