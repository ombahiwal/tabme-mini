const readEnv = (key, fallback) => {
    if (typeof process !== 'undefined' && process.env && Object.prototype.hasOwnProperty.call(process.env, key)) {
        return process.env[key];
    }
    return fallback;
};

const API_URL = readEnv('REACT_APP_API_URL', 'http://localhost:4000');
const CDN_URL = readEnv('REACT_APP_CDN_URL', `${API_URL}/static/uploads`);
const STRIPE_PK_TEST = readEnv('REACT_APP_STRIPE_PK_TEST', 'pk_test_dummy');
const STRIPE_PK_LIVE = readEnv('REACT_APP_STRIPE_PK_LIVE', STRIPE_PK_TEST);
const RZ_PK_TEST = readEnv('REACT_APP_RZ_PK_TEST', 'rzp_test_dummy');
const RZ_PK_LIVE = readEnv('REACT_APP_RZ_PK_LIVE', RZ_PK_TEST);
const APP_URL = readEnv('REACT_APP_APP_URL', 'http://localhost:3002');
const APP_QR_URL = readEnv('REACT_APP_APP_QR_URL', APP_URL);
const PAYAPP_URL = readEnv('REACT_APP_PAYAPP_URL', `${APP_URL}/pay`);

module.exports = {
    API_URL,
    CDN_URL,
    STRIPE_PK_LIVE,
    STRIPE_PK_TEST,
    RZ_PK_LIVE,
    RZ_PK_TEST,
    APP_URL,
    APP_QR_URL,
    PAYAPP_URL
}
    