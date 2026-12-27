const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');

const FILE = path.join(__dirname, '..', '..', 'data', 'songs.json');

const isText = (value) => typeof value === 'string' && value.trim() !== '';

const rules = {
  title: { required: true, isValid: isText, message: 'title must be a non-empty string' },
  artist: { required: true, isValid: isText, message: 'artist must be a non-empty string' },
  genre: { required: false, isValid: isText, message: 'genre must be a non-empty string' },
  durationSec: {
    required: false,
    isValid: (value) => Number.isInteger(value) && value > 0,
    message: 'durationSec must be an integer greater than 0',
  },
};

// Copies only the fields of the variant, so server fields and unknown fields are dropped.
function validate(body, { partial = false } = {}) {
  const errors = [];
  const fields = {};

  for (const [name, rule] of Object.entries(rules)) {
    if (body[name] === undefined) {
      if (rule.required && !partial) errors.push(`${name} is required`);
    } else if (rule.isValid(body[name])) {
      fields[name] = body[name];
    } else {
      errors.push(rule.message);
    }
  }

  return { errors, fields };
}

async function writeAll(songs) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(songs, null, 2));
}

async function readAll() {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await writeAll([]);
    return [];
  }
}

// Changes run one after another, so parallel requests do not overwrite each other.
let queue = Promise.resolve();

function modify(change) {
  const result = queue.then(async () => {
    const songs = await readAll();
    const value = change(songs);
    await writeAll(songs);
    return value;
  });
  queue = result.catch(() => {});
  return result;
}

async function findAll(artist) {
  const songs = await readAll();
  if (artist === undefined) return songs;
  const wanted = String(artist).toLowerCase();
  return songs.filter((song) => song.artist.toLowerCase() === wanted);
}

async function findById(id) {
  const songs = await readAll();
  return songs.find((song) => song.id === id) || null;
}

function create(fields) {
  const now = new Date().toISOString();
  const song = { id: crypto.randomUUID(), ...fields, createdAt: now, updatedAt: now };
  return modify((songs) => {
    songs.push(song);
    return song;
  });
}

function save(id, buildSong) {
  return modify((songs) => {
    const index = songs.findIndex((song) => song.id === id);
    if (index === -1) return null;
    songs[index] = { ...buildSong(songs[index]), updatedAt: new Date().toISOString() };
    return songs[index];
  });
}

const replace = (id, fields) =>
  save(id, (current) => ({ id: current.id, createdAt: current.createdAt, ...fields }));

const update = (id, fields) => save(id, (current) => ({ ...current, ...fields }));

function remove(id) {
  return modify((songs) => {
    const index = songs.findIndex((song) => song.id === id);
    if (index === -1) return false;
    songs.splice(index, 1);
    return true;
  });
}

module.exports = { validate, findAll, findById, create, replace, update, remove };
