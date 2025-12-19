import { useEffect, useState } from 'react';
import {
  getOpciones,
  createOpcion,
  updateOpcion,
  deleteOpcion,
} from '@/services/apiOpciones';

import { Opcion } from '@/types/opciones';

interface ModuloOpcionesProps {
  moduloId: number;
}

export function ModuloOpciones({ moduloId }: ModuloOpcionesProps) {
  const [opciones, setOpciones] = useState<Opcion[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const cargarOpciones = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getOpciones(1, 100);
      const opcionesDelModulo = response.data;

      setOpciones(opcionesDelModulo);
    } catch (err) {
      console.error('Error al cargar opciones:', err);
      setError('No se pudieron cargar las opciones');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarOpciones();
  }, [moduloId]);

  const handleCreateOpcion = async (nuevaOpcion: Partial<Opcion>) => {
    try {
      const opcionCreada = await createOpcion({
        ...nuevaOpcion,
        // 2. Usar una tabla de relación separada
        esActivo: true,
      } as Opcion); // Hacemos un cast a Opcion

      setOpciones((prev) => [...prev, opcionCreada]);
      return { success: true };
    } catch (error) {
      console.error('Error al crear opción:', error);
      return {
        success: false,
        error: 'No se pudo crear la opción',
      };
    }
  };

  const handleUpdateOpcion = async (
    id: number,
    datosActualizados: Partial<Opcion>
  ) => {
    try {
      const opcionActualizada = await updateOpcion(id, datosActualizados);

      setOpciones((prev) =>
        prev.map((op) =>
          op.idOpcion === id ? opcionActualizada : op
        )
      );

      return { success: true };
    } catch (error) {
      console.error('Error al actualizar opción:', error);
      return {
        success: false,
        error: 'No se pudo actualizar la opción',
      };
    }
  };

  const handleDeleteOpcion = async (id: number) => {
    if (!window.confirm('¿Estás seguro de eliminar esta opción?')) {
      return { success: false };
    }

    try {
      await deleteOpcion(id);

      setOpciones((prev) =>
        prev.filter((op) => op.idOpcion !== id)
      );

      return { success: true };
    } catch (error) {
      console.error('Error al eliminar opción:', error);
      return {
        success: false,
        error: 'No se pudo eliminar la opción',
      };
    }
  };

  if (loading) {
    return <div className="p-4">Cargando opciones...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-500">{error}</div>;
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">
          Opciones del Módulo
        </h3>

        <button
          onClick={() => {
            // Aquí puedes abrir un modal o formulario
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Agregar Opción
        </button>
      </div>

      {opciones.length === 0 ? (
        <p className="text-gray-500">
          No hay opciones disponibles para este módulo.
        </p>
      ) : (
        <ul className="divide-y divide-gray-200">
          {opciones.map((opcion) => (
            <li
              key={opcion.idOpcion}
              className="py-3 flex justify-between items-center"
            >
              <div>
                <h4 className="font-medium">{opcion.nombre}</h4>

                {opcion.descripcion && (
                  <p className="text-sm text-gray-500">
                    {opcion.descripcion}
                  </p>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    // Abrir modal edición
                  }}
                  className="text-blue-600 hover:text-blue-800"
                >
                  Editar
                </button>

                <button
                  onClick={() => handleDeleteOpcion(opcion.idOpcion)}
                  className="text-red-600 hover:text-red-800"
                >
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
