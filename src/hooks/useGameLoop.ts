import { useEffect, useCallback } from 'react';
import { GameState, Enemy } from '../types/game';
import type { WeaponDrop, HealthDrop, Projectile } from '../types/game';
import { 
  calculateDistance, 
  checkCollision, 
  moveTowards, 
  isPositionInBounds, 
  clampPosition,
  getWaveEnemyCount,
  getRandomEnemyType,
  shouldDropWeapon,
  shouldDropAmmo,
  getAmmoAmount,
  getRandomWeapon,
  generateWeaponDropId,
  generateAmmoDropId,
  generateHealthDropId,
  generateProjectileId,
  isBossWave
} from '../utils/gameUtils';

interface GameLoopProps {
  gameState: GameState;
  updateGameState: (updates: Partial<GameState>) => void;
  spawnEnemy: (type: Enemy['type']) => Enemy;
  gameOver: () => void;
  gameLoopRef: React.MutableRefObject<number | undefined>;
}

export const useGameLoop = ({ 
  gameState, 
  updateGameState, 
  spawnEnemy, 
  gameOver, 
  gameLoopRef 
}: GameLoopProps) => {

  const gameLoop = useCallback(() => {
    if (gameState.gameStatus !== 'playing') return;

    const gameArea = { width: 800, height: 600 };
    const deltaTime = 16; // Assuming 60fps

    // Update player position based on keys
    let newPlayerPos = { ...gameState.player.position };
    const moveSpeed = 3;

    if (gameState.keys['KeyW'] || gameState.keys['ArrowUp']) {
      newPlayerPos.y -= moveSpeed;
    }
    if (gameState.keys['KeyS'] || gameState.keys['ArrowDown']) {
      newPlayerPos.y += moveSpeed;
    }
    if (gameState.keys['KeyA'] || gameState.keys['ArrowLeft']) {
      newPlayerPos.x -= moveSpeed;
    }
    if (gameState.keys['KeyD'] || gameState.keys['ArrowRight']) {
      newPlayerPos.x += moveSpeed;
    }

    // Clamp player position
    newPlayerPos = clampPosition(newPlayerPos, gameArea);

    // Initialize updated player early
    let updatedPlayer = {
      ...gameState.player,
      position: newPlayerPos,
    };

    // Update bullets
    const updatedBullets = gameState.bullets
      .map(bullet => ({
        ...bullet,
        position: {
          x: bullet.position.x + bullet.velocity.x,
          y: bullet.position.y + bullet.velocity.y,
        },
        distanceTraveled: bullet.distanceTraveled + Math.sqrt(
          bullet.velocity.x * bullet.velocity.x + bullet.velocity.y * bullet.velocity.y
        ),
      }))
      .filter(bullet => 
        isPositionInBounds(bullet.position, gameArea) && 
        bullet.distanceTraveled < bullet.range
      );

    // Update enemies
    let updatedEnemies = gameState.enemies.map(enemy => {
      const newPos = moveTowards(enemy.position, newPlayerPos, enemy.speed);
      
      // Boss attack logic
      if (enemy.type === 'boss') {
        const now = Date.now();
        const timeSinceLastAttack = now - (enemy.lastAttackTime || 0);
        
        if (timeSinceLastAttack > 2000) { // Attack every 2 seconds
          // Create projectile towards player
          const dx = newPlayerPos.x - enemy.position.x;
          const dy = newPlayerPos.y - enemy.position.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          const projectile: Projectile = {
            id: generateProjectileId(),
            position: { ...enemy.position },
            velocity: {
              x: (dx / distance) * 4, // Projectile speed
              y: (dy / distance) * 4,
            },
            damage: 25,
            size: 8,
          };
          
          gameState.projectiles.push(projectile);
          enemy.lastAttackTime = now;
        }
      }
      
      return {
        ...enemy,
        position: newPos,
        isHit: false,
      };
    });

    // Update boss projectiles
    let updatedProjectiles = gameState.projectiles
      .map(projectile => ({
        ...projectile,
        position: {
          x: projectile.position.x + projectile.velocity.x,
          y: projectile.position.y + projectile.velocity.y,
        },
      }))
      .filter(projectile => isPositionInBounds(projectile.position, gameArea));

    // Check bullet-enemy collisions
    const bulletsToRemove = new Set<string>();
    const enemiesToRemove = new Set<string>();
    const newWeaponDrops: WeaponDrop[] = [];
    const newAmmoDrops = [];
    const newHealthDrops: HealthDrop[] = [];

    updatedBullets.forEach(bullet => {
      updatedEnemies.forEach(enemy => {
        if (checkCollision(bullet.position, 6, enemy.position, enemy.size)) {
          bulletsToRemove.add(bullet.id);
          
          const newHealth = enemy.health - bullet.damage;
          if (newHealth <= 0) {
            enemiesToRemove.add(enemy.id);
            updatedPlayer.kills++;
            const scoreMultiplier = { zombie: 10, runner: 15, tank: 25, boss: 200 };
            updatedPlayer.score += scoreMultiplier[enemy.type] * gameState.wave;
            
            // Boss drops health packs
            if (enemy.type === 'boss') {
              for (let i = 0; i < 3; i++) {
                newHealthDrops.push({
                  id: generateHealthDropId(),
                  position: {
                    x: enemy.position.x + (Math.random() - 0.5) * 100,
                    y: enemy.position.y + (Math.random() - 0.5) * 100,
                  },
                  healAmount: 50,
                  timeLeft: 30000, // 30 seconds
                });
              }
            }
            
            // Check if enemy should drop a weapon
            if (shouldDropWeapon(enemy.type)) {
              const weapon = getRandomWeapon(gameState.wave);
              newWeaponDrops.push({
                id: generateWeaponDropId(),
                position: { ...enemy.position },
                weapon,
                timeLeft: 20000, // 20 seconds
              });
            }
            
            // Check if enemy should drop ammo
            if (Math.random() < 0.95) { // 95% chance for melee kills
              const ammoAmount = getAmmoAmount(enemy.type) + 15; // Bonus ammo
              newAmmoDrops.push({
                id: generateAmmoDropId(),
                position: { 
                  x: enemy.position.x + (Math.random() - 0.5) * 40,
                  y: enemy.position.y + (Math.random() - 0.5) * 40
                },
                ammoAmount,
                timeLeft: 20000, // 20 segundos
              });
            }
            
            // Chance to drop a second ammo pack for melee kills
            if (Math.random() < 0.4) { // 40% chance for double drop
              const bonusAmmo = Math.floor(getAmmoAmount(enemy.type) * 0.7);
              newAmmoDrops.push({
                id: generateAmmoDropId(),
                position: { 
                  x: enemy.position.x + (Math.random() - 0.5) * 60,
                  y: enemy.position.y + (Math.random() - 0.5) * 60
                },
                ammoAmount: bonusAmmo,
                timeLeft: 18000,
              });
            }
          } else {
            // Update enemy health and mark as hit
            const enemyIndex = updatedEnemies.findIndex(e => e.id === enemy.id);
            if (enemyIndex !== -1) {
              updatedEnemies[enemyIndex] = {
                ...updatedEnemies[enemyIndex],
                health: newHealth,
                isHit: true,
              };
            }
          }
        }
      });
    });

    // Check projectile-player collisions
    const projectilesToRemove = new Set<string>();
    updatedProjectiles.forEach(projectile => {
      if (checkCollision(projectile.position, projectile.size, newPlayerPos, 30)) {
        projectilesToRemove.add(projectile.id);
        updatedPlayer.health -= projectile.damage;
      }
    });
    
    // Remove hit projectiles
    updatedProjectiles = updatedProjectiles.filter(projectile => !projectilesToRemove.has(projectile.id));

    // Remove hit bullets and dead enemies
    const finalBullets = updatedBullets.filter(bullet => !bulletsToRemove.has(bullet.id));
    updatedEnemies = updatedEnemies.filter(enemy => !enemiesToRemove.has(enemy.id));

    // Update weapon drops and check for pickup
    let updatedWeaponDrops = [...gameState.weaponDrops, ...newWeaponDrops]
      .map(drop => ({ ...drop, timeLeft: drop.timeLeft - deltaTime }))
      .filter(drop => drop.timeLeft > 0);

    // Update ammo drops and check for pickup
    let updatedAmmoDrops = [...gameState.ammoDrops, ...newAmmoDrops]
      .map(drop => ({ ...drop, timeLeft: drop.timeLeft - deltaTime }))
      .filter(drop => drop.timeLeft > 0);

    // Update health drops and check for pickup
    let updatedHealthDrops = [...gameState.healthDrops, ...newHealthDrops]
      .map(drop => ({ ...drop, timeLeft: drop.timeLeft - deltaTime }))
      .filter(drop => drop.timeLeft > 0);

    // Check weapon pickup
    updatedWeaponDrops = updatedWeaponDrops.filter(drop => {
      if (checkCollision(drop.position, 30, newPlayerPos, 30)) {
        // Pick up weapon
        updatedPlayer = {
          ...updatedPlayer,
          currentWeapon: drop.weapon,
          ammo: drop.weapon.maxAmmo,
          maxAmmo: drop.weapon.maxAmmo,
          isReloading: false,
        };
        return false; // Remove the drop
      }
      return true;
    });

    // Check ammo pickup
    updatedAmmoDrops = updatedAmmoDrops.filter(drop => {
      if (checkCollision(drop.position, 24, newPlayerPos, 30)) {
        // Pick up ammo
        const newAmmo = Math.min(
          updatedPlayer.ammo + drop.ammoAmount,
          updatedPlayer.maxAmmo
        );
        updatedPlayer = {
          ...updatedPlayer,
          ammo: newAmmo,
        };
        return false; // Remove the drop
      }
      return true;
    });

    // Check health pickup
    updatedHealthDrops = updatedHealthDrops.filter(drop => {
      if (checkCollision(drop.position, 24, newPlayerPos, 30)) {
        // Pick up health
        const newHealth = Math.min(
          updatedPlayer.health + drop.healAmount,
          updatedPlayer.maxHealth
        );
        updatedPlayer = {
          ...updatedPlayer,
          health: newHealth,
        };
        return false; // Remove the drop
      }
      return true;
    });

    // Check enemy-player collisions
    let meleeKills = 0;
    let meleeScore = 0;
    const meleeEnemiesHit = new Set<string>();
    
    if (gameState.isMeleeAttacking) {
      // Explosive melee attack - affects all enemies within range
      const meleeRange = 80;
      updatedEnemies.forEach(enemy => {
        const distance = calculateDistance(enemy.position, newPlayerPos);
        if (distance <= meleeRange) {
          meleeEnemiesHit.add(enemy.id);
          
          // Explosive damage - decreases with distance
          const maxDamage = 200;
          const damageMultiplier = 1 - (distance / meleeRange) * 0.3; // 70-100% damage based on distance
          const explosiveDamage = Math.floor(maxDamage * damageMultiplier);
          
          const newHealth = enemy.health - explosiveDamage;
          if (newHealth <= 0) {
            enemiesToRemove.add(enemy.id);
            meleeKills++;
            const scoreMultiplier = { zombie: 25, runner: 40, tank: 60, boss: 300 }; // Higher bonus for explosive melee
            meleeScore += scoreMultiplier[enemy.type] * gameState.wave;
            
            // Guaranteed ammo drop for explosive kills
            if (Math.random() < 0.98) { // 98% chance
              const ammoAmount = getAmmoAmount(enemy.type) + 15; // Bonus ammo
              newAmmoDrops.push({
                id: generateAmmoDropId(),
                position: { 
                  x: enemy.position.x + (Math.random() - 0.5) * 40,
                  y: enemy.position.y + (Math.random() - 0.5) * 40
                },
                ammoAmount,
                timeLeft: 15000,
              });
            }
            
            // Higher chance for double drop with explosive kills
            if (Math.random() < 0.7) { // 70% chance for double drop
              const bonusAmmo = Math.floor(getAmmoAmount(enemy.type) * 0.8);
              newAmmoDrops.push({
                id: generateAmmoDropId(),
                position: { 
                  x: enemy.position.x + (Math.random() - 0.5) * 60,
                  y: enemy.position.y + (Math.random() - 0.5) * 60
                },
                ammoAmount: bonusAmmo,
                timeLeft: 12000,
              });
            }
          } else {
            // Damage enemy but don't kill
            const enemyIndex = updatedEnemies.findIndex(e => e.id === enemy.id);
            if (enemyIndex !== -1) {
              updatedEnemies[enemyIndex] = {
                ...updatedEnemies[enemyIndex],
                health: newHealth,
                isHit: true,
              };
            }
          }
        }
      });
    } else {
      // Normal collision damage (when not attacking)
      updatedEnemies.forEach(enemy => {
        if (enemy.type === 'boss') return; // Boss doesn't damage on contact
        if (checkCollision(enemy.position, enemy.size, newPlayerPos, 30)) {
          const damage = enemy.type === 'tank' ? 12 : enemy.type === 'runner' ? 6 : 8;
          updatedPlayer.health -= damage;
          enemiesToRemove.add(enemy.id);
        }
      });
    }

    // Update player stats with melee kills
    updatedPlayer.kills += meleeKills;
    updatedPlayer.score += meleeScore;

    // Regenerate melee charges over time (every 10 seconds) or after 6 kills
    const now = Date.now();
    const timeSinceLastCharge = now - updatedPlayer.lastMeleeChargeTime;
    const killsSinceLastCharge = Math.floor(updatedPlayer.kills / 6);
    const chargesFromKills = killsSinceLastCharge - Math.floor((updatedPlayer.kills - meleeKills) / 6);
    
    if (timeSinceLastCharge > 10000 || chargesFromKills > 0) { // 10 seconds or 6 kills
      if (updatedPlayer.meleeCharges < updatedPlayer.maxMeleeCharges) {
        updatedPlayer.meleeCharges = Math.min(
          updatedPlayer.meleeCharges + 1 + chargesFromKills,
          updatedPlayer.maxMeleeCharges
        );
        updatedPlayer.lastMeleeChargeTime = now;
      }
    }
    updatedEnemies = updatedEnemies.filter(enemy => !enemiesToRemove.has(enemy.id));

    // Check if player is dead
    if (updatedPlayer.health <= 0) {
      gameOver();
      return;
    }

    // Spawn new wave if no enemies left
    let newWave = gameState.wave;
    let isBossWaveActive = false;
    if (updatedEnemies.length === 0) {
      newWave++;
      isBossWaveActive = isBossWave(newWave);
      
      if (isBossWaveActive) {
        // Spawn boss
        const boss = spawnEnemy('boss');
        updatedEnemies.push(boss);
      } else {
        // Normal wave
        const enemyCount = getWaveEnemyCount(newWave);
        
        for (let i = 0; i < enemyCount; i++) {
          const enemyType = getRandomEnemyType(newWave);
          const newEnemy = spawnEnemy(enemyType);
          updatedEnemies.push(newEnemy);
        }
      }
    }

    // Update game state
    updateGameState({
      player: updatedPlayer,
      enemies: updatedEnemies,
      bullets: finalBullets,
      projectiles: updatedProjectiles,
      weaponDrops: updatedWeaponDrops,
      ammoDrops: updatedAmmoDrops,
      healthDrops: updatedHealthDrops,
      wave: newWave,
      isBossWave: isBossWaveActive,
    });

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [gameState, updateGameState, spawnEnemy, gameOver, gameLoopRef]);

  useEffect(() => {
    if (gameState.gameStatus === 'playing') {
      gameLoopRef.current = requestAnimationFrame(gameLoop);
    }

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [gameLoop, gameState.gameStatus]);
};