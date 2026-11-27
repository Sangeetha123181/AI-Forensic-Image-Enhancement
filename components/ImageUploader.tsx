import React, { useRef } from 'react';
import type { ImageInputState } from '../types';

interface ImageUploaderProps {
  id: string;
  label: string;
  icon: React.ReactElement;
  onImageUpload: (data: ImageInputState) => void;
  onImageRemove: () => void;
  preview: string | null;
}

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]); // remove the data url prefix
    };
    reader.onerror = (error) => reject(error);
  });


const ImageUploader: React.FC<ImageUploaderProps> = ({ id, label, icon, onImageUpload, onImageRemove, preview }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if(file.size > 4 * 1024 * 1024) { // 4MB limit for Gemini API
          alert('File size should not exceed 4MB.');
          return;
      }
      try {
        const base64 = await fileToBase64(file);
        const previewUrl = URL.createObjectURL(file);
        onImageUpload({
          file,
          preview: previewUrl,
          base64,
        });
      } catch (error) {
        console.error("Error converting file to base64", error);
        alert("Failed to process image. Please try another file.");
      }
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (inputRef.current) {
      inputRef.current.value = "";
    }
    onImageRemove();
  };

  return (
    <div className="w-full">
      <label htmlFor={id} className="block text-sm font-medium text-slate-300 mb-2">{label}</label>
      <div 
        onClick={() => inputRef.current?.click()}
        className="relative flex justify-center items-center w-full h-48 bg-slate-800 border-2 border-dashed border-slate-600 rounded-lg cursor-pointer hover:bg-slate-700 hover:border-slate-500 transition-colors duration-300"
      >
        <input 
          ref={inputRef}
          type="file" 
          id={id} 
          className="hidden" 
          accept="image/png, image/jpeg" 
          onChange={handleFileChange} 
        />
        {preview ? (
          <>
            <img src={preview} alt="Preview" className="h-full w-full object-contain rounded-lg p-1" />
            <button
              onClick={handleRemove}
              className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1.5 hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-red-500"
              aria-label="Remove image"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </>
        ) : (
          <div className="text-center text-slate-500">
            {icon}
            <p className="mt-2 text-sm">Click to upload</p>
            <p className="text-xs">PNG or JPG (max 4MB)</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageUploader;