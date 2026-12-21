const mongoose = require('mongoose');
const Application = require('../models/Application');
const { STATUSES } = Application;

// Only these fields can be written by the client
const pick = (body) => {
  const { company, role, link, deadline, status, notes } = body;
  const data = { company, role, link, deadline, status, notes };
  Object.keys(data).forEach((k) => data[k] === undefined && delete data[k]);
  if (data.deadline === '') data.deadline = null;
  return data;
};

const badId = (res) => res.status(400).json({ message: 'Invalid application id' });
const ownedBy = (req) => ({ owner: new mongoose.Types.ObjectId(req.user.id) });

exports.createApplication = async (req, res, next) => {
  try {
    const app = await Application.create({ ...pick(req.body), owner: req.user.id });
    res.status(201).json(app);
  } catch (err) { next(err); }
};

exports.getApplications = async (req, res, next) => {
  try {
    const { status } = req.query;
    if (status && !STATUSES.includes(status)) {
      return res.status(400).json({ message: `Invalid status filter: ${status}` });
    }
    const filter = { ...ownedBy(req), ...(status ? { status } : {}) };
    const apps = await Application.find(filter).sort({ createdAt: -1 });
    res.json(apps);
  } catch (err) { next(err); }
};

exports.getApplication = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return badId(res);
    const app = await Application.findOne({ _id: req.params.id, ...ownedBy(req) });
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json(app);
  } catch (err) { next(err); }
};

exports.updateApplication = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return badId(res);
    const app = await Application.findOneAndUpdate(
      { _id: req.params.id, ...ownedBy(req) },
      pick(req.body),
      { new: true, runValidators: true }
    );
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json(app);
  } catch (err) { next(err); }
};

exports.deleteApplication = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return badId(res);
    const app = await Application.findOneAndDelete({ _id: req.params.id, ...ownedBy(req) });
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json({ message: 'Application deleted' });
  } catch (err) { next(err); }
};

exports.getStats = async (req, res, next) => {
  try {
    const ownerId = new mongoose.Types.ObjectId(req.user.id);
    const rows = await Application.aggregate([
      { $match: { owner: ownerId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const stats = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    rows.forEach((r) => { stats[r._id] = r.count; });
    res.json({ total: Object.values(stats).reduce((a, b) => a + b, 0), byStatus: stats });
  } catch (err) { next(err); }
};
