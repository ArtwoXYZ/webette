/** A bookmark holds a route and a line number. Text and media always come from the story. */
export class Journey {
  constructor(scenes, start = 0) {
    this.scenes = scenes;
    this.visits = [];
    this.enter(start);
  }

  enter(index) {
    const scene = this.scenes[index];
    const lines = scene.lines.filter(line => line.when === undefined ||
      this.visits.some(visit => visit.index === line.when));
    this.visits.push({ index, scene, lines });
    this.offset = 0;
  }

  get here() { return this.visits.at(-1); }
  get line() { return this.here.lines[this.offset]; }
  get last() { return this.offset === this.here.lines.length - 1; }
  get first() { return this.visits.length === 1 && this.offset === 0; }
  get choices() { return this.last ? this.here.scene.choices : []; }
  get ending() { return this.last && this.here.scene.ending; }

  advance(choice) {
    if (!this.last) this.offset++;
    else {
      const to = this.here.scene.next ?? this.choices[choice]?.to;
      if (to === undefined) return false;
      this.enter(to);
    }
    return true;
  }

  back() {
    if (this.first) return false;
    if (this.offset > 0) this.offset--;
    else {
      this.visits.pop();
      this.offset = this.here.lines.length - 1;
    }
    return true;
  }

  rewind(visit, offset) {
    this.visits.length = visit + 1;
    this.offset = offset;
  }

  bookmark() {
    return { path: this.visits.map(visit => visit.scene.name), offset: this.offset, time: Date.now() };
  }

  // Reject broken or outdated saves instead of taking the reader to a different branch.
  static restore(scenes, data, preview = false) {
    if (!data || !Array.isArray(data.path) || !data.path.length || !Number.isInteger(data.offset) ||
        data.offset < 0 || !Number.isFinite(data.time) || !Number.isFinite(new Date(data.time).valueOf())) return null;
    const start = preview ? scenes.findIndex(s => s.name === data.path[0]) : 0;
    if (!scenes[start] || scenes[start].name !== data.path[0]) return null;
    const journey = new Journey(scenes, start);
    for (const name of data.path.slice(1)) {
      const scene = journey.here.scene;
      const to = scene.next ?? scene.choices.find(c => scenes[c.to]?.name === name)?.to;
      if (scenes[to]?.name !== name || to === undefined) return null;
      journey.enter(to);
    }
    if (data.offset >= journey.here.lines.length) return null;
    journey.offset = data.offset;
    return journey;
  }
}
