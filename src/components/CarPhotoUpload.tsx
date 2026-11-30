import { useState, type ChangeEvent, type SyntheticEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadCarPhoto } from '../services/carService';
import { queryKeys } from '../queries/queryKeys';

interface Props {
  carId: string;
}

export default function CarPhotoUpload({ carId }: Props) {
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [inputKey, setInputKey] = useState(0);

  const uploadMutation = useMutation({
    mutationFn: (selectedFile: File) => uploadCarPhoto(carId, selectedFile),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.car(carId),
      });
      setFile(null);
      setInputKey((prev) => prev + 1);
    },
  });

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0] ?? null;
    setFile(selectedFile);
  }

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!file) {
      return;
    }

    uploadMutation.mutate(file);
  }

  return (
    <form
      className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 mt-4"
      onSubmit={handleSubmit}
    >
      <h2 className="text-lg font-semibold text-gray-800 mb-3">Dodaj zdjęcie</h2>

      <input
        key={inputKey}
        className="block w-full text-sm text-gray-700 border border-gray-300 rounded-md p-2 file:mr-4 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
      />

      <button
        className="mt-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white font-medium py-2 px-4 rounded-md transition-colors cursor-pointer"
        type="submit"
        disabled={!file || uploadMutation.isPending}
      >
        {uploadMutation.isPending ? 'Wysyłanie...' : 'Wyślij zdjęcie'}
      </button>

      {uploadMutation.isError && (
        <p className="text-red-600 text-sm mt-2">Nie udało się wysłać zdjęcia.</p>
      )}
    </form>
  );
}
