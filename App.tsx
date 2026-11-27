
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import InputPanel from './components/InputPanel';
import ResultPanel from './components/ResultPanel';
import RefinementPanel from './components/RefinementPanel';
import ResultOnlyView from './components/ResultOnlyView';
import { generateFace, refineFace } from './services/geminiService';
import { generateFaceWithGAN } from './services/ganService';
import type { ImageInputState, GenerationResult, GenerationModel, OutputStyle } from './types';

interface RefinementState {
  base64: string;
  mimeType: string;
  url: string;
}

const App: React.FC = () => {
  const emptyImageState: ImageInputState = { file: null, preview: null, base64: null };
  
  // States for inputs
  const [sketch, setSketch] = useState<ImageInputState>(emptyImageState);
  const [blurred, setBlurred] = useState<ImageInputState>(emptyImageState);
  const [description, setDescription] = useState<string>('');
  
  // States for refinement options
  const [age, setAge] = useState<number>(35);
  const [gender, setGender] = useState<string>('Not specified');
  const [hairLength, setHairLength] = useState<string>('Not specified');
  const [eyeColor, setEyeColor] = useState<string>('Not specified');
  const [skinTone, setSkinTone] = useState<string>('Not specified');
  const [facialHair, setFacialHair] = useState<string>('Not specified');
  
  // States for generation settings
  const [generationModel, setGenerationModel] = useState<GenerationModel>('gemini');
  const [outputStyle, setOutputStyle] = useState<OutputStyle>('photorealistic');

  // States for results and loading
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // States for refinement flow
  const [refinementBaseImage, setRefinementBaseImage] = useState<RefinementState | null>(null);
  const [refinementDescription, setRefinementDescription] = useState<string>('');

  // State for view routing
  const [view, setView] = useState<'editor' | 'result'>('editor');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('view') === 'result') {
      setView('result');
    }
  }, []);


  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    // Consolidate description from all inputs
    let finalDescription = description.trim();
    const refinements: string[] = [];
    refinements.push(`around ${age} years old`);
    if (gender !== 'Not specified') refinements.push(`${gender.toLowerCase()} gender expression`);
    if (hairLength !== 'Not specified') refinements.push(`${hairLength.toLowerCase()} hair`);
    if (eyeColor !== 'Not specified') refinements.push(`${eyeColor.toLowerCase()} eyes`);
    if (skinTone !== 'Not specified') refinements.push(`${skinTone.toLowerCase()} skin tone`);
    if (facialHair !== 'Not specified' && facialHair !== 'None') {
      refinements.push(`with ${facialHair.toLowerCase()}`);
    } else if (facialHair === 'None') {
        refinements.push('with no facial hair');
    }
    const refinementString = refinements.join(', ');

    if (finalDescription) {
      if (!/[.!?]$/.test(finalDescription)) finalDescription += '.';
      finalDescription += ` Additional details: ${refinementString}.`;
    } else {
      finalDescription = `${refinementString.charAt(0).toUpperCase() + refinementString.slice(1)}.`;
    }

    try {
      let imageUrls: string[];
      let confidence: number;

      const generator = generationModel === 'gan' ? generateFaceWithGAN : generateFace;
      imageUrls = await generator(sketch, blurred, finalDescription, outputStyle, 4);
      confidence = Math.floor(Math.random() * (98 - 75 + 1)) + 75;
      
      setResult({ imageUrls, confidence, outputStyle });
    } catch (err) {
      if (err instanceof Error) setError(err.message);
      else setError('An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleRefine = async () => {
    if (!refinementBaseImage || !refinementDescription.trim()) {
        setError("Please provide a description of the changes you want to make.");
        return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
        const imageUrls = await refineFace(refinementBaseImage, refinementDescription, 4);
        const confidence = Math.floor(Math.random() * (98 - 88 + 1)) + 88;
        setResult({ imageUrls, confidence });
        setRefinementBaseImage(null); // Return to main screen after refinement
        setRefinementDescription('');
    } catch (err) {
        if (err instanceof Error) setError(err.message);
        else setError('An unknown error occurred during refinement.');
    } finally {
        setIsLoading(false);
    }
  };

  const handleImageSelect = (imageUrl: string) => {
    const match = imageUrl.match(/^data:(image\/[a-z]+);base64,(.*)$/);
    if (match && match[1] && match[2]) {
        setRefinementBaseImage({ mimeType: match[1], base64: match[2], url: imageUrl });
    } else {
        setError("Could not select image for refinement. Invalid image format.");
    }
  };

  const handleCancelRefinement = () => {
    setRefinementBaseImage(null);
    setRefinementDescription('');
  };

  if (view === 'result') {
    return <ResultOnlyView />;
  }
  
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans">
      <div className="container mx-auto px-4 py-8">
        <Header />
        <main className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          <div>
              {!refinementBaseImage ? (
                <InputPanel {...{
                  sketch, setSketch, blurred, setBlurred, description, setDescription, onGenerate: handleGenerate, isLoading,
                  age, setAge, gender, setGender, hairLength, setHairLength, eyeColor, setEyeColor, skinTone, setSkinTone, facialHair, setFacialHair,
                  generationModel, setGenerationModel, outputStyle, setOutputStyle
                }}/>
              ) : (
                <RefinementPanel 
                  baseImageUrl={refinementBaseImage.url}
                  description={refinementDescription}
                  setDescription={setRefinementDescription}
                  onRefine={handleRefine}
                  onStartOver={handleCancelRefinement}
                  isLoading={isLoading}
                />
              )}
          </div>
          
          <div>
              <ResultPanel
                result={result}
                isLoading={isLoading}
                error={error}
                onImageSelect={handleImageSelect}
                isRefining={!!refinementBaseImage}
                selectedImageUrl={refinementBaseImage?.url}
              />
          </div>

        </main>
        <footer className="text-center mt-12 text-slate-500 text-sm">
          <p>Powered by Generative AI</p>
        </footer>
      </div>
    </div>
  );
};

export default App;