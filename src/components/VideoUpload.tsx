import { useState } from 'react';
import { Upload, Link as LinkIcon, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

type UploadMode = 'file' | 'url';

interface VideoUploadProps {
  onAnalysisStarted: (analysisId: string) => void;
}

export default function VideoUpload({ onAnalysisStarted }: VideoUploadProps) {
  const [mode, setMode] = useState<UploadMode>('url');
  const [videoUrl, setVideoUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('video/')) {
        setError('Por favor, selecione um arquivo de vídeo válido');
        return;
      }
      if (file.size > 100 * 1024 * 1024) {
        setError('O arquivo deve ter menos de 100MB');
        return;
      }
      setSelectedFile(file);
      setError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsUploading(true);

    try {
      let finalVideoUrl = videoUrl;
      let filename = null;

      if (mode === 'file' && selectedFile) {
        const fileExt = selectedFile.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `videos/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('videos')
          .upload(filePath, selectedFile);

        if (uploadError) {
          throw new Error('Erro ao fazer upload do vídeo');
        }

        const { data } = supabase.storage.from('videos').getPublicUrl(filePath);
        finalVideoUrl = data.publicUrl;
        filename = selectedFile.name;
      } else if (mode === 'url' && !videoUrl.trim()) {
        setError('Por favor, insira uma URL válida');
        setIsUploading(false);
        return;
      }

      const { data, error: insertError } = await supabase
        .from('video_analyses')
        .insert({
          video_url: finalVideoUrl,
          video_filename: filename,
          analysis_status: 'pending',
        })
        .select()
        .single();

      if (insertError) throw insertError;

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-video`;

      fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ analysisId: data.id }),
      }).catch(console.error);

      onAnalysisStarted(data.id);
      setVideoUrl('');
      setSelectedFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao iniciar análise');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
      <div className="flex gap-2 mb-6">
        <button
          type="button"
          onClick={() => setMode('url')}
          className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
            mode === 'url'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <LinkIcon className="inline w-4 h-4 mr-2" />
          URL do Vídeo
        </button>
        <button
          type="button"
          onClick={() => setMode('file')}
          className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
            mode === 'file'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Upload className="inline w-4 h-4 mr-2" />
          Enviar Arquivo
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {mode === 'url' ? (
          <div>
            <label htmlFor="videoUrl" className="block text-sm font-medium text-gray-700 mb-2">
              Cole a URL do vídeo
            </label>
            <input
              id="videoUrl"
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://exemplo.com/video.mp4"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              disabled={isUploading}
              required
            />
          </div>
        ) : (
          <div>
            <label htmlFor="videoFile" className="block text-sm font-medium text-gray-700 mb-2">
              Selecione um arquivo de vídeo
            </label>
            <div className="relative">
              <input
                id="videoFile"
                type="file"
                accept="video/*"
                onChange={handleFileSelect}
                className="hidden"
                disabled={isUploading}
              />
              <label
                htmlFor="videoFile"
                className="flex items-center justify-center w-full px-4 py-8 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all"
              >
                {selectedFile ? (
                  <div className="text-center">
                    <Upload className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <p className="text-sm font-medium text-gray-700">{selectedFile.name}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                ) : (
                  <div className="text-center">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Clique para selecionar um vídeo</p>
                    <p className="text-xs text-gray-500 mt-1">Máximo 100MB</p>
                  </div>
                )}
              </label>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isUploading || (mode === 'url' && !videoUrl) || (mode === 'file' && !selectedFile)}
          className="w-full mt-6 py-3 px-6 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
        >
          {isUploading ? (
            <>
              <Loader2 className="inline w-4 h-4 mr-2 animate-spin" />
              Analisando...
            </>
          ) : (
            'Analisar Vídeo'
          )}
        </button>
      </form>
    </div>
  );
}
