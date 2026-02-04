console.log('Node is working');
try {
    require('express');
    console.log('Express found');
    require('./routes/auth');
    console.log('Auth route found');
} catch (e) {
    console.error(e);
}
