require('rootpath')();
const express = require('express');
const app = express();
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const errorHandler = require('./_middleware/error-handler');

app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(cookieParser());

// ✅ Proper CORS setup (for Angular frontend on port 4200)
app.use(cors({
    origin: "http://localhost:4200",  // allow requests from Angular app
    credentials: true                 // allow cookies / auth headers
}));

// api routes
app.use('/accounts', require('./accounts/accounts.controller'));
app.use('/employees', require('./employees/employees.controller'));
app.use('/requests', require('./requests/requests.controller'));
app.use('/workflows', require('./workflows/workflows.controller'));
app.use('/transfers', require('./transfers/transfers.controller'));
app.use('/departments', require('./departments/departments.controller'));

// swagger docs route
app.use('/api-docs', require('./_helpers/swagger'));

// global error handler
app.use(errorHandler);

// start server
const port = process.env.NODE_ENV === 'production' 
    ? (process.env.PORT || 80) 
    : 4000;

app.listen(port, () => console.log('Server listening on port ' + port));
