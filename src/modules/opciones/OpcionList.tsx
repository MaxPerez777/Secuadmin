"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";
import { toast } from "@/components/ui/use-toast";

import {getEmpresas} from "@/services/apiEmpresa";
import { getEmpresaSistemas } from "@/services/apiEmpresaSistema";
import { getEmpresaSistemaModulos } from "@/services/apiEmpresaSistemaModulo";
import { getSistemas } from "@/services/apiSistema";
import { getModulos } from "@/services/apiModulos";
import { getEmpresaModuloOpciones } from "@/services/apiEmpresaModuloOpcion";
import { EmpresaModuloOpcion } from "@/types/empresaModuloOpcion";
import { Modulo } from "@/types/modulos";
import { Sistema } from "@/types/sistemas";
import { Empresa } from "@/types/empresas";
import {
  getOpciones,
  createOpcion,
  updateOpcion,
  deleteOpcion,
} from "@/services/apiOpciones";

import { OpcionFilters } from "./components/OpcionFilters";
import { OpcionCard } from "./OpcionCard";
import { OpcionManager } from "./OpcionManager";

import { Opcion } from "@/types/opciones";

export default function OpcionList() {
  const [empresas, setEmpresas] = useState<any[]>([]);
  const [sistemas, setSistemas] = useState<any[]>([]);
  const [modulos, setModulos] = useState<any[]>([]);
  const [relaciones, setRelaciones] = useState<any[]>([]);
  const [opciones, setOpciones] = useState<Opcion[]>([]);

  const [empresa, setEmpresa] = useState("");
  const [sistema, setSistema] = useState("");
  const [modulo, setModulo] = useState("");
  const [search, setSearch] = useState("");
  
  const handleEmpresaChange = (idEmpresa: string) => {
    setEmpresa(idEmpresa);
    setSistema(""); 
    setModulo(""); 
  };
  const handleSistemaChange = (idSistema: string) => {
    setSistema(idSistema);
    setModulo(""); 
  };

  const [tab, setTab] = useState<"todos" | "recientes">("todos");
  const [openManager, setOpenManager] = useState(false);
  const [opcionEditando, setOpcionEditando] = useState<Opcion | null>(null);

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

  useEffect(() => {
    if (!sistema) return;
    (async () => {
      try {
        console.log('Cargando módulos para el sistema:', sistema);
        
        const relacionesModulos = await getEmpresaSistemaModulos(1, 1000);
        console.log('Relaciones módulos encontradas:', relacionesModulos.data);
        
        const todosModulos = await getModulos(1, 1000);
        console.log('Todos los módulos:', todosModulos.data);
        
        const modulosFiltrados = todosModulos.data.filter((m: any) =>
          relacionesModulos.data.some(
            (rel: any) =>
              rel.idSistema === Number(sistema) &&
              rel.idModulo === m.modulos_id &&
              rel.estado === 'ACTIVO'
          )
        );
        
        console.log('Módulos filtrados:', modulosFiltrados);
        setModulos(modulosFiltrados);
      } catch (error) {
        console.error('Error al cargar módulos:', error);
        setModulos([]);
      }
    })();
  }, [sistema]);

  const [todasLasOpciones, setTodasLasOpciones] = useState<Opcion[]>([]);

  useEffect(() => {
    const cargarTodasLasOpciones = async () => {
      const res = await getOpciones(1, 1000);
      const opcionesMapeadas = (res.data || []).map((op: any) => ({
        idOpcion: op.id_opcion,
        nombre: op.nombre,
        descripcion: op.descripcion,
        icono: op.icono,
        esActivo: op.es_activo,
        createdAt: op.created_at,
        updatedAt: op.updated_at
      }));
      setTodasLasOpciones(opcionesMapeadas);
    };
    cargarTodasLasOpciones();
  }, []);
  
  useEffect(() => {
    const filtrarOpciones = async () => {
      setOpciones([]);
      
      if (!empresa || !sistema || !modulo) {
        return;
      }
      try {
        const relacionesModulos = await getEmpresaSistemaModulos(1, 1000);
        
        const relacionModulo = relacionesModulos.data.find(rel => 
          rel.idEmpresa === Number(empresa) && 
          rel.idSistema === Number(sistema) &&
          rel.idModulo === Number(modulo) &&
          rel.estado === 'ACTIVO'
        );
        
        if (!relacionModulo) {
          return;
        }
        
        const relacionesOpciones = await getEmpresaModuloOpciones(1, 1000);
        
        const opcionesDeEsteModulo = relacionesOpciones.data.filter(rel => 
          rel.idEmpresaSistemaModulo === relacionModulo.idEmpresaSistemaModulo
        );
        
        const opcionesFiltradas = opcionesDeEsteModulo
          .filter((rel, index, self) => 
            self.findIndex(r => r.idOpcion === rel.idOpcion) === index
          )
          .map(rel => {
            const opcion = todasLasOpciones.find(op => op.idOpcion === rel.idOpcion);
            
            if (!opcion) {
              return {
                idOpcion: rel.idOpcion,
                nombre: rel.nombreAlias || `Opción ${rel.idOpcion}`,
                descripcion: `Descripción de la opción ${rel.idOpcion}`,
                icono: "box",
                esActivo: true,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              } as Opcion;
            }
            
            return opcion;
          })
          .filter(op => op !== undefined && op !== null);

        setOpciones(opcionesFiltradas);
      } catch (error) {
        console.error('Error al filtrar opciones:', error);
        setOpciones([]);
      }
    };
    filtrarOpciones();
  }, [empresa, sistema, modulo, todasLasOpciones]);

const handleCreate = async (data: any, id?: number) => {
  try {
    const opcionData = {
      ...data,
      icono: data.icono && data.icono.trim() !== "" ? data.icono : "box"
    };
    
    if (id) {
      // Editar opción existente
      console.log('Editando opción con datos:', opcionData);
      await updateOpcion(id, opcionData);
      toast({ 
        title: "Opción actualizada correctamente",
        description: "La opción se ha actualizado correctamente."
      });
    } else {
      // Crear nueva opción
      const nuevaOpcion = await createOpcion(opcionData);
      console.log('Opción creada:', nuevaOpcion);
      
      if (empresa && sistema && modulo) {
        const relacionesModulos = await getEmpresaSistemaModulos(1, 1000);
        const relacionModulo = relacionesModulos.data.find(rel => 
          rel.idEmpresa === Number(empresa) && 
          rel.idSistema === Number(sistema) &&
          rel.idModulo === Number(modulo) &&
          rel.estado === 'ACTIVO'
        );
        
        if (relacionModulo) {
          const relacionData = {
            id_empresa_sistema_modulo: relacionModulo.idEmpresaSistemaModulo,
            id_opcion: (nuevaOpcion as any)?.data?.id_opcion || (nuevaOpcion as any)?.id_opcion
          };
          
          console.log('Creando relación empresa-módulo-opción con:', relacionData);
          
          const response = await fetch('/api/proxy?service=config&path=empresa-modulo-opcion', {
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
            throw new Error(errorData.message || 'Error al crear la relación empresa-módulo-opción');
          }

          const relacionCreada = await response.json();
          console.log('Relación creada:', relacionCreada);
        }
      }
      
      toast({ 
        title: "Opción creada correctamente",
        description: "La opción se ha creado y vinculado al módulo correctamente."
      });
    }
    
    setOpenManager(false);
    
    const res = await getOpciones(1, 1000);
    const opcionesMapeadas = (res.data || []).map((op: any) => ({
      idOpcion: op.id_opcion,
      nombre: op.nombre,
      descripcion: op.descripcion,
      icono: op.icono,
      esActivo: op.es_activo,
      createdAt: op.created_at,
      updatedAt: op.updated_at
    }));
    setTodasLasOpciones(opcionesMapeadas);
    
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

  const handleEdit = (opcion: Opcion) => {
    setOpcionEditando(opcion);
    setOpenManager(true);
  };

  const handleCloseManager = () => {
    setOpenManager(false);
    setOpcionEditando(null);
  };

  const handleDelete = async (id: number) => {
  if (!confirm("¿Eliminar opción?")) return;

  try {
    // 1️⃣ Eliminar relaciones primero
    if (empresa && sistema && modulo) {
      const relacionesModulos = await getEmpresaSistemaModulos(1, 1000);
      const relacionModulo = relacionesModulos.data.find(
        (rel) =>
          rel.idEmpresa === Number(empresa) &&
          rel.idSistema === Number(sistema) &&
          rel.idModulo === Number(modulo) &&
          rel.estado === "ACTIVO"
      );

      if (relacionModulo) {
        const relaciones = await getEmpresaModuloOpciones(
          1,
          1000,
          relacionModulo.idEmpresaSistemaModulo
        );

        const relacionesDeEstaOpcion = relaciones.data.filter(
          (r: any) => r.idOpcion === id
        );

        for (const rel of relacionesDeEstaOpcion) {
          await fetch(
            `/api/proxy?service=config&path=empresa-modulo-opcion/${rel.idEmpresaModuloOpcion}`,
            { method: "DELETE", credentials: "include" }
          );
        }
      }
    }

    // 2️⃣ Eliminar la opción
    await deleteOpcion(id);

    toast({ title: "Opción eliminada correctamente" });

    // 3️⃣ Actualizar estado local
    setTodasLasOpciones((prev) => prev.filter((o) => o.idOpcion !== id));
    setOpciones((prev) => prev.filter((o) => o.idOpcion !== id));
  } catch (error) {
    toast({
      title: "Error al eliminar",
      description:
        error instanceof Error ? error.message : "Error inesperado",
      variant: "destructive",
    });
  }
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
        <div className="flex items-center gap-4">
          <div className="relative w-[300px]">
            <Input
              placeholder={!modulo ? "Selecciona un módulo para buscar" : "Buscar opciones..."}
              className={`pl-10 border rounded-md text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-black ${!modulo ? 'border-gray-300 bg-gray-50' : 'border-gray-400'}`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              disabled={!modulo}
            />
          </div>
          <Button 
            onClick={() => setOpenManager(true)} 
            className="bg-blue-900 hover:bg-[#10174B]"
            disabled={!modulo}
          >
            <Plus className="mr-2 h-4 w-4" /> Agregar Opción
          </Button>
        </div>
      </div>

      {/* CONTENEDOR */}
      <div className="bg-white border rounded-lg p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold text-black">Lista de opciones disponibles</h3>
          <OpcionFilters
            empresas={empresas}
            sistemas={sistemas}
            modulos={modulos}
            selectedEmpresa={empresa}
            selectedSistema={sistema}
            selectedModulo={modulo}
            searchTerm={search}           
            onEmpresaChange={handleEmpresaChange}
            onSistemaChange={handleSistemaChange}
            onModuloChange={setModulo}
            onSearchChange={setSearch}
          />
        </div>
        {/* TABS */}
        <div className="flex gap-2 border-b pb-2">
          {["recientes", "todos"].map((t) => (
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
          {opcionesProcesadas.length === 0 ? (
            <div className="col-span-full text-center py-8 text-gray-500">
              No hay opciones disponibles para este módulo
            </div>
          ) : (
            opcionesProcesadas
              .filter(op => op && op.idOpcion)
              // Eliminar duplicados por idOpcion antes de renderizar
              .filter((op, index, self) => 
                self.findIndex(o => o.idOpcion === op.idOpcion) === index
              )
              .map((op) => (
              <OpcionCard
                key={op.idOpcion}
                opcion={op}
                onEdit={() => handleEdit(op)}
                onDelete={() => handleDelete(op.idOpcion)}
              />
            ))
          )}
        </div>
      </div>
      {/* MODAL */}
      <OpcionManager
        open={openManager}
        onClose={handleCloseManager}
        onSubmit={handleCreate}
        sistemaId={sistema}
        opcion={opcionEditando}
      />
    </div>
  );
}
