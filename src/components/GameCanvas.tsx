import React, { useRef, useEffect } from 'react';
import { GameState } from '../types/game';
import { getEnemyColor, WEAPONS } from '../utils/gameUtils';

interface GameCanvasProps {
  gameState: GameState;
  width: number;
  height: number;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ gameState, width, height }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, width, height);

    // Draw grid
    ctx.strokeStyle = '#16213e';
    ctx.lineWidth = 1;
    const gridSize = 40;
    
    for (let x = 0; x <= width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    
    for (let y = 0; y <= height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Draw bullets
    gameState.bullets.forEach(bullet => {
      const weapon = WEAPONS[bullet.weaponType] || WEAPONS.pistol;
      
      // Different bullet animations based on weapon type
      switch (bullet.weaponType) {
        case 'pistol':
          ctx.fillStyle = weapon.color;
          ctx.shadowColor = weapon.color;
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(bullet.position.x, bullet.position.y, 2, 0, 2 * Math.PI);
          ctx.fill();
          break;
          
        case 'rifle':
          ctx.fillStyle = weapon.color;
          ctx.shadowColor = weapon.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(bullet.position.x, bullet.position.y, 3, 0, 2 * Math.PI);
          ctx.fill();
          // Add trail effect
          ctx.strokeStyle = weapon.color;
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.5;
          ctx.beginPath();
          ctx.moveTo(bullet.position.x - bullet.velocity.x * 2, bullet.position.y - bullet.velocity.y * 2);
          ctx.lineTo(bullet.position.x, bullet.position.y);
          ctx.stroke();
          ctx.globalAlpha = 1;
          break;
          
        case 'sniper':
          ctx.fillStyle = weapon.color;
          ctx.shadowColor = weapon.color;
          ctx.shadowBlur = 15;
          ctx.beginPath();
          ctx.arc(bullet.position.x, bullet.position.y, 4, 0, 2 * Math.PI);
          ctx.fill();
          // Add long trail effect
          ctx.strokeStyle = weapon.color;
          ctx.lineWidth = 3;
          ctx.globalAlpha = 0.7;
          ctx.beginPath();
          ctx.moveTo(bullet.position.x - bullet.velocity.x * 4, bullet.position.y - bullet.velocity.y * 4);
          ctx.lineTo(bullet.position.x, bullet.position.y);
          ctx.stroke();
          ctx.globalAlpha = 1;
          break;
          
        case 'shotgun':
          // Multiple pellets effect
          for (let i = 0; i < 3; i++) {
            const offsetX = (Math.random() - 0.5) * 8;
            const offsetY = (Math.random() - 0.5) * 8;
            ctx.fillStyle = weapon.color;
            ctx.shadowColor = weapon.color;
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(bullet.position.x + offsetX, bullet.position.y + offsetY, 2, 0, 2 * Math.PI);
            ctx.fill();
          }
          break;
          
        case 'machinegun':
          ctx.fillStyle = weapon.color;
          ctx.shadowColor = weapon.color;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(bullet.position.x, bullet.position.y, 2.5, 0, 2 * Math.PI);
          ctx.fill();
          // Add rapid fire trail
          ctx.strokeStyle = weapon.color;
          ctx.lineWidth = 1;
          ctx.globalAlpha = 0.6;
          ctx.beginPath();
          ctx.moveTo(bullet.position.x - bullet.velocity.x * 1.5, bullet.position.y - bullet.velocity.y * 1.5);
          ctx.lineTo(bullet.position.x, bullet.position.y);
          ctx.stroke();
          ctx.globalAlpha = 1;
          break;
          
        default:
          ctx.fillStyle = weapon.color;
          ctx.shadowColor = weapon.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(bullet.position.x, bullet.position.y, 3, 0, 2 * Math.PI);
          ctx.fill();
      }
      ctx.shadowBlur = 0;
    });

    // Draw enemies
    gameState.enemies.forEach(enemy => {
      const color = getEnemyColor(enemy.type);
      
      // Draw enemy shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(enemy.position.x + 2, enemy.position.y + 2, enemy.size / 2, enemy.size / 3, 0, 0, 2 * Math.PI);
      ctx.fill();

      // Draw enemy body

      // Draw health bar
      if (enemy.health < enemy.maxHealth) {
        const barWidth = enemy.size;
        const barHeight = 4;
        const barY = enemy.position.y - enemy.size / 2 - 10;
        
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(enemy.position.x - barWidth / 2, barY, barWidth, barHeight);
        
        const healthPercent = enemy.health / enemy.maxHealth;
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(enemy.position.x - barWidth / 2, barY, barWidth * healthPercent, barHeight);
      }

      // Draw enemy type indicator
      ctx.font = '20px Arial';
      ctx.textAlign = 'center';
      
      let enemyColor = '';
      if (enemy.type === 'tank') {
        enemyColor = '#a78bfa'; // Purple for tanks
      } else if (enemy.type === 'runner') {
        enemyColor = '#d97706'; // Ochre for runners
      } else if (enemy.type === 'boss') {
        enemyColor = '#dc2626'; // Red for boss
      } else {
        enemyColor = '#000000'; // Pure black for zombies
      }
      
      // Draw enemy with specific color
      ctx.fillStyle = enemy.isHit ? '#ef4444' : enemyColor;
      ctx.shadowColor = enemyColor;
      ctx.shadowBlur = enemy.isHit ? 15 : 8;
      ctx.beginPath();
      ctx.arc(enemy.position.x, enemy.position.y, enemy.size / 2, 0, 2 * Math.PI);
      ctx.fill();
      ctx.shadowBlur = 0;
      
      // Draw Star of David for tanks
      if (enemy.type === 'tank') {
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.font = 'bold 20px Arial';
        ctx.strokeText('✡', enemy.position.x, enemy.position.y + 6);
        ctx.fillText('✡', enemy.position.x, enemy.position.y + 6);
        ctx.restore();
      }
    });

    // Draw boss projectiles
    gameState.projectiles.forEach(projectile => {
      ctx.fillStyle = '#dc2626';
      ctx.shadowColor = '#dc2626';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(projectile.position.x, projectile.position.y, projectile.size, 0, 2 * Math.PI);
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // Draw weapon drops
    gameState.weaponDrops.forEach(drop => {
      const timeLeft = drop.timeLeft;
      const shouldBlink = timeLeft < 5000; // Blink in last 5 seconds
      const blinkRate = timeLeft < 2000 ? 200 : 500; // Faster blink when closer to expiring
      const isVisible = !shouldBlink || Math.floor(Date.now() / blinkRate) % 2 === 0;
      
      if (!isVisible) return;
      
      // Draw glow effect
      ctx.shadowColor = drop.weapon.color;
      ctx.shadowBlur = 15;
      ctx.fillStyle = drop.weapon.color;
      ctx.globalAlpha = 0.3 + Math.sin(Date.now() * 0.005) * 0.2;
      ctx.beginPath();
      ctx.arc(drop.position.x, drop.position.y, 25, 0, 2 * Math.PI);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      // Draw weapon box
      ctx.fillStyle = '#374151';
      ctx.strokeStyle = drop.weapon.color;
      ctx.lineWidth = 2;
      ctx.fillRect(drop.position.x - 15, drop.position.y - 15, 30, 30);
      ctx.strokeRect(drop.position.x - 15, drop.position.y - 15, 30, 30);

      // Draw weapon icon
      ctx.fillStyle = '#ffffff';
      ctx.font = '16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(drop.weapon.icon, drop.position.x, drop.position.y + 5);

      // Draw weapon name
      ctx.fillStyle = drop.weapon.color;
      ctx.font = '10px monospace';
      ctx.fillText(drop.weapon.name, drop.position.x, drop.position.y + 35);
    });

    // Draw ammo drops
    gameState.ammoDrops.forEach(drop => {
      const timeLeft = drop.timeLeft;
      const shouldBlink = timeLeft < 3000; // Blink in last 3 seconds
      const blinkRate = timeLeft < 1000 ? 150 : 400;
      const isVisible = !shouldBlink || Math.floor(Date.now() / blinkRate) % 2 === 0;
      
      if (!isVisible) return;
      
      // Draw glow effect
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#fbbf24';
      ctx.globalAlpha = 0.4 + Math.sin(Date.now() * 0.008) * 0.3;
      ctx.beginPath();
      ctx.arc(drop.position.x, drop.position.y, 20, 0, 2 * Math.PI);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      // Draw ammo box
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.fillRect(drop.position.x - 12, drop.position.y - 12, 24, 24);
      ctx.strokeRect(drop.position.x - 12, drop.position.y - 12, 24, 24);

      // Draw ammo icon
      ctx.fillStyle = '#ffffff';
      ctx.font = '14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('🔸', drop.position.x, drop.position.y + 4);

      // Draw ammo amount
      ctx.fillStyle = '#fbbf24';
      ctx.font = '8px monospace';
      ctx.fillText(`+${drop.ammoAmount}`, drop.position.x, drop.position.y + 28);
    });

    // Draw health drops
    gameState.healthDrops.forEach(drop => {
      const timeLeft = drop.timeLeft;
      const shouldBlink = timeLeft < 5000; // Blink in last 5 seconds
      const blinkRate = timeLeft < 2000 ? 200 : 500;
      const isVisible = !shouldBlink || Math.floor(Date.now() / blinkRate) % 2 === 0;
      
      if (!isVisible) return;
      
      // Draw glow effect
      ctx.shadowColor = '#22c55e';
      ctx.shadowBlur = 15;
      ctx.fillStyle = '#22c55e';
      ctx.globalAlpha = 0.5 + Math.sin(Date.now() * 0.006) * 0.3;
      ctx.beginPath();
      ctx.arc(drop.position.x, drop.position.y, 22, 0, 2 * Math.PI);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      // Draw health pack
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2;
      ctx.fillRect(drop.position.x - 14, drop.position.y - 14, 28, 28);
      ctx.strokeRect(drop.position.x - 14, drop.position.y - 14, 28, 28);

      // Draw health cross
      ctx.fillStyle = '#ffffff';
      ctx.font = '18px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('❤', drop.position.x, drop.position.y + 6);

      // Draw heal amount
      ctx.fillStyle = '#22c55e';
      ctx.font = '8px monospace';
      ctx.fillText(`+${drop.healAmount}`, drop.position.x, drop.position.y + 32);
    });

    // Draw player
    const player = gameState.player;
    ctx.fillStyle = '#3b82f6';
    ctx.shadowColor = '#3b82f6';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(player.position.x, player.position.y, 15, 0, 2 * Math.PI);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw crosshair/scope
    const mouse = gameState.mousePosition;
    ctx.strokeStyle = gameState.isMeleeAttacking ? '#ef4444' : '#fbbf24';
    ctx.lineWidth = 2;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 5;

    if (gameState.isMeleeAttacking) {
      // Melee attack indicator
      const attackTime = Date.now() - gameState.lastMeleeTime;
      const attackProgress = Math.min(attackTime / 300, 1); // 300ms duration
      
      // Explosive shockwave effect
      const baseRadius = 80; // Increased melee range
      const expandRadius = baseRadius + (attackProgress * 50);
      
      // Multiple expanding shockwaves
      for (let i = 0; i < 3; i++) {
        const waveRadius = expandRadius - (i * 20) + (attackProgress * 30);
        const alpha = (0.5 - attackProgress * 0.3) * (1 - i * 0.2);
        ctx.fillStyle = `rgba(255, 100, 0, ${alpha})`;
        ctx.beginPath();
        ctx.arc(player.position.x, player.position.y, waveRadius, 0, 2 * Math.PI);
        ctx.fill();
      }
      
      // Central explosion core
      ctx.fillStyle = `rgba(255, 255, 255, ${0.8 - attackProgress * 0.6})`;
      ctx.beginPath();
      ctx.arc(player.position.x, player.position.y, 30 + attackProgress * 20, 0, 2 * Math.PI);
      ctx.fill();
      
      // Explosive ring effects
      ctx.strokeStyle = `rgba(255, 200, 0, ${0.9 - attackProgress * 0.7})`;
      ctx.lineWidth = 4;
      for (let i = 0; i < 4; i++) {
        const ringRadius = 40 + (i * 20) + (attackProgress * 40);
        ctx.beginPath();
        ctx.arc(player.position.x, player.position.y, ringRadius, 0, 2 * Math.PI);
        ctx.stroke();
      }
      
      // Debris/explosion particles
      for (let i = 0; i < 20; i++) {
        const angle = (i / 20) * Math.PI * 2 + (attackProgress * Math.PI);
        const distance = 60 + Math.random() * 40 + (attackProgress * 50);
        const particleX = player.position.x + Math.cos(angle) * distance;
        const particleY = player.position.y + Math.sin(angle) * distance;
        const particleSize = 3 + Math.random() * 4;
        
        ctx.fillStyle = `rgba(255, ${150 + Math.random() * 105}, 0, ${0.9 - attackProgress * 0.7})`;
        ctx.shadowColor = '#ff6600';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(particleX, particleY, particleSize, 0, 2 * Math.PI);
        ctx.fill();
      }
      
      // Lightning/energy bolts
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.8 - attackProgress * 0.6})`;
      ctx.lineWidth = 3;
      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2 + (attackProgress * Math.PI * 2);
        const startRadius = 25;
        const endRadius = 75 + (attackProgress * 35);
        const startX = player.position.x + Math.cos(angle) * startRadius;
        const startY = player.position.y + Math.sin(angle) * startRadius;
        const endX = player.position.x + Math.cos(angle) * endRadius;
        const endY = player.position.y + Math.sin(angle) * endRadius;
        
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
      }
      
      // Screen distortion effect
      if (attackProgress < 0.4) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.4 - attackProgress})`;
        ctx.lineWidth = 2;
        for (let i = 0; i < 8; i++) {
          const y = Math.random() * height;
          const offset = (Math.random() - 0.5) * 15 * (1 - attackProgress);
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y + offset);
          ctx.stroke();
        }
      }
      
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(player.position.x, player.position.y, 50 + attackProgress * 25, 0, 2 * Math.PI);
      ctx.fill();
      
      // Multiple expanding rings
      ctx.strokeStyle = `rgba(255, 100, 100, ${0.8 - attackProgress * 0.6})`;
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        const ringRadius = 30 + (i * 15) + (attackProgress * 25);
        ctx.beginPath();
        ctx.arc(player.position.x, player.position.y, ringRadius, 0, 2 * Math.PI);
        ctx.stroke();
      }
      
      // Slash lines effect
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.9 - attackProgress * 0.7})`;
      ctx.lineWidth = 4;
      const time = Date.now() * 0.02;
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2 + time + (attackProgress * Math.PI);
        const startRadius = 20;
        const endRadius = 70 + (attackProgress * 30);
        const startX = player.position.x + Math.cos(angle) * startRadius;
        const startY = player.position.y + Math.sin(angle) * startRadius;
        const endX = player.position.x + Math.cos(angle) * endRadius;
        const endY = player.position.y + Math.sin(angle) * endRadius;
        
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
      }
      
      // Central impact flash
      if (attackProgress < 0.3) {
        ctx.fillStyle = `rgba(255, 255, 255, ${0.8 - attackProgress * 2})`;
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(player.position.x, player.position.y, 15 - attackProgress * 10, 0, 2 * Math.PI);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      
      // Sparks/particles effect
      for (let i = 0; i < 12; i++) {
        const sparkAngle = (i / 12) * Math.PI * 2 + time * 2;
        const sparkDistance = 50 + Math.random() * 30 + (attackProgress * 40);
        const sparkX = player.position.x + Math.cos(sparkAngle) * sparkDistance;
        const sparkY = player.position.y + Math.sin(sparkAngle) * sparkDistance;
        const sparkSize = 2 + Math.random() * 3;
        
        ctx.fillStyle = `rgba(255, ${100 + Math.random() * 155}, 0, ${0.8 - attackProgress * 0.6})`;
        ctx.shadowColor = '#ff6600';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(sparkX, sparkY, sparkSize, 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      
      // Screen shake effect simulation with distortion lines
      if (attackProgress < 0.5) {
        ctx.strokeStyle = `rgba(255, 0, 0, ${0.3 - attackProgress * 0.6})`;
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
          const y = Math.random() * height;
          const offset = (Math.random() - 0.5) * 10 * (1 - attackProgress);
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y + offset);
          ctx.stroke();
        }
      }
    } else {
      ctx.beginPath();
      ctx.arc(player.position.x, player.position.y, 30, 0, 2 * Math.PI);
      ctx.stroke();
      
      // Add spinning effect
      const time = Date.now() * 0.01;
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2 + time;
        const x = player.position.x + Math.cos(angle) * 45;
        const y = player.position.y + Math.sin(angle) * 45;
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
    if (Date.now() - gameState.lastShotTime < 150) {
      const weapon = player.currentWeapon;
      
      // Different muzzle flash effects based on weapon
      switch (weapon.id) {
        case 'pistol':
          ctx.fillStyle = weapon.color;
          ctx.shadowColor = weapon.color;
          ctx.shadowBlur = 15;
          ctx.beginPath();
          ctx.arc(player.position.x, player.position.y, 20, 0, 2 * Math.PI);
          ctx.fill();
          break;
          
        case 'rifle':
          ctx.fillStyle = weapon.color;
          ctx.shadowColor = weapon.color;
          ctx.shadowBlur = 25;
          ctx.beginPath();
          ctx.arc(player.position.x, player.position.y, 30, 0, 2 * Math.PI);
          ctx.fill();
          // Add sparks
          for (let i = 0; i < 5; i++) {
            const angle = Math.random() * Math.PI * 2;
            const distance = 35 + Math.random() * 15;
            const sparkX = player.position.x + Math.cos(angle) * distance;
            const sparkY = player.position.y + Math.sin(angle) * distance;
            ctx.fillStyle = '#ffaa00';
            ctx.beginPath();
            ctx.arc(sparkX, sparkY, 2, 0, 2 * Math.PI);
            ctx.fill();
          }
          break;
          
        case 'sniper':
          ctx.fillStyle = weapon.color;
          ctx.shadowColor = weapon.color;
          ctx.shadowBlur = 35;
          ctx.beginPath();
          ctx.arc(player.position.x, player.position.y, 40, 0, 2 * Math.PI);
          ctx.fill();
          // Add shockwave effect
          ctx.strokeStyle = weapon.color;
          ctx.lineWidth = 3;
          ctx.globalAlpha = 0.5;
          ctx.beginPath();
          ctx.arc(player.position.x, player.position.y, 60, 0, 2 * Math.PI);
          ctx.stroke();
          ctx.globalAlpha = 1;
          break;
          
        case 'shotgun':
          ctx.fillStyle = weapon.color;
          ctx.shadowColor = weapon.color;
          ctx.shadowBlur = 30;
          ctx.beginPath();
          ctx.arc(player.position.x, player.position.y, 35, 0, 2 * Math.PI);
          ctx.fill();
          // Add wide spread effect
          ctx.strokeStyle = weapon.color;
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.6;
          for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(player.position.x, player.position.y);
            ctx.lineTo(
              player.position.x + Math.cos(angle) * 50,
              player.position.y + Math.sin(angle) * 50
            );
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
          break;
          
        case 'machinegun':
          ctx.fillStyle = weapon.color;
          ctx.shadowColor = weapon.color;
          ctx.shadowBlur = 20;
          ctx.beginPath();
          ctx.arc(player.position.x, player.position.y, 25, 0, 2 * Math.PI);
          ctx.fill();
          // Add continuous fire effect
          ctx.strokeStyle = weapon.color;
          ctx.lineWidth = 4;
          ctx.globalAlpha = 0.7;
          ctx.beginPath();
          ctx.moveTo(player.position.x, player.position.y);
          ctx.lineTo(gameState.mousePosition.x, gameState.mousePosition.y);
          ctx.stroke();
          ctx.globalAlpha = 1;
          break;
      }
      ctx.shadowBlur = 0;
    }

  }, [gameState, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="border-2 border-slate-600 rounded-lg bg-slate-900"
    />
  );
};