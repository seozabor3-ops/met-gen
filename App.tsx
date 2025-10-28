import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { UploadSection } from './components/UploadSection';
import { LoadingState } from './components/LoadingState';
import { ResultsSection } from './components/ResultsSection';
import { SchemaSection } from './components/SchemaSection';
import { Footer } from './components/Footer';
import { generateMetadata } from './services/geminiService';
import { AppState, Metadata } from './types';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [keyword, setKeyword] = useState<string>('');
  const [metadata, setMetadata] = useState<Metadata | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (file: File) => {
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
    setMetadata(null);
    setError(null);
    setAppState(AppState.IDLE);
  };

  const handleGenerate = useCallback(async () => {
    if (!imageFile) {
      setError('Please upload an image first.');
      return;
    }
    setAppState(AppState.LOADING);
    setError(null);
    setMetadata(null);

    try {
      const result = await generateMetadata(imageFile, keyword);
      setMetadata(result);
      setAppState(AppState.RESULTS);
    } catch (err) {
      console.error(err);
      setError('Failed to generate metadata. The AI may be busy. Please try again.');
      setAppState(AppState.ERROR);
    }
  }, [imageFile, keyword]);
  
  const handleRetry = () => {
    handleGenerate();
  }

  const handleReset = () => {
    setAppState(AppState.IDLE);
    setImageFile(null);
    setImageUrl(null);
    setKeyword('');
    setMetadata(null);
    setError(null);
  };

  return (
    <div className="bg-white min-h-screen text-gray-800">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Header />
        <main className="mt-12">
          {appState !== AppState.LOADING && (
            <UploadSection
              imageFile={imageFile}
              imageUrl={imageUrl}
              keyword={keyword}
              onImageUpload={handleImageUpload}
              onKeywordChange={setKeyword}
              onGenerate={handleGenerate}
              onReset={handleReset}
              disabled={appState === AppState.LOADING}
            />
          )}

          {appState === AppState.LOADING && <LoadingState />}
          
          {error && appState === AppState.ERROR && (
            <div className="text-center p-8 mt-8 bg-red-50 rounded-2xl border border-red-200 animate-fade-in-up">
              <p className="text-red-600 font-medium">{error}</p>
              <button
                onClick={handleRetry}
                className="mt-4 px-6 py-2 bg-red-500 text-white font-semibold rounded-lg shadow-md hover:bg-red-600 transition-all transform hover:scale-105 active:scale-95"
              >
                Retry
              </button>
            </div>
          )}

          {appState === AppState.RESULTS && metadata && imageUrl && (
            <div className="mt-12 animate-fade-in-up">
              <ResultsSection metadata={metadata} />
              <SchemaSection metadata={metadata} imageUrl={imageUrl} />
            </div>
          )}
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default App;
