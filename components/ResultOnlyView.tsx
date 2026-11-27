import React, { useState, useEffect } from 'react';
import type { GenerationResult } from '../types';

const ResultOnlyView: React.FC = () => {
  const [result, setResult] = useState<GenerationResult | null>(null);

  useEffect(() => {
    const storedResult = localStorage.getItem('forensic-revision-result');
    if (storedResult) {
      try {
        setResult(JSON.parse(storedResult));
      } catch (e) {
        console.error("Failed to parse result from localStorage", e);
      }
    }
  }, []);

  const goBack = () => {
    // Navigates to the base URL, removing query params
    window.location.href = window.location.origin + window.location.pathname;
  };

  if (!result) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 font-sans flex flex-col items-center justify-center p-4">
        <div className="text-center">
            <h1 className="mt-4 text-2xl font-bold text-slate-300">No Result Found</h1>
            <p className="mt-2 text-slate-400">Please generate a face in the main editor first.</p>
            <button
                onClick={goBack}
                className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Back to Editor
            </button>
        </div>
      </div>
    );
  }

  const confidenceColor = result.confidence > 85 ? 'bg-green-500' : result.confidence > 70 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans">
      <div className="container mx-auto px-4 py-8">
        <header className="relative flex items-center justify-between p-4 md:p-6 border-b border-slate-700 mb-8">
            <div>
                 <h1 className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300">
                    AI ReVision Results
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                    Your Generated Reconstructions
                </p>
            </div>
            <button
                onClick={goBack}
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg shadow-md hover:bg-slate-700 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-slate-500"
                aria-label="Back to editor"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span>Back to Editor</span>
            </button>
        </header>

        <main>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                 {result.imageUrls.map((imageUrl, index) => (
                    <div key={index} className="bg-slate-800 rounded-lg overflow-hidden border border-slate-700 flex flex-col group transition-all duration-300 hover:shadow-2xl hover:border-blue-500/50 hover:scale-105">
                        <div className="relative">
                            <img src={imageUrl} alt={`Generated face ${index + 1}`} className="w-full h-auto object-cover aspect-square" />
                            <div className="absolute inset-0 bg-black/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <a
                                    href={imageUrl}
                                    download={`generated_face_${index + 1}.png`}
                                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-all duration-300"
                                    aria-label={`Download image ${index + 1}`}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                    Download
                                </a>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-10 max-w-md mx-auto">
                <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-slate-300">Overall Match Confidence</span>
                    <span className="text-lg font-bold text-slate-100">{result.confidence}%</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-3">
                    <div className={`${confidenceColor} h-3 rounded-full transition-all duration-500`} style={{ width: `${result.confidence}%` }}></div>
                </div>
            </div>

             <div className="mt-8 max-w-xl mx-auto text-center text-xs text-amber-400 bg-amber-900/30 p-3 rounded-lg border border-amber-600/50">
                <p className="font-bold">Disclaimer</p>
                <p>Generated results are probabilistic and intended for forensic simulation. They are not legally verified evidence.</p>
            </div>
        </main>
      </div>
    </div>
  );
};

export default ResultOnlyView;