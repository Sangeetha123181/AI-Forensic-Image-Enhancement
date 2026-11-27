import React from 'react';

interface RefinementPanelProps {
  baseImageUrl: string;
  description: string;
  setDescription: React.Dispatch<React.SetStateAction<string>>;
  onRefine: () => void;
  onStartOver: () => void;
  isLoading: boolean;
}

const RefinementPanel: React.FC<RefinementPanelProps> = ({
  baseImageUrl,
  description,
  setDescription,
  onRefine,
  onStartOver,
  isLoading
}) => {
  return (
    <div className="bg-slate-800/50 p-6 rounded-lg border border-blue-500/50 shadow-xl w-full">
      <h3 className="text-xl font-semibold text-slate-200 mb-4">Refine Selected Image</h3>
      
      <div className="mb-4 p-2 bg-slate-900 rounded-lg border border-slate-700">
        <img 
          src={baseImageUrl} 
          alt="Selected for refinement" 
          className="w-full h-auto object-contain rounded-md max-h-80"
        />
      </div>

      <div>
        <label htmlFor="refinement-description" className="block text-sm font-medium text-slate-300 mb-2">Describe Changes</label>
        <textarea
          id="refinement-description"
          rows={4}
          className="w-full bg-slate-900 border border-slate-600 rounded-md p-3 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
          placeholder="e.g., Make the hair curly, add a smile, change eye color to green"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          onClick={onRefine}
          disabled={isLoading || !description.trim()}
          className="w-full inline-flex items-center justify-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-slate-500 disabled:cursor-not-allowed transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500"
        >
          {isLoading ? 'Refining...' : 'Refine Image'}
        </button>
        <button
          onClick={onStartOver}
          disabled={isLoading}
          className="w-full inline-flex items-center justify-center px-6 py-3 bg-slate-600 text-white font-semibold rounded-lg shadow-md hover:bg-slate-700 disabled:opacity-50 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-slate-500"
        >
          Cancel Refinement
        </button>
      </div>
    </div>
  );
};

export default RefinementPanel;