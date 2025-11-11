import { useState, useEffect } from 'react';
import { History, CheckCircle, XCircle, AlertCircle, Clock } from 'lucide-react';
import { supabase, VideoAnalysis } from '../lib/supabase';

interface AnalysisHistoryProps {
  onSelectAnalysis: (analysis: VideoAnalysis) => void;
  latestAnalysisId?: string;
}

export default function AnalysisHistory({ onSelectAnalysis, latestAnalysisId }: AnalysisHistoryProps) {
  const [analyses, setAnalyses] = useState<VideoAnalysis[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
    const subscription = supabase
      .channel('video_analyses_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'video_analyses' },
        () => {
          loadHistory();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (latestAnalysisId) {
      const interval = setInterval(() => {
        loadHistory();
      }, 2000);

      return () => clearInterval(interval);
    }
  }, [latestAnalysisId]);

  const loadHistory = async () => {
    try {
      const { data, error } = await supabase
        .from('video_analyses')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setAnalyses(data || []);
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string, isAiGenerated: boolean | null) => {
    if (status === 'completed') {
      return isAiGenerated ? (
        <AlertCircle className="w-5 h-5 text-red-600" />
      ) : (
        <CheckCircle className="w-5 h-5 text-green-600" />
      );
    }
    if (status === 'failed') {
      return <XCircle className="w-5 h-5 text-red-600" />;
    }
    return <Clock className="w-5 h-5 text-blue-600 animate-pulse" />;
  };

  const getStatusText = (status: string, isAiGenerated: boolean | null) => {
    if (status === 'completed') {
      return isAiGenerated ? 'IA Detectada' : 'Vídeo Real';
    }
    if (status === 'failed') {
      return 'Falhou';
    }
    return 'Processando';
  };

  const getStatusColor = (status: string, isAiGenerated: boolean | null) => {
    if (status === 'completed') {
      return isAiGenerated ? 'text-red-700' : 'text-green-700';
    }
    if (status === 'failed') {
      return 'text-red-700';
    }
    return 'text-blue-700';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Agora mesmo';
    if (diffMins < 60) return `${diffMins} min atrás`;
    if (diffHours < 24) return `${diffHours}h atrás`;
    if (diffDays < 7) return `${diffDays}d atrás`;

    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <History className="w-6 h-6" />
          Histórico de Análises
        </h2>
        <p className="text-gray-600 text-center py-8">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <History className="w-6 h-6" />
        Histórico de Análises
      </h2>

      {analyses.length === 0 ? (
        <p className="text-gray-600 text-center py-8">Nenhuma análise realizada ainda</p>
      ) : (
        <div className="space-y-3">
          {analyses.map((analysis) => (
            <button
              key={analysis.id}
              onClick={() => onSelectAnalysis(analysis)}
              className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  {getStatusIcon(analysis.analysis_status, analysis.is_ai_generated)}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">
                      {analysis.video_filename || 'URL do vídeo'}
                    </p>
                    <p className="text-sm text-gray-500 truncate">
                      {analysis.video_url}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className={`text-xs font-semibold ${getStatusColor(analysis.analysis_status, analysis.is_ai_generated)}`}>
                        {getStatusText(analysis.analysis_status, analysis.is_ai_generated)}
                      </span>
                      {analysis.confidence_score !== null && (
                        <span className="text-xs text-gray-600">
                          {analysis.confidence_score.toFixed(1)}% confiança
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <span className="text-xs text-gray-500 whitespace-nowrap">
                  {formatDate(analysis.created_at)}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
