const db = require('../_helpers/db');

module.exports = {
    getAll,
    getById,
    create,
    update,
    _delete
};

// Get all transfers
async function getAll() {
    const transfers = await db.Transfer.findAll({
        include: [
            {
                model: db.Workflow,
                as: 'workflow',
                attributes: ['type', 'details', 'status']
            },
            {
                model: db.Employee,
                attributes: ['employeeId'],
                include: [
                    {
                        model: db.Department,
                        as: 'department',
                        attributes: ['name']
                    }
                ]
            }
        ]
    });

    // Flatten response
    return transfers.map(t => ({
        id: t.id,
        employeeId: t.Employee?.employeeId || null,
        department: t.Employee?.department?.name || null,
        workflowType: t.workflow?.type || null,
        workflowDetails: t.workflow?.details || null,
        workflowStatus: t.workflow?.status || null
    }));
}

// Get transfer by ID
async function getById(id) {
    const transfer = await db.Transfer.findByPk(id, {
        include: [
            {
                model: db.Workflow,
                as: 'workflow',
                attributes: ['type', 'details', 'status']
            },
            {
                model: db.Employee,
                attributes: ['employeeId'],
                include: [
                    {
                        model: db.Department,
                        as: 'department',
                        attributes: ['name']
                    }
                ]
            }
        ]
    });

    if (!transfer) throw 'Transfer not found';

    return {
        id: transfer.id,
        employeeId: transfer.Employee?.employeeId || null,
        department: transfer.Employee?.department?.name || null,
        workflowType: transfer.workflow?.type || null,
        workflowDetails: transfer.workflow?.details || null,
        workflowStatus: transfer.workflow?.status || null
    };
}

// Create new transfer
async function create(params) {
    // 1. Create transfer
    const transfer = await db.Transfer.create(params);

    // 2. Also create workflow entry with required fields
    await db.Workflow.create({
        transferId: transfer.id,
        type: 'Transfer',
        details: `Employee ${params.employeeId} moved to ${params.department}`,
        status: 'Pending'
    });

    // 3. Return with associations
    return getById(transfer.id);
}

// Update transfer
async function update(id, params) {
    const transfer = await getTransfer(id);
    Object.assign(transfer, params);
    await transfer.save();
    return getById(id);
}

// Delete transfer
async function _delete(id) {
    const transfer = await getTransfer(id);
    await transfer.destroy();
}

// Helper
async function getTransfer(id) {
    const transfer = await db.Transfer.findByPk(id);
    if (!transfer) throw 'Transfer not found';
    return transfer;
}
