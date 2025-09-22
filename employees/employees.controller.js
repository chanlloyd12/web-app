const express = require('express');
const router = express.Router();
const Joi = require('joi');
const validateRequest = require('../_middleware/validate-request');
const authorize = require('../_middleware/authorize');
const Role = require('../_helpers/role');
const employeeService = require('./employee.service');

// routes
router.get('/', authorize([Role.Admin, Role.User]), getAll);
router.get('/:id', authorize([Role.Admin, Role.User]), getById);
router.post('/', authorize(Role.Admin), createSchema, create);
router.put('/:id', authorize(Role.Admin), updateSchema, update);
router.get('/available-accounts', authorize(Role.Admin), getAvailableAccounts);
router.delete('/:id', authorize(Role.Admin), _delete);

module.exports = router;

function getAll(req, res, next) {
    employeeService.getAll()
        .then(employees => res.json(employees))
        .catch(next);
}

function getById(req, res, next) {
    employeeService.getById(req.params.id)
        .then(employee => employee ? res.json(employee) : res.sendStatus(404))
        .catch(next);
}

function createSchema(req, res, next) {
    const schema = Joi.object({
        accountId: Joi.number().required(),
        department: Joi.string().optional(),
        position: Joi.string().optional(),
        hireDate: Joi.date().required(),  // ✅ must be provided
        status: Joi.string().required()
    });
    validateRequest(req, next, schema);
}


function create(req, res, next) {
    employeeService.create(req.body)
        .then(employee => res.json(employee))
        .catch(next);
}

function updateSchema(req, res, next) {
    const schema = Joi.object({
        department: Joi.string().empty(''),
        position: Joi.string().empty(''),
        hireDate: Joi.date().empty('')
        // ❌ accountId & employeeId excluded
    });
    validateRequest(req, next, schema);
}

function update(req, res, next) {
    employeeService.update(req.params.id, req.body)
        .then(employee => res.json(employee))
        .catch(next);
}

// new route to fetch only available active accounts
function getAvailableAccounts(req, res, next) {
    employeeService.getAvailableAccounts()
        .then(accounts => res.json(accounts))
        .catch(next);
}

function createSchema(req, res, next) {
    const schema = Joi.object({
        accountId: Joi.number().required(),
        department: Joi.string().required(),   // ✅ string instead of departmentId
        position: Joi.string().optional(),
        hireDate: Joi.date().required(),
        status: Joi.string().required()
    });
    validateRequest(req, next, schema);
}

function _delete(req, res, next) {
    employeeService.delete(req.params.id)
        .then(() => res.json({ message: 'Employee deleted successfully' }))
        .catch(next);
}
