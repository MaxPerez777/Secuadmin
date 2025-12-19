import { Modulo } from '@/types/modulos';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Star, 
  Clock, 
  MoreVertical,
  ExternalLink,
  Home,
  Settings,
  Users,
  FileText,
} from 'lucide-react';
import { useRouter } from 'next/router';
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  'home': Home,
  'settings': Settings,
  'users': Users,
  'file-text': FileText,
};

interface ModuloCardProps {
  modulo: Modulo;
  onFavoriteToggle?: (id: number) => void;
  isFavorite?: boolean;
  isRecent?: boolean;
}

export function ModuloCard({ 
  modulo, 
  onFavoriteToggle, 
  isFavorite = false,
  isRecent = false
}: ModuloCardProps) {
  const router = useRouter();

  const handleCardClick = () => {
    // Navegar al detalle del módulo o abrir opciones
    router.push(`/modulos/${modulo.modulos_id}`);
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFavoriteToggle?.(modulo.modulos_id);
  };

  const Icono = iconMap[modulo.icono] || Home;

  return (
    <div 
      className="relative bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200 cursor-pointer group"
      onClick={handleCardClick}
    >
      {/* Encabezado con icono y acciones */}
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Icono className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900 group-hover:text-blue-600">
                {modulo.nombre}
              </h3>
              <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                {modulo.descripcion}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-1">
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8"
              onClick={handleFavoriteClick}
            >
              <Star 
                className={`h-4 w-4 ${isFavorite ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`} 
              />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4 text-gray-400" />
            </Button>
          </div>
        </div>

        {/* Badges de estado */}
        <div className="mt-3 flex flex-wrap gap-2">
          {isRecent && (
            <Badge variant="outline" className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>Reciente</span>
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}