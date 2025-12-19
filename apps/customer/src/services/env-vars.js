const withDefault = (key, fallback) => process.env[key] || fallback;

const API_URL = withDefault('REACT_APP_API_URL', 'http://localhost:4000');
const CDN_URL = withDefault('REACT_APP_CDN_URL', `${API_URL}/static/uploads`);
const STRIPE_PK_TEST = withDefault('REACT_APP_STRIPE_PK_TEST', 'pk_test_dummy');
const STRIPE_PK_LIVE = withDefault('REACT_APP_STRIPE_PK_LIVE', STRIPE_PK_TEST);
const RZ_PK_TEST = withDefault('REACT_APP_RZ_PK_TEST', 'rzp_test_dummy');
const RZ_PK_LIVE = withDefault('REACT_APP_RZ_PK_LIVE', RZ_PK_TEST);
const APP_URL = withDefault('REACT_APP_APP_URL', 'http://localhost:3000');

module.exports = {
    API_URL,
    CDN_URL,
    STRIPE_PK_LIVE,
    STRIPE_PK_TEST,
    RZ_PK_LIVE,
    RZ_PK_TEST,
    APP_URL
}
