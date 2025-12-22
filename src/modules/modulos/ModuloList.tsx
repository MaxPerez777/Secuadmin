
"use client";

import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { getEmpresas } from "@/services/apiEmpresa";
import { getSistemas } from "@/services/apiSistema";
import { Input } from "@/components/ui/input";
import { getOpciones } from "@/services/apiOpciones";
import { Sistema } from "@/types/sistemas";
import { Opcion } from "@/types/opciones";
import { deleteOpcion } from "@/services/apiOpciones";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";  
import { Checkbox } from "@/components/ui/checkbox";
import { createModulo } from "@/services/apiModulos";
import { createEmpresaSistemaModulo } from "@/services/apiEmpresaSistemaModulo";
import { getEmpresaSistemas } from "@/services/apiEmpresaSistema";


export default function ModuloList() {
  const [empresas, setEmpresas] = useState<
    { idEmpresa: number; razonSocial: string }[]
  >([]);
  const [sistemas, setSistemas] = useState<Sistema[]>([]);
  const [selectedEmpresa, setSelectedEmpresa] = useState<string>("");
  const [selectedSistema, setSelectedSistema] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [sistemaSeleccionado, setSistemaSeleccionado] = useState<boolean>(false);
  const [relacionesEmpresaSistema, setRelacionesEmpresaSistema] = useState<any[]>([]);
  const LIMITE_INICIAL = 12;
  const [showAddModule, setShowAddModule] = useState(false);
  const [nuevoModulo, setNuevoModulo] = useState({
  nombre: "",
  descripcion: "",
  url: "",
  icono: "",
  esActivo: true
});
  const [opciones, setOpciones] = useState<Opcion[]>([]);
  const [cargandoOpciones, setCargandoOpciones] = useState<boolean>(true);
  const [tabActivo, setTabActivo] = useState<
    "todos" | "recientes" | "activos"
  >("todos");
  const [page, setPage] = useState(1);
  const[mostrarTodas, setMostrarTodas] = useState<boolean>(false);
  useEffect(() => {
  const cargarDatosIniciales = async () => {
    try {
      // Cargar empresas
      const empresasData = await getEmpresas();
      setEmpresas(empresasData.data || []);
      // Cargar todas las relaciones empresa-sistema
      const relacionesResponse = await getEmpresaSistemas(1, 1000);
      setRelacionesEmpresaSistema(relacionesResponse.data || []);
    } catch (error) {
      console.error("Error cargando datos iniciales:", error);
    }
  };
  cargarDatosIniciales();
}, []);
// Modificar handleEmpresaChange
const handleEmpresaChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
  const empresaId = e.target.value;
  setSelectedEmpresa(empresaId);
  setSelectedSistema("");
  setSistemaSeleccionado(false);
  if (empresaId) {
    try {
      // Obtener todos los sistemas

      const sistemasData = await getSistemas();
      const todosLosSistemas = sistemasData.data || [];
      // Filtrar sistemas basados en las relaciones
      const sistemasFiltrados = todosLosSistemas.filter(sistema => {
        return relacionesEmpresaSistema.some(rel => 
          rel.idEmpresa === Number(empresaId) && 
          rel.idSistema === sistema.idSistema
        );
      });
      const sistemasFormateados: Sistema[] = sistemasFiltrados.map(sistema => ({
        idSistema: sistema.idSistema,
        nombre: sistema.nombre || "Sin nombre",
        descripcion: sistema.descripcion || "",
        version: sistema.version || "",
        esActivo: sistema.esActivo !== undefined ? sistema.esActivo : true,
        createdAt: sistema.createdAt || "",
        updatedAt: sistema.updatedAt || ""
      }));
      setSistemas(sistemasFormateados);
    } catch (error) {
      console.error("Error cargando sistemas:", error);
      setSistemas([{
        idSistema: 0,
        nombre: "Error al cargar sistemas",
        descripcion: "",
        version: "",
        esActivo: false,
        createdAt: "",
        updatedAt: ""
      }]);
    }
  } else {
    setSistemas([]);
  }
};
  const cargarOpciones = async () => {
    try {
      setCargandoOpciones(true);
      const response = await getOpciones(
        page,
        100,
        searchTerm ? searchTerm : undefined
      );
      setOpciones(response.data || []);
    } catch (error) {
      console.error("Error cargando opciones:", error);
    } finally {
      setCargandoOpciones(false);
    }
  };
  const router = useRouter();
  const handleDeleteOpcion = async (id: number) => {
    if (confirm("¿Estás seguro de que deseas eliminar esta opción?")) {
      try {
        await deleteOpcion(id);
        // Actualizar la lista de opciones después de eliminar
        cargarOpciones();
        toast({
          title: "Opción eliminada",
          description: "La opción se ha eliminado correctamente.",
        });
      } catch (error) {
        console.error("Error al eliminar la opción:", error);
        toast({
          title: "Error",
          description: "No se pudo eliminar la opción.",
          variant: "destructive",
        });
      }
    }
  };
    
 const cargarOpcionesPorSistema = async (idSistema: string) => {
  try {
    setCargandoOpciones(true);
    const opcionesResponse = await getOpciones(1, 1000, searchTerm || undefined);
    setOpciones(opcionesResponse.data || []); 
  } catch (error) {
    console.error("Error cargando opciones del sistema:", error);
    toast({
      title: "Error",
      description: "No se pudieron cargar las opciones del sistema",
      variant: "destructive",
    });
  } finally {
    setCargandoOpciones(false);
  }
};


    const handleAddModule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      
      toast({
        title: "Módulo registrado",
        description: "El módulo se ha registrado correctamente.",
      });
      
      setShowAddModule(false);
      // Limpiar el formulario
      setNuevoModulo({
        nombre: "",
        descripcion: "",
        url: "",
        icono: "",
        esActivo: true
      });
      
    } catch (error) {
      console.error("Error al registrar el módulo:", error);
      toast({
        title: "Error",
        description: "No se pudo registrar el módulo.",
        variant: "destructive",
      });
    }
  };
  const handleEditOpcion = (id: number) => {
    router.push(`/opciones/editar/${id}`);
  };
  useEffect(() => {
    if (!selectedSistema){
      setOpciones([]);
      return;
    }
    cargarOpcionesPorSistema(selectedSistema);
  }, [selectedSistema]);

  const opcionesProcesadas = (() => {
    let data = [...opciones];

    if (tabActivo === "activos") {
      data = data.filter((o) => o.esActivo);
    }

    if (tabActivo === "recientes") {
      data = data.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
    }
    return data;
  })();
  const opcionesVisibles = mostrarTodas
    ? opcionesProcesadas
    : opcionesProcesadas.slice(0, LIMITE_INICIAL);
  return (
    <div className="space-y-6">
      {/* ================= HEADER ================= */}
      <div className="flex justify-between items-center">
        <div>
          <p className="mb-2 text-sm text-gray-500">
            Home /{" "}
            <span className="font-medium text-gray-700">
              Gestión de Módulos
            </span>
          </p>
          <h2 className="text-2xl font-bold text-gray-900">
            Gestión de Módulos
          </h2>
        </div>
        <Button 
          onClick={() => setShowAddModule(true)}
          className="bg-blue-900 hover:bg-blue-800 h-9"
        >
          <Plus className="mr-2 h-4 w-4" /> Agregar Módulo
        </Button>
        <Dialog open={showAddModule} onOpenChange={setShowAddModule}>
        <DialogContent className="sm:max-w-[500px] rounded-xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-black">
              Registro de Módulos
            </DialogTitle>
            <p className="text-sm text-gray-500">
              Complete la información del módulo
            </p>
          </DialogHeader>
          <form onSubmit={handleAddModule} className="space-y-5 mt-4">
            {/* Nombre */}
            <div className="space-y-1">
              <label className="text-sm font-medium text-black">Nombre del Módulo</label>
              <Input
                value={nuevoModulo.nombre}
                onChange={(e) =>
                  setNuevoModulo({ ...nuevoModulo, nombre: e.target.value })
                }
                className="text-black"
                placeholder="Gestión de Usuarios"
                required
              />
            </div>
            {/* Descripción */}
            <div className="space-y-1">
              <label className="text-sm font-medium text-black">Descripción</label>
              <Input
                value={nuevoModulo.descripcion}
                onChange={(e) =>
                  setNuevoModulo({ ...nuevoModulo, descripcion: e.target.value })
                }
                className="text-black"
                placeholder="Gestión de personas y usuarios"
              />
            </div>
            {/* Grid */}
            <div className="grid grid-cols-2 gap-4">
              {/* N° Orden */}
              <div className="space-y-1">
                <label className="text-sm font-medium text-black">N° Orden</label>
                <Input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  className="
                    text-gray-900
                    [appearance:textfield]
                    [&::-webkit-outer-spin-button]:appearance-none
                    [&::-webkit-inner-spin-button]:appearance-none
                  "
                />
              </div>
              {/* Activo */}
              <div className="flex items-center space-x-3 pt-6 text-gray-500">
                <Checkbox
                  id="activo"
                  onCheckedChange={(checked: boolean) =>
                    setNuevoModulo({ ...nuevoModulo, esActivo: checked })
                  }
                />
                <label htmlFor="activo" className="text-sm font-medium text-black">
                  Activo
                </label>
              </div>
            </div>

            {/* Botones */}
            <div className="flex justify-center gap-4 pt-6">
              <Button
                type="submit"
                className="bg-blue-900 hover:bg-blue-800 px-8 py-2 text-white"
              >
                Guardar
              </Button>
              <Button
                type="button"
                onClick={() => setShowAddModule(false)}
                className="border border-red-500 text-red-500 hover:bg-red-50 px-8 py-2"
              >
                Cancelar
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      </div>
      {/* ================= CONTENEDOR ================= */}
      <div className="bg-white border-2 rounded-lg p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Lista de Módulos disponibles
          </h3>

          {/* ================= FILTROS ================= */}
          <div className="flex flex-wrap items-end gap-4">
            {/* Empresa */}
            <div className="w-[260px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Empresa
              </label>
              <select
                className="h-10 w-full rounded-md border border-gray-300 bg-white px-4 py-2 text-sm text-black"
                value={selectedEmpresa}
                onChange={handleEmpresaChange}
                defaultValue=""
              >
                <option value="" disabled hidden >
                  seleciona una empresa 
                </option>
                {empresas.map((empresa) => (
                  <option
                    key={empresa.idEmpresa}
                    value={empresa.idEmpresa}
                  >
                    {empresa.razonSocial}
                  </option>
                ))}
              </select>
            </div>
            {/* Sistema */}
            <div className="w-[250px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sistema
              </label>
              <select
                className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-black"
                value={selectedSistema}
                onChange={(e) => {
                  setSelectedSistema(e.target.value);
                  setSistemaSeleccionado(!!e.target.value);
                }}
                disabled={!selectedEmpresa || sistemas.length === 0}
              >
                <option value="">
                  {!selectedEmpresa 
                    ? "Primero selecciona una empresa" 
                    : sistemas.length === 0 
                      ? "No hay sistemas disponibles" 
                      : "Selecciona un sistema"}
                </option>
                {sistemas.map((sistema) => (
                  <option 
                    key={sistema.idSistema} 
                    value={sistema.idSistema.toString()}
                  >
                    {sistema.nombre}
                  </option>
                ))}
              </select>
                                      {/* Mensaje de estado */}
                              {/*   {!selectedEmpresa ? (
                                  <div className="py-12 text-center">
                                    {/* <p className="text-gray-500 text-lg">
                                      Por favor selecciona una empresa y un sistema para ver los módulos disponibles.
                                    </p> */}
                                {/*} </div>
                                ) : !sistemaSeleccionado ? (
                                  <div className="py-12 text-center">
                                    <p className="text-gray-500 text-lg">
                                      Por favor selecciona un sistema para ver los módulos disponibles.
                                    </p>
                                  </div>  
                                    ) : null
                                    */}
            </div>
            {/* Buscar */}
            <div className="relative w-[260px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                &nbsp;
              </label>
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="search"
                placeholder="Buscar módulos..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(e.target.value)
                }
              />
            </div>
          </div>
        </div>
        {/* ================= TABS ================= */}
        <div className="border-b">
          <div className="flex gap-2 overflow-x-auto pb-2">
            <button
              onClick={() => setTabActivo("recientes")}
              className={`px-4 py-2 text-sm font-medium rounded-md whitespace-nowrap
                ${
                  tabActivo === "recientes"
                    ? "bg-blue-900 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
            >
              Recientes
            </button>

            <button
              onClick={() => setTabActivo("activos")}
              className={`px-4 py-2 text-sm font-medium rounded-md whitespace-nowrap
                ${
                  tabActivo === "activos"
                    ? "bg-blue-900 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
            >
              Activos
            </button>
            <button
              onClick={() => setTabActivo("todos")}
              className={`px-4 py-2 text-sm font-medium rounded-md whitespace-nowrap
                ${
                  tabActivo === "todos"
                    ? "bg-blue-900 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
            >
              Todos
            </button>
          </div>
        </div>
        {/* ================= CARDS ================= */}
        <div
          className="grid grid-cols-1  sm:grid-cols-2 md:grid-cols-3lg:grid-cols-4 xl:grid-cols-6 gap-4 justify-center">
          {cargandoOpciones ? (
            <p className="text-gray-500">
              Cargando opciones...
            </p>
          ) : opcionesVisibles.length === 0 ? (
            <p className="text-gray-500">
              No hay opciones disponibles
            </p>
          ) : (
            opcionesVisibles.map((opcion) => (
              <div
                key={opcion.idOpcion}
                className="relative border rounded-xl p-3 bg-white hover:shadow-md transition flex flex-col gap-1"
                style={{ width: '200px', height: '200px' }} // ancho y alto fijo cuadrado
              >
                {/* Badge */}
                <span
                  className={`absolute top-2 left-2 text-xs font-medium px-2 py-1 rounded-full
                    ${
                      opcion.esActivo
                        ? "bg-blue-100 text-blue-700"
                        : "bg-gray-200 text-gray-600"
                    }`}
                >
                  {opcion.esActivo ? "Activo" : "Inactivo"}
                </span>
                {/* Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="absolute top-2 right-2 text-gray-400 hover:text-gray-600">
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" 
                className="z-/[9999] bg-white shadow-lg rounded-md border border-gray-200"> 
                  <DropdownMenuItem 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditOpcion(opcion.idOpcion);
                    }}
                    className="cursor-pointer text-black"
                  >
                    <Pencil className="mr-2 h-4 w-4" />
                    <span>Editar</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteOpcion(opcion.idOpcion);
                    }}
                    className="cursor-pointer text-red-600 focus:text-red-600"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    <span>Eliminar</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
                {/* Icon */}
                <div className="flex justify-center mt-6 mb-2">
                  {opcion.icono ? (
                    <img
                      src={opcion.icono}
                      alt={opcion.nombre}
                      className="h-10 w-10 object-contain"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 text-lg">
                      📦
                    </div>
                  )}
                </div>
                {/* Title */}
                <h4 className="text-center font-semibold text-gray-900 text-sm leading-tight">
                  {opcion.nombre}
                </h4>
                {/* Description */}
                <p className="text-center text-xs text-gray-500 mt-1 line-clamp-2">
                  {opcion.descripcion || "Sin descripción"}
                </p>
              </div>
            ))
          )}
        </div>
         {/* VER MÁS */}
        {!mostrarTodas && opcionesProcesadas.length > LIMITE_INICIAL && (
          <div className="flex justify-center pt-4 text-blue-900">
            <Button
              variant="outline"
              onClick={() => setMostrarTodas(true)}
              className="px-4 py-2"
            >
              Ver más
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
