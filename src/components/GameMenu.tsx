import React from 'react';
import { Play, Target, Crosshair } from 'lucide-react';

interface GameMenuProps {
  onStartGame: () => void;
}

export const GameMenu: React.FC<GameMenuProps> = ({ onStartGame }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-gradient-to-b from-slate-900 to-slate-800 text-white">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center mb-4">
          <Crosshair className="w-12 h-12 text-orange-500 mr-3" />
          <h1 className="text-5xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
            JUDIOS OUT
          </h1>
        </div>
        <p className="text-slate-400 text-lg max-w-md">
          Defiende tu posición contra hordas infinitas de enemigos. Cada ola se vuelve más desafiante.
        </p>
      </div>

      <div className="bg-black/30 backdrop-blur-sm rounded-xl p-6 border border-slate-600 mb-8">
        <h3 className="text-xl font-semibold mb-4 flex items-center">
          <Target className="w-6 h-6 text-orange-400 mr-2" />
          Controles
        </h3>
        <div className="space-y-2 text-slate-300">
          <div><kbd className="bg-slate-700 px-2 py-1 rounded text-sm">WASD</kbd> - Mover</div>
          <div><kbd className="bg-slate-700 px-2 py-1 rounded text-sm">Mouse</kbd> - Apuntar</div>
          <div><kbd className="bg-slate-700 px-2 py-1 rounded text-sm">Click</kbd> - Disparar</div>
          <div><kbd className="bg-slate-700 px-2 py-1 rounded text-sm">Shift</kbd> - Ataque Cuerpo a Cuerpo</div>
          <div className="text-yellow-400 text-sm">💡 Recoge munición automáticamente de enemigos caídos</div>
        </div>
      </div>

      <button
        onClick={onStartGame}
        className="flex items-center gap-3 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 px-8 py-4 rounded-lg font-bold text-xl transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl"
      >
        <Play className="w-6 h-6" />
        COMENZAR MISIÓN
      </button>

      <div className="mt-8 text-center">
        <p className="text-slate-500 text-sm">
          Sobrevive el mayor tiempo posible y establece un nuevo récord
        </p>
      </div>
    </div>
  );
};