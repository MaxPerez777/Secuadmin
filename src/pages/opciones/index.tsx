// pages/modulos/index.tsx
"use client";

import AdminLayout from '@/layouts/AdminLayout';
import OpcionList from '@/modules/opciones/OpcionList';

export default function ModulosPage() {
    return (
        <AdminLayout moduleName='Opciones'>
            <OpcionList />
        </AdminLayout>
    );
}  