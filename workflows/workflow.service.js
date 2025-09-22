const db = require('../_helpers/db');

module.exports = {
    getAll,
    getById,
    create,
    update,
    delete: _delete
};

async function getAll() {
    return await db.Workflow.findAll({
        include: [
            { model: db.Request, as: 'request', attributes: ['id', 'type', 'status'] },
            { model: db.Transfer, as: 'transfer', attributes: ['id'] }
        ]
    });
}

async function getById(id) {
    const workflow = await db.Workflow.findByPk(id, {
        include: [
            { model: db.Request, as: 'request', attributes: ['id', 'type', 'status'] },
            { model: db.Transfer, as: 'transfer', attributes: ['id'] }
        ]
    });
    if (!workflow) throw 'Workflow not found';
    return workflow;
}

async function create(params) {
    const workflow = new db.Workflow(params);
    await workflow.save();
    return workflow;
}

async function update(id, params) {
    const workflow = await getById(id);
    Object.assign(workflow, params);
    await workflow.save();
    return workflow;
}

async function _delete(id) {
    const workflow = await getById(id);
    await workflow.destroy();
}
