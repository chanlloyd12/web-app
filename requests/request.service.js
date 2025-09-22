const db = require('../_helpers/db');

module.exports = {
    getAll,
    getById,
    create,
    update,
    delete: _delete
};

async function getAll() {
    return db.Request.findAll({
        include: { model: db.Employee, attributes: ['employeeId', 'position'] }
    });
}

async function getById(id) {
    return db.Request.findByPk(id, {
        include: { model: db.Employee, attributes: ['employeeId', 'position'] }
    });
}

async function create(params) {
    if (!params.employeeId) throw 'Employee ID required';
    return db.Request.create(params);
}

async function update(id, params) {
    const request = await getRequest(id);
    Object.assign(request, params);
    await request.save();
    return request;
}

async function _delete(id) {
    const req = await getById(id);
    if (!req) throw 'Request not found';
    await req.destroy();
}
