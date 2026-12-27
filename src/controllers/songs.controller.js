const Song = require('../models/song.model');
const HttpError = require('../utils/httpError');

const notFound = () => new HttpError(404, 'Song not found');

async function list(req, res) {
  const songs = await Song.findAll(req.query.artist);
  res.json({ count: songs.length, data: songs });
}

async function getOne(req, res) {
  const song = await Song.findById(req.params.id);
  if (!song) throw notFound();
  res.json({ data: song });
}

async function create(req, res) {
  const song = await Song.create(req.body);
  res.status(201).location(`/api/songs/${song.id}`).json({ data: song });
}

async function replace(req, res) {
  const song = await Song.replace(req.params.id, req.body);
  if (!song) throw notFound();
  res.json({ data: song });
}

async function update(req, res) {
  const song = await Song.update(req.params.id, req.body);
  if (!song) throw notFound();
  res.json({ data: song });
}

async function remove(req, res) {
  if (!(await Song.remove(req.params.id))) throw notFound();
  res.status(204).end();
}

module.exports = { list, getOne, create, replace, update, remove };
