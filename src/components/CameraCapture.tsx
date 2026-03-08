import React, { useRef, useState, useEffect } from 'react';
import { Camera, RefreshCw, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CameraCaptureProps {
  onCapture: (base64: string) => void;
  onClose: () => void;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError("Could not access camera. Please ensure permissions are granted.");
      console.error(err);
    }
  };

  const capture = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
      }
    }
  };

  const retake = () => {
    setCapturedImage(null);
  };

  const confirm = () => {
    if (capturedImage) {
      onCapture(capturedImage);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-4">
      <div className="relative w-full max-w-2xl aspect-[4/3] bg-zinc-900 rounded-2xl overflow-hidden shadow-2xl border border-white/10">
        {!capturedImage ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 border-2 border-white/20 pointer-events-none flex items-center justify-center">
              <div className="w-48 h-48 border-2 border-dashed border-white/40 rounded-full" />
            </div>
          </>
        ) : (
          <img
            src={capturedImage}
            alt="Captured"
            className="w-full h-full object-cover"
          />
        )}
        
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80 text-white p-6 text-center">
            <p>{error}</p>
          </div>
        )}
      </div>

      <div className="mt-8 flex items-center gap-6">
        {!capturedImage ? (
          <>
            <button
              onClick={onClose}
              className="p-4 rounded-full bg-zinc-800 text-white hover:bg-zinc-700 transition-colors"
            >
              <X size={24} />
            </button>
            <button
              onClick={capture}
              className="p-6 rounded-full bg-white text-black hover:scale-105 transition-transform shadow-lg"
            >
              <Camera size={32} />
            </button>
            <div className="w-12" /> {/* Spacer */}
          </>
        ) : (
          <>
            <button
              onClick={retake}
              className="p-4 rounded-full bg-zinc-800 text-white hover:bg-zinc-700 transition-colors flex items-center gap-2 px-6"
            >
              <RefreshCw size={20} />
              <span>Retake</span>
            </button>
            <button
              onClick={confirm}
              className="p-4 rounded-full bg-emerald-500 text-white hover:bg-emerald-600 transition-colors flex items-center gap-2 px-8 font-medium"
            >
              <Check size={20} />
              <span>Analyze Coins</span>
            </button>
          </>
        )}
      </div>
      
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};
