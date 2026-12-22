export class AssetLoader {
  async loadJson(path) {
    const response = await fetch(path);
    if (!response.ok) {
      throw new Error(`Failed to load JSON asset: ${path} (${response.status})`);
    }
    return response.json();
  }

  loadImage(path) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load image asset: ${path}`));
      img.src = path;
    });
  }

  async loadAll() {
    const [config, enemies, levels, sprites, audio, fontMetrics] = await Promise.all([
      this.loadJson('src/data/config.json'),
      this.loadJson('src/data/enemies.json'),
      this.loadJson('src/data/levels.json'),
      this.loadJson('src/data/sprites.json'),
      this.loadJson('src/data/audio.json'),
      this.loadJson('src/assets/fonts/font_metrics.json')
    ]);

    const imageEntries = [];
    for (const [key, def] of Object.entries(sprites.sprites)) {
      imageEntries.push([key, def.src]);
    }
    imageEntries.push(['tiles', 'src/assets/tiles/circuit_tiles.png']);
    imageEntries.push(['tissue', 'src/assets/tiles/tissue_textures.png']);
    imageEntries.push(['pixel_font', fontMetrics.src]);

    const loadedImages = {};
    await Promise.all(
      imageEntries.map(async ([key, src]) => {
        loadedImages[key] = await this.loadImage(src);
      })
    );

    return {
      config,
      enemies,
      levels,
      sprites: sprites.sprites,
      audio,
      fontMetrics,
      images: loadedImages
    };
  }
}
