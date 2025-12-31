// pages/modulos/index.tsx
"use client";

import AdminLayout from '@/layouts/AdminLayout';
import ModuloList from '@/modules/modulos/ModuloList';

export default function ModulosPage() {
    return (
        <AdminLayout moduleName='Módulos'>
            <ModuloList />
        </AdminLayout>
    );
}  