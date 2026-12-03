export class CollisionManager {
  checkCollectiblePickup(player, maze, collectibleManager) {
    const tile = maze.worldToTile(player.x, player.y);
    const center = maze.getTileCenter(tile.col, tile.row);
    const dx = player.x - center.x;
    const dy = player.y - center.y;
    const pickupRadius = maze.tileSize * 0.45;
    if (dx * dx + dy * dy <= pickupRadius * pickupRadius) {
      return collectibleManager.collectAt(tile.col, tile.row);
    }
    return null;
  }

  checkPlayerEnemyCollisions(player, enemies, maze) {
    const hitRadius = maze.tileSize * 0.6;
    const hitRadiusSq = hitRadius * hitRadius;
    const widthPx = maze.widthPx;
    const collisions = [];

    for (const enemy of enemies) {
      if (!enemy.canCollide()) continue;
      let dx = Math.abs(player.x - enemy.x);
      if (dx > widthPx / 2) {
        dx = widthPx - dx;
      }
      const dy = player.y - enemy.y;
      if (dx * dx + dy * dy <= hitRadiusSq) {
        collisions.push(enemy);
      }
    }
    return collisions;
  }
}
