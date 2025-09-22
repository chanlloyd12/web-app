const config = require('../config.json');
const mysql = require('mysql2/promise');
const { Sequelize } = require('sequelize');

const db = {};

initialize();

async function initialize() {
    // create db if it doesn't already exist
    const { host, port, user, password, database } = config.database;
    const connection = await mysql.createConnection({ host, port, user, password });
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\`;`);

    // connect to db
    const sequelize = new Sequelize(database, user, password, { dialect: 'mysql' });

    // init models
    db.Account = require('../accounts/account.model')(sequelize);
    db.RefreshToken = require('../accounts/refresh-token.model')(sequelize);
    db.Employee = require('../employees/employee.model')(sequelize);
    db.Request = require('../requests/request.model')(sequelize);
    db.Workflow = require('../workflows/workflow.model')(sequelize);
    db.Transfer = require('../transfers/transfer.model')(sequelize);
    db.Department = require('../departments/department.model')(sequelize);

    // ======================
    // RELATIONSHIPS
    // ======================

    // Account ↔ Employee
    db.Account.hasOne(db.Employee, { foreignKey: 'accountId', onDelete: 'CASCADE' });
    db.Employee.belongsTo(db.Account, { foreignKey: 'accountId' });

    // Account ↔ RefreshToken
    db.Account.hasMany(db.RefreshToken, { onDelete: 'CASCADE' });
    db.RefreshToken.belongsTo(db.Account);

    // Employee ↔ Request
    db.Request.belongsTo(db.Employee, { foreignKey: 'employeeId' });
    db.Employee.hasMany(db.Request, { foreignKey: 'employeeId' });

    // Employee ↔ Transfer
    db.Employee.hasMany(db.Transfer, { foreignKey: 'employeeId' });
    db.Transfer.belongsTo(db.Employee, { foreignKey: 'employeeId' });

    // Department ↔ Employee
    db.Employee.belongsTo(db.Department, { foreignKey: 'departmentId', as: 'department' });
    db.Department.hasMany(db.Employee, { foreignKey: 'departmentId', as: 'employees' });

    // ✅ Transfer ↔ Workflow
    // Use unique alias 'transferWorkflow' for clarity
    db.Transfer.hasOne(db.Workflow, { as: 'workflow', foreignKey: 'transferId' });
    db.Workflow.belongsTo(db.Transfer, { foreignKey: 'transferId' });

    // ✅ Request ↔ Workflow
    // Use unique alias 'requestWorkflow' to avoid alias conflicts
    db.Request.hasOne(db.Workflow, { foreignKey: 'requestId', as: 'requestWorkflow' });
    db.Workflow.belongsTo(db.Request, { foreignKey: 'requestId', as: 'request' });

    // sync all models with database
    await sequelize.sync({ alter: true });
}

// export db object
module.exports = db;
