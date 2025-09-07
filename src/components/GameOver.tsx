import React from 'react';
import { RotateCcw, Trophy, Target, Zap } from 'lucide-react';
import { GameState } from '../types/game';

interface GameOverProps {
  gameState: GameState;
  onRestart: () => void;
}

export const GameOver: React.FC<GameOverProps> = ({ gameState, onRestart }) => {
  const { player, wave } = gameState;

  return (
    <div className="flex flex-col items-center justify-center h-full bg-gradient-to-b from-red-900/20 to-slate-900 text-white">
      <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-8 border border-red-500/30 max-w-md w-full mx-4">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-red-400 mb-2">MISIÓN FALLIDA</h1>
          <p className="text-slate-300">Las hordas te han superado</p>
        </div>

        <div className="space-y-4 mb-6">
          <div className="flex items-center justify-between bg-slate-800/50 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-400" />
              <span className="text-slate-300">Puntuación Final</span>
            </div>
            <span className="font-bold text-yellow-400 text-lg">
              {player.score.toLocaleString()}
            </span>
          </div>

          <div className="flex items-center justify-between bg-slate-800/50 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-red-400" />
              <span className="text-slate-300">Enemigos Eliminados</span>
            </div>
            <span className="font-bold text-red-400 text-lg">{player.kills}</span>
          </div>

          <div className="flex items-center justify-between bg-slate-800/50 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-400" />
              <span className="text-slate-300">Oleadas Completadas</span>
            </div>
            <span className="font-bold text-blue-400 text-lg">{wave - 1}</span>
          </div>
        </div>

        <button
          onClick={onRestart}
          className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 px-6 py-3 rounded-lg font-bold text-lg transition-all duration-200 hover:scale-105"
        >
          <RotateCcw className="w-5 h-5" />
          INTENTAR DE NUEVO
        </button>

        <div className="mt-4 text-center">
          <p className="text-slate-500 text-sm">
            ¿Puedes sobrevivir más tiempo en la próxima misión?
          </p>
        </div>
      </div>
    </div>
  );
};