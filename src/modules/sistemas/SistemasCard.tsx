"use  client"

import { useEffect, useState, useContext, useMemo, useCallback, useRef } from "react";
import { Plus } from "lucide-react";

import { AdminCardLayout } from "@/layouts/AdminCardLayout";

import {Card, CardAction, CardContent, CardDescription, CardTitle} from "@/components/ui/card"
import ModalContainerComponent from "@/components/modal/ModalContainer";
// import EmpresasForm from "./EmpresasForm"

import { Button } from '@/components/ui/button';

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { Sistema } from "@/types/sistemas";
import { getSistemas } from "@/services/apiSistema";
// import { getEmpresasColumns } from "./columns";
import { useAlert } from "@/contexts/AlertContext";

import MuiPagination from "@/components/ui/pagination";
// import { EmpresaDetailsModal } from "./components/EmpresaDetailsModal";


export default function sistemaList() {

    const [Sistemas, setSistema] = useState<number>(0);
    const [search, searchTerm] = useState()

    return(

        <>
            <Card>

            </Card>

        </>

    )
} 