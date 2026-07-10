"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePlatformModules, useCreatePlatformRole, useUpdatePlatformRole } from "@/querys/usePlatformRoleQuery";
import { Checkbox } from "@/components/ui/checkbox";
import Loader from "@/components/custom/common/Loader";
import { Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export default function RoleFormModal({ isOpen, onClose, roleToEdit }) {
  const isEditing = !!roleToEdit;

  const { data: modulesData, isLoading: modulesLoading } = usePlatformModules();
  const { mutate: createRole, isPending: isCreating } = useCreatePlatformRole();
  const { mutate: updateRole, isPending: isUpdating } = useUpdatePlatformRole();

  const isPending = isCreating || isUpdating;
  const modules = modulesData?.modules || [];
  const actions = modulesData?.actions || ["view", "create", "edit", "delete"];

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    description: "",
    isActive: true,
  });

  const [permissions, setPermissions] = useState({});

  useEffect(() => {
    if (isOpen) {
      if (roleToEdit) {
        setFormData({
          name: roleToEdit.name || "",
          code: roleToEdit.code || "",
          description: roleToEdit.description || "",
          isActive: roleToEdit.isActive !== false,
        });
        setPermissions(roleToEdit.permissions || {});
      } else {
        setFormData({
          name: "",
          code: "",
          description: "",
          isActive: true,
        });
        setPermissions({});
      }
    }
  }, [isOpen, roleToEdit]);

  const handlePermissionChange = (moduleCode, action, checked) => {
    setPermissions((prev) => {
      const modPerms = prev[moduleCode] || { view: false, create: false, edit: false, delete: false };
      return {
        ...prev,
        [moduleCode]: { ...modPerms, [action]: checked },
      };
    });
  };

  const handleSelectAllRow = (moduleCode, checked) => {
    setPermissions((prev) => ({
      ...prev,
      [moduleCode]: { view: checked, create: checked, edit: checked, delete: checked },
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Transform permissions map back into array format for backend
    // backend expects: [{ moduleCode, view, create, edit, delete }]
    const permissionsArray = Object.entries(permissions).map(([moduleCode, perms]) => ({
      moduleCode,
      ...perms,
    }));

    const payload = {
      ...formData,
      permissions: permissionsArray,
    };

    if (isEditing) {
      updateRole(
        { id: roleToEdit._id, data: payload },
        {
          onSuccess: () => onClose(),
        }
      );
    } else {
      createRole(payload, {
        onSuccess: () => onClose(),
      });
    }
  };

  if (modulesLoading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[700px]">
          <div className="h-64 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-hidden flex flex-col p-0">
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden min-h-0">
          <DialogHeader className="px-6 py-4 border-b border-gray-100">
            <DialogTitle className="text-xl font-bold text-gray-900">
              {isEditing ? "Edit Platform Role" : "Create Platform Role"}
            </DialogTitle>
            <DialogDescription>
              {isEditing
                ? "Update the role details and adjust permissions."
                : "Add a new platform role and assign module access."}
            </DialogDescription>
          </DialogHeader>

          <div className="px-6 py-4 flex-1 overflow-y-auto space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Role Name <span className="text-red-500">*</span></Label>
                <Input
                  id="name"
                  placeholder="e.g. Sales Manager"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="code">Role Code <span className="text-red-500">*</span></Label>
                <Input
                  id="code"
                  placeholder="e.g. SALES_MANAGER"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase().replace(/\s+/g, "_") })}
                  required
                  disabled={isEditing && roleToEdit?.isSystemRole}
                  className={isEditing && roleToEdit?.isSystemRole ? "bg-gray-100" : ""}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                placeholder="Brief description of this role"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            {isEditing && (
              <div className="flex items-center space-x-2 pt-2">
                <Switch
                  id="active"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                  disabled={roleToEdit?.isSystemRole}
                />
                <Label htmlFor="active" className="cursor-pointer">
                  Active Status
                </Label>
              </div>
            )}

            <div className="border border-gray-200 rounded-xl overflow-hidden mt-6 shadow-sm">
              <div className="bg-emerald-50/50 px-4 py-3 border-b border-gray-200">
                <h3 className="font-semibold text-emerald-900">Permissions Matrix</h3>
                <p className="text-xs text-gray-500">Configure access levels for each platform module.</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-gray-500 uppercase bg-gray-50">
                    <tr>
                      <th className="px-4 py-3">Module</th>
                      <th className="px-4 py-3 text-center">All</th>
                      {actions.map((act) => (
                        <th key={act} className="px-4 py-3 text-center">{act}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {modules.map((modCode) => {
                      const rowPerms = permissions[modCode] || {};
                      const isAllChecked = actions.every((act) => !!rowPerms[act]);
                      return (
                        <tr key={modCode} className="bg-white border-b hover:bg-gray-50/50">
                          <td className="px-4 py-3 font-medium text-gray-900">{modCode}</td>
                          <td className="px-4 py-3 text-center border-r border-gray-100">
                            <Checkbox
                              checked={isAllChecked}
                              onCheckedChange={(checked) => handleSelectAllRow(modCode, checked)}
                            />
                          </td>
                          {actions.map((act) => (
                            <td key={act} className="px-4 py-3 text-center">
                              <Checkbox
                                checked={!!rowPerms[act]}
                                onCheckedChange={(checked) => handlePermissionChange(modCode, act, checked)}
                              />
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <DialogFooter className="px-6 py-4 border-t border-gray-100 bg-gray-50">
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="bg-emerald-600 hover:bg-emerald-700">
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? "Save Changes" : "Create Role"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
