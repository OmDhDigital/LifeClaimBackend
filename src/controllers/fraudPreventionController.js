const { Op } = require('sequelize');
const SafeCity = require('../models/fraudPrevention/safeCity');
const SafePincode = require('../models/fraudPrevention/safePincode');
const Claim = require('../models/Claim');
const logger = require('../config/logConfig');

async function checkCity(req, res, next) {
  try {
    const { cityName } = req.query;
    if (!cityName) return res.status(400).json({ message: 'cityName is required' });

    const city = await SafeCity.findOne({
      where: { CITY_NAME: { [Op.like]: cityName } },
    });

    res.json({
      cityName,
      found: !!city,
      fraudFlag: city ? city.FRAUD_FLAG : null,
      safe: city ? !city.FRAUD_FLAG : null,
    });
  } catch (err) {
    next(err);
  }
}

async function checkPincode(req, res, next) {
  try {
    const { pincode } = req.query;
    if (!pincode) return res.status(400).json({ message: 'pincode is required' });

    const record = await SafePincode.findOne({ where: { PINCODE: pincode } });

    res.json({
      pincode,
      found: !!record,
      fraudFlag: record ? record.FRAUD_FLAG : null,
      safe: record ? !record.FRAUD_FLAG : null,
      city: record?.CITY || null,
      state: record?.STATE || null,
    });
  } catch (err) {
    next(err);
  }
}

async function getSafeCities(req, res, next) {
  try {
    const { state, fraudFlag } = req.query;
    const where = {};
    if (state) where.STATE = state;
    if (fraudFlag !== undefined) where.FRAUD_FLAG = fraudFlag === 'true';

    const cities = await SafeCity.findAll({ where, order: [['CITY_NAME', 'ASC']] });
    res.json(cities);
  } catch (err) {
    next(err);
  }
}

async function getSafePincodes(req, res, next) {
  try {
    const { state, city, fraudFlag } = req.query;
    const where = {};
    if (state) where.STATE = state;
    if (city) where.CITY = city;
    if (fraudFlag !== undefined) where.FRAUD_FLAG = fraudFlag === 'true';

    const pincodes = await SafePincode.findAll({ where, order: [['PINCODE', 'ASC']] });
    res.json(pincodes);
  } catch (err) {
    next(err);
  }
}

async function addSafeCity(req, res, next) {
  try {
    const { cityName, state, fraudFlag } = req.body;
    const [record, created] = await SafeCity.findOrCreate({
      where: { CITY_NAME: cityName },
      defaults: { CITY_NAME: cityName, STATE: state || null, FRAUD_FLAG: fraudFlag || false },
    });

    if (!created) await record.update({ STATE: state, FRAUD_FLAG: fraudFlag || false });
    res.status(created ? 201 : 200).json(record);
  } catch (err) {
    next(err);
  }
}

async function addSafePincode(req, res, next) {
  try {
    const { pincode, city, state, fraudFlag } = req.body;
    const [record, created] = await SafePincode.findOrCreate({
      where: { PINCODE: pincode },
      defaults: { PINCODE: pincode, CITY: city || null, STATE: state || null, FRAUD_FLAG: fraudFlag || false },
    });

    if (!created) await record.update({ CITY: city, STATE: state, FRAUD_FLAG: fraudFlag || false });
    res.status(created ? 201 : 200).json(record);
  } catch (err) {
    next(err);
  }
}

async function runFraudCheck(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNumber } });
    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    const results = {};

    if (claim.PLACE_OF_CLAIM) {
      const cityRecord = await SafeCity.findOne({
        where: { CITY_NAME: { [Op.like]: claim.PLACE_OF_CLAIM } },
      });
      results.city = {
        value: claim.PLACE_OF_CLAIM,
        fraudFlag: cityRecord ? cityRecord.FRAUD_FLAG : null,
        found: !!cityRecord,
      };
    }

    const overallRisk = Object.values(results).some((r) => r.fraudFlag === true)
      ? 'HIGH'
      : 'LOW';

    logger.info(`Fraud check run for claim ${claimNumber}: ${overallRisk}`);
    res.json({ claimNumber, overallRisk, checks: results });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  checkCity,
  checkPincode,
  getSafeCities,
  getSafePincodes,
  addSafeCity,
  addSafePincode,
  runFraudCheck,
};
