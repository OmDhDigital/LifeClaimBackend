const CauseEvent = require('../models/CauseEvent');
const EstablishedCause = require('../models/EstablishedCause');

async function getCauseEvent(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const events = await CauseEvent.findAll({
      where: { CLAIM_NUMBER: claimNumber },
      order: [['EVENT_DATE', 'ASC']],
    });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

async function saveCauseEvent(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const { causeCode, causeDescription, eventType, eventDate, remarks } = req.body;

    const record = await CauseEvent.create({
      CLAIM_NUMBER: claimNumber,
      CAUSE_CODE: causeCode || null,
      CAUSE_DESCRIPTION: causeDescription || null,
      EVENT_TYPE: eventType || null,
      EVENT_DATE: eventDate || null,
      REMARKS: remarks || null,
    });

    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

async function updateCauseEvent(req, res, next) {
  try {
    const event = await CauseEvent.findByPk(req.params.id);
    if (!event) return res.status(404).json({ message: 'Cause event not found' });
    await event.update(req.body);
    res.json(event);
  } catch (err) {
    next(err);
  }
}

async function deleteCauseEvent(req, res, next) {
  try {
    const event = await CauseEvent.findByPk(req.params.id);
    if (!event) return res.status(404).json({ message: 'Cause event not found' });
    await event.destroy();
    res.sendStatus(204);
  } catch (err) {
    next(err);
  }
}

async function getEstablishedCause(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const cause = await EstablishedCause.findOne({ where: { CLAIM_NUMBER: claimNumber } });
    res.json(cause || {});
  } catch (err) {
    next(err);
  }
}

async function saveEstablishedCause(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const { establishedCause, establishedDate, remarks } = req.body;
    const establishedBy = req.user?.username || 'system';

    const existing = await EstablishedCause.findOne({ where: { CLAIM_NUMBER: claimNumber } });
    if (existing) {
      await existing.update({
        ESTABLISHED_CAUSE: establishedCause,
        ESTABLISHED_DATE: establishedDate || new Date(),
        ESTABLISHED_BY: establishedBy,
        REMARKS: remarks || null,
      });
      return res.json(existing);
    }

    const record = await EstablishedCause.create({
      CLAIM_NUMBER: claimNumber,
      ESTABLISHED_CAUSE: establishedCause,
      ESTABLISHED_DATE: establishedDate || new Date(),
      ESTABLISHED_BY: establishedBy,
      REMARKS: remarks || null,
    });

    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCauseEvent,
  saveCauseEvent,
  updateCauseEvent,
  deleteCauseEvent,
  getEstablishedCause,
  saveEstablishedCause,
};
