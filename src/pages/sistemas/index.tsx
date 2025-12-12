import AdminLayout from '@/layouts/AdminLayout';
import SistemaList from '@/modules/sistemas/SistemasCard';

export default function PropertiesPage(){
    return (
        <AdminLayout moduleName='Sistemas'>
            <SistemaList />
        </AdminLayout>
    )
}