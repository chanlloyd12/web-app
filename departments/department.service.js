const db = require('../_helpers/db');

module.exports = {
    getAll,
    getById,
    create,
    update,
    delete: _delete
};

// ✅ Get all transfers
async function getAll() {
    const transfers = await db.Transfer.findAll({
        include: [
            {
                model: db.Employee,
                include: [{ model: db.Department, as: 'department' }] // nested include
            },
            {
                model: db.Workflow,
                as: 'workflow'
            }
        ]
    });

    return transfers.map(transfer => ({
        id: transfer.id,
        employeeId: transfer.Employee?.employeeId || null,
        department: transfer.Employee?.department?.name || null,
        workflowType: transfer.workflow?.type || null,
        workflowDetails: transfer.workflow?.details || null,
        workflowStatus: transfer.workflow?.status || null
    }));
}

// ✅ Get transfer by ID
async function getById(id) {
    const transfer = await db.Transfer.findByPk(id, {
        include: [
            {
                model: db.Employee,
                include: [{ model: db.Department, as: 'department' }]
            },
            {
                model: db.Workflow,
                as: 'workflow'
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

// ✅ Create new transfer
async function create(params) {
    // 1. Find employee
    const employee = await db.Employee.findOne({ where: { employeeId: params.employeeId } });
    if (!employee) throw `Employee ${params.employeeId} not found`;

    // 2. Find department
    const dept = await db.Department.findOne({ where: { name: params.department } });
    if (!dept) throw `Department "${params.department}" not found`;

    // 3. Update employee's departmentId
    employee.departmentId = dept.id;
    await employee.save();

    // 4. Create transfer record
    const transfer = await db.Transfer.create({
        employeeId: params.employeeId,
        departmentId: dept.id
    });

    // 5. Create workflow entry
    await db.Workflow.create({
        transferId: transfer.id,
        type: 'Transfer',
        details: `Employee ${params.employeeId} moved to ${params.department}`,
        status: 'Pending'
    });

    // 6. Return full transfer with department
    return getById(transfer.id);
}

// ✅ Update transfer
async function update(id, params) {
    const transfer = await db.Transfer.findByPk(id);
    if (!transfer) throw 'Transfer not found';

    Object.assign(transfer, params);
    await transfer.save();

    return getById(id);
}

// ✅ Delete transfer
async function _delete(id) {
    const transfer = await db.Transfer.findByPk(id);
    if (!transfer) throw 'Transfer not found';

    await transfer.destroy();
}
