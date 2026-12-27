function getInfo(req, res) {
  res.json({
    data: {
      fullName: 'Yessengeldi Yerkenaz',
      group: 'SE-2537',
      variant: 7,
      resource: 'songs',
      endpoints: [
        'GET /',
        'GET /api/songs?artist=',
        'GET /api/songs/:id',
        'POST /api/songs',
        'PUT /api/songs/:id',
        'PATCH /api/songs/:id',
        'DELETE /api/songs/:id',
      ],
    },
  });
}

module.exports = { getInfo };
