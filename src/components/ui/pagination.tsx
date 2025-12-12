import * as React from 'react';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';

interface MuiPaginationProps {
  count: number;
  page: number;
  onChange: (event: React.ChangeEvent<unknown>, value: number) => void;
  className?: string;
  variant?: "text" | "outlined";
  shape?: "rounded" | "circular";
  showFirstButton?: boolean;
  showLastButton?: boolean;
  color?: 'primary' | 'secondary' | 'standard';
  size?: 'small' | 'medium' | 'large';
  customColor?: string; // Color personalizado
}

export default function MuiPagination({
  count,
  page,
  onChange,
  className,
  variant = "outlined",
  shape = "rounded",
  showFirstButton,
  showLastButton,
  color = "primary",
  size = "medium",
  customColor
}: MuiPaginationProps) {
  // Estilos personalizados para la paginación
  const paginationStyles = {
    '& .MuiPaginationItem-root': {
      color: customColor || '#FF5A2C',
      borderColor: customColor || '#DEE2E6',
      '&:hover': {
        backgroundColor: customColor ? `${customColor}20` : '#10174B20',
      },
    },
    '& .Mui-selected': {
      backgroundColor: customColor || '#5661A2',
      color: '#ffffff',
      '&:hover': {
        backgroundColor: customColor ? `${customColor}CC` : '#313A71',
      },
    },
    '& .MuiPaginationItem-ellipsis': {
      color: customColor || '#313A71',
    }
  };

  return (
    <Stack spacing={2} className={className}>
      <Pagination
        count={count}
        page={page}
        onChange={onChange}
        variant={variant}
        shape={shape}
        color={color}
        size={size}
        showFirstButton={showFirstButton}
        showLastButton={showLastButton}
        sx={paginationStyles}
      />
    </Stack>
  );
}