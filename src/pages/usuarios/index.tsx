import AdminLayout from "@/layouts/AdminLayout";
import UsuariosList from "@/modules/usuarios/PersonaUsuarioList";

export default function usuariosPage() {
    return (
        <AdminLayout moduleName='Usuarios'>
            <UsuariosList />
        </AdminLayout>
    )
}