import React from 'react';
import Spinner from './Spinner';
import type { GenerationResult } from '../types';

interface ResultPanelProps {
  result: GenerationResult | null;
  isLoading: boolean;
  error: string | null;
  onImageSelect?: (imageUrl: string) => void;
  isRefining: boolean;
  selectedImageUrl?: string | null;
}

const ResultPanel: React.FC<ResultPanelProps> = ({ result, isLoading, error, onImageSelect, isRefining, selectedImageUrl }) => {
  const Disclaimer = () => (
    <div className="mt-6 text-center text-xs text-amber-400 bg-amber-900/30 p-3 rounded-lg border border-amber-600/50">
      <p className="font-bold">Disclaimer</p>
      <p>Generated results are probabilistic and intended for forensic simulation. They are not legally verified evidence.</p>
    </div>
  );
  
  if (isLoading) {
    return (
      <div className="w-full bg-slate-800/50 p-6 rounded-lg border border-slate-700 flex flex-col items-center justify-center min-h-[300px] shadow-xl">
        <Spinner />
        <p className="mt-4 text-slate-300">Generating reconstructions... this may take a moment.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full bg-red-900/30 p-6 rounded-lg border border-red-700 flex flex-col items-center justify-center min-h-[300px] shadow-xl">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="mt-4 text-red-300 font-semibold">An Error Occurred</p>
        <p className="mt-1 text-red-400 text-center">{error}</p>
      </div>
    );
  }

  if (!result) {
    return (
        <div className="w-full bg-slate-800/50 p-6 rounded-lg border border-dashed border-slate-600 flex flex-col items-center justify-center min-h-[300px]">
           <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 11c0 3.517-1.009 6.789-2.756 9.356-1.749-2.567-2.756-5.839-2.756-9.356s1.007-6.789 2.756-9.356C10.991 4.211 12 7.483 12 11z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 11c0-3.517 1.009-6.789 2.756-9.356 1.749 2.567 2.756 5.839 2.756 9.356s-1.007 6.789-2.756 9.356C13.009 17.789 12 14.517 12 11z"></path>
            </svg>
           <p className="mt-4 text-slate-500">Generated images will appear here</p>
        </div>
    );
  }

  const confidenceColor = result.confidence > 85 ? 'bg-green-500' : result.confidence > 70 ? 'bg-yellow-500' : 'bg-red-500';
  const canSelect = !!onImageSelect;
  const is3D = result.outputStyle === '3d_render';
  const labels = ['Front View', 'Profile View (Left)', '3/4 View (Left)', '3/4 View (Right)'];


  return (
    <div className="w-full bg-slate-800/50 p-6 rounded-lg border border-slate-700 shadow-xl">
      <div className="flex justify-between items-center mb-4 text-center">
        <h3 className="text-xl font-semibold text-slate-200 w-full">Generated Results</h3>
      </div>
      {canSelect && !isRefining && (
        <p className="text-center text-sm text-slate-400 mb-4 -mt-2">Select an image to make further edits and refinements.</p>
      )}
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {result.imageUrls.map((imageUrl, index) => {
          const isSelected = selectedImageUrl === imageUrl;
          return (
            <div 
              key={index}
              className={`bg-slate-900 rounded-lg overflow-hidden border flex flex-col transition-all duration-300 ${isSelected ? 'border-blue-500 ring-2 ring-blue-500' : 'border-slate-700'}`}
            >
              <div className="relative group">
                {is3D && (
                    <div className="absolute top-0 left-0 w-full bg-black/60 text-white text-xs text-center py-1 font-semibold z-10">
                        {labels[index] || `View ${index + 1}`}
                    </div>
                )}
                <img src={imageUrl} alt={`Generated face ${index + 1}`} className="w-full h-auto object-cover aspect-square" />
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <a
                      href={imageUrl}
                      download={`generated_face_${index + 1}.png`}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg shadow-md hover:bg-slate-700 transition-all duration-300"
                      aria-label={`Download image ${index + 1}`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Download
                    </a>
                </div>
              </div>
              {canSelect && (
                <div className="p-3 bg-slate-800/80 border-t border-slate-700">
                  <button
                    onClick={() => onImageSelect(imageUrl)}
                    className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2 font-semibold rounded-lg shadow-md transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 ${isSelected ? 'bg-green-600 hover:bg-green-700 text-white focus:ring-green-500' : 'bg-blue-600 hover:bg-blue-700 text-white focus:ring-blue-500'}`}
                    aria-label={isSelected ? `Image ${index + 1} is selected` : `Select image ${index + 1} for refinement`}
                  >
                    {isSelected ? (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg> Selected </>
                    ) : (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" /></svg> Select &amp; Refine </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-6">
        <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-medium text-slate-300">Overall Match Confidence</span>
            <span className="text-sm font-bold text-slate-100">{result.confidence}%</span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-2.5">
            <div className={`${confidenceColor} h-2.5 rounded-full transition-all duration-500`} style={{ width: `${result.confidence}%` }}></div>
        </div>
      </div>
      
      <Disclaimer />
    </div>
  );
};

export default ResultPanel;