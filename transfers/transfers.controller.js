const express = require('express');
const router = express.Router();
const Joi = require('joi');
const validateRequest = require('../_middleware/validate-request');
const authorize = require('../_middleware/authorize');
const Role = require('../_helpers/role');
const transferService = require('./transfer.service');

// routes
router.get('/', authorize([Role.Admin, Role.User]), getAll);
router.get('/:id', authorize([Role.Admin, Role.User]), getById);
router.post('/', authorize(Role.Admin), createSchema, create);
router.delete('/:id', authorize(Role.Admin), _delete);

module.exports = router;

function getAll(req, res, next) {
    transferService.getAll()
        .then(transfers => res.json(transfers))
        .catch(next);
}

function getById(req, res, next) {
    transferService.getById(req.params.id)
        .then(transfer => transfer ? res.json(transfer) : res.sendStatus(404))
        .catch(next);
}

function createSchema(req, res, next) {
    const schema = Joi.object({
        employeeId: Joi.string().required(),
        department: Joi.string().required()
    });
    validateRequest(req, next, schema);
}

function create(req, res, next) {
    transferService.create(req.body)
        .then(transfer => res.json(transfer))
        .catch(next);
}

function _delete(req, res, next) {
    transferService.delete(req.params.id)
        .then(() => res.json({ message: 'Transfer deleted successfully' }))
        .catch(next);
}
