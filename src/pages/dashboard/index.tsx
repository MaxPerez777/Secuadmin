import AdminLayout from '@/layouts/AdminLayout';
import { DashboardList } from '@/modules/dashboard/DashboardList';

export default function DashboardPage() {
    return (
        <AdminLayout moduleName='Dashboard'>
            <DashboardList />
        </AdminLayout>
    );
}