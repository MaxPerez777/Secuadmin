"use client";

import React, { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import * as FaIcons from 'react-icons/fa';

// Importar iconos más comunes y que existen
import {
  FaHome, FaUsers, FaClock, FaCalendarAlt, FaKey, FaUmbrellaBeach, 
  FaClipboardCheck, FaUserTimes, FaChartBar, FaBox, FaWarehouse, 
  FaShoppingCart, FaTruck, FaExchangeAlt, FaTags, FaCubes, 
  FaBookmark, FaCog, FaEdit, FaTrash, FaPlus, FaSearch, 
  FaFilter, FaDownload, FaUpload, FaSave, FaPrint, FaFile,
  FaFolder, FaFolderOpen, FaUser, FaUserShield, FaUserCog,
  FaBuilding, FaStore, FaMoneyBillWave, FaReceipt, FaCalculator,
  FaChartLine, FaChartPie, FaTable, FaList, FaTh, FaThLarge,
  FaBars, FaGripHorizontal, FaArrowsAlt, FaExpand, FaCompress,
  FaCopy, FaPaste, FaCut, FaUndo, FaRedo, FaSync, 
  FaPlay, FaPause, FaStop, FaStepForward, FaStepBackward,
  FaFastForward, FaFastBackward, FaVolumeUp, FaVolumeDown,
  FaVolumeMute, FaBell, FaEnvelope, FaPhone, FaMapMarkerAlt,
  FaGlobe, FaLink, FaUnlink, FaLock, FaUnlock, FaEye,
  FaEyeSlash, FaHeart, FaStar, FaRegStar, FaThumbsUp,
  FaThumbsDown, FaShare, FaShareAlt, FaReply, FaForward,
  FaArrowLeft, FaArrowRight, FaArrowUp, FaArrowDown,
  FaChevronLeft, FaChevronRight, FaChevronUp, FaChevronDown,
  FaAngleLeft, FaAngleRight, FaAngleUp, FaAngleDown,
  FaCaretLeft, FaCaretRight, FaCaretUp, FaCaretDown,
  FaPlusCircle, FaMinusCircle, FaTimesCircle, FaCheckCircle,
  FaExclamationCircle, FaExclamationTriangle, FaInfoCircle,
  FaQuestionCircle, FaLightbulb, FaSun, FaMoon,
  FaCloud, FaCloudSun, FaCloudRain, FaBolt,
  FaFire, FaWater, FaLeaf, FaTree, FaMountain, FaFlag,
  FaAnchor, FaShip, FaPlane, FaCar, FaBicycle, FaTrain,
  FaSubway, FaBus, FaTaxi, FaHelicopter, FaRocket,
  FaDatabase, FaServer, FaDesktop, FaLaptop, FaMobile,
  FaTablet, FaTv, FaGamepad, FaHeadphones, FaCamera,
  FaVideo, FaMicrophone, FaWifi, FaBluetooth,
  FaUsb, FaSdCard, FaHdd, FaCompactDisc,
  FaKeyboard, FaMouse, FaChargingStation, FaPowerOff,
  FaSignal, FaNetworkWired,
  FaCloudDownloadAlt,
  FaCloudUploadAlt, FaHistory, FaHourglass, FaHourglassHalf, FaStopwatch,
  FaTimes, FaCalendar, FaCalendarDay, FaCalendarWeek,
  FaCalendarCheck, FaCalendarTimes, FaCalendarPlus, FaCalendarMinus
} from 'react-icons/fa';

interface IconSelectorProps {
  value?: string;
  onChange: (iconName: string) => void;
  placeholder?: string;
}

// Mapeo de iconos a sus componentes
const iconMap: { [key: string]: React.ComponentType<any> } = {
  'fa-home': FaHome,
  'fa-users': FaUsers,
  'fa-clock': FaClock,
  'fa-calendar-alt': FaCalendarAlt,
  'fa-key': FaKey,
  'fa-umbrella-beach': FaUmbrellaBeach,
  'fa-clipboard-check': FaClipboardCheck,
  'fa-user-times': FaUserTimes,
  'fa-chart-bar': FaChartBar,
  'fa-box': FaBox,
  'fa-warehouse': FaWarehouse,
  'fa-shopping-cart': FaShoppingCart,
  'fa-truck': FaTruck,
  'fa-exchange-alt': FaExchangeAlt,
  'fa-tags': FaTags,
  'fa-cubes': FaCubes,
  'fa-bookmark': FaBookmark,
  'fa-cog': FaCog,
  'fa-edit': FaEdit,
  'fa-trash': FaTrash,
  'fa-plus': FaPlus,
  'fa-search': FaSearch,
  'fa-filter': FaFilter,
  'fa-download': FaDownload,
  'fa-upload': FaUpload,
  'fa-save': FaSave,
  'fa-print': FaPrint,
  'fa-file': FaFile,
  'fa-folder': FaFolder,
  'fa-folder-open': FaFolderOpen,
  'fa-user': FaUser,
  'fa-user-shield': FaUserShield,
  'fa-user-cog': FaUserCog,
  'fa-building': FaBuilding,
  'fa-store': FaStore,
  'fa-money-bill-wave': FaMoneyBillWave,
  'fa-receipt': FaReceipt,
  'fa-calculator': FaCalculator,
  'fa-chart-line': FaChartLine,
  'fa-chart-pie': FaChartPie,
  'fa-table': FaTable,
  'fa-list': FaList,
  'fa-th': FaTh,
  'fa-th-large': FaThLarge,
  'fa-bars': FaBars,
  'fa-grip-horizontal': FaGripHorizontal,
  'fa-arrows-alt': FaArrowsAlt,
  'fa-expand': FaExpand,
  'fa-compress': FaCompress,
  'fa-copy': FaCopy,
  'fa-paste': FaPaste,
  'fa-cut': FaCut,
  'fa-undo': FaUndo,
  'fa-redo': FaRedo,
  'fa-sync': FaSync,
  'fa-play': FaPlay,
  'fa-pause': FaPause,
  'fa-stop': FaStop,
  'fa-step-forward': FaStepForward,
  'fa-step-backward': FaStepBackward,
  'fa-fast-forward': FaFastForward,
  'fa-fast-backward': FaFastBackward,
  'fa-volume-up': FaVolumeUp,
  'fa-volume-down': FaVolumeDown,
  'fa-volume-mute': FaVolumeMute,
  'fa-bell': FaBell,
  'fa-envelope': FaEnvelope,
  'fa-phone': FaPhone,
  'fa-map-marker-alt': FaMapMarkerAlt,
  'fa-globe': FaGlobe,
  'fa-link': FaLink,
  'fa-unlink': FaUnlink,
  'fa-lock': FaLock,
  'fa-unlock': FaUnlock,
  'fa-eye': FaEye,
  'fa-eye-slash': FaEyeSlash,
  'fa-heart': FaHeart,
  'fa-star': FaStar,
  'fa-regular-star': FaRegStar,
  'fa-thumbs-up': FaThumbsUp,
  'fa-thumbs-down': FaThumbsDown,
  'fa-share': FaShare,
  'fa-share-alt': FaShareAlt,
  'fa-reply': FaReply,
  'fa-forward': FaForward,
  'fa-arrow-left': FaArrowLeft,
  'fa-arrow-right': FaArrowRight,
  'fa-arrow-up': FaArrowUp,
  'fa-arrow-down': FaArrowDown,
  'fa-chevron-left': FaChevronLeft,
  'fa-chevron-right': FaChevronRight,
  'fa-chevron-up': FaChevronUp,
  'fa-chevron-down': FaChevronDown,
  'fa-angle-left': FaAngleLeft,
  'fa-angle-right': FaAngleRight,
  'fa-angle-up': FaAngleUp,
  'fa-angle-down': FaAngleDown,
  'fa-caret-left': FaCaretLeft,
  'fa-caret-right': FaCaretRight,
  'fa-caret-up': FaCaretUp,
  'fa-caret-down': FaCaretDown,
  'fa-plus-circle': FaPlusCircle,
  'fa-minus-circle': FaMinusCircle,
  'fa-times-circle': FaTimesCircle,
  'fa-check-circle': FaCheckCircle,
  'fa-exclamation-circle': FaExclamationCircle,
  'fa-exclamation-triangle': FaExclamationTriangle,
  'fa-info-circle': FaInfoCircle,
  'fa-question-circle': FaQuestionCircle,
  'fa-lightbulb': FaLightbulb,
  'fa-sun': FaSun,
  'fa-moon': FaMoon,
  'fa-cloud': FaCloud,
  'fa-cloud-sun': FaCloudSun,
  'fa-cloud-rain': FaCloudRain,
  'fa-bolt': FaBolt,
  'fa-fire': FaFire,
  'fa-water': FaWater,
  'fa-leaf': FaLeaf,
  'fa-tree': FaTree,
  'fa-mountain': FaMountain,
  'fa-flag': FaFlag,
  'fa-anchor': FaAnchor,
  'fa-ship': FaShip,
  'fa-plane': FaPlane,
  'fa-car': FaCar,
  'fa-bicycle': FaBicycle,
  'fa-train': FaTrain,
  'fa-subway': FaSubway,
  'fa-bus': FaBus,
  'fa-taxi': FaTaxi,
  'fa-helicopter': FaHelicopter,
  'fa-rocket': FaRocket,
  'fa-database': FaDatabase,
  'fa-server': FaServer,
  'fa-desktop': FaDesktop,
  'fa-laptop': FaLaptop,
  'fa-mobile': FaMobile,
  'fa-tablet': FaTablet,
  'fa-tv': FaTv,
  'fa-gamepad': FaGamepad,
  'fa-headphones': FaHeadphones,
  'fa-camera': FaCamera,
  'fa-video': FaVideo,
  'fa-microphone': FaMicrophone,
  'fa-wifi': FaWifi,
  'fa-bluetooth': FaBluetooth,
  'fa-usb': FaUsb,
  'fa-sd-card': FaSdCard,
  'fa-hdd': FaHdd,
  'fa-compact-disc': FaCompactDisc,
  'fa-keyboard': FaKeyboard,
  'fa-mouse': FaMouse,
  'fa-charging-station': FaChargingStation,
  'fa-power-off': FaPowerOff,
  'fa-signal': FaSignal,
  'fa-network-wired': FaNetworkWired,
  'fa-cloud-download-alt': FaCloudDownloadAlt,
  'fa-cloud-upload-alt': FaCloudUploadAlt,
  'fa-history': FaHistory,
  'fa-hourglass': FaHourglass,
  'fa-hourglass-half': FaHourglassHalf,
  'fa-stopwatch': FaStopwatch,
  'fa-times': FaTimes,
  'fa-calendar': FaCalendar,
  'fa-calendar-day': FaCalendarDay,
  'fa-calendar-week': FaCalendarWeek,
  'fa-calendar-check': FaCalendarCheck,
  'fa-calendar-times': FaCalendarTimes,
  'fa-calendar-plus': FaCalendarPlus,
  'fa-calendar-minus': FaCalendarMinus
};

// Función para obtener emoji por categoría
const getCategoryEmoji = (category: string): string => {
  const emojiMap: { [key: string]: string } = {
    'Navegación': '🧭',
    'Acciones': '⚡',
    'Usuarios': '👥',
    'Negocio': '💼',
    'Inventario': '📦',
    'Gráficos': '📊',
    'Media': '🎵',
    'Comunicación': '📞',
    'Tecnología': '💻',
    'Tiempo': '⏰',
    'Estados': '🔔',
    'Sistema': '⚙️',
    'Naturaleza': '🌿'
  };
  return emojiMap[category] || '📌';
};

// Categorías de iconos para mejor organización
const iconCategories = {
  'Navegación': ['fa-home', 'fa-arrow-left', 'fa-arrow-right', 'fa-arrow-up', 'fa-arrow-down', 'fa-chevron-left', 'fa-chevron-right', 'fa-chevron-up', 'fa-chevron-down'],
  'Acciones': ['fa-plus', 'fa-edit', 'fa-trash', 'fa-search', 'fa-filter', 'fa-download', 'fa-upload', 'fa-save', 'fa-print', 'fa-copy', 'fa-paste', 'fa-cut', 'fa-undo', 'fa-redo', 'fa-sync'],
  'Usuarios': ['fa-users', 'fa-user', 'fa-user-shield', 'fa-user-cog', 'fa-user-times'],
  'Negocio': ['fa-building', 'fa-store', 'fa-box', 'fa-warehouse', 'fa-shopping-cart', 'fa-truck', 'fa-money-bill-wave', 'fa-receipt', 'fa-calculator'],
  'Inventario': ['fa-cubes', 'fa-tags', 'fa-exchange-alt', 'fa-bookmark', 'fa-folder', 'fa-folder-open'],
  'Gráficos': ['fa-chart-bar', 'fa-chart-line', 'fa-chart-pie', 'fa-table', 'fa-list', 'fa-th', 'fa-th-large'],
  'Media': ['fa-play', 'fa-pause', 'fa-stop', 'fa-video', 'fa-camera', 'fa-microphone', 'fa-headphones'],
  'Comunicación': ['fa-envelope', 'fa-phone', 'fa-bell', 'fa-globe', 'fa-link', 'fa-wifi', 'fa-bluetooth'],
  'Tecnología': ['fa-desktop', 'fa-laptop', 'fa-mobile', 'fa-tablet', 'fa-database', 'fa-server', 'fa-usb', 'fa-hdd'],
  'Tiempo': ['fa-clock', 'fa-calendar', 'fa-calendar-alt', 'fa-hourglass', 'fa-stopwatch'],
  'Estados': ['fa-check-circle', 'fa-times-circle', 'fa-exclamation-circle', 'fa-exclamation-triangle', 'fa-info-circle', 'fa-question-circle'],
  'Sistema': ['fa-cog', 'fa-power-off', 'fa-lock', 'fa-unlock', 'fa-eye', 'fa-eye-slash', 'fa-key'],
  'Naturaleza': ['fa-sun', 'fa-moon', 'fa-cloud', 'fa-cloud-rain', 'fa-leaf', 'fa-tree', 'fa-fire', 'fa-water']
};

export default function IconSelector({ value, onChange, placeholder = "Seleccionar ícono" }: IconSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Todos");

  // Obtener el componente del ícono seleccionado
  const getSelectedIcon = () => {
    if (!value) return FaCog;
    return iconMap[value] || FaCog;
  };

  // Filtrar iconos según búsqueda y categoría
  const getFilteredIcons = () => {
    let icons = Object.keys(iconMap);

    // Filtrar por categoría
    if (selectedCategory !== "Todos" && iconCategories[selectedCategory as keyof typeof iconCategories]) {
      icons = iconCategories[selectedCategory as keyof typeof iconCategories].filter(icon => iconMap[icon]);
    }

    // Filtrar por búsqueda
    if (searchTerm) {
      icons = icons.filter(iconName => 
        iconName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        iconName.replace('fa-', '').replace(/-/g, ' ').toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return icons;
  };

  const filteredIcons = getFilteredIcons();

  return (
    <div className="relative">
      {/* Botón de selección */}
      <Button
        type="button"
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full justify-start"
      >
        {React.createElement(getSelectedIcon(), { className: "w-4 h-4 mr-2" })}
        {value || placeholder}
      </Button>

      {/* Modal de selección */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-5xl max-h-[85vh] shadow-2xl border-0 bg-white/95 backdrop-blur-md">
            <CardContent className="p-6">
              {/* Header con gradiente */}
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                    <FaCog className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">Seleccionar Ícono</h3>
                    <p className="text-sm text-gray-500">Elige el ícono perfecto para tu opción</p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  className="hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-colors"
                >
                  Cerrar
                </Button>
              </div>

              {/* Búsqueda con estilo mejorado */}
              <div className="relative mb-6">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-800" />
                <Input
                  placeholder="Buscar ícono... (ej: home, user, settings)"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 h-12 text-gray-500 border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                />
                {searchTerm && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSearchTerm("")}
                    className=" text-gray-800 absolute right-2 top-1/2 transform -translate-y-1/2 hover:bg-gray-100 cursor-pointer"
                  >
                    ✕
                  </Button>
                )}
              </div>

              {/* Categorías con colores */}
              <div className="flex flex-wrap gap-2 mb-6 p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg text-gray-800">
                <Button
                  type="button"
                  variant={selectedCategory === "Todos" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory("Todos")}
                  className={selectedCategory === "Todos" 
                    ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0 shadow-lg" 
                    : "bg-white hover:bg-blue-50 border-gray-400 hover:border-blue-300 transition-all cursor-pointer"}
                >
                  🎨 Todos ({Object.keys(iconMap).length})
                </Button>
                {Object.entries(iconCategories).map(([category, icons]) => {
                  const categoryColors = {
                    'Navegación': 'from-blue-400 to-cyan-500',
                    'Acciones': 'from-green-400 to-emerald-500',
                    'Usuarios': 'from-purple-400 to-pink-500',
                    'Negocio': 'from-orange-400 to-red-500',
                    'Inventario': 'from-indigo-400 to-purple-500',
                    'Gráficos': 'from-yellow-400 to-orange-500',
                    'Media': 'from-pink-400 to-rose-500',
                    'Comunicación': 'from-teal-400 to-cyan-500',
                    'Tecnología': 'from-gray-600 to-gray-800',
                    'Tiempo': 'from-amber-400 to-orange-500',
                    'Estados': 'from-red-400 to-pink-500',
                    'Sistema': 'from-slate-600 to-slate-800',
                    'Naturaleza': 'from-green-500 to-teal-600'
                  };
                  
                  return (
                    <Button
                      key={category}
                      type="button"
                      variant={selectedCategory === category ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedCategory(category)}
                      className={selectedCategory === category 
                        ? `bg-gradient-to-r ${categoryColors[category as keyof typeof categoryColors]} text-white border-0 shadow-lg` 
                        : "bg-white hover:bg-gray-50 border-gray-200 hover:border-gray-300 transition-all"}
                    >
                      {getCategoryEmoji(category)} {category} ({icons.filter(icon => iconMap[icon]).length})
                    </Button>
                  );
                })}
              </div>

              {/* Grid de iconos con contenedor elegante */}
              <div className="bg-gradient-to-br from-gray-50 text-gray-300 to-blue-50 rounded-xl p-4 border border-gray-200">
                <ScrollArea className="h-[450px] rounded-lg">
                  <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 gap-3 p-2">
                    {filteredIcons.map((iconName) => {
                      const IconComponent = iconMap[iconName];
                      const isSelected = value === iconName;
                      
                      return (
                        <button
                          key={iconName}
                          type="button"
                          onClick={() => {
                            onChange(iconName);
                            setIsOpen(false);
                          }}
                          className={`group relative p-3 rounded-xl transition-all duration-200 hover:scale-110 hover:shadow-lg ${
                            isSelected 
                              ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-xl border-2 border-blue-400' 
                              : 'bg-white hover:bg-gradient-to-br hover:from-blue-50 hover:to-purple-50 border-2 border-gray-200 hover:border-blue-300'
                          }`}
                          title={iconName}
                        >
                          {React.createElement(IconComponent, { 
                            className: `w-6 h-6 mx-auto mb-1 transition-colors ${
                              isSelected ? 'text-white' : 'text-gray-600 group-hover:text-blue-600'
                            }` 
                          })}
                          <div className={`text-xs text-center truncate font-medium transition-colors ${
                            isSelected ? 'text-white' : 'text-gray-600 group-hover:text-blue-600'
                          }`}>
                            {iconName.replace('fa-', '').replace(/-/g, ' ')}
                          </div>
                          {isSelected && (
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white shadow-sm"></div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  
                  {filteredIcons.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                      <div className="text-6xl mb-4">🔍</div>
                      <p className="text-lg font-medium">No se encontraron iconos</p>
                      <p className="text-sm mt-2">Intenta con otra búsqueda o categoría</p>
                    </div>
                  )}
                </ScrollArea>
              </div>

              {/* Footer con estilo mejorado */}
              <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-200">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-600 font-medium">
                    {filteredIcons.length} iconos encontrados
                  </span>
                </div>
                <div className="flex gap-2">
                  {value && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onChange('')}
                      className="hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-colors"
                    >
                      Limpiar selección
                    </Button>
                  )}
                  <Button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0 hover:shadow-lg transition-all"
                  >
                    Confirmar selección
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
