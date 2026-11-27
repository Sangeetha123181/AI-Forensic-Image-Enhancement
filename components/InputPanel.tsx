import React from 'react';
import ImageUploader from './ImageUploader';
import type { ImageInputState, GenerationModel, OutputStyle } from '../types';

interface InputPanelProps {
  sketch: ImageInputState;
  setSketch: React.Dispatch<React.SetStateAction<ImageInputState>>;
  blurred: ImageInputState;
  setBlurred: React.Dispatch<React.SetStateAction<ImageInputState>>;
  description: string;
  setDescription: React.Dispatch<React.SetStateAction<string>>;
  onGenerate: () => void;
  isLoading: boolean;
  age: number;
  setAge: React.Dispatch<React.SetStateAction<number>>;
  gender: string;
  setGender: React.Dispatch<React.SetStateAction<string>>;
  hairLength: string;
  setHairLength: React.Dispatch<React.SetStateAction<string>>;
  eyeColor: string;
  setEyeColor: React.Dispatch<React.SetStateAction<string>>;
  skinTone: string;
  setSkinTone: React.Dispatch<React.SetStateAction<string>>;
  facialHair: string;
  setFacialHair: React.Dispatch<React.SetStateAction<string>>;
  generationModel: GenerationModel;
  setGenerationModel: React.Dispatch<React.SetStateAction<GenerationModel>>;
  outputStyle: OutputStyle;
  setOutputStyle: React.Dispatch<React.SetStateAction<OutputStyle>>;
}

const SketchIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
);

const BlurredIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 8h.01M7 12h.01M12 8h.01M12 12h.01M17 8h.01M17 12h.01" strokeDasharray="0.1 2" />
    </svg>
);


const InputPanel: React.FC<InputPanelProps> = ({
  sketch, setSketch, blurred, setBlurred, description, setDescription, onGenerate, isLoading,
  age, setAge, gender, setGender, hairLength, setHairLength, eyeColor, setEyeColor, skinTone, setSkinTone, facialHair, setFacialHair,
  generationModel, setGenerationModel, outputStyle, setOutputStyle,
}) => {
  
  const emptyImageState: ImageInputState = { file: null, preview: null, base64: null };

  return (
    <div className="bg-slate-800/50 p-6 rounded-lg border border-slate-700 shadow-xl w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ImageUploader
            id="sketch-upload"
            label="Upload Sketch Image"
            icon={<SketchIcon />}
            onImageUpload={(data) => setSketch(data)}
            onImageRemove={() => setSketch(emptyImageState)}
            preview={sketch.preview}
          />
          <ImageUploader
            id="blurred-upload"
            label="Upload Blurred Image"
            icon={<BlurredIcon />}
            onImageUpload={(data) => setBlurred(data)}
            onImageRemove={() => setBlurred(emptyImageState)}
            preview={blurred.preview}
          />
        </div>
        <div className="mt-6">
          <label htmlFor="description" className="block text-sm font-medium text-slate-300 mb-2">Enter Text Description</label>
          <textarea
            id="description"
            rows={4}
            className="w-full bg-slate-900 border border-slate-600 rounded-md p-3 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            placeholder="e.g., Male, round face, short black hair, wearing glasses"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="mt-6 pt-6 border-t border-slate-700">
            <h3 className="text-lg font-semibold text-slate-200 mb-4">Refinement Options</h3>
            <div className="space-y-6">
                <div>
                    <label htmlFor="age-slider" className="flex justify-between text-sm font-medium text-slate-300 mb-2">
                        <span>Age</span>
                        <span className="font-bold text-blue-400">{age} years</span>
                    </label>
                    <input
                        id="age-slider"
                        type="range"
                        min="18"
                        max="80"
                        value={age}
                        onChange={(e) => setAge(parseInt(e.target.value, 10))}
                        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-500 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-blue-500"
                        aria-label="Age slider"
                    />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                        {label: "Gender Expression", value: gender, setter: setGender, options: ['Not specified', 'Masculine', 'Feminine', 'Androgynous']},
                        {label: "Hair Length", value: hairLength, setter: setHairLength, options: ['Not specified', 'Bald', 'Short', 'Medium', 'Long']},
                        {label: "Eye Color", value: eyeColor, setter: setEyeColor, options: ['Not specified', 'Brown', 'Blue', 'Green', 'Hazel', 'Gray', 'Amber']},
                        {label: "Skin Tone", value: skinTone, setter: setSkinTone, options: ['Not specified', 'Fair', 'Light', 'Medium', 'Olive', 'Brown', 'Dark']},
                        {label: "Facial Hair", value: facialHair, setter: setFacialHair, options: ['Not specified', 'None', 'Stubble', 'Beard', 'Goatee', 'Mustache']},
                    ].map(item => (
                        <div key={item.label}>
                            <label htmlFor={`${item.label.replace(' ','-')}-select`} className="block text-sm font-medium text-slate-300 mb-2">{item.label}</label>
                            <select
                                id={`${item.label.replace(' ','-')}-select`}
                                value={item.value}
                                onChange={(e) => item.setter(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-600 rounded-md p-2.5 text-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                            >
                                {item.options.map(opt => <option key={opt}>{opt}</option>)}
                            </select>
                        </div>
                    ))}
                </div>
            </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-700">
            <h3 className="text-lg font-semibold text-slate-200 mb-4">Generation Settings</h3>
             <div className="space-y-6">
                <div>
                    <h4 className="text-sm font-medium text-slate-300 mb-3">Generation Engine</h4>
                    <fieldset className="flex flex-col sm:flex-row gap-4">
                        <legend className="sr-only">Select a generation engine</legend>
                        <label className="flex-1 p-4 bg-slate-900/50 border-2 border-slate-700 rounded-lg cursor-pointer transition-all duration-200 has-[:checked]:border-blue-500 has-[:checked]:bg-slate-700/50">
                            <div className="flex items-center">
                                <input type="radio" name="generation-model" value="gemini" checked={generationModel === 'gemini'} onChange={() => setGenerationModel('gemini')} className="h-4 w-4 text-blue-500 bg-slate-800 border-slate-600 focus:ring-blue-500 focus:ring-offset-slate-800"/>
                                <div className="ml-3 text-sm">
                                    <p className="font-medium text-slate-200">Gemini (Recommended)</p>
                                    <p className="text-slate-400">Fast, versatile, and context-aware.</p>
                                </div>
                            </div>
                        </label>
                        <label className="flex-1 p-4 bg-slate-900/50 border-2 border-slate-700 rounded-lg cursor-pointer transition-all duration-200 has-[:checked]:border-blue-500 has-[:checked]:bg-slate-700/50">
                                <div className="flex items-center">
                                <input type="radio" name="generation-model" value="gan" checked={generationModel === 'gan'} onChange={() => setGenerationModel('gan')} className="h-4 w-4 text-blue-500 bg-slate-800 border-slate-600 focus:ring-blue-500 focus:ring-offset-slate-800"/>
                                <div className="ml-3 text-sm">
                                    <p className="font-medium text-slate-200">GAN (Emulated)</p>
                                    <p className="text-slate-400">Hyper-realistic, perfected style.</p>
                                </div>
                            </div>
                        </label>
                    </fieldset>
                </div>
                <div>
                    <h4 className="text-sm font-medium text-slate-300 mb-3">Output Style</h4>
                    <fieldset className="flex flex-col sm:flex-row gap-4">
                        <legend className="sr-only">Select an output style</legend>
                            <label className="flex-1 p-4 bg-slate-900/50 border-2 border-slate-700 rounded-lg cursor-pointer transition-all duration-200 has-[:checked]:border-blue-500 has-[:checked]:bg-slate-700/50">
                            <div className="flex items-center">
                                <input type="radio" name="output-style" value="photorealistic" checked={outputStyle === 'photorealistic'} onChange={() => setOutputStyle('photorealistic')} className="h-4 w-4 text-blue-500 bg-slate-800 border-slate-600 focus:ring-blue-500 focus:ring-offset-slate-800"/>
                                <div className="ml-3 text-sm">
                                    <p className="font-medium text-slate-200">Photorealistic</p>
                                    <p className="text-slate-400">A lifelike, 2D photograph.</p>
                                </div>
                            </div>
                        </label>
                        <label className="flex-1 p-4 bg-slate-900/50 border-2 border-slate-700 rounded-lg cursor-pointer transition-all duration-200 has-[:checked]:border-blue-500 has-[:checked]:bg-slate-700/50">
                            <div className="flex items-center">
                                <input type="radio" name="output-style" value="3d_render" checked={outputStyle === '3d_render'} onChange={() => setOutputStyle('3d_render')} className="h-4 w-4 text-blue-500 bg-slate-800 border-slate-600 focus:ring-blue-500 focus:ring-offset-slate-800"/>
                                <div className="ml-3 text-sm">
                                    <p className="font-medium text-slate-200">3D Model Render</p>
                                    <p className="text-slate-400">Multiple views of a 3D character.</p>
                                </div>
                            </div>
                        </label>
                    </fieldset>
                </div>
            </div>
        </div>

      <div className="mt-8 text-center">
        <button
          onClick={onGenerate}
          disabled={isLoading || (!sketch.file && !blurred.file && !description)}
          className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-slate-500 disabled:cursor-not-allowed transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500"
        >
          {isLoading ? 'Generating...' : 'Generate Face'}
        </button>
      </div>
    </div>
  );
};

export default InputPanel;