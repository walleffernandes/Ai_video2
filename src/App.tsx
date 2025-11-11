import { useState, useEffect } from 'react';
import { Shield, Sparkles } from 'lucide-react';
import VideoUpload from './components/VideoUpload';
import AnalysisResult from './components/AnalysisResult';
import AnalysisHistory from './components/AnalysisHistory';
import { supabase, VideoAnalysis } from './lib/supabase';

function App() {
  const [currentAnalysis, setCurrentAnalysis] = useState<VideoAnalysis | null>(null);
  const [latestAnalysisId, setLatestAnalysisId] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!latestAnalysisId) return;

    const checkAnalysis = async () => {
      const { data } = await supabase
        .from('video_analyses')
        .select('*')
        .eq('id', latestAnalysisId)
        .maybeSingle();

      if (data) {
        setCurrentAnalysis(data);
        if (data.analysis_status === 'completed' || data.analysis_status === 'failed') {
          setLatestAnalysisId(undefined);
        }
      }
    };

    checkAnalysis();
    const interval = setInterval(checkAnalysis, 2000);

    return () => clearInterval(interval);
  }, [latestAnalysisId]);

  const handleAnalysisStarted = (analysisId: string) => {
    setLatestAnalysisId(analysisId);
    setCurrentAnalysis({
      id: analysisId,
      video_url: '',
      video_filename: null,
      analysis_status: 'pending',
      is_ai_generated: null,
      confidence_score: null,
      analysis_details: null,
      error_message: null,
      created_at: new Date().toISOString(),
      completed_at: null,
    });
  };

  const handleSelectAnalysis = (analysis: VideoAnalysis) => {
    setCurrentAnalysis(analysis);
    setLatestAnalysisId(undefined);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Shield className="w-12 h-12 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900">AI Video Detector</h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Detecte se um vídeo foi gerado por inteligência artificial ou é uma gravação real.
            Faça upload de um arquivo ou cole uma URL para começar.
          </p>
          <div className="flex items-center justify-center gap-2 mt-4 text-sm text-gray-500">
            <Sparkles className="w-4 h-4" />
            <span>Análise avançada com aprendizado de máquina</span>
          </div>
        </header>

        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          <div>
            <VideoUpload onAnalysisStarted={handleAnalysisStarted} />
          </div>
          <div>
            {currentAnalysis ? (
              <AnalysisResult analysis={currentAnalysis} />
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 h-full flex items-center justify-center">
                <div className="text-center text-gray-400">
                  <Shield className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>Envie um vídeo para ver os resultados</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <AnalysisHistory
          onSelectAnalysis={handleSelectAnalysis}
          latestAnalysisId={latestAnalysisId}
        />
      </div>
    </div>
  );
}

export default App;
