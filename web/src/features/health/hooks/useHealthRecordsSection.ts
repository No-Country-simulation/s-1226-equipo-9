import { useState } from 'react';
import { useToastStore } from '@/store/toastStore';
import type { HealthRecord, HealthRecordType } from '@/types/api';
import type { UpdateHealthRecordPayload } from '../types/healthRecord.types';
import {
  useCreateHealthRecord,
  useDeleteHealthRecord,
  useHealthRecordAttachment,
  useHealthRecords,
  useUpdateHealthRecord,
} from './useHealthRecords';

export function useHealthRecordsSection(petId: string) {
  const [filter, setFilter] = useState<HealthRecordType>();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [recordToEdit, setRecordToEdit] = useState<HealthRecord | null>(null);
  const [recordToDelete, setRecordToDelete] = useState<HealthRecord | null>(
    null,
  );

  const { data: records, isPending, refetch } = useHealthRecords(petId, filter);
  const createRecord = useCreateHealthRecord(petId);
  const updateRecord = useUpdateHealthRecord(petId);
  const deleteRecord = useDeleteHealthRecord(petId);
  const attachment = useHealthRecordAttachment(petId);
  const showToast = useToastStore((state) => state.showToast);

  const openForm = (record: HealthRecord | null) => {
    setRecordToEdit(record);
    setIsFormOpen(true);
  };

  const handleSubmit = async (payload: UpdateHealthRecordPayload) => {
    if (recordToEdit) {
      await updateRecord.mutateAsync({ recordId: recordToEdit.id, payload });
      showToast('Registro médico actualizado');
    } else {
      const { removeAttachment: _, ...createPayload } = payload;
      await createRecord.mutateAsync(createPayload);
      showToast('Registro médico guardado');
    }
    setIsFormOpen(false);
  };

  const openDeleteDialog = (record: HealthRecord) => {
    deleteRecord.reset();
    setRecordToDelete(record);
  };

  const handleDelete = () => {
    if (!recordToDelete) return;

    // Si falla, el diálogo queda abierto y muestra deleteError.
    deleteRecord.mutate(recordToDelete.id, {
      onSuccess: () => {
        setRecordToDelete(null);
        showToast('Registro médico eliminado');
      },
    });
  };

  const openAttachment = async (record: HealthRecord) => {
    // La pestaña se abre antes de pedir la URL: si se abriera después de la
    // espera, el navegador podría bloquearla como ventana emergente.
    const tab = window.open('', '_blank');
    if (!tab) {
      showToast('Permite las ventanas emergentes para ver el archivo', 'error');
      return;
    }
    tab.opener = null;

    try {
      tab.location.href = await attachment.mutateAsync(record.id);
    } catch (error) {
      tab.close();
      showToast(
        error instanceof Error ? error.message : 'No se pudo abrir el archivo',
        'error',
      );
    }
  };

  return {
    records,
    isPending,
    refetch,
    filter,
    setFilter,
    isFormOpen,
    recordToEdit,
    recordToDelete,
    isDeleting: deleteRecord.isPending,
    deleteError: deleteRecord.error?.message,
    openForm,
    closeForm: () => setIsFormOpen(false),
    openDeleteDialog,
    closeDeleteDialog: () => setRecordToDelete(null),
    openAttachment,
    handleSubmit,
    handleDelete,
  };
}
