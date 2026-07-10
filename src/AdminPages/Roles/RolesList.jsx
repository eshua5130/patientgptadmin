"use client";

import React, { useState } from "react";
import { usePlatformRoles, useDeletePlatformRole } from "@/querys/usePlatformRoleQuery";
import ProTable from "@/components/custom/common/table/ProTable";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import RoleFormModal from "./RoleFormModal";
import { Badge } from "@/components/ui/badge";

export default function RolesList() {
  const { data, isLoading } = usePlatformRoles();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);

  const roles = data?.roles || []; // Adjust based on your actual backend response shape
  const handleEdit = (role) => {
    setSelectedRole(role);
    setIsModalOpen(true);
  };

  const handleCreate = () => {
    setSelectedRole(null);
    setIsModalOpen(true);
  };

  const deleteRoleMutation = useDeletePlatformRole();

  const handleDelete = (role) => {
    if (window.confirm(`Are you sure you want to delete the role "${role.name}"?`)) {
      deleteRoleMutation.mutate(role._id);
    }
  };

  const columns = [
    {
      key: "name",
      header: "Role Name",
      render: (row) => <span className="font-semibold text-gray-900">{row.name}</span>,
    },
    {
      key: "code",
      header: "Role Code",
      render: (row) => (
        <Badge variant="outline" className="bg-slate-50 text-slate-700 font-mono text-xs border-slate-200">
          {row.code}
        </Badge>
      ),
    },
    {
      key: "isActive",
      header: "Status",
      render: (row) => (
        <Badge className={row.isActive ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-100" : "bg-red-100 text-red-800 hover:bg-red-100"}>
          {row.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      actions: true,
    }
  ];

  // The ProTable automatically handles actions if we inject them into the row object
  const processedData = roles.map((role) => ({
    ...role,
    onEdit: () => handleEdit(role),
    onDelete: () => handleDelete(role),
  }));

  const headerActions = (
    <Button onClick={handleCreate} className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2">
      <Plus className="h-4 w-4" />
      Create Role
    </Button>
  );

  return (
    <>
      <ProTable
        columns={columns}
        data={processedData}
        loading={isLoading}
        enableSearch
        headerActions={headerActions}
        searchPlaceholders={["Search roles..."]}
      />

      <RoleFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        roleToEdit={selectedRole}
      />
    </>
  );
}
