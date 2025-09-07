import { Position, Enemy, Bullet } from '../types/game';
import type { Weapon, WeaponDrop } from '../types/game';

let enemyIdCounter = 0;
let bulletIdCounter = 0;
let weaponDropIdCounter = 0;
let ammoDropIdCounter = 0;
let projectileIdCounter = 0;
let healthDropIdCounter = 0;

export const generateEnemyId = (): string => `enemy_${++enemyIdCounter}`;
export const generateBulletId = (): string => `bullet_${++bulletIdCounter}`;
export const generateWeaponDropId = (): string => `weaponDrop_${++weaponDropIdCounter}`;
export const generateAmmoDropId = (): string => `ammoDrop_${++ammoDropIdCounter}`;
export const generateProjectileId = (): string => `projectile_${++projectileIdCounter}`;
export const generateHealthDropId = (): string => `healthDrop_${++healthDropIdCounter}`;

export const WEAPONS: { [key: string]: Weapon } = {
  pistol: {
    id: 'pistol',
    name: 'Pistola',
    damage: 25,
    maxAmmo: 12,
    reloadTime: 800,
    fireRate: 300,
    range: 600,
    bulletSpeed: 12,
    color: '#fbbf24',
    icon: '🔫',
  },
  rifle: {
    id: 'rifle',
    name: 'Rifle de Asalto',
    damage: 40,
    maxAmmo: 30,
    reloadTime: 1200,
    fireRate: 150,
    range: 800,
    bulletSpeed: 18,
    color: '#ef4444',
    icon: '⚡',
  },
  sniper: {
    id: 'sniper',
    name: 'Rifle de Francotirador',
    damage: 100,
    maxAmmo: 5,
    reloadTime: 2000,
    fireRate: 800,
    range: 1200,
    bulletSpeed: 25,
    color: '#8b5cf6',
    icon: '🎯',
  },
  shotgun: {
    id: 'shotgun',
    name: 'Escopeta',
    damage: 80,
    maxAmmo: 8,
    reloadTime: 1500,
    fireRate: 600,
    range: 400,
    bulletSpeed: 15,
    color: '#f97316',
    icon: '💥',
  },
  machinegun: {
    id: 'machinegun',
    name: 'Ametralladora',
    damage: 30,
    maxAmmo: 100,
    reloadTime: 3000,
    fireRate: 80,
    range: 700,
    bulletSpeed: 16,
    color: '#10b981',
    icon: '🔥',
  }
};

export const calculateDistance = (pos1: Position, pos2: Position): number => {
  const dx = pos2.x - pos1.x;
  const dy = pos2.y - pos1.y;
  return Math.sqrt(dx * dx + dy * dy);
};

export const checkCollision = (pos1: Position, size1: number, pos2: Position, size2: number): boolean => {
  const distance = calculateDistance(pos1, pos2);
  return distance < (size1 + size2) / 2;
};

export const moveTowards = (from: Position, to: Position, speed: number): Position => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  if (distance === 0) return from;
  
  return {
    x: from.x + (dx / distance) * speed,
    y: from.y + (dy / distance) * speed,
  };
};

export const isPositionInBounds = (position: Position, bounds: { width: number; height: number }): boolean => {
  return position.x >= 0 && position.x <= bounds.width && position.y >= 0 && position.y <= bounds.height;
};

export const clampPosition = (position: Position, bounds: { width: number; height: number }): Position => {
  return {
    x: Math.max(0, Math.min(bounds.width, position.x)),
    y: Math.max(0, Math.min(bounds.height, position.y)),
  };
};

export const getEnemyColor = (type: Enemy['type']): string => {
  switch (type) {
    case 'zombie': return '#000000';
    case 'runner': return '#d97706';
    case 'tank': return '#a78bfa';
    case 'boss': return '#dc2626';
    default: return '#64748b';
  }
};

export const getWaveEnemyCount = (wave: number): number => {
  return Math.min(5 + Math.floor(wave * 1.5), 20);
};

export const isBossWave = (wave: number): boolean => {
  return wave % 7 === 0;
};

export const getRandomEnemyType = (wave: number): Enemy['type'] => {
  const rand = Math.random();
  
  if (wave < 3) {
    return rand < 0.8 ? 'zombie' : 'runner';
  } else if (wave < 6) {
    if (rand < 0.5) return 'zombie';
    if (rand < 0.85) return 'runner';
    return 'tank';
  } else {
    if (rand < 0.3) return 'zombie';
    if (rand < 0.7) return 'runner';
    return 'tank';
  }
};

export const shouldDropWeapon = (enemyType: Enemy['type']): boolean => {
  const dropChances = {
    zombie: 0.05,  // 5%
    runner: 0.08,  // 8%
    tank: 0.15     // 15%
  };
  return Math.random() < dropChances[enemyType];
};

export const shouldDropAmmo = (enemyType: Enemy['type']): boolean => {
  const dropChances = {
    zombie: 0.65,  // 65%
    runner: 0.75,  // 75%
    tank: 0.85     // 85%
  };
  return Math.random() < dropChances[enemyType];
};

export const getAmmoAmount = (enemyType: Enemy['type']): number => {
  const ammoAmounts = {
    zombie: Math.floor(Math.random() * 15) + 10,   // 10-24 balas
    runner: Math.floor(Math.random() * 20) + 15,   // 15-34 balas
    tank: Math.floor(Math.random() * 30) + 25      // 25-54 balas
  };
  return ammoAmounts[enemyType];
};

export const getRandomWeapon = (wave: number): Weapon => {
  const availableWeapons = ['pistol', 'rifle'];
  
  if (wave >= 3) availableWeapons.push('shotgun');
  if (wave >= 5) availableWeapons.push('sniper');
  if (wave >= 8) availableWeapons.push('machinegun');
  
  const randomWeaponId = availableWeapons[Math.floor(Math.random() * availableWeapons.length)];
  return WEAPONS[randomWeaponId];
};

export const getWeaponByNumber = (num: number): Weapon | null => {
  const weaponKeys = Object.keys(WEAPONS);
  const weaponKey = weaponKeys[num - 1];
  return weaponKey ? WEAPONS[weaponKey] : null;
};