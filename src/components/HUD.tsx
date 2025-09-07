import React from 'react';
import { GameState } from '../types/game';
import { Target, Heart, Zap, Award, Crosshair } from 'lucide-react';

interface HUDProps {
  gameState: GameState;
}

export const HUD: React.FC<HUDProps> = ({ gameState }) => {
  const { player, wave, enemies } = gameState;
  const healthPercent = (player.health / player.maxHealth) * 100;
  const ammoPercent = (player.ammo / player.maxAmmo) * 100;
  const isBoss = gameState.isBossWave;

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Top HUD */}
      <div className="flex justify-between items-start p-4">
        {/* Score and Wave */}
        <div className={`bg-black/70 backdrop-blur-sm rounded-lg p-3 border ${isBoss ? 'border-red-500/50' : 'border-orange-500/30'}`}>
          <div className="flex items-center gap-3">
            <Award className={`w-5 h-5 ${isBoss ? 'text-red-400' : 'text-orange-400'}`} />
            <div>
              <div className={`font-mono text-sm ${isBoss ? 'text-red-400' : 'text-orange-400'}`}>SCORE</div>
              <div className="text-white font-bold text-lg">{player.score.toLocaleString()}</div>
            </div>
          </div>
          <div className={`mt-2 pt-2 border-t ${isBoss ? 'border-red-500/50' : 'border-orange-500/30'}`}>
            <div className={`font-mono text-sm ${isBoss ? 'text-red-400 animate-pulse' : 'text-orange-400'}`}>
              {isBoss ? '💀 ISRAEL' : `WAVE ${wave}`}
            </div>
            <div className="text-white font-bold">
              {isBoss ? '1 ISRAEL' : `${enemies.length} ENEMIES`}
            </div>
          </div>
        </div>

        {/* Kill Counter */}
        <div className="bg-black/70 backdrop-blur-sm rounded-lg p-3 border border-red-500/30">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-red-400" />
            <div>
              <div className="text-red-400 font-mono text-sm">KILLS</div>
              <div className="text-white font-bold text-xl">{player.kills}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom HUD */}
      <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
        {/* Health */}
        <div className="bg-black/70 backdrop-blur-sm rounded-lg p-3 border border-green-500/30">
          <div className="flex items-center gap-2 mb-2">
            <Heart className="w-5 h-5 text-green-400" />
            <span className="text-green-400 font-mono text-sm">HEALTH</span>
          </div>
          <div className="w-32 h-3 bg-gray-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-green-500 to-green-400 transition-all duration-300"
              style={{ width: `${healthPercent}%` }}
            />
          </div>
          <div className="text-white font-mono text-xs mt-1">
            {player.health}/{player.maxHealth}
          </div>
        </div>

        {/* Ammo */}
        <div className="bg-black/70 backdrop-blur-sm rounded-lg p-3 border border-blue-500/30">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5 text-blue-400" />
            <span className="text-blue-400 font-mono text-sm">AMMO</span>
          </div>
          {player.isReloading ? (
            <div className="text-yellow-400 font-mono text-sm animate-pulse">
              RELOADING...
            </div>
          ) : (
            <>
              <div className="w-32 h-3 bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-blue-400 transition-all duration-300"
                  style={{ width: `${ammoPercent}%` }}
                />
              </div>
              <div className="text-white font-mono text-xs mt-1">
                {player.ammo}/{player.maxAmmo}
              </div>
            </>
          )}
        </div>

        {/* Current Weapon */}
        <div className="bg-black/70 backdrop-blur-sm rounded-lg p-3 border border-purple-500/30">
          <div className="flex items-center gap-2 mb-2">
            <Crosshair className="w-5 h-5 text-purple-400" />
            <span className="text-purple-400 font-mono text-sm">WEAPON</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">{player.currentWeapon.icon}</span>
            <div>
              <div className="text-white font-mono text-xs">{player.currentWeapon.name}</div>
              <div className="text-purple-300 font-mono text-xs">DMG: {player.currentWeapon.damage}</div>
            </div>
          </div>
          <div className="text-purple-200 font-mono text-xs mt-1 animate-pulse">
            Presiona 1-5 para cambiar
          </div>
        </div>

        {/* Melee Charges */}
        <div className="bg-black/70 backdrop-blur-sm rounded-lg p-3 border border-red-500/30">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-red-400 text-lg">⚔️</span>
            <span className="text-red-400 font-mono text-sm">MELEE</span>
          </div>
          <div className="flex items-center gap-1">
            {Array.from({ length: player.maxMeleeCharges }, (_, i) => (
              <div
                key={i}
                className={`w-6 h-6 rounded border-2 ${
                  i < player.meleeCharges
                    ? 'bg-red-500 border-red-400'
                    : 'bg-gray-700 border-gray-600'
                }`}
              >
                {i < player.meleeCharges && (
                  <span className="text-white text-xs flex items-center justify-center h-full">⚡</span>
                )}
              </div>
            ))}
          </div>
          <div className="text-red-300 font-mono text-xs mt-1">
            {player.meleeCharges === 0 ? 'Recargando...' : 'Listo'}
          </div>
        </div>
      </div>

      {/* Weapon Selection Guide */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
        <div className="bg-black/60 backdrop-blur-sm rounded-lg p-2 border border-purple-500/20">
          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="flex items-center gap-1">
              <kbd className="bg-purple-700 text-white px-1 py-0.5 rounded text-xs">1</kbd>
              <span className="text-yellow-400">🔫 Pistola</span>
            </div>
            <div className="flex items-center gap-1">
              <kbd className="bg-purple-700 text-white px-1 py-0.5 rounded text-xs">2</kbd>
              <span className="text-red-400">⚡ Rifle</span>
            </div>
            <div className="flex items-center gap-1">
              <kbd className="bg-purple-700 text-white px-1 py-0.5 rounded text-xs">3</kbd>
              <span className="text-purple-400">🎯 Francotirador</span>
            </div>
            <div className="flex items-center gap-1">
              <kbd className="bg-purple-700 text-white px-1 py-0.5 rounded text-xs">4</kbd>
              <span className="text-orange-400">💥 Escopeta</span>
            </div>
            <div className="flex items-center gap-1">
              <kbd className="bg-purple-700 text-white px-1 py-0.5 rounded text-xs">5</kbd>
              <span className="text-green-400">🔥 Ametralladora</span>
            </div>
          </div>
        </div>
      </div>

      {/* Melee attack indicator */}
      {/* Melee attack indicator removed to not interrupt interface */}

      {/* Low health warning */}
      {player.health <= 25 && (
        <div className="absolute inset-0 border-4 border-red-500 animate-pulse pointer-events-none rounded-lg" />
      )}
      
      {/* Boss warning */}
      {isBoss && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <div className="bg-red-900/80 backdrop-blur-sm rounded-lg p-6 border-2 border-red-500 animate-pulse">
            <div className="text-center">
              <div className="text-6xl mb-2">💀</div>
              <div className="text-red-400 font-bold text-2xl mb-2">ISRAEL APARECE</div>
              <div className="text-red-300 text-sm">¡Derrota a Israel para obtener botiquines!</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};