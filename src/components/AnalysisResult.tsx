import { CheckCircle, XCircle, AlertCircle, Loader2, Video } from 'lucide-react';
import { VideoAnalysis } from '../lib/supabase';

interface AnalysisResultProps {
  analysis: VideoAnalysis;
}

export default function AnalysisResult({ analysis }: AnalysisResultProps) {
  const renderStatus = () => {
    if (analysis.analysis_status === 'pending' || analysis.analysis_status === 'processing') {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Analisando vídeo...
            </h3>
            <p className="text-gray-600">
              Isso pode levar alguns instantes
            </p>
          </div>
        </div>
      );
    }

    if (analysis.analysis_status === 'failed') {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <XCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Falha na análise
            </h3>
            <p className="text-gray-600">{analysis.error_message || 'Erro desconhecido'}</p>
          </div>
        </div>
      );
    }

    const isAi = analysis.is_ai_generated;
    const confidence = analysis.confidence_score || 0;
    const details = analysis.analysis_details as {
      frameAnalysis?: string;
      motionPatterns?: string;
      artifacts?: string[];
      temporalConsistency?: string;
    } | null;

    return (
      <div className="space-y-6">
        <div className={`p-6 rounded-xl ${isAi ? 'bg-red-50 border-2 border-red-200' : 'bg-green-50 border-2 border-green-200'}`}>
          <div className="flex items-start gap-4">
            {isAi ? (
              <AlertCircle className="w-8 h-8 text-red-600 flex-shrink-0 mt-1" />
            ) : (
              <CheckCircle className="w-8 h-8 text-green-600 flex-shrink-0 mt-1" />
            )}
            <div className="flex-1">
              <h3 className={`text-xl font-bold mb-2 ${isAi ? 'text-red-900' : 'text-green-900'}`}>
                {isAi ? 'Vídeo Gerado por IA' : 'Vídeo Real'}
              </h3>
              <div className="flex items-center gap-2 mb-3">
                <div className="flex-1 bg-white rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-full transition-all ${isAi ? 'bg-red-600' : 'bg-green-600'}`}
                    style={{ width: `${confidence}%` }}
                  />
                </div>
                <span className={`text-sm font-semibold ${isAi ? 'text-red-900' : 'text-green-900'}`}>
                  {confidence.toFixed(1)}%
                </span>
              </div>
              <p className={`text-sm ${isAi ? 'text-red-800' : 'text-green-800'}`}>
                Nível de confiança na análise
              </p>
            </div>
          </div>
        </div>

        {details && (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
              <h4 className="font-semibold text-gray-900">Detalhes da Análise</h4>
            </div>
            <div className="p-6 space-y-4">
              {details.frameAnalysis && (
                <div>
                  <h5 className="text-sm font-semibold text-gray-700 mb-1">Análise de Frames</h5>
                  <p className="text-sm text-gray-600">{details.frameAnalysis}</p>
                </div>
              )}
              {details.motionPatterns && (
                <div>
                  <h5 className="text-sm font-semibold text-gray-700 mb-1">Padrões de Movimento</h5>
                  <p className="text-sm text-gray-600">{details.motionPatterns}</p>
                </div>
              )}
              {details.temporalConsistency && (
                <div>
                  <h5 className="text-sm font-semibold text-gray-700 mb-1">Consistência Temporal</h5>
                  <p className="text-sm text-gray-600">{details.temporalConsistency}</p>
                </div>
              )}
              {details.artifacts && details.artifacts.length > 0 && (
                <div>
                  <h5 className="text-sm font-semibold text-gray-700 mb-2">Artefatos Detectados</h5>
                  <ul className="space-y-1">
                    {details.artifacts.map((artifact, index) => (
                      <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                        <span className="text-blue-600 mt-1">•</span>
                        <span>{artifact}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {analysis.video_url && (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-6 py-3 border-b border-gray-200 flex items-center gap-2">
              <Video className="w-4 h-4 text-gray-600" />
              <h4 className="font-semibold text-gray-900">Vídeo Analisado</h4>
            </div>
            <div className="p-6">
              {analysis.video_filename && (
                <p className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">Arquivo:</span> {analysis.video_filename}
                </p>
              )}
              <a
                href={analysis.video_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-700 hover:underline break-all"
              >
                {analysis.video_url}
              </a>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Resultado da Análise</h2>
      {renderStatus()}
    </div>
  );
}
